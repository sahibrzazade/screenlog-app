import "@testing-library/jest-dom/vitest";
import { describe, it, expect, afterEach } from "vitest";
import { render, cleanup } from "@testing-library/react";
import { AuthPosterGrid } from "@/components/auth-poster-grid";

afterEach(() => {
  cleanup();
});

describe("AuthPosterGrid", () => {
  it("loads its decorative posters at low priority, after the page's real content", () => {
    // In-viewport images default to high priority, which holds back the
    // headline's paint (LCP) on slow phones.
    const { container } = render(
      <AuthPosterGrid
        posterPaths={[
          "https://image.tmdb.org/t/p/w154/a.jpg",
          "https://image.tmdb.org/t/p/w154/b.jpg",
        ]}
      />,
    );
    const images = container.querySelectorAll("img");
    expect(images).toHaveLength(2);
    images.forEach((image) => {
      expect(image).toHaveAttribute("fetchpriority", "low");
      expect(image).toHaveAttribute("alt", "");
    });
  });
});
