/**
 * Demo content for the landing page's feature sections, never real data from
 * the database. Titles come from the day's TMDB posters, so each card matches
 * the poster the scene features. Rule for every section:
 * - a rating shown next to a real title is its TMDB score (starRating), never
 *   a made-up one;
 * - written text (notes, review quotes) stays general: nothing about what a
 *   real title is like, only what any viewer could say about any title.
 */

export const DEMO_LOG = {
  /** Shown only when TMDB fails (there is then no poster scene to match). */
  fallbackTitle: "Northbound",
  fallbackRating: 4.5,
  watchedOn: "12 Dec 2026",
  rewatch: true,
  /** Typed out in the card as the visitor scrolls, as if they wrote it. */
  note: "Finally watched it. Already want to see it again.",
};

/**
 * The diary's entries, newest first: how many days back from today each was
 * watched (so the dates never go stale) and whether it was a rewatch.
 */
export const DEMO_DIARY = {
  entries: [
    { daysAgo: 1, rewatch: false },
    { daysAgo: 1, rewatch: true },
    { daysAgo: 4, rewatch: false },
    { daysAgo: 9, rewatch: false },
    { daysAgo: 16, rewatch: false },
  ],
  /** Shown only when TMDB fails, without posters or ratings. */
  fallbackTitles: [
    "Northbound",
    "Harbor Lights",
    "Paper Moons",
    "The Long Field",
    "Night Shift",
  ],
};

/** A made-up viewer's watchlist, one list (general name) and profile. */
export const DEMO_LISTS = {
  /** Poster slots per list card, as on the real profile (LIST_CARD_POSTERS). */
  postersPerList: 4,
  username: "nightowl",
  lists: [
    { key: "watchlist", title: "Watchlist", count: 24 },
    { key: "weekend", title: "Weekend picks", count: 11 },
  ],
};

/**
 * A made-up activity feed, newest first: how many hours ago each happened
 * (so the times never go stale). Notes and review quotes stay general.
 */
export const DEMO_SOCIAL = {
  items: [
    { kind: "follow", username: "maya", hoursAgo: 2 },
    {
      kind: "log",
      username: "theo",
      hoursAgo: 5,
      text: "Saw it with friends. Worth the trip.",
    },
    {
      kind: "like",
      username: "jun",
      hoursAgo: 26,
      reviewer: "nightowl",
      text: "Better than I remembered.",
      likes: 12,
    },
    { kind: "watchlist", username: "sam", hoursAgo: 75 },
  ] as const,
  /** Shown only when TMDB fails, without posters or ratings. */
  fallbackTitles: ["Paper Moons", "The Long Field", "Night Shift"],
};

/** Made up, shown only when TMDB fails, so its ratings are made up too. */
export const DEMO_TV = {
  fallbackTitle: "Harbor Lights",
  fallbackRating: 4,
  fallbackSeasons: [
    {
      key: "demo-season-1",
      number: 1,
      name: "Season 1",
      episodes: 8,
      rating: 4.5,
    },
    {
      key: "demo-season-2",
      number: 2,
      name: "Season 2",
      episodes: 10,
      rating: 4,
    },
    {
      key: "demo-season-3",
      number: 3,
      name: "Season 3",
      episodes: 10,
      rating: 3,
    },
  ],
};
