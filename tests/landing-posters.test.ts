import { describe, it, expect, vi, beforeEach } from "vitest";
import type { TmdbSearchResult } from "@/lib/tmdb/types";

vi.mock("@/lib/tmdb/discover", () => ({
  fetchPopularMovies: vi.fn(),
  fetchPopularShows: vi.fn(),
}));

import { fetchPopularMovies, fetchPopularShows } from "@/lib/tmdb/discover";
import { getLandingPosters, selectLandingPosters, starRating } from "@/lib/landing/posters";

const result = (id: number, posterPath: string | null, title = `Title ${id}`): TmdbSearchResult => ({
  id,
  title,
  poster_path: posterPath,
  overview: "",
});

/** A title with a poster and a TMDB score from `votes` votes. */
const rated = (id: number, score: number, votes: number): TmdbSearchResult => ({
  ...result(id, `/p${id}.jpg`),
  vote_average: score,
  vote_count: votes,
});

const keys = (posters: { key: string }[]) => posters.map((poster) => poster.key);

const page = (results: TmdbSearchResult[]) => ({
  page: 1,
  results,
  total_pages: 1,
  total_results: results.length,
});

describe("selectLandingPosters", () => {
  it("alternates movies and shows and builds w342 scene and w154 thumbnail URLs", () => {
    const posters = selectLandingPosters(
      [{ ...result(1, "/m1.jpg"), release_date: "2026-03-14" }, result(2, "/m2.jpg")],
      [{ ...result(10, "/s1.jpg"), title: undefined, name: "Show 10", first_air_date: "2019-09-01" }],
      10,
    );

    const tmdb = "https://image.tmdb.org/t/p";
    expect(posters).toEqual([
      { key: "movie-1", id: 1, mediaType: "movie", title: "Title 1", year: "2026", rating: null, src: `${tmdb}/w342/m1.jpg`, thumbSrc: `${tmdb}/w154/m1.jpg`, cardSrc: `${tmdb}/w185/m1.jpg` },
      { key: "tv-10", id: 10, mediaType: "tv", title: "Show 10", year: "2019", rating: null, src: `${tmdb}/w342/s1.jpg`, thumbSrc: `${tmdb}/w154/s1.jpg`, cardSrc: `${tmdb}/w185/s1.jpg` },
      { key: "movie-2", id: 2, mediaType: "movie", title: "Title 2", year: null, rating: null, src: `${tmdb}/w342/m2.jpg`, thumbSrc: `${tmdb}/w154/m2.jpg`, cardSrc: `${tmdb}/w185/m2.jpg` },
    ]);
  });

  it("skips titles without a poster and duplicates", () => {
    const posters = selectLandingPosters(
      [result(1, null), result(2, "/m2.jpg"), result(2, "/m2.jpg")],
      [],
      10,
    );
    expect(posters.map((poster) => poster.key)).toEqual(["movie-2"]);
  });

  it("leads with the best-rated movie, then the best-rated show, for the chapters that feature them", () => {
    const posters = selectLandingPosters(
      [rated(1, 6.1, 900), rated(2, 8.4, 3000), rated(3, 7.2, 500)],
      [rated(10, 5.9, 800), rated(11, 8.8, 1200)],
      10,
    );
    // The rest keep their popularity order, movies and shows alternating.
    expect(keys(posters)).toEqual(["movie-2", "tv-11", "movie-1", "tv-10", "movie-3"]);
  });

  it("ignores high scores from only a few votes", () => {
    const posters = selectLandingPosters([rated(1, 7.0, 900), rated(2, 9.6, 12)], [], 10);
    expect(keys(posters)[0]).toBe("movie-1");
  });

  it("keeps the most popular title first when none is rated well enough", () => {
    const posters = selectLandingPosters([rated(1, 4.2, 900), rated(2, 5.1, 30)], [], 10);
    expect(keys(posters)[0]).toBe("movie-1");
  });

  it("gives each poster its TMDB score in stars, or none without votes", () => {
    const [poster] = selectLandingPosters([rated(1, 8.4, 3000)], [], 1);
    expect(poster.rating).toBe(4);
    const [unrated] = selectLandingPosters([rated(1, 0, 0)], [], 1);
    expect(unrated.rating).toBeNull();
  });

  it("stops at the requested count", () => {
    const movies = Array.from({ length: 30 }, (_, i) => result(i + 1, `/m${i}.jpg`));
    const shows = Array.from({ length: 30 }, (_, i) => result(i + 100, `/s${i}.jpg`));
    expect(selectLandingPosters(movies, shows, 48)).toHaveLength(48);
  });
});

describe("starRating", () => {
  it("turns a TMDB score out of 10 into half stars out of 5", () => {
    expect(starRating(8.4)).toBe(4);
    expect(starRating(8.6)).toBe(4.5);
    expect(starRating(10)).toBe(5);
    expect(starRating(0.2)).toBe(0.5);
  });
});

describe("getLandingPosters", () => {
  beforeEach(() => {
    vi.mocked(fetchPopularMovies).mockReset();
    vi.mocked(fetchPopularShows).mockReset();
  });

  it("fetches two pages of popular movies and shows", async () => {
    vi.mocked(fetchPopularMovies).mockResolvedValue(page([result(1, "/m1.jpg")]));
    vi.mocked(fetchPopularShows).mockResolvedValue(page([result(2, "/s2.jpg")]));

    const posters = await getLandingPosters();

    expect(fetchPopularMovies).toHaveBeenCalledWith("1");
    expect(fetchPopularMovies).toHaveBeenCalledWith("2");
    expect(fetchPopularShows).toHaveBeenCalledWith("1");
    expect(fetchPopularShows).toHaveBeenCalledWith("2");
    expect(posters.map((poster) => poster.key)).toEqual(["movie-1", "tv-2"]);
  });

  it("returns no posters when TMDB fails, so the landing page still renders", async () => {
    vi.mocked(fetchPopularMovies).mockRejectedValue(new Error("TMDB request failed: 500"));
    vi.mocked(fetchPopularShows).mockResolvedValue(page([result(2, "/s2.jpg")]));

    await expect(getLandingPosters()).resolves.toEqual([]);
  });
});
