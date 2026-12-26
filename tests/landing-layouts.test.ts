import { describe, it, expect } from "vitest";
import {
  CAMERA_Z,
  CHAPTER_COUNT,
  LOG_FEATURED_INDEX,
  TV_FEATURED_INDEX,
  POSTER_HEIGHT,
  POSTER_WIDTH,
  buildLayouts,
  emptyTransform,
  sampleLayouts,
  type PosterTransform,
} from "@/lib/landing/layouts";

const COUNT = 48;
// The featured show's season posters, appended after the scene's posters.
const SEASONS = 5;
const TOTAL = COUNT + SEASONS;
const SEASON_INDICES = Array.from({ length: SEASONS }, (_, i) => COUNT + i);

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
  const layouts = buildLayouts(COUNT, SEASONS);

  it("has a transform for every poster and season in every chapter", () => {
    expect(layouts).toHaveLength(CHAPTER_COUNT);
    layouts.forEach((chapter) => {
      expect(chapter).toHaveLength(TOTAL);
      chapter.forEach((t) => {
        Object.values(t).forEach((value) => expect(Number.isFinite(value)).toBe(true));
        expect(t.opacity).toBeGreaterThanOrEqual(0);
        expect(t.opacity).toBeLessThanOrEqual(1);
        expect(t.z).toBeLessThan(CAMERA_Z);
      });
    });
  });

  it("is the same on every build", () => {
    expect(buildLayouts(COUNT, SEASONS)).toEqual(layouts);
  });

  it("scatters the hero posters without any two overlapping on screen", () => {
    const hero = layouts[0].filter((t) => t.opacity > 0);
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
      const sorted = posters.filter((t) => t.opacity > 0).sort((a, b) => screenX(a) - screenX(b));
      sorted.slice(1).forEach((t, i) => {
        expect(t.opacity, `${label}: brightness drops at x=${screenX(t).toFixed(2)}`)
          .toBeGreaterThanOrEqual(sorted[i].opacity - 1e-9);
      });
    };

    // Log features the movie poster; tv features the show and its seasons.
    const FEATURED: Record<number, number[]> = {
      1: [LOG_FEATURED_INDEX],
      2: [TV_FEATURED_INDEX, ...SEASON_INDICES],
    };
    const split = (chapter: PosterTransform[], index: number) => {
      const featured = FEATURED[index] ?? [];
      return {
        featured: chapter.filter((_, poster) => featured.includes(poster)),
        rest: chapter.filter((_, poster) => !featured.includes(poster)),
      };
    };

    it("lights every formation evenly, apart from the featured posters", () => {
      layouts.forEach((chapter, index) => {
        expectEvenLighting(split(chapter, index).rest, `chapter ${index}`);
      });
    });

    it("makes the featured posters the brightest in the log and tv chapters", () => {
      Object.keys(FEATURED).forEach((key) => {
        const index = Number(key);
        const { featured, rest } = split(layouts[index], index);
        const dimmestFeatured = Math.min(...featured.map((t) => t.opacity));
        const brightestRest = Math.max(...rest.map((t) => t.opacity));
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

  it("brings the featured show to the front in the tv chapter, its seasons fanned out beside it", () => {
    const tv = layouts[2];
    const show = tv[TV_FEATURED_INDEX];
    const crowd = tv.filter((_, poster) => poster !== TV_FEATURED_INDEX && poster < COUNT);
    expect(crowd.every((t) => t.z < show.z)).toBe(true);
    expect(tv[LOG_FEATURED_INDEX].opacity).toBeLessThan(show.opacity);
    SEASON_INDICES.forEach((index) => {
      expect(tv[index].opacity).toBeGreaterThan(0);
      expect(tv[index].x).toBeGreaterThan(show.x);
    });
  });

  it("keeps the seasons hidden behind the show outside the tv chapter", () => {
    layouts.forEach((chapter, index) => {
      if (index === 2) return;
      const show = chapter[TV_FEATURED_INDEX];
      SEASON_INDICES.forEach((season) => {
        expect(chapter[season].opacity, `chapter ${index}`).toBe(0);
        expect(chapter[season].x).toBe(show.x);
        expect(chapter[season].y).toBe(show.y);
        expect(chapter[season].z).toBeLessThan(show.z);
      });
    });
  });

  it("works with fewer posters and seasons than the default", () => {
    buildLayouts(5, 2).forEach((chapter) => expect(chapter).toHaveLength(7));
    buildLayouts(5).forEach((chapter) => expect(chapter).toHaveLength(5));
  });
});

describe("sampleLayouts", () => {
  const layouts = buildLayouts(COUNT, SEASONS);

  it("never keeps two overlapping posters at the same depth (no z-fighting)", () => {
    // Two posters whose depth order flips across a transition pass through
    // each other once, which renders as a clean intersection. Z-fighting is
    // two overlapping posters held at one depth: check every chapter and
    // eight points through every transition for that.
    const depthAt = (index: number, t: number) => sample(layouts, index, t).z;
    for (let chapter = 0; chapter < CHAPTER_COUNT - 1; chapter++) {
      for (let step = 0; step <= 8; step++) {
        const t = chapter + step / 8;
        const posters = Array.from({ length: TOTAL }, (_, index) => sample(layouts, index, t));
        for (let a = 0; a < TOTAL; a++) {
          for (let b = a + 1; b < TOTAL; b++) {
            if (posters[a].opacity === 0 || posters[b].opacity === 0) continue; // not drawn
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
    expect(sample(layouts, 0, 2.05)).toEqual(layouts[2][0]);
    expect(sample(layouts, 0, 2.95)).toEqual(layouts[3][0]);
    expect(sample(layouts, 0, 2.2)).not.toEqual(layouts[2][0]); // already moving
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
