import "@testing-library/jest-dom/vitest";
import { describe, it, expect, vi, afterEach } from "vitest";
import { render, screen, cleanup, within } from "@testing-library/react";

// jsdom has no matchMedia, and GSAP's ScrollTrigger calls it when it loads.
vi.hoisted(() => {
  window.matchMedia ??= ((query: string) => ({
    matches: false,
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
    onchange: null,
    dispatchEvent: () => false,
  })) as typeof window.matchMedia;
});

// Static mode: no animation, so the server-rendered content is what shows.
vi.mock("@/lib/landing/motion", () => ({ useMotionMode: () => "static" }));

import { TvSeasonsSection } from "@/components/landing/sections/tv-seasons";
import { featuredShow } from "@/components/landing/sections/tv-seasons-loader";
import { DEMO_TV } from "@/components/landing/demo-data";
import type { LandingPoster } from "@/lib/landing/posters";
import type { LandingSeason } from "@/lib/landing/seasons";

const tmdb = "https://image.tmdb.org/t/p";

const poster = (key: string, title: string): LandingPoster => ({
  key,
  id: Number(key.split("-")[1]),
  mediaType: key.startsWith("tv") ? "tv" : "movie",
  title,
  year: "2019",
  rating: 4.5,
  src: `${tmdb}/w342/${key}.jpg`,
  thumbSrc: `${tmdb}/w154/${key}.jpg`,
  cardSrc: `${tmdb}/w185/${key}.jpg`,
});

const season = (number: number, rating: number | null): LandingSeason => ({
  key: `season-${number}`,
  number,
  name: `Season ${number}`,
  episodes: 8,
  rating,
  src: `${tmdb}/w342/s${number}.jpg`,
});

afterEach(() => {
  cleanup();
});

describe("featuredShow", () => {
  it("features the show the scene brings forward, with its real seasons", () => {
    const seasons = [season(1, 4), season(2, 3.5)];
    expect(featuredShow([poster("movie-1", "A Movie"), poster("tv-2", "A Show")], seasons)).toEqual({
      title: "A Show",
      year: "2019",
      rating: 4.5,
      seasons,
    });
  });

  it("falls back to a made-up show and seasons when there are no posters", () => {
    expect(featuredShow([], [])).toEqual({
      title: DEMO_TV.fallbackTitle,
      year: null,
      rating: DEMO_TV.fallbackRating,
      seasons: DEMO_TV.fallbackSeasons,
    });
  });
});

describe("TvSeasonsSection", () => {
  const props = { title: "A Show", year: "2019", rating: 4.5, seasons: [season(1, 4), season(2, null)] };

  it("is the tv chapter of the scroll story, labelled by its heading", () => {
    render(<TvSeasonsSection {...props} />);
    const section = screen.getByRole("region", { name: "Rate every season on its own." });
    expect(section).toHaveAttribute("data-chapter", "2");
  });

  it("shows the show's rating and each season with its episodes and rating", () => {
    render(<TvSeasonsSection {...props} />);
    expect(screen.getByRole("heading", { level: 3, name: "A Show" })).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "4.5 out of 5 stars" })).toBeInTheDocument();

    const rows = within(screen.getByRole("list", { name: "Seasons" })).getAllByRole("listitem");
    expect(rows).toHaveLength(2);
    expect(within(rows[0]).getByText("Season 1")).toBeInTheDocument();
    expect(within(rows[0]).getByText("8 episodes")).toBeInTheDocument();
    expect(within(rows[0]).getByRole("img", { name: "4 out of 5 stars" })).toBeInTheDocument();
    // An unrated season shows no stars rather than made-up ones.
    expect(within(rows[1]).queryByRole("img")).not.toBeInTheDocument();
  });

  it("leaves the season list out when TMDB has no seasons", () => {
    render(<TvSeasonsSection {...props} seasons={[]} />);
    expect(screen.queryByRole("list", { name: "Seasons" })).not.toBeInTheDocument();
  });
});
