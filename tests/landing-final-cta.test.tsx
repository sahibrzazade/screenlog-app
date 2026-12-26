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

import { FinalCtaSection } from "@/components/landing/sections/final-cta";

afterEach(() => {
  cleanup();
});

describe("FinalCtaSection", () => {
  it("is the last chapter of the scroll story, labelled by its heading", () => {
    render(<FinalCtaSection />);
    const section = screen.getByRole("region", { name: "Start your diary today." });
    expect(section).toHaveAttribute("data-chapter", "6");
  });

  it("sends visitors to sign up, or to log in if they have an account", () => {
    render(<FinalCtaSection />);
    const section = screen.getByRole("region", { name: "Start your diary today." });
    expect(within(section).getByRole("link", { name: "Start logging" })).toHaveAttribute("href", "/signup");
    expect(within(section).getByRole("link", { name: "Log in" })).toHaveAttribute("href", "/login");
  });
});
