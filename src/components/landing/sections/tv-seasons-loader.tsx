import { DEMO_TV } from "@/components/landing/demo-data";
import { TvSeasonsSection, type SeasonRow } from "@/components/landing/sections/tv-seasons";
import { TV_FEATURED_INDEX } from "@/lib/landing/layouts";
import type { LandingPoster } from "@/lib/landing/posters";
import type { LandingSeason } from "@/lib/landing/seasons";

/** The show the tv chapter features (the one the scene brings forward) and its seasons. */
export const featuredShow = (
  posters: LandingPoster[],
  seasons: SeasonRow[],
): { title: string; year: string | null; rating: number | null; seasons: SeasonRow[] } => {
  const show = posters[TV_FEATURED_INDEX];
  return show?.mediaType === "tv"
    ? { title: show.title, year: show.year, rating: show.rating, seasons }
    : {
        title: DEMO_TV.fallbackTitle,
        year: null,
        rating: DEMO_TV.fallbackRating,
        seasons: DEMO_TV.fallbackSeasons,
      };
};

type TvSeasonsLoaderProps = {
  posters: Promise<LandingPoster[]>;
  seasons: Promise<LandingSeason[]>;
};

/** Waits for the shared TMDB fetches, then renders the tv chapter for the featured show. */
export const TvSeasonsLoader = async ({ posters, seasons }: TvSeasonsLoaderProps) => {
  const [scenePosters, showSeasons] = await Promise.all([posters, seasons]);
  return <TvSeasonsSection {...featuredShow(scenePosters, showSeasons)} />;
};
