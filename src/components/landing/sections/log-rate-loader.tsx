import { DEMO_LOG } from "@/components/landing/demo-data";
import { LogRateSection } from "@/components/landing/sections/log-rate";
import { LOG_FEATURED_INDEX } from "@/lib/landing/layouts";
import type { LandingPoster } from "@/lib/landing/posters";

/** The title the log chapter features: the poster the scene brings to the front. */
export const featuredTitle = (posters: LandingPoster[]) => {
  const featured = posters[LOG_FEATURED_INDEX];
  return featured?.title
    ? { title: featured.title, year: featured.year, rating: featured.rating }
    : { title: DEMO_LOG.fallbackTitle, year: null, rating: DEMO_LOG.fallbackRating };
};

/** Waits for the shared poster fetch, then renders the log chapter for its featured title. */
export const LogRateLoader = async ({ posters }: { posters: Promise<LandingPoster[]> }) => (
  <LogRateSection {...featuredTitle(await posters)} />
);
