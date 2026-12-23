import "@testing-library/jest-dom/vitest";
import { describe, it, expect, afterEach, vi } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";

// Async server component (TMDB fetch); covered by its own tests.
vi.mock("@/components/landing/scene-loader", () => ({ SceneLoader: () => null }));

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
