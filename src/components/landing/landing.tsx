import { Suspense } from "react";
import { Hero } from "@/components/landing/hero";
import { SceneLoader } from "@/components/landing/scene-loader";
import { LogRateSection } from "@/components/landing/sections/log-rate";
import { LogRateLoader, featuredTitle } from "@/components/landing/sections/log-rate-loader";
import { getLandingPosters } from "@/lib/landing/posters";

// Each section carries `data-chapter`, which moves the poster scene to that
// chapter's layout (see src/lib/landing/layouts.ts).

// TEMPORARY until their sections land: empty, screen-tall placeholders for
// the remaining chapters so the scroll choreography can be checked locally.
// Never rendered in production, where they would only be blank space.
const PLACEHOLDER_CHAPTERS = [
  { id: "tv", chapter: 2 },
  { id: "diary", chapter: 3 },
  { id: "lists", chapter: 4 },
  { id: "social", chapter: 5 },
  { id: "start", chapter: 6 },
] as const;
const SHOW_CHAPTER_PLACEHOLDERS = process.env.NODE_ENV !== "production";

/** Marketing page shown to signed-out visitors at `/`. */
export const Landing = () => {
  // One fetch shared by the scene and the sections that name its posters.
  // Each waits behind its own Suspense boundary, so the hero never waits on TMDB.
  const posters = getLandingPosters();

  return (
    <main>
      <Suspense fallback={null}>
        <SceneLoader posters={posters} />
      </Suspense>
      <Hero />
      <Suspense fallback={<LogRateSection {...featuredTitle([])} />}>
        <LogRateLoader posters={posters} />
      </Suspense>
      {SHOW_CHAPTER_PLACEHOLDERS &&
        PLACEHOLDER_CHAPTERS.map(({ id, chapter }) => (
          <section key={id} id={id} data-chapter={chapter} className="min-h-[75vh]" />
        ))}
    </main>
  );
};
