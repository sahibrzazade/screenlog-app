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

import { SocialSection } from "@/components/landing/sections/social";
import { socialFeed, SOCIAL_FIRST_INDEX } from "@/components/landing/sections/social-loader";
import { DEMO_SOCIAL } from "@/components/landing/demo-data";
import type { LandingPoster } from "@/lib/landing/posters";

const tmdb = "https://image.tmdb.org/t/p";

const poster = (index: number): LandingPoster => ({
  key: `movie-${index}`,
  id: index,
  mediaType: "movie",
  title: `Title ${index}`,
  year: "2024",
  rating: 4,
  src: `${tmdb}/w342/${index}.jpg`,
  thumbSrc: `${tmdb}/w154/${index}.jpg`,
  cardSrc: `${tmdb}/w185/${index}.jpg`,
});

const posters = Array.from({ length: 24 }, (_, i) => poster(i));

afterEach(() => {
  cleanup();
});

describe("socialFeed", () => {
  it("builds the demo feed on the posters after the lists', newest first", () => {
    const feed = socialFeed(posters);
    expect(feed.map((item) => item.kind)).toEqual(DEMO_SOCIAL.items.map((item) => item.kind));
    expect(feed.map((item) => item.timeAgo)).toEqual(["2h ago", "5h ago", "1d ago", "3d ago"]);

    const titled = feed.filter((item) => item.kind !== "follow");
    expect(titled.map((item) => item.title)).toEqual(
      titled.map((_, i) => `Title ${SOCIAL_FIRST_INDEX + i}`),
    );
    expect(titled.every((item) => item.posterSrc?.includes("/w154/"))).toBe(true);
    // A rating shown next to a real title is its TMDB rating.
    expect(feed.find((item) => item.kind === "log")?.rating).toBe(4);
  });

  it("falls back to made-up titles without posters or ratings when TMDB fails", () => {
    const feed = socialFeed([]);
    expect(feed.filter((item) => item.kind !== "follow").every((item) => item.posterSrc === null)).toBe(true);
    expect(feed.find((item) => item.kind === "log")?.rating).toBeNull();
  });
});

describe("SocialSection", () => {
  const feed = socialFeed(posters);

  it("is the social chapter of the scroll story, labelled by its heading", () => {
    render(<SocialSection items={feed} />);
    const section = screen.getByRole("region", { name: "See what your friends are watching." });
    expect(section).toHaveAttribute("data-chapter", "5");
  });

  it("shows a follow, a log with its rating and note, a liked review and a watchlist add", () => {
    render(<SocialSection items={feed} />);
    const rows = within(screen.getByRole("list", { name: "Activity" })).getAllByRole("listitem");
    expect(rows).toHaveLength(4);

    const [follow, log, like, watchlist] = DEMO_SOCIAL.items;
    expect(rows[0]).toHaveTextContent(`${follow.username} followed you`);
    expect(rows[1]).toHaveTextContent(`${log.username} watched Title ${SOCIAL_FIRST_INDEX}`);
    expect(within(rows[1]).getByRole("img", { name: "4 out of 5 stars" })).toBeInTheDocument();
    expect(rows[1]).toHaveTextContent(log.text!);
    expect(rows[2]).toHaveTextContent(
      `${like.username} liked ${like.reviewer}'s review of Title ${SOCIAL_FIRST_INDEX + 1}`,
    );
    expect(rows[2]).toHaveTextContent(like.text!);
    expect(within(rows[2]).getByText(`${like.likes} likes`)).toBeInTheDocument();
    expect(rows[3]).toHaveTextContent(
      `${watchlist.username} added Title ${SOCIAL_FIRST_INDEX + 2} to their watchlist`,
    );
    expect(rows[0]).toHaveTextContent("2h ago");
  });
});
