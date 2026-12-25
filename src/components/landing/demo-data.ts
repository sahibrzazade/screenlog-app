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

/** Made up, shown only when TMDB fails, so its ratings are made up too. */
export const DEMO_TV = {
  fallbackTitle: "Harbor Lights",
  fallbackRating: 4,
  fallbackSeasons: [
    { key: "demo-season-1", number: 1, name: "Season 1", episodes: 8, rating: 4.5 },
    { key: "demo-season-2", number: 2, name: "Season 2", episodes: 10, rating: 4 },
    { key: "demo-season-3", number: 3, name: "Season 3", episodes: 10, rating: 3 },
  ],
};
