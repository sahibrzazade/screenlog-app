import "@testing-library/jest-dom/vitest";
import { describe, it, expect, vi, afterEach } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";
import type { MotionMode } from "@/lib/landing/motion";
import type { LandingPoster } from "@/lib/landing/posters";

const motion = vi.hoisted(() => ({ mode: "full" as MotionMode }));

vi.mock("@/lib/landing/motion", () => ({
  useMotionMode: () => motion.mode,
}));

// The real scene is three.js in a lazy chunk; a marker stands in for it.
vi.mock("next/dynamic", () => ({
  default: () =>
    function SceneStub({ posters }: { posters: LandingPoster[] }) {
      return <div data-testid="scene" data-count={posters.length} />;
    },
}));

import { LandingScene } from "@/components/landing/landing-scene";

const posters: LandingPoster[] = [
  { key: "movie-1", title: "One", src: "https://image.tmdb.org/t/p/w342/1.jpg" },
  { key: "tv-2", title: "Two", src: "https://image.tmdb.org/t/p/w342/2.jpg" },
];

afterEach(() => {
  cleanup();
  motion.mode = "full";
});

describe("LandingScene", () => {
  it("mounts the 3D scene with the posters in full motion mode", () => {
    render(<LandingScene posters={posters} />);
    expect(screen.getByTestId("scene")).toHaveAttribute("data-count", "2");
  });

  it.each<MotionMode>(["lite", "static"])("renders no scene in %s mode", (mode) => {
    motion.mode = mode;
    render(<LandingScene posters={posters} />);
    expect(screen.queryByTestId("scene")).not.toBeInTheDocument();
  });

  it("renders no scene when there are no posters", () => {
    render(<LandingScene posters={[]} />);
    expect(screen.queryByTestId("scene")).not.toBeInTheDocument();
  });
});
