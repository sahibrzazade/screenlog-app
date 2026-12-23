import { describe, it, expect, vi, beforeEach } from "vitest";
import type { TmdbSearchResult } from "@/lib/tmdb/types";

vi.mock("@/lib/tmdb/discover", () => ({
  fetchPopularMovies: vi.fn(),
  fetchPopularShows: vi.fn(),
}));

import { fetchPopularMovies, fetchPopularShows } from "@/lib/tmdb/discover";
import { getLandingPosters, selectLandingPosters } from "@/lib/landing/posters";

const result = (id: number, posterPath: string | null, title = `Title ${id}`): TmdbSearchResult => ({
  id,
  title,
  poster_path: posterPath,
  overview: "",
});

const page = (results: TmdbSearchResult[]) => ({
  page: 1,
  results,
  total_pages: 1,
  total_results: results.length,
});

describe("selectLandingPosters", () => {
  it("alternates movies and shows and builds w342 scene and w154 thumbnail URLs", () => {
    const posters = selectLandingPosters(
      [result(1, "/m1.jpg"), result(2, "/m2.jpg")],
      [{ ...result(10, "/s1.jpg"), title: undefined, name: "Show 10" }],
      10,
    );

    const tmdb = "https://image.tmdb.org/t/p";
    expect(posters).toEqual([
      { key: "movie-1", title: "Title 1", src: `${tmdb}/w342/m1.jpg`, thumbSrc: `${tmdb}/w154/m1.jpg` },
      { key: "tv-10", title: "Show 10", src: `${tmdb}/w342/s1.jpg`, thumbSrc: `${tmdb}/w154/s1.jpg` },
      { key: "movie-2", title: "Title 2", src: `${tmdb}/w342/m2.jpg`, thumbSrc: `${tmdb}/w154/m2.jpg` },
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

  it("stops at the requested count", () => {
    const movies = Array.from({ length: 30 }, (_, i) => result(i + 1, `/m${i}.jpg`));
    const shows = Array.from({ length: 30 }, (_, i) => result(i + 100, `/s${i}.jpg`));
    expect(selectLandingPosters(movies, shows, 48)).toHaveLength(48);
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
