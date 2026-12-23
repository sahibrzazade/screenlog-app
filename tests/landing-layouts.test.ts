import { describe, it, expect } from "vitest";
import {
  CAMERA_Z,
  CHAPTER_COUNT,
  POSTER_HEIGHT,
  POSTER_WIDTH,
  TEXT_ZONE_RIGHT,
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
    const BRIGHT = 0.5;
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

    it("gives every chapter but the final CTA a bright featured group", () => {
      layouts.slice(0, -1).forEach((chapter, index) => {
        const bright = chapter.filter((t) => t.opacity >= 1 && inView(t)).length;
        expect(bright, `chapter ${index} has ${bright} bright posters`).toBeGreaterThan(0);
      });
    });

    it("keeps the context around the featured group dim", () => {
      // Log, tv and diary: most posters are context, not the focus.
      [1, 2, 3].forEach((index) => {
        const dim = layouts[index].filter((t) => t.opacity < BRIGHT).length;
        expect(dim, `chapter ${index} has ${dim} dim posters`).toBeGreaterThan(COUNT / 2);
      });
    });

    it("keeps bright posters out of the text zone on the left", () => {
      layouts.forEach((chapter, index) => {
        chapter.forEach((t, poster) => {
          if (t.opacity < BRIGHT) return;
          expect(
            projectedRect(t).left,
            `chapter ${index} poster ${poster} is bright inside the text zone`,
          ).toBeGreaterThanOrEqual(TEXT_ZONE_RIGHT);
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
