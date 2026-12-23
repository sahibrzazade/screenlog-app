import { Suspense } from "react";
import { Hero } from "@/components/landing/hero";
import { SceneLoader } from "@/components/landing/scene-loader";

// Chapters after the hero, in scroll order. Each `data-chapter` section moves
// the poster scene to that chapter's layout (see src/lib/landing/layouts.ts).
const CHAPTERS = ["log", "tv", "diary", "lists", "social", "start"] as const;

// TEMPORARY until the feature sections land: empty, screen-tall placeholders
// so the scroll choreography can be checked locally. Never rendered in
// production, where they would only be blank space.
const SHOW_CHAPTER_PLACEHOLDERS = process.env.NODE_ENV !== "production";

/** Marketing page shown to signed-out visitors at `/`. */
export const Landing = () => (
  <main>
    {/* Posters stream in after the hero; the page never waits on TMDB. */}
    <Suspense fallback={null}>
      <SceneLoader />
    </Suspense>
    <Hero />
    {SHOW_CHAPTER_PLACEHOLDERS &&
      CHAPTERS.map((id, index) => (
        <section key={id} id={id} data-chapter={index + 1} className="min-h-[75vh]" />
      ))}
  </main>
);
