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
  {
    key: "movie-1",
    id: 1,
    mediaType: "movie",
    title: "One",
    year: "2024",
    rating: 4,
    src: "https://image.tmdb.org/t/p/w342/1.jpg",
    thumbSrc: "https://image.tmdb.org/t/p/w154/1.jpg",
    cardSrc: "https://image.tmdb.org/t/p/w185/1.jpg",
  },
  {
    key: "tv-2",
    id: 2,
    mediaType: "tv",
    title: "Two",
    year: null,
    rating: null,
    src: "https://image.tmdb.org/t/p/w342/2.jpg",
    thumbSrc: "https://image.tmdb.org/t/p/w154/2.jpg",
    cardSrc: "https://image.tmdb.org/t/p/w185/2.jpg",
  },
];

afterEach(() => {
  cleanup();
  motion.mode = "full";
});

describe("LandingScene", () => {
  it("mounts the 3D scene with the posters in full motion mode", () => {
    render(<LandingScene posters={posters} seasons={[]} />);
    expect(screen.getByTestId("scene")).toHaveAttribute("data-count", "2");
  });

  it("shows no static collage in full motion mode", () => {
    const { container } = render(<LandingScene posters={posters} seasons={[]} />);
    expect(container.querySelectorAll("img")).toHaveLength(0);
  });

  it.each<MotionMode>(["lite", "static"])(
    "shows a static collage of poster thumbnails instead of the scene in %s mode",
    (mode) => {
      motion.mode = mode;
      const { container } = render(<LandingScene posters={posters} seasons={[]} />);
      expect(screen.queryByTestId("scene")).not.toBeInTheDocument();

      // next/image may wrap the URL (/_next/image?url=…), so decode before checking.
      const sources = [...container.querySelectorAll("img")].map((img) =>
        decodeURIComponent(img.getAttribute("src") ?? ""),
      );
      expect(sources.length).toBeGreaterThan(posters.length); // tiled to fill tall screens
      expect(sources.every((src) => src.includes("/w154/"))).toBe(true);
    },
  );

  it.each<MotionMode>(["full", "static"])("renders nothing in %s mode when there are no posters", (mode) => {
    motion.mode = mode;
    const { container } = render(<LandingScene posters={[]} seasons={[]} />);
    expect(container).toBeEmptyDOMElement();
  });
});
