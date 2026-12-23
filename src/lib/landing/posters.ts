import { fetchPopularMovies, fetchPopularShows } from "@/lib/tmdb/discover";
import { posterUrl } from "@/lib/tmdb/images";
import type { TmdbMediaType, TmdbSearchResult } from "@/lib/tmdb/types";

/**
 * A poster for the landing page, on TMDB's image CDN: `src` for the 3D
 * scene, `thumbSrc` for the small tiles of the static collage.
 */
export type LandingPoster = {
  key: string;
  title: string;
  src: string;
  thumbSrc: string;
};

/** How many posters the landing scene shows. */
export const LANDING_POSTER_COUNT = 48;

const toPoster = (
  result: TmdbSearchResult,
  mediaType: TmdbMediaType,
): LandingPoster | null => {
  const src = posterUrl(result.poster_path, "w342");
  const thumbSrc = posterUrl(result.poster_path, "w154");
  if (!src || !thumbSrc) return null;
  return {
    key: `${mediaType}-${result.id}`,
    title: result.title ?? result.name ?? "",
    src,
    thumbSrc,
  };
};

/**
 * Alternates movies and shows so the scene mixes both, skipping titles
 * without a poster and repeats.
 */
export const selectLandingPosters = (
  movies: TmdbSearchResult[],
  shows: TmdbSearchResult[],
  count: number = LANDING_POSTER_COUNT,
): LandingPoster[] => {
  const posters: LandingPoster[] = [];
  const seen = new Set<string>();
  const length = Math.max(movies.length, shows.length);

  for (let i = 0; i < length && posters.length < count; i++) {
    const candidates = [
      movies[i] && toPoster(movies[i], "movie"),
      shows[i] && toPoster(shows[i], "tv"),
    ];
    for (const poster of candidates) {
      if (!poster || seen.has(poster.key) || posters.length >= count) continue;
      seen.add(poster.key);
      posters.push(poster);
    }
  }

  return posters;
};

/**
 * Posters for the landing scene, from two pages each of popular movies and
 * shows (TMDB responses are cached for a day by `tmdbFetch`). Returns none
 * when TMDB fails: the landing page then simply renders without the scene.
 */
export const getLandingPosters = async (): Promise<LandingPoster[]> => {
  try {
    const [movies1, movies2, shows1, shows2] = await Promise.all([
      fetchPopularMovies("1"),
      fetchPopularMovies("2"),
      fetchPopularShows("1"),
      fetchPopularShows("2"),
    ]);
    return selectLandingPosters(
      [...movies1.results, ...movies2.results],
      [...shows1.results, ...shows2.results],
    );
  } catch {
    return [];
  }
};
