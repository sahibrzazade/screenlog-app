import { DEMO_DIARY } from "@/components/landing/demo-data";
import {
  DiarySection,
  type DiaryDemoEntry,
} from "@/components/landing/sections/diary";
import type { LandingPoster } from "@/lib/landing/posters";

/** The diary logs the posters after the featured movie and show. */
export const DIARY_FIRST_INDEX = 2;

const daysBefore = (today: Date, days: number) => {
  const date = new Date(today);
  date.setUTCDate(date.getUTCDate() - days);
  return date.toISOString().slice(0, 10);
};

/**
 * The diary chapter's entries: real titles with their TMDB ratings, watched on
 * dates counted back from today. Made-up titles, with no posters or ratings,
 * when there are not enough posters (TMDB failed).
 */
export const diaryEntries = (
  posters: LandingPoster[],
  today: Date = new Date(),
): DiaryDemoEntry[] => {
  const logged = posters.slice(
    DIARY_FIRST_INDEX,
    DIARY_FIRST_INDEX + DEMO_DIARY.entries.length,
  );
  const useReal = logged.length === DEMO_DIARY.entries.length;

  return DEMO_DIARY.entries.map(({ daysAgo, rewatch }, index) => {
    const watchedDate = daysBefore(today, daysAgo);
    const poster = logged[index];
    return useReal
      ? {
          key: poster.key,
          title: poster.title,
          mediaType: poster.mediaType === "tv" ? "show" : "movie",
          year: poster.year,
          rating: poster.rating,
          posterSrc: poster.thumbSrc,
          watchedDate,
          rewatch,
        }
      : {
          key: `demo-diary-${index}`,
          title: DEMO_DIARY.fallbackTitles[index],
          mediaType: "movie",
          year: null,
          rating: null,
          posterSrc: null,
          watchedDate,
          rewatch,
        };
  });
};

/** Waits for the shared poster fetch, then renders the diary chapter. */
export const DiaryLoader = async ({
  posters,
}: {
  posters: Promise<LandingPoster[]>;
}) => <DiarySection entries={diaryEntries(await posters)} />;
