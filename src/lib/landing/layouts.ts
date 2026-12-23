/**
 * Poster Cloud layouts: where each poster sits in every landing chapter.
 * Pure functions (no three.js), so they are cheap to test. The scene moves
 * every poster between the layouts of the two chapters around the current
 * scroll progress.
 *
 * Units are three.js world units. The camera sits at z = CAMERA_Z looking
 * down -z with a 45° vertical field of view.
 */

export type PosterTransform = {
  x: number;
  y: number;
  z: number;
  rx: number;
  ry: number;
  rz: number;
  scale: number;
  opacity: number;
};

export const CAMERA_Z = 8;
export const CAMERA_FOV = 45;
export const POSTER_WIDTH = 1;
export const POSTER_HEIGHT = 1.5;

/** Hero, log, tv, diary, lists, social, final CTA. */
export const CHAPTER_COUNT = 7;

/**
 * Visual hierarchy: in each chapter the posters that illustrate it are
 * FEATURED (full opacity); the rest stay on screen as dim CONTEXT so the
 * scene never empties without competing with the copy.
 */
const FEATURED = 1;
const CONTEXT = 0.3;
/** Cap for any poster reaching into the text zone, featured or not. */
const IN_TEXT_ZONE = 0.2;

/**
 * Right edge of the text zone, in z = 0 plane units: the left 40% of a 16:9
 * viewport, where section copy sits. Posters there are kept dim.
 */
export const TEXT_ZONE_RIGHT = -1.2;

export const emptyTransform = (): PosterTransform => ({
  x: 0,
  y: 0,
  z: 0,
  rx: 0,
  ry: 0,
  rz: 0,
  scale: 1,
  opacity: 1,
});

const at = (values: Partial<PosterTransform>): PosterTransform => ({
  ...emptyTransform(),
  ...values,
});

/** Small seeded PRNG so the layouts are identical on every visit. */
const seededRandom = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

/** Screen-to-world factor: a point at depth z drawn at `perspective` scale. */
const perspectiveAt = (z: number) => CAMERA_Z / (CAMERA_Z - z);

// Hero area in z = 0 plane units (what the camera sees there), weighted to
// the right of the left-aligned hero copy.
const HERO_AREA = { left: -4.5, right: 6.5, top: 3.3, bottom: -3.3 };
const HERO_COLUMNS = 8;
const HERO_DEPTH = { near: -4, far: -10 };
// Room kept free around each poster inside its cell, for rotation and float.
const HERO_CELL_FILL = 1.08;

/**
 * Hero: a scattered cloud with no two posters overlapping on screen. Each
 * poster gets its own cell of a jittered grid (cells handed out in a seeded
 * shuffle), a random depth, and a random offset that keeps it inside the
 * cell once projected.
 */
const heroLayout = (count: number): PosterTransform[] => {
  const random = seededRandom(7);
  const rows = Math.max(1, Math.ceil(count / HERO_COLUMNS));
  const cellWidth = (HERO_AREA.right - HERO_AREA.left) / HERO_COLUMNS;
  const cellHeight = (HERO_AREA.top - HERO_AREA.bottom) / rows;

  const cells = Array.from({ length: rows * HERO_COLUMNS }, (_, cell) => cell);
  for (let i = cells.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [cells[i], cells[j]] = [cells[j], cells[i]];
  }

  return Array.from({ length: count }, (_, index) => {
    const cell = cells[index];
    const column = cell % HERO_COLUMNS;
    const row = Math.floor(cell / HERO_COLUMNS);

    const z = HERO_DEPTH.near - random() * (HERO_DEPTH.near - HERO_DEPTH.far);
    const perspective = perspectiveAt(z);
    const slackX = Math.max(0, (cellWidth - POSTER_WIDTH * perspective * HERO_CELL_FILL) / 2);
    const slackY = Math.max(0, (cellHeight - POSTER_HEIGHT * perspective * HERO_CELL_FILL) / 2);

    const screenX = HERO_AREA.left + (column + 0.5) * cellWidth + (random() * 2 - 1) * slackX;
    const screenY = HERO_AREA.top - (row + 0.5) * cellHeight + (random() * 2 - 1) * slackY;

    return at({
      x: screenX / perspective,
      y: screenY / perspective,
      z,
      ry: (random() - 0.5) * 0.6,
      rz: (random() - 0.5) * 0.08,
    });
  });
};

/**
 * Everything except the featured poster(s): the hero cloud eases back and
 * out a little and dims to context, staying on screen around the feature.
 */
const background = (hero: PosterTransform) =>
  at({ x: hero.x * 1.15, y: hero.y * 1.1, z: hero.z - 3, ry: hero.ry, rz: hero.rz, opacity: CONTEXT });

/** Log & rate: the first poster comes to the front. */
const logLayout = (hero: PosterTransform[]) =>
  hero.map((poster, index) =>
    index === 0 ? at({ x: 2.7, y: 0.15, z: 3, ry: -0.28, scale: 1.65 }) : background(poster),
  );

const SEASON_COUNT = 5;

/** TV: the featured poster moves aside and five "seasons" fan out beside it. */
const tvLayout = (hero: PosterTransform[]) =>
  hero.map((poster, index) => {
    if (index === 0) return at({ x: 0.9, y: 0.15, z: 2, ry: -0.15, scale: 1.3 });
    if (index <= SEASON_COUNT) {
      const season = index - 1;
      return at({
        x: 2.6 + season * 0.85,
        y: 0.1 - season * 0.06,
        z: 1 - season * 0.25,
        ry: -0.2,
        rz: (season - 2) * 0.03,
        scale: 0.8,
      });
    }
    return background(poster);
  });

const DIARY_ROWS = 3;

/**
 * Diary: three staggered rows across the screen, like a timeline. The
 * middle row is brightest; each row is offset so the posters interleave.
 */
const diaryLayout = (count: number) => {
  const columns = Math.ceil(count / DIARY_ROWS);
  return Array.from({ length: count }, (_, index) => {
    const row = index % DIARY_ROWS;
    const column = Math.floor(index / DIARY_ROWS);
    return at({
      x: (column - (columns - 1) / 2) * 1.15 + 1.5 + (row - 1) * 0.4,
      y: (1 - row) * 1.75 + Math.sin(index * 0.9) * 0.06,
      z: -3.5,
      opacity: row === 1 ? FEATURED : CONTEXT,
    });
  });
};

const STACK_SIZE = 6;
const STACK_COLUMNS = 4;
const STACK_ROWS = 2;

// Brightness by position in a stack, front card first.
const STACK_OPACITY = [FEATURED, 0.7, CONTEXT + 0.05];

/**
 * Lists: eight fanned stacks of six, two rows of four. The front cards are
 * bright and the ones behind fade back.
 */
const listsLayout = (count: number) =>
  Array.from({ length: count }, (_, index) => {
    const stack = index % (STACK_COLUMNS * STACK_ROWS);
    const depthInStack = Math.floor(index / (STACK_COLUMNS * STACK_ROWS)) % STACK_SIZE;
    const centreX = -0.4 + (stack % STACK_COLUMNS) * 2.3;
    const centreY = stack < STACK_COLUMNS ? 1.5 : -1.5;
    const offset = depthInStack - (STACK_SIZE - 1) / 2;
    return at({
      x: centreX + offset * 0.16,
      y: centreY,
      z: -1.6 - depthInStack * 0.04,
      rz: offset * 0.07,
      scale: 0.82,
      opacity: STACK_OPACITY[Math.min(depthInStack, STACK_OPACITY.length - 1)],
    });
  });

const INNER_RING_SHARE = 1 / 3;

/**
 * Social: two concentric rings (a third of the posters on the inner one).
 * The inner ring is the feature; the outer ring is context.
 */
const socialLayout = (count: number) => {
  const inner = Math.round(count * INNER_RING_SHARE);
  return Array.from({ length: count }, (_, index) => {
    const onInner = index < inner;
    const ringIndex = onInner ? index : index - inner;
    const ringSize = onInner ? inner : count - inner;
    const angle = (ringIndex / ringSize) * Math.PI * 2 + (onInner ? 0 : 0.2);
    const radius = onInner ? { x: 3, y: 1.9 } : { x: 5.4, y: 3.3 };
    return at({
      x: 2.4 + Math.cos(angle) * radius.x,
      y: Math.sin(angle) * radius.y,
      z: onInner ? -3 : -4.5,
      rz: Math.cos(angle) * 0.15,
      scale: onInner ? 0.75 : 0.7,
      opacity: onInner ? FEATURED : CONTEXT,
    });
  });
};

const WALL_COLUMNS = 10;

/**
 * Final CTA: a wall of posters filling the screen behind the call to
 * action, all context: the CTA itself is the focus.
 */
const wallLayout = (count: number) => {
  const rows = Math.ceil(count / WALL_COLUMNS);
  return Array.from({ length: count }, (_, index) => {
    const column = index % WALL_COLUMNS;
    const row = Math.floor(index / WALL_COLUMNS);
    return at({
      x: (column - (WALL_COLUMNS - 1) / 2) * 1.15,
      y: ((rows - 1) / 2 - row) * 1.68,
      z: -2.5,
      opacity: CONTEXT,
    });
  });
};

/** Dims any poster whose on-screen rectangle reaches into the text zone. */
const protectTextZone = (layout: PosterTransform[]) =>
  layout.map((poster) => {
    const perspective = perspectiveAt(poster.z);
    const left = (poster.x - (POSTER_WIDTH * poster.scale) / 2) * perspective;
    return left < TEXT_ZONE_RIGHT
      ? { ...poster, opacity: Math.min(poster.opacity, IN_TEXT_ZONE) }
      : poster;
  });

/** Every chapter's layout: `layouts[chapter][posterIndex]`. */
export const buildLayouts = (count: number): PosterTransform[][] => {
  const hero = heroLayout(count);
  return [
    hero,
    logLayout(hero),
    tvLayout(hero),
    diaryLayout(count),
    listsLayout(count),
    socialLayout(count),
    wallLayout(count),
  ].map(protectTextZone);
};

const smoothstep = (x: number) => x * x * (3 - 2 * x);
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

// Each layout holds still for the first and last 20% of the way to the next.
const HOLD = 0.2;

/**
 * Writes poster `index`'s transform at chapter progress `t` (0 = hero,
 * CHAPTER_COUNT - 1 = final CTA) into `out`, which it returns. Writing into
 * a reused object keeps the render loop allocation-free.
 */
export const sampleLayouts = (
  layouts: PosterTransform[][],
  index: number,
  t: number,
  out: PosterTransform,
): PosterTransform => {
  const last = layouts.length - 1;
  const progress = clamp(t, 0, last);
  const chapter = Math.min(Math.floor(progress), last - 1);
  const from = layouts[chapter][index];
  const to = layouts[chapter + 1][index];
  const k = smoothstep(clamp((progress - chapter - HOLD) / (1 - 2 * HOLD), 0, 1));

  const source = k === 0 ? from : k === 1 ? to : null;
  for (const key of Object.keys(out) as (keyof PosterTransform)[]) {
    out[key] = source ? source[key] : from[key] + (to[key] - from[key]) * k;
  }
  return out;
};
