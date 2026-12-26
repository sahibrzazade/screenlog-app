import { LandingScene } from "@/components/landing/landing-scene";
import type { LandingPoster } from "@/lib/landing/posters";
import type { LandingSeason } from "@/lib/landing/seasons";

type SceneLoaderProps = {
  posters: Promise<LandingPoster[]>;
  seasons: Promise<LandingSeason[]>;
};

/** Waits for the shared TMDB fetches; streamed in behind a Suspense boundary. */
export const SceneLoader = async ({ posters, seasons }: SceneLoaderProps) => {
  const [scenePosters, sceneSeasons] = await Promise.all([posters, seasons]);
  return <LandingScene posters={scenePosters} seasons={sceneSeasons} />;
};
