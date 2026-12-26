import { tmdbFetch } from "@/lib/tmdb/client";
import { posterUrl } from "@/lib/tmdb/images";
import type { TmdbShowDetails } from "@/lib/tmdb/types";
import { starRating, type LandingPoster } from "@/lib/landing/posters";

/** A season of the landing page's featured show, for its card and the scene. */
export type LandingSeason = {
  key: string;
  number: number;
  name: string;
  episodes: number;
  /** TMDB's score in stars; null when the season has no votes. */
  rating: number | null;
  /** The season's poster (w342), or the show's when it has none. */
  src: string;
};

/** How many seasons the tv chapter shows at most. */
export const LANDING_SEASON_COUNT = 5;

/**
 * The show's first aired seasons, in order: specials (season 0), seasons
 * that have not aired yet and seasons without episodes are left out.
 */
export const selectLandingSeasons = (
  show: TmdbShowDetails,
  showPoster: LandingPoster,
  today: Date = new Date(),
): LandingSeason[] => {
  const todayIso = today.toISOString().slice(0, 10);
  return show.seasons
    .filter(
      (season) =>
        season.season_number > 0 &&
        season.episode_count > 0 &&
        season.air_date !== null &&
        season.air_date <= todayIso,
    )
    .sort((a, b) => a.season_number - b.season_number)
    .slice(0, LANDING_SEASON_COUNT)
    .map((season) => ({
      key: `season-${season.id}`,
      number: season.season_number,
      name: season.name,
      episodes: season.episode_count,
      rating: season.vote_average ? starRating(season.vote_average) : null,
      src: posterUrl(season.poster_path, "w342") ?? showPoster.src,
    }));
};

/**
 * The seasons of the show the tv chapter features (one TMDB request, cached
 * for a day by `tmdbFetch`). None when there is no featured show or TMDB
 * fails: the chapter then shows the show without its seasons.
 */
export const getLandingSeasons = async (
  show: LandingPoster | undefined,
): Promise<LandingSeason[]> => {
  if (show?.mediaType !== "tv") return [];
  try {
    return selectLandingSeasons(await tmdbFetch<TmdbShowDetails>(`/tv/${show.id}`), show);
  } catch {
    return [];
  }
};
