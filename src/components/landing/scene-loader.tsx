import { LandingScene } from "@/components/landing/landing-scene";
import type { LandingPoster } from "@/lib/landing/posters";

/** Waits for the shared poster fetch; streamed in behind a Suspense boundary. */
export const SceneLoader = async ({ posters }: { posters: Promise<LandingPoster[]> }) => (
  <LandingScene posters={await posters} />
);
