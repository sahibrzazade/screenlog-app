import { Suspense } from "react";
import { Hero } from "@/components/landing/hero";
import { SceneLoader } from "@/components/landing/scene-loader";

/** Marketing page shown to signed-out visitors at `/`. */
export const Landing = () => (
  <main>
    {/* Posters stream in after the hero; the page never waits on TMDB. */}
    <Suspense fallback={null}>
      <SceneLoader />
    </Suspense>
    <Hero />
  </main>
);
