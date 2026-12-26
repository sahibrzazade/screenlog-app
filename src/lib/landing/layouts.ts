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
 * Brightness. A formation (diary rows, list stacks, social rings, the wall)
 * is lit evenly as one shape. Only the log and tv chapters single posters
 * out: those are FEATURED, and the crowd around them is CONTEXT.
 */
const FEATURED = 1;
const FORMATION = 0.85;
const CONTEXT = 0.4;
const WALL = 0.45;

/**
 * Light falls off towards the left, where section copy sits: full from the
 * screen centre rightwards, easing down to LEFT_LIGHT at the far left. A
 * smooth function of screen position, so neighbours never jump in brightness.
 * In z = 0 plane units (a 16:9 viewport spans about -5.9 to 5.9).
 */
const LIGHT_FALLOFF = { dimX: -3.5, fullX: 0 };
const LEFT_LIGHT = 0.2;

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

/**
 * The posters the log and tv chapters bring to the front. The poster list
 * puts a well-rated movie and show here (see selectLandingPosters), because
 * those chapters' cards name them and show their rating.
 */
export const LOG_FEATURED_INDEX = 0;
export const TV_FEATURED_INDEX = 1;

/** Log & rate: the featured movie comes to the front. */
const logLayout = (hero: PosterTransform[]) =>
  hero.map((poster, index) =>
    index === LOG_FEATURED_INDEX
      ? at({ x: 2.7, y: 0.15, z: 3, ry: -0.28, scale: 1.65, opacity: FEATURED })
      : background(poster),
  );

/** TV: the featured show comes forward (its seasons fan out beside it, see withSeasons). */
const tvLayout = (hero: PosterTransform[]) =>
  hero.map((poster, index) =>
    index === TV_FEATURED_INDEX
      ? at({ x: 0.9, y: 0.15, z: 2, ry: -0.15, scale: 1.3, opacity: FEATURED })
      : background(poster),
  );

const TV_CHAPTER = 2;

/** Where season `season` (0-based) of the featured show sits in the tv chapter. */
const seasonSlot = (season: number) =>
  at({
    x: 2.6 + season * 0.85,
    y: 0.1 - season * 0.06,
    z: 1 - season * 0.25,
    ry: -0.2,
    rz: (season - 2) * 0.03,
    scale: 0.8,
    opacity: FEATURED,
  });

/**
 * Appends the featured show's season posters to a chapter's layout. In the
 * tv chapter they fan out beside the show; everywhere else they hide behind
 * it (invisible), so on the way into tv they split off the show's poster.
 */
const withSeasons = (layout: PosterTransform[], chapter: number, seasonCount: number) => [
  ...layout,
  ...Array.from({ length: seasonCount }, (_, season) =>
    chapter === TV_CHAPTER
      ? seasonSlot(season)
      : { ...(layout[TV_FEATURED_INDEX] ?? emptyTransform()), opacity: 0 },
  ),
];

const DIARY_ROWS = 3;

/**
 * Diary: three staggered rows across the screen, like a timeline. Each row
 * is offset so the posters interleave.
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
      opacity: FORMATION,
    });
  });
};

const STACK_SIZE = 6;
const STACK_COLUMNS = 4;
const STACK_ROWS = 2;

/** Lists: eight fanned stacks of six, two rows of four. */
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
      opacity: FORMATION,
    });
  });

const INNER_RING_SHARE = 1 / 3;

/** Social: two concentric rings (a third of the posters on the inner one). */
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
      opacity: FORMATION,
    });
  });
};

const WALL_COLUMNS = 10;

/**
 * Final CTA: a wall of posters filling the screen behind the call to
 * action, kept dim: the CTA itself is the focus.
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
      opacity: WALL,
    });
  });
};

/** Applies the left-hand light falloff to every poster of a layout. */
const lightFromLeft = (layout: PosterTransform[]) =>
  layout.map((poster) => {
    const screenX = poster.x * perspectiveAt(poster.z);
    const k = smoothstep(
      clamp((screenX - LIGHT_FALLOFF.dimX) / (LIGHT_FALLOFF.fullX - LIGHT_FALLOFF.dimX), 0, 1),
    );
    return { ...poster, opacity: poster.opacity * (LEFT_LIGHT + (1 - LEFT_LIGHT) * k) };
  });

// Each poster sits this much further back than the one before it, in every
// chapter. Many layouts put whole rows or rings at one depth; without this,
// two such posters crossing on screen mid-transition would be coplanar and
// z-fight (flicker). Too small to see, large enough for the depth buffer.
const DEPTH_STEP = 0.01;

const separateDepths = (layout: PosterTransform[]) =>
  layout.map((poster, index) => ({ ...poster, z: poster.z - index * DEPTH_STEP }));

/**
 * Every chapter's layout: `layouts[chapter][index]`, for the scene's `count`
 * posters followed by the featured show's `seasonCount` season posters.
 */
export const buildLayouts = (count: number, seasonCount = 0): PosterTransform[][] => {
  const hero = heroLayout(count);
  return [
    hero,
    logLayout(hero),
    tvLayout(hero),
    diaryLayout(count),
    listsLayout(count),
    socialLayout(count),
    wallLayout(count),
  ].map((layout, chapter) =>
    lightFromLeft(separateDepths(withSeasons(layout, chapter, seasonCount))),
  );
};

const smoothstep = (x: number) => x * x * (3 - 2 * x);
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

// Each layout holds still for the first and last 10% of the way to the next,
// so the move itself spreads over most of the scroll and reads unhurried.
const HOLD = 0.1;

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
