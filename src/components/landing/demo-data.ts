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
