import "@testing-library/jest-dom/vitest";
import { describe, it, expect, afterEach, vi } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";

// The poster fetch and the sections built on it are covered by their own tests.
vi.mock("@/lib/landing/posters", () => ({ getLandingPosters: () => Promise.resolve([]) }));
vi.mock("@/lib/landing/seasons", () => ({ getLandingSeasons: () => Promise.resolve([]) }));
vi.mock("@/components/landing/sections/tv-seasons", () => ({ TvSeasonsSection: () => null }));
vi.mock("@/components/landing/sections/diary", () => ({ DiarySection: () => null }));
vi.mock("@/components/landing/sections/lists", () => ({ ListsSection: () => null }));
vi.mock("@/components/landing/sections/social", () => ({ SocialSection: () => null }));
vi.mock("@/components/landing/sections/final-cta", () => ({ FinalCtaSection: () => null }));
vi.mock("@/components/landing/sections/social-loader", () => ({
  SocialLoader: () => null,
  socialFeed: () => [],
}));
vi.mock("@/components/landing/sections/lists-loader", () => ({
  ListsLoader: () => null,
  listsDemo: () => ({ username: "", lists: [], topMovies: [] }),
}));
vi.mock("@/components/landing/sections/diary-loader", () => ({
  DiaryLoader: () => null,
  diaryEntries: () => [],
}));
vi.mock("@/components/landing/sections/tv-seasons-loader", () => ({
  TvSeasonsLoader: () => null,
  featuredShow: () => ({ title: "", year: null, rating: null, seasons: [] }),
}));
vi.mock("@/components/landing/scene-loader", () => ({ SceneLoader: () => null }));
vi.mock("@/components/landing/sections/log-rate", () => ({ LogRateSection: () => null }));
vi.mock("@/components/landing/sections/log-rate-loader", () => ({
  LogRateLoader: () => null,
  featuredTitle: () => ({ title: "", year: null, rating: null }),
}));

import { Hero } from "@/components/landing/hero";
import { Landing } from "@/components/landing/landing";

afterEach(() => {
  cleanup();
});

describe("Hero", () => {
  it("shows the headline as the page's only h1", () => {
    render(<Hero />);
    const heading = screen.getByRole("heading", { level: 1 });
    expect(heading).toHaveTextContent("Every movie. Every show. Every season.");
  });

  it("links the primary, secondary and log-in calls to action", () => {
    render(<Hero />);
    expect(screen.getByRole("link", { name: "Start logging" })).toHaveAttribute("href", "/signup");
    expect(screen.getByRole("link", { name: "Browse titles" })).toHaveAttribute("href", "/discover");
    expect(screen.getByRole("link", { name: "Log in" })).toHaveAttribute("href", "/login");
  });
});

describe("Landing", () => {
  it("renders the hero inside the page's main landmark", () => {
    render(<Landing />);
    expect(screen.getByRole("main")).toContainElement(
      screen.getByRole("heading", { level: 1 }),
    );
  });
});
