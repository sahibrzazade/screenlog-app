import { Suspense } from "react";
import { Hero } from "@/components/landing/hero";
import { SceneLoader } from "@/components/landing/scene-loader";
import { LogRateSection } from "@/components/landing/sections/log-rate";
import { LogRateLoader, featuredTitle } from "@/components/landing/sections/log-rate-loader";
import { TvSeasonsSection } from "@/components/landing/sections/tv-seasons";
import { CHAPTER_SECTION } from "@/components/landing/sections/chapter";
import { DiarySection } from "@/components/landing/sections/diary";
import { DiaryLoader, diaryEntries } from "@/components/landing/sections/diary-loader";
import { ListsSection } from "@/components/landing/sections/lists";
import { ListsLoader, listsDemo } from "@/components/landing/sections/lists-loader";
import { SocialSection } from "@/components/landing/sections/social";
import { SocialLoader, socialFeed } from "@/components/landing/sections/social-loader";
import { TvSeasonsLoader, featuredShow } from "@/components/landing/sections/tv-seasons-loader";
import { TV_FEATURED_INDEX } from "@/lib/landing/layouts";
import { getLandingPosters } from "@/lib/landing/posters";
import { getLandingSeasons } from "@/lib/landing/seasons";

// Each section carries `data-chapter`, which moves the poster scene to that
// chapter's layout (see src/lib/landing/layouts.ts).

// TEMPORARY until their sections land: empty, screen-tall placeholders for
// the remaining chapters so the scroll choreography can be checked locally.
// Never rendered in production, where they would only be blank space.
const PLACEHOLDER_CHAPTERS = [
  { id: "start", chapter: 6 },
] as const;
const SHOW_CHAPTER_PLACEHOLDERS = process.env.NODE_ENV !== "production";

/** Marketing page shown to signed-out visitors at `/`. */
export const Landing = () => {
  // TMDB fetches shared by the scene and the sections that name its posters.
  // Each waits behind its own Suspense boundary (its fallback is the section's
  // made-up version), so the hero never waits on TMDB.
  const posters = getLandingPosters();
  const seasons = posters.then((list) => getLandingSeasons(list[TV_FEATURED_INDEX]));

  return (
    <main>
      <Suspense fallback={null}>
        <SceneLoader posters={posters} seasons={seasons} />
      </Suspense>
      <Hero />
      <Suspense fallback={<LogRateSection {...featuredTitle([])} />}>
        <LogRateLoader posters={posters} />
      </Suspense>
      <Suspense fallback={<TvSeasonsSection {...featuredShow([], [])} />}>
        <TvSeasonsLoader posters={posters} seasons={seasons} />
      </Suspense>
      <Suspense fallback={<DiarySection entries={diaryEntries([])} />}>
        <DiaryLoader posters={posters} />
      </Suspense>
      <Suspense fallback={<ListsSection {...listsDemo([])} />}>
        <ListsLoader posters={posters} />
      </Suspense>
      <Suspense fallback={<SocialSection items={socialFeed([])} />}>
        <SocialLoader posters={posters} />
      </Suspense>
      {SHOW_CHAPTER_PLACEHOLDERS &&
        PLACEHOLDER_CHAPTERS.map(({ id, chapter }) => (
          <section key={id} id={id} data-chapter={chapter} className={CHAPTER_SECTION} />
        ))}
    </main>
  );
};
