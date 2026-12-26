import "@testing-library/jest-dom/vitest";
import { describe, it, expect, vi, afterEach } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";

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

import { LogRateSection } from "@/components/landing/sections/log-rate";
import { featuredTitle } from "@/components/landing/sections/log-rate-loader";
import { DEMO_LOG } from "@/components/landing/demo-data";
import type { LandingPoster } from "@/lib/landing/posters";

const poster = (title: string, year: string | null, rating: number | null): LandingPoster => ({
  key: `movie-${title}`,
  id: 1,
  mediaType: "movie",
  title,
  year,
  rating,
  src: "https://image.tmdb.org/t/p/w342/x.jpg",
  thumbSrc: "https://image.tmdb.org/t/p/w154/x.jpg",
  cardSrc: "https://image.tmdb.org/t/p/w185/x.jpg",
});

describe("featuredTitle", () => {
  it("features the poster the scene brings to the front, with its TMDB rating", () => {
    expect(featuredTitle([poster("Dune: Part Two", "2024", 4), poster("Other", "2020", 3)])).toEqual({
      title: "Dune: Part Two",
      year: "2024",
      rating: 4,
    });
  });

  it("falls back to a made-up title and rating when there are no posters", () => {
    expect(featuredTitle([])).toEqual({
      title: DEMO_LOG.fallbackTitle,
      year: null,
      rating: DEMO_LOG.fallbackRating,
    });
  });
});

afterEach(() => {
  cleanup();
});

describe("LogRateSection", () => {
  it("is the log chapter of the scroll story, labelled by its heading", () => {
    render(<LogRateSection title="Dune: Part Two" year="2024" rating={4} />);
    const section = screen.getByRole("region", { name: "Log it in seconds." });
    expect(section).toHaveAttribute("data-chapter", "1");
  });

  it("logs the featured title with its rating, a watch date, rewatch flag and a note", () => {
    render(<LogRateSection title="Dune: Part Two" year="2024" rating={4} />);
    expect(screen.getByRole("heading", { level: 3, name: "Dune: Part Two" })).toBeInTheDocument();
    expect(screen.getByText("2024")).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "4 out of 5 stars" })).toBeInTheDocument();
    expect(screen.getByText(`Watched ${DEMO_LOG.watchedOn}`)).toBeInTheDocument();
    expect(screen.getByText("Rewatch")).toBeInTheDocument();
    expect(screen.getByText(DEMO_LOG.note)).toBeInTheDocument();
  });

  it("leaves the year and stars out when TMDB has none", () => {
    render(<LogRateSection title="Dune: Part Two" year={null} rating={null} />);
    expect(screen.queryByText(/^\d{4}$/)).not.toBeInTheDocument();
    expect(screen.queryByRole("img", { name: /out of 5 stars/ })).not.toBeInTheDocument();
  });
});
