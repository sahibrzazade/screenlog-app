import { fetchPopularMovies, fetchPopularShows } from "@/lib/tmdb/discover";
import { posterUrl } from "@/lib/tmdb/images";
import type { TmdbMediaType, TmdbSearchResult } from "@/lib/tmdb/types";

/**
 * A poster for the landing page, on TMDB's image CDN, in one size per use.
 * `src` (w342) is only ever loaded by the 3D scene, as a CORS-mode WebGL
 * texture; page images use `thumbSrc` (w154) or `cardSrc` (w185) and load
 * plain. Never show `src` as a page image: the browser would cache a plain
 * copy that then fails the scene's CORS check (TMDB sends its CORS header
 * only to requests that ask for it). No other page of the app uses w342.
 */
export type LandingPoster = {
  key: string;
  /** TMDB id, unique within `mediaType`. */
  id: number;
  mediaType: TmdbMediaType;
  title: string;
  /** Release (movie) or first-air (show) year, when TMDB has one. */
  year: string | null;
  /** TMDB's score in half stars out of 5 (see starRating); null without votes. */
  rating: number | null;
  src: string;
  thumbSrc: string;
  cardSrc: string;
};

/** How many posters the landing scene shows. */
export const LANDING_POSTER_COUNT = 48;

/** A featured title must score at least this, from at least this many votes. */
const FEATURED_MIN_SCORE = 7;
const FEATURED_MIN_VOTES = 200;

/** A TMDB score out of 10 as half stars out of 5, never below half a star. */
export const starRating = (score: number) => Math.max(0.5, Math.round(score) / 2);

type Candidate = { poster: LandingPoster; score: number; votes: number };

const toPoster = (
  result: TmdbSearchResult,
  mediaType: TmdbMediaType,
): LandingPoster | null => {
  const src = posterUrl(result.poster_path, "w342");
  const thumbSrc = posterUrl(result.poster_path, "w154");
  const cardSrc = posterUrl(result.poster_path, "w185");
  if (!src || !thumbSrc || !cardSrc) return null;
  return {
    key: `${mediaType}-${result.id}`,
    id: result.id,
    mediaType,
    title: result.title ?? result.name ?? "",
    year: (result.release_date ?? result.first_air_date)?.slice(0, 4) || null,
    rating: result.vote_count ? starRating(result.vote_average ?? 0) : null,
    src,
    thumbSrc,
    cardSrc,
  };
};

/** Titles with a poster, in popularity order, without repeats. */
const candidates = (results: TmdbSearchResult[], mediaType: TmdbMediaType) => {
  const seen = new Set<string>();
  return results.flatMap((result): Candidate[] => {
    const poster = toPoster(result, mediaType);
    if (!poster || seen.has(poster.key)) return [];
    seen.add(poster.key);
    return [{ poster, score: result.vote_average ?? 0, votes: result.vote_count ?? 0 }];
  });
};

/**
 * Takes the best-rated well-known title out of the list, or the most popular
 * one when none scores well enough: the chapter featuring it names it and
 * shows its rating, so it should be a title people liked.
 */
const takeFeatured = (list: Candidate[]) => {
  const eligible = list.filter(
    (c) => c.score >= FEATURED_MIN_SCORE && c.votes >= FEATURED_MIN_VOTES,
  );
  const featured = eligible.reduce<Candidate | undefined>(
    (best, c) => (!best || c.score > best.score ? c : best),
    undefined,
  ) ?? list[0];
  return {
    featured: featured?.poster,
    rest: list.filter((c) => c !== featured).map((c) => c.poster),
  };
};

/**
 * The scene's posters: a featured movie first and a featured show second
 * (LOG_FEATURED_INDEX and TV_FEATURED_INDEX in layouts.ts), then the rest
 * alternating movies and shows so the scene mixes both. Titles without a
 * poster and repeats are skipped.
 */
export const selectLandingPosters = (
  movies: TmdbSearchResult[],
  shows: TmdbSearchResult[],
  count: number = LANDING_POSTER_COUNT,
): LandingPoster[] => {
  const movie = takeFeatured(candidates(movies, "movie"));
  const show = takeFeatured(candidates(shows, "tv"));

  const posters = [movie.featured, show.featured].filter((p) => p !== undefined);
  for (let i = 0; i < Math.max(movie.rest.length, show.rest.length); i++) {
    posters.push(...[movie.rest[i], show.rest[i]].filter((p) => p !== undefined));
  }
  return posters.slice(0, count);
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
