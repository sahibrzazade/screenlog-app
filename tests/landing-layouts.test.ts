import { describe, it, expect } from "vitest";
import {
  CAMERA_Z,
  CHAPTER_COUNT,
  POSTER_HEIGHT,
  POSTER_WIDTH,
  buildLayouts,
  emptyTransform,
  sampleLayouts,
  type PosterTransform,
} from "@/lib/landing/layouts";

const COUNT = 48;

/** The poster's rectangle as seen by the camera, in z = 0 plane units. */
const projectedRect = (t: PosterTransform) => {
  const perspective = CAMERA_Z / (CAMERA_Z - t.z);
  const halfW = (POSTER_WIDTH * t.scale * perspective) / 2;
  const halfH = (POSTER_HEIGHT * t.scale * perspective) / 2;
  const x = t.x * perspective;
  const y = t.y * perspective;
  return { left: x - halfW, right: x + halfW, bottom: y - halfH, top: y + halfH };
};

const overlaps = (a: PosterTransform, b: PosterTransform) => {
  const ra = projectedRect(a);
  const rb = projectedRect(b);
  return ra.left < rb.right && rb.left < ra.right && ra.bottom < rb.top && rb.bottom < ra.top;
};

const sample = (layouts: PosterTransform[][], index: number, t: number) =>
  sampleLayouts(layouts, index, t, emptyTransform());

describe("buildLayouts", () => {
  const layouts = buildLayouts(COUNT);

  it("has a transform for every poster in every chapter", () => {
    expect(layouts).toHaveLength(CHAPTER_COUNT);
    layouts.forEach((chapter) => {
      expect(chapter).toHaveLength(COUNT);
      chapter.forEach((t) => {
        Object.values(t).forEach((value) => expect(Number.isFinite(value)).toBe(true));
        expect(t.opacity).toBeGreaterThanOrEqual(0);
        expect(t.opacity).toBeLessThanOrEqual(1);
        expect(t.z).toBeLessThan(CAMERA_Z);
      });
    });
  });

  it("is the same on every build", () => {
    expect(buildLayouts(COUNT)).toEqual(layouts);
  });

  it("scatters the hero posters without any two overlapping on screen", () => {
    const hero = layouts[0];
    for (let a = 0; a < hero.length; a++) {
      for (let b = a + 1; b < hero.length; b++) {
        expect(overlaps(hero[a], hero[b]), `posters ${a} and ${b} overlap`).toBe(false);
      }
    }
  });

  describe("visual hierarchy", () => {
    // What a 16:9 viewport shows at the z = 0 plane with a 45° vertical FOV.
    const halfHeight = CAMERA_Z * Math.tan((22.5 * Math.PI) / 180);
    const halfWidth = halfHeight * (16 / 9);
    // Posters centred left of this (z = 0 plane units) sit under the copy.
    const TEXT_ZONE_DIM_X = -2.5;
    const inView = (t: PosterTransform) => {
      const perspective = CAMERA_Z / (CAMERA_Z - t.z);
      return (
        Math.abs(t.x * perspective) <= halfWidth && Math.abs(t.y * perspective) <= halfHeight
      );
    };

    it("never empties the screen: at least 30 posters in view in every chapter", () => {
      layouts.forEach((chapter, index) => {
        const count = chapter.filter((t) => t.opacity >= 0.2 && inView(t)).length;
        expect(count, `chapter ${index} shows ${count} posters`).toBeGreaterThanOrEqual(30);
      });
    });

    const screenX = (t: PosterTransform) => t.x * (CAMERA_Z / (CAMERA_Z - t.z));

    /** Brightness may only rise from left to right, never vary poster by poster. */
    const expectEvenLighting = (posters: PosterTransform[], label: string) => {
      const sorted = [...posters].sort((a, b) => screenX(a) - screenX(b));
      sorted.slice(1).forEach((t, i) => {
        expect(t.opacity, `${label}: brightness drops at x=${screenX(t).toFixed(2)}`)
          .toBeGreaterThanOrEqual(sorted[i].opacity - 1e-9);
      });
    };

    // Log features poster 0; tv features poster 0 and its five seasons.
    const FEATURED_COUNT = { 1: 1, 2: 6 } as const;

    it("lights every formation evenly, apart from the featured posters", () => {
      layouts.forEach((chapter, index) => {
        const featured = FEATURED_COUNT[index as keyof typeof FEATURED_COUNT] ?? 0;
        expectEvenLighting(chapter.slice(featured), `chapter ${index}`);
      });
    });

    it("makes the featured posters the brightest in the log and tv chapters", () => {
      Object.entries(FEATURED_COUNT).forEach(([index, featured]) => {
        const chapter = layouts[Number(index)];
        const dimmestFeatured = Math.min(...chapter.slice(0, featured).map((t) => t.opacity));
        const brightestRest = Math.max(...chapter.slice(featured).map((t) => t.opacity));
        expect(dimmestFeatured, `chapter ${index}`).toBeGreaterThan(brightestRest);
      });
    });

    it("keeps posters centred in the text zone on the left dim", () => {
      layouts.forEach((chapter, index) => {
        chapter.forEach((t, poster) => {
          if (screenX(t) >= TEXT_ZONE_DIM_X) return;
          expect(t.opacity, `chapter ${index} poster ${poster}`).toBeLessThanOrEqual(0.4);
        });
      });
    });
  });

  it("brings the first poster to the front in the log chapter", () => {
    const log = layouts[1];
    const others = log.slice(1);
    expect(others.every((t) => t.z < log[0].z)).toBe(true);
    expect(others.every((t) => t.opacity < log[0].opacity)).toBe(true);
  });

  it("works with fewer posters than the default", () => {
    const small = buildLayouts(5);
    small.forEach((chapter) => expect(chapter).toHaveLength(5));
  });
});

describe("sampleLayouts", () => {
  const layouts = buildLayouts(COUNT);

  it("never keeps two overlapping posters at the same depth (no z-fighting)", () => {
    // Two posters whose depth order flips across a transition pass through
    // each other once, which renders as a clean intersection. Z-fighting is
    // two overlapping posters held at one depth: check every chapter and
    // eight points through every transition for that.
    const depthAt = (index: number, t: number) => sample(layouts, index, t).z;
    for (let chapter = 0; chapter < CHAPTER_COUNT - 1; chapter++) {
      for (let step = 0; step <= 8; step++) {
        const t = chapter + step / 8;
        const posters = Array.from({ length: COUNT }, (_, index) => sample(layouts, index, t));
        for (let a = 0; a < COUNT; a++) {
          for (let b = a + 1; b < COUNT; b++) {
            if (!overlaps(posters[a], posters[b])) continue;
            const before = depthAt(a, chapter) - depthAt(b, chapter);
            const after = depthAt(a, chapter + 1) - depthAt(b, chapter + 1);
            if (before * after < 0) continue; // passes through: a clean crossing
            expect(
              Math.abs(posters[a].z - posters[b].z),
              `posters ${a} and ${b} share a depth at t=${t}`,
            ).toBeGreaterThan(0.005);
          }
        }
      }
    }
  });

  it("returns each chapter's layout exactly at its integer progress", () => {
    for (let chapter = 0; chapter < CHAPTER_COUNT; chapter++) {
      expect(sample(layouts, 3, chapter)).toEqual(layouts[chapter][3]);
    }
  });

  it("holds a layout still for a moment either side of its chapter", () => {
    expect(sample(layouts, 0, 2.1)).toEqual(layouts[2][0]);
    expect(sample(layouts, 0, 2.9)).toEqual(layouts[3][0]);
  });

  it("is between two layouts halfway through a transition", () => {
    const mid = sample(layouts, 0, 1.5);
    const from = layouts[1][0];
    const to = layouts[2][0];
    expect(mid.x).toBeCloseTo((from.x + to.x) / 2);
    expect(mid.z).toBeCloseTo((from.z + to.z) / 2);
  });

  it("clamps progress outside the page", () => {
    expect(sample(layouts, 7, -1)).toEqual(layouts[0][7]);
    expect(sample(layouts, 7, 99)).toEqual(layouts[CHAPTER_COUNT - 1][7]);
  });
});
