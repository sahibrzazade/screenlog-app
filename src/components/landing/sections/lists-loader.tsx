import { DEMO_LISTS } from "@/components/landing/demo-data";
// Only the component and a type come from the "use client" module: a value
// imported from it into this server module would be a client reference, not
// the value (shared constants live in demo-data.ts instead).
import {
  ListsSection,
  type ListsSectionProps,
} from "@/components/landing/sections/lists";
import type { LandingPoster } from "@/lib/landing/posters";

const { postersPerList } = DEMO_LISTS;

/** The lists show the posters after the diary's (indices 2–6). */
export const LISTS_FIRST_INDEX = 7;

const TOP_MOVIES = 4;

/**
 * The lists chapter's cards: the made-up viewer's watchlist and list filled
 * with real posters, and their profile's top movies, which (being a "these
 * are great" pick) are the best-rated movies by TMDB score. Cards keep their
 * empty poster tiles when there are no posters (TMDB failed).
 */
export const listsDemo = (posters: LandingPoster[]): ListsSectionProps => ({
  username: DEMO_LISTS.username,
  lists: DEMO_LISTS.lists.map((list, index) => {
    const start = LISTS_FIRST_INDEX + index * postersPerList;
    return {
      ...list,
      posters: posters
        .slice(start, start + postersPerList)
        .map((poster) => poster.thumbSrc),
    };
  }),
  topMovies: posters
    .filter((poster) => poster.mediaType === "movie" && poster.rating !== null)
    // Stable sort: equal ratings keep their popularity order.
    .toSorted((a, b) => (b.rating ?? 0) - (a.rating ?? 0))
    .slice(0, TOP_MOVIES)
    .map(({ key, title, cardSrc }) => ({ key, title, src: cardSrc })),
});

/** Waits for the shared poster fetch, then renders the lists chapter. */
export const ListsLoader = async ({
  posters,
}: {
  posters: Promise<LandingPoster[]>;
}) => <ListsSection {...listsDemo(await posters)} />;
