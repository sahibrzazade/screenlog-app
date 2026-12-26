import type { SupabaseClient } from "@supabase/supabase-js";
import { tmdbFetch } from "@/lib/tmdb/client";
import type { TmdbMovieDetails, TmdbShowDetails } from "@/lib/tmdb/types";

export type DiaryEntry = {
  id: string;
  mediaType: "movie" | "season" | "show";
  title: string;
  posterPath: string | null;
  rating: number | null;
  review: string | null;
  /** Null when logged without a date (migration 0023): watched, but not a diary entry. */
  watchedDate: string | null;
  createdAt: string;
  href: string;
  /** Show logs only: the user marked the show dropped (migration 0017). */
  dropped?: boolean;
};

/**
 * Pure merge/sort: combines entries from one or more log tables, newest
 * `watchedDate` first, undated entries after every dated one, breaking ties
 * with `createdAt` (also newest first).
 */
export const sortDiaryEntries = (entries: DiaryEntry[]): DiaryEntry[] =>
  [...entries].sort(
    (a, b) =>
      Number(a.watchedDate === null) - Number(b.watchedDate === null) ||
      (b.watchedDate ?? "").localeCompare(a.watchedDate ?? "") ||
      b.createdAt.localeCompare(a.createdAt),
  );

/**
 * Keeps one entry per title — the first one, so pass a list sorted newest
 * first to keep each title's latest watch (a movie or season can be logged
 * more than once, see migration 0021). `href` identifies the title.
 */
export const latestPerTitle = (entries: DiaryEntry[]): DiaryEntry[] => {
  const seen = new Set<string>();
  return entries.filter((entry) => {
    if (seen.has(entry.href)) return false;
    seen.add(entry.href);
    return true;
  });
};

type MovieTitle = { title: string; posterPath: string | null };
type ShowTitle = {
  title: string;
  posterPath: string | null;
  seasonNames: Map<number, string>;
};

/**
 * Resolves each id concurrently, dropping any that fail (a stale tmdb id, a
 * network blip) rather than failing the whole diary.
 */
const resolveByIds = async <T>(
  ids: number[],
  resolve: (id: number) => Promise<T>,
): Promise<Map<number, T>> => {
  const resolved = new Map<number, T>();
  await Promise.all(
    ids.map(async (id) => {
      try {
        resolved.set(id, await resolve(id));
      } catch {
        // skip ids we can't resolve
      }
    }),
  );
  return resolved;
};

const fetchMovieTitles = (ids: number[]): Promise<Map<number, MovieTitle>> =>
  resolveByIds(ids, async (id) => {
    const movie = await tmdbFetch<TmdbMovieDetails>(`/movie/${id}`);
    return { title: movie.title, posterPath: movie.poster_path };
  });

const fetchShowTitles = (ids: number[]): Promise<Map<number, ShowTitle>> =>
  resolveByIds(ids, async (id) => {
    const show = await tmdbFetch<TmdbShowDetails>(`/tv/${id}`);
    return {
      title: show.name,
      posterPath: show.poster_path,
      seasonNames: new Map(show.seasons.map((s) => [s.season_number, s.name])),
    };
  });

/**
 * A user's logged movies and shows/seasons, one entry per title (its latest
 * watch). Undated logs are included: this is every title they watched, not
 * the diary (see `getDiaryPage` for that).
 */
export const getDiaryData = async (
  supabase: SupabaseClient,
  userId: string,
): Promise<{ movies: DiaryEntry[]; shows: DiaryEntry[] }> => {
  const [{ data: movieLogs }, { data: seasonLogs }, { data: showLogs }] = await Promise.all([
    supabase
      .from("movie_logs")
      .select("id, tmdb_movie_id, rating, review, watched_date, created_at")
      .eq("user_id", userId)
      .order("watched_date", { ascending: false, nullsFirst: false }),
    supabase
      .from("season_logs")
      .select("id, tmdb_show_id, season_number, rating, review, watched_date, created_at")
      .eq("user_id", userId)
      .order("watched_date", { ascending: false, nullsFirst: false }),
    supabase
      .from("show_logs")
      .select("id, tmdb_show_id, rating, review, watched_date, created_at, status")
      .eq("user_id", userId)
      .order("watched_date", { ascending: false, nullsFirst: false }),
  ]);

  const movieIds = [...new Set((movieLogs ?? []).map((log) => log.tmdb_movie_id as number))];
  const showIds = [
    ...new Set([
      ...(seasonLogs ?? []).map((log) => log.tmdb_show_id as number),
      ...(showLogs ?? []).map((log) => log.tmdb_show_id as number),
    ]),
  ];

  const [movieTitles, showTitles] = await Promise.all([
    fetchMovieTitles(movieIds),
    fetchShowTitles(showIds),
  ]);

  const movieEntries: DiaryEntry[] = (movieLogs ?? []).flatMap((log) => {
    const movie = movieTitles.get(log.tmdb_movie_id);
    if (!movie) return [];
    return [
      {
        id: log.id,
        mediaType: "movie" as const,
        title: movie.title,
        posterPath: movie.posterPath,
        rating: log.rating === null ? null : Number(log.rating),
        review: log.review,
        watchedDate: log.watched_date,
        createdAt: log.created_at,
        href: `/movie/${log.tmdb_movie_id}`,
      },
    ];
  });

  const seasonEntries: DiaryEntry[] = (seasonLogs ?? []).flatMap((log) => {
    const show = showTitles.get(log.tmdb_show_id);
    if (!show) return [];
    const seasonName =
      show.seasonNames.get(log.season_number) ?? `Season ${log.season_number}`;
    return [
      {
        id: log.id,
        mediaType: "season" as const,
        title: `${show.title} — ${seasonName}`,
        posterPath: show.posterPath,
        rating: log.rating === null ? null : Number(log.rating),
        review: log.review,
        watchedDate: log.watched_date,
        createdAt: log.created_at,
        href: `/tv/${log.tmdb_show_id}/season/${log.season_number}`,
      },
    ];
  });

  const showEntries: DiaryEntry[] = (showLogs ?? []).flatMap((log) => {
    const show = showTitles.get(log.tmdb_show_id);
    if (!show) return [];
    return [
      {
        id: log.id,
        mediaType: "show" as const,
        title: show.title,
        posterPath: show.posterPath,
        rating: log.rating === null ? null : Number(log.rating),
        review: log.review,
        watchedDate: log.watched_date,
        createdAt: log.created_at,
        href: `/tv/${log.tmdb_show_id}`,
        dropped: log.status === "dropped",
      },
    ];
  });

  return {
    movies: latestPerTitle(sortDiaryEntries(movieEntries)),
    shows: latestPerTitle(sortDiaryEntries([...seasonEntries, ...showEntries])),
  };
};
