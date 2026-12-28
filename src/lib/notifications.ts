import type { SupabaseClient } from "@supabase/supabase-js";
import { isLikeable } from "@/lib/review-likes";
import { resolveMediaCardItem } from "@/lib/tmdb/resolve-media-card-item";
import type { MediaCardItem } from "@/components/media-card";

export const NOTIFICATIONS_PAGE_SIZE = 20;

type NotificationBase = {
  id: string;
  /** Postgres timestamptz string, full precision. */
  createdAt: string;
  read: boolean;
  actor: { username: string | null; avatarUrl: string | null };
};

export type NotificationItem =
  | (NotificationBase & { kind: "follow" })
  | (NotificationBase & {
      kind: "review_like";
      /** Null when TMDB can't resolve the title. */
      title: string | null;
      posterPath: string | null;
      /** The title or season page the review is on. */
      href: string;
      /** Null when the review's text was cleared after the like. */
      review: string | null;
    });

/** Keyset cursor: the last notification of the previous page. */
export type NotificationCursor = { createdAt: string; id: string };

export type NotificationsPage = { items: NotificationItem[]; nextCursor: NotificationCursor | null };

type LikedLog = {
  review: string | null;
  tmdb_movie_id?: number;
  tmdb_show_id?: number;
  season_number?: number;
};

export type NotificationRow = {
  id: string;
  created_at: string;
  read_at: string | null;
  actor: { username: string | null; avatar_url: string | null } | null;
  /** Null for follows. Exactly one of the logs is set (0018). */
  review_likes: {
    movie_logs: LikedLog | null;
    show_logs: LikedLog | null;
    season_logs: LikedLog | null;
  } | null;
};

const NOTIFICATION_COLUMNS =
  "id, created_at, read_at, " +
  "actor:profiles!notifications_actor_id_fkey(username, avatar_url), " +
  "review_likes(movie_logs(review, tmdb_movie_id), show_logs(review, tmdb_show_id), " +
  "season_logs(review, tmdb_show_id, season_number))";

type LikedReview = {
  mediaType: "movie" | "tv";
  tmdbId: number;
  seasonNumber: number | null;
  review: string | null;
};

const likedReviewOf = ({ review_likes: like }: NotificationRow): LikedReview | null => {
  if (!like) return null;
  if (like.movie_logs) {
    const { tmdb_movie_id, review } = like.movie_logs;
    return { mediaType: "movie", tmdbId: tmdb_movie_id!, seasonNumber: null, review };
  }
  const log = like.show_logs ?? like.season_logs;
  if (!log) return null;
  return {
    mediaType: "tv",
    tmdbId: log.tmdb_show_id!,
    seasonNumber: log.season_number ?? null,
    review: log.review,
  };
};

const titleKey = ({ mediaType, tmdbId }: LikedReview) => `${mediaType}:${tmdbId}`;

/**
 * A row as the page shows it. Every row becomes an item, with fallbacks for
 * missing parts, so the list always agrees with the unread count.
 */
export const toNotificationItem = (
  row: NotificationRow,
  titles: Map<string, MediaCardItem | null>,
): NotificationItem => {
  const base = {
    id: row.id,
    createdAt: row.created_at,
    read: row.read_at !== null,
    actor: { username: row.actor?.username ?? null, avatarUrl: row.actor?.avatar_url ?? null },
  };
  const liked = likedReviewOf(row);
  if (!liked) return { ...base, kind: "follow" };

  const { mediaType, tmdbId, seasonNumber, review } = liked;
  const media = titles.get(titleKey(liked)) ?? null;
  const season = seasonNumber !== null;
  return {
    ...base,
    kind: "review_like",
    title: media && (season ? `${media.title} — Season ${seasonNumber}` : media.title),
    posterPath: media?.posterPath ?? null,
    href: `/${mediaType}/${tmdbId}${season ? `/season/${seasonNumber}` : ""}`,
    review: isLikeable(review) ? review : null,
  };
};

/** One page of the viewer's notifications, newest first. */
export const getNotifications = async (
  supabase: SupabaseClient,
  viewerId: string,
  cursor: NotificationCursor | null = null,
): Promise<NotificationsPage> => {
  // Embedded selects can't be type-parsed from a built string; rows are typed below.
  const columns: string = NOTIFICATION_COLUMNS;
  let query = supabase
    .from("notifications")
    .select(columns)
    .eq("user_id", viewerId)
    .order("created_at", { ascending: false })
    .order("id", { ascending: false })
    .limit(NOTIFICATIONS_PAGE_SIZE + 1);
  if (cursor) {
    const { createdAt, id } = cursor;
    query = query.or(`created_at.lt."${createdAt}",and(created_at.eq."${createdAt}",id.lt.${id})`);
  }

  const { data, error } = await query;
  // An empty list would claim nothing ever happened, so surface failures.
  if (error) throw error;

  const rows = (data ?? []) as unknown as NotificationRow[];
  const pageRows = rows.slice(0, NOTIFICATIONS_PAGE_SIZE);
  const last = pageRows.at(-1);

  const liked = pageRows.flatMap((row) => likedReviewOf(row) ?? []);
  const uniqueTitles = [...new Map(liked.map((review) => [titleKey(review), review])).entries()];
  const titles = new Map(
    await Promise.all(
      uniqueTitles.map(
        async ([key, { tmdbId, mediaType }]) =>
          [key, await resolveMediaCardItem(tmdbId, mediaType)] as const,
      ),
    ),
  );

  return {
    items: pageRows.map((row) => toNotificationItem(row, titles)),
    nextCursor:
      rows.length > NOTIFICATIONS_PAGE_SIZE && last
        ? { createdAt: last.created_at, id: last.id }
        : null,
  };
};

/** How many notifications the viewer hasn't read; 0 if the count can't be read. */
export const getUnreadCount = async (supabase: SupabaseClient, viewerId: string): Promise<number> => {
  const { count } = await supabase
    .from("notifications")
    .select("id", { count: "exact", head: true })
    .eq("user_id", viewerId)
    .is("read_at", null);
  return count ?? 0;
};
