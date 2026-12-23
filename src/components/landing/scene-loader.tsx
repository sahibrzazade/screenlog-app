import { LandingScene } from "@/components/landing/landing-scene";
import { getLandingPosters } from "@/lib/landing/posters";

/** Fetches the posters on the server; streamed in behind a Suspense boundary. */
export const SceneLoader = async () => {
  const posters = await getLandingPosters();
  return <LandingScene posters={posters} />;
};
