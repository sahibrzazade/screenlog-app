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

import { ListsSection } from "@/components/landing/sections/lists";
import { listsDemo, LISTS_FIRST_INDEX } from "@/components/landing/sections/lists-loader";
import { DEMO_LISTS } from "@/components/landing/demo-data";
import type { LandingPoster } from "@/lib/landing/posters";

const tmdb = "https://image.tmdb.org/t/p";

const poster = (index: number, rating: number | null = 3, mediaType: "movie" | "tv" = "movie"): LandingPoster => ({
  key: `${mediaType}-${index}`,
  id: index,
  mediaType,
  title: `Title ${index}`,
  year: "2024",
  rating,
  src: `${tmdb}/w342/${index}.jpg`,
  thumbSrc: `${tmdb}/w154/${index}.jpg`,
  cardSrc: `${tmdb}/w185/${index}.jpg`,
});

afterEach(() => {
  cleanup();
});

describe("listsDemo", () => {
  const posters = Array.from({ length: 20 }, (_, i) => poster(i));

  it("fills the watchlist and the list with the posters after the diary's", () => {
    const demo = listsDemo(posters);
    expect(demo.lists.map((list) => list.title)).toEqual(DEMO_LISTS.lists.map((list) => list.title));
    expect(demo.lists[0].posters).toEqual([0, 1, 2, 3].map((i) => `${tmdb}/w154/${LISTS_FIRST_INDEX + i}.jpg`));
    expect(demo.lists[1].posters).toEqual([4, 5, 6, 7].map((i) => `${tmdb}/w154/${LISTS_FIRST_INDEX + i}.jpg`));
  });

  it("pins the four best-rated movies to the profile, never shows", () => {
    const rated = [
      ...posters,
      poster(30, 5, "tv"),
      poster(31, 4.5),
      poster(32, 4),
      poster(33, 4.5),
      poster(34, 4),
    ];
    const { topMovies } = listsDemo(rated);
    expect(topMovies.map((movie) => movie.title)).toEqual([
      "Title 31",
      "Title 33",
      "Title 32",
      "Title 34",
    ]);
    expect(topMovies[0].src).toBe(`${tmdb}/w185/31.jpg`);
  });

  it("keeps the made-up cards with empty poster tiles when TMDB fails", () => {
    const demo = listsDemo([]);
    expect(demo.lists).toHaveLength(DEMO_LISTS.lists.length);
    expect(demo.lists.every((list) => list.posters.length === 0)).toBe(true);
    expect(demo.topMovies).toEqual([]);
  });
});

describe("ListsSection", () => {
  const demo = listsDemo(Array.from({ length: 20 }, (_, i) => poster(i, 4)));

  it("is the lists chapter of the scroll story, labelled by its heading", () => {
    render(<ListsSection {...demo} />);
    const section = screen.getByRole("region", { name: "Keep track of what's next." });
    expect(section).toHaveAttribute("data-chapter", "4");
  });

  it("shows the watchlist and a list with their sizes, and the profile's top movies", () => {
    render(<ListsSection {...demo} />);
    const lists = within(screen.getByRole("list", { name: "Lists" })).getAllByRole("listitem");
    expect(lists).toHaveLength(DEMO_LISTS.lists.length);
    DEMO_LISTS.lists.forEach((list, index) => {
      expect(within(lists[index]).getByText(list.title)).toBeInTheDocument();
      expect(within(lists[index]).getByText(`${list.count} titles`)).toBeInTheDocument();
    });

    const top = screen.getByRole("list", { name: "Top movies" });
    expect(within(top).getAllByRole("img")).toHaveLength(demo.topMovies.length);
    expect(within(top).getByRole("img", { name: demo.topMovies[0].title })).toBeInTheDocument();
    expect(screen.getByText(`@${DEMO_LISTS.username}`)).toBeInTheDocument();
  });

  it("never shows the 3D scene's w342 posters as page images", () => {
    // The scene loads w342 posters in CORS mode as textures. A copy of the
    // same URL cached from a plain <img> would fail that CORS check, so page
    // images use other sizes (w154, w185) that only ever load plain.
    const { container } = render(<ListsSection {...demo} />);
    const sources = [...container.querySelectorAll("img")].map((img) =>
      decodeURIComponent(img.getAttribute("src") ?? ""),
    );
    expect(sources.length).toBe(demo.topMovies.length + 8);
    expect(sources.some((src) => src.includes("/w342/"))).toBe(false);
    expect(container.querySelector("img[crossorigin]")).toBeNull();
  });
});
