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

import { DiarySection, type DiaryDemoEntry } from "@/components/landing/sections/diary";
import { diaryEntries, DIARY_FIRST_INDEX } from "@/components/landing/sections/diary-loader";
import { DEMO_DIARY } from "@/components/landing/demo-data";
import type { LandingPoster } from "@/lib/landing/posters";

const tmdb = "https://image.tmdb.org/t/p";

const poster = (index: number): LandingPoster => ({
  key: `${index % 2 ? "tv" : "movie"}-${index}`,
  id: index,
  mediaType: index % 2 ? "tv" : "movie",
  title: `Title ${index}`,
  year: "2024",
  rating: 3.5,
  src: `${tmdb}/w342/${index}.jpg`,
  thumbSrc: `${tmdb}/w154/${index}.jpg`,
  cardSrc: `${tmdb}/w185/${index}.jpg`,
});

const TODAY = new Date("2026-12-25T12:00:00Z");

afterEach(() => {
  cleanup();
});

describe("diaryEntries", () => {
  it("logs the posters after the featured ones, newest first, on dates counted back from today", () => {
    const posters = Array.from({ length: 10 }, (_, i) => poster(i));
    const entries = diaryEntries(posters, TODAY);

    expect(entries.map((e) => e.title)).toEqual(
      DEMO_DIARY.entries.map((_, i) => `Title ${DIARY_FIRST_INDEX + i}`),
    );
    expect(entries.map((e) => e.watchedDate)).toEqual(
      DEMO_DIARY.entries.map(({ daysAgo }) => {
        const date = new Date(TODAY);
        date.setUTCDate(date.getUTCDate() - daysAgo);
        return date.toISOString().slice(0, 10);
      }),
    );
    expect(entries[0]).toMatchObject({ mediaType: "movie", year: "2024", rating: 3.5, posterSrc: `${tmdb}/w154/2.jpg` });
    expect(entries[1].mediaType).toBe("show");
  });

  it("falls back to made-up titles without posters when TMDB fails", () => {
    const entries = diaryEntries([], TODAY);
    expect(entries.map((e) => e.title)).toEqual(DEMO_DIARY.fallbackTitles);
    expect(entries.every((e) => e.posterSrc === null)).toBe(true);
  });
});

describe("DiarySection", () => {
  const entries: DiaryDemoEntry[] = [
    { key: "a", title: "First", mediaType: "movie", year: "2024", rating: 4, posterSrc: null, watchedDate: "2026-12-24", rewatch: false },
    { key: "b", title: "Second", mediaType: "show", year: null, rating: null, posterSrc: null, watchedDate: "2026-12-24", rewatch: true },
    { key: "c", title: "Third", mediaType: "movie", year: "2019", rating: 3, posterSrc: null, watchedDate: "2026-11-30", rewatch: false },
  ];

  it("is the diary chapter of the scroll story, labelled by its heading", () => {
    render(<DiarySection entries={entries} />);
    const section = screen.getByRole("region", { name: "Every watch, in order." });
    expect(section).toHaveAttribute("data-chapter", "3");
  });

  it("groups the entries by month like the real diary, dating only a day's first entry", () => {
    render(<DiarySection entries={entries} />);
    expect(screen.getByRole("heading", { level: 3, name: "December 2026" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 3, name: "November 2026" })).toBeInTheDocument();

    const rows = screen.getAllByRole("listitem");
    expect(rows).toHaveLength(3);
    expect(within(rows[0]).getByText("24")).toBeInTheDocument();
    expect(within(rows[0]).getByText("Movie · 2024")).toBeInTheDocument();
    expect(within(rows[0]).getByRole("img", { name: "4 out of 5 stars" })).toBeInTheDocument();
    // Same day as the row above: no date again; no TMDB rating: no stars.
    expect(within(rows[1]).queryByText("24")).not.toBeInTheDocument();
    expect(within(rows[1]).getByText("Show")).toBeInTheDocument();
    expect(within(rows[1]).getByText("Rewatch")).toBeInTheDocument();
    expect(within(rows[1]).queryByRole("img", { name: /out of 5 stars/ })).not.toBeInTheDocument();
  });
});
