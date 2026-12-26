import { DEMO_SOCIAL } from "@/components/landing/demo-data";
import {
  SocialSection,
  type SocialItem,
} from "@/components/landing/sections/social";
import { formatRelativeTime } from "@/lib/date";
import type { LandingPoster } from "@/lib/landing/posters";

/** The feed's titles are the posters after the lists' (indices 7–14). */
export const SOCIAL_FIRST_INDEX = 15;

const HOUR = 60 * 60 * 1000;

/**
 * The social chapter's demo feed: made-up people acting on real titles, with
 * TMDB ratings, at times counted back from now. Made-up titles, without
 * posters or ratings, when there are not enough posters (TMDB failed). Times
 * are formatted here, on the server, so the client renders the same text.
 */
export const socialFeed = (
  posters: LandingPoster[],
  now: Date = new Date(),
): SocialItem[] => {
  const titled = DEMO_SOCIAL.items.filter(
    (item) => item.kind !== "follow",
  ).length;
  const real = posters.slice(SOCIAL_FIRST_INDEX, SOCIAL_FIRST_INDEX + titled);
  const useReal = real.length === titled;
  let titleIndex = 0;

  return DEMO_SOCIAL.items.map((item, index) => {
    const timeAgo = formatRelativeTime(
      new Date(now.getTime() - item.hoursAgo * HOUR).toISOString(),
      now,
    );
    const base = { key: `social-${index}`, username: item.username, timeAgo };
    if (item.kind === "follow") return { ...base, kind: "follow" };

    const poster = useReal ? real[titleIndex] : null;
    const title = poster?.title ?? DEMO_SOCIAL.fallbackTitles[titleIndex];
    titleIndex += 1;
    const titledBase = { ...base, title, posterSrc: poster?.thumbSrc ?? null };

    if (item.kind === "log") {
      return {
        ...titledBase,
        kind: "log",
        rating: poster?.rating ?? null,
        text: item.text,
      };
    }
    if (item.kind === "like") {
      return {
        ...titledBase,
        kind: "like",
        reviewer: item.reviewer,
        text: item.text,
        likes: item.likes,
      };
    }
    return { ...titledBase, kind: "watchlist" };
  });
};

/** Waits for the shared poster fetch, then renders the social chapter. */
export const SocialLoader = async ({
  posters,
}: {
  posters: Promise<LandingPoster[]>;
}) => <SocialSection items={socialFeed(await posters)} />;
