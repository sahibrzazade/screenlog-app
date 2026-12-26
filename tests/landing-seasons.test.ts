import { describe, it, expect, vi, beforeEach } from "vitest";
import type { TmdbSeasonSummary, TmdbShowDetails } from "@/lib/tmdb/types";
import type { LandingPoster } from "@/lib/landing/posters";

vi.mock("@/lib/tmdb/client", () => ({ tmdbFetch: vi.fn() }));

import { tmdbFetch } from "@/lib/tmdb/client";
import {
  LANDING_SEASON_COUNT,
  getLandingSeasons,
  selectLandingSeasons,
} from "@/lib/landing/seasons";

const tmdb = "https://image.tmdb.org/t/p";

const season = (number: number, overrides: Partial<TmdbSeasonSummary> = {}): TmdbSeasonSummary => ({
  id: 1000 + number,
  season_number: number,
  name: `Season ${number}`,
  episode_count: 8,
  poster_path: `/season${number}.jpg`,
  air_date: "2020-01-01",
  vote_average: 8.2,
  ...overrides,
});

const show = (seasons: TmdbSeasonSummary[]) => ({ id: 42, seasons }) as TmdbShowDetails;

const showPoster: LandingPoster = {
  key: "tv-42",
  id: 42,
  mediaType: "tv",
  title: "Some Show",
  year: "2020",
  rating: 4.5,
  src: `${tmdb}/w342/show.jpg`,
  thumbSrc: `${tmdb}/w154/show.jpg`,
  cardSrc: `${tmdb}/w185/show.jpg`,
};

const TODAY = new Date("2026-12-25");

describe("selectLandingSeasons", () => {
  it("lists aired seasons in order with episode counts, TMDB stars and poster", () => {
    const seasons = selectLandingSeasons(show([season(1), season(2, { vote_average: 7.6 })]), showPoster, TODAY);
    expect(seasons).toEqual([
      { key: "season-1001", number: 1, name: "Season 1", episodes: 8, rating: 4, src: `${tmdb}/w342/season1.jpg` },
      { key: "season-1002", number: 2, name: "Season 2", episodes: 8, rating: 4, src: `${tmdb}/w342/season2.jpg` },
    ]);
  });

  it("skips specials, unaired and empty seasons, and stops at the season count", () => {
    const seasons = selectLandingSeasons(
      show([
        season(0, { name: "Specials" }),
        ...Array.from({ length: 7 }, (_, i) => season(i + 1)),
        season(8, { air_date: "2027-06-01" }),
        season(9, { air_date: null }),
        season(10, { episode_count: 0 }),
      ]),
      showPoster,
      TODAY,
    );
    expect(seasons.map((s) => s.number)).toEqual([1, 2, 3, 4, 5]);
    expect(seasons).toHaveLength(LANDING_SEASON_COUNT);
  });

  it("falls back to the show's poster and leaves out an unrated season's stars", () => {
    const [only] = selectLandingSeasons(
      show([season(1, { poster_path: null, vote_average: 0 })]),
      showPoster,
      TODAY,
    );
    expect(only.src).toBe(showPoster.src);
    expect(only.rating).toBeNull();
  });
});

describe("getLandingSeasons", () => {
  // Braces matter: a function returned from beforeEach runs as its teardown.
  beforeEach(() => {
    vi.mocked(tmdbFetch).mockReset();
  });

  it("fetches the featured show's details", async () => {
    vi.mocked(tmdbFetch).mockResolvedValue(show([season(1)]));
    const seasons = await getLandingSeasons(showPoster);
    expect(tmdbFetch).toHaveBeenCalledWith("/tv/42");
    expect(seasons.map((s) => s.number)).toEqual([1]);
  });

  it("has no seasons without a featured show", async () => {
    expect(await getLandingSeasons(undefined)).toEqual([]);
    expect(await getLandingSeasons({ ...showPoster, mediaType: "movie" })).toEqual([]);
    expect(tmdbFetch).not.toHaveBeenCalled();
  });

  it("has no seasons when TMDB fails", async () => {
    vi.mocked(tmdbFetch).mockRejectedValue(new Error("TMDB request failed: 500"));
    expect(await getLandingSeasons(showPoster)).toEqual([]);
  });
});
