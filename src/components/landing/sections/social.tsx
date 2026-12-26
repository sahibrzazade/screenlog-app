"use client";

import { useRef, type ReactNode } from "react";
import Image from "next/image";
import { Heart } from "lucide-react";
import { RatingStars } from "@/components/rating-stars";
import {
  CARD_SCROLL,
  CHAPTER_SECTION,
  CHAPTER_STAGE,
} from "@/components/landing/sections/chapter";
import { useSectionMotion } from "@/components/landing/sections/use-section-motion";
import { gsap } from "@/lib/landing/gsap";

type FeedBase = { key: string; username: string; timeAgo: string };
type Titled = FeedBase & { title: string; posterSrc: string | null };

/** One row of the demo feed, shaped like the real activity feed's items. */
export type SocialItem =
  | (FeedBase & { kind: "follow" })
  | (Titled & { kind: "log"; rating: number | null; text: string })
  | (Titled & { kind: "like"; reviewer: string; text: string; likes: number })
  | (Titled & { kind: "watchlist" });

const strong = (text: string) => (
  <span className="font-medium text-foreground">{text}</span>
);

/** Avatar stand-in: the made-up people have no photos. */
const Initial = ({
  username,
  large = false,
}: {
  username: string;
  large?: boolean;
}) => (
  <span
    aria-hidden
    className={`flex shrink-0 items-center justify-center rounded-full bg-accent/15 font-semibold text-accent uppercase ${
      large ? "size-12 text-base" : "size-6 text-xs"
    }`}
  >
    {username[0]}
  </span>
);

const summary = (item: SocialItem): ReactNode => {
  const user = strong(item.username);
  switch (item.kind) {
    case "follow":
      return <>{user} followed you</>;
    case "log":
      return (
        <>
          {user} watched {strong(item.title)}
        </>
      );
    case "like":
      return (
        <>
          {user} liked {strong(item.reviewer)}&apos;s review of{" "}
          {strong(item.title)}
        </>
      );
    case "watchlist":
      return (
        <>
          {user} added {strong(item.title)} to their watchlist
        </>
      );
  }
};

/** The real activity feed's row (src/components/activity-feed.tsx), without links. */
const FeedRow = ({ item }: { item: SocialItem }) => (
  <li
    data-feed-row
    className="flex gap-3 border-t border-border py-3 first:border-t-0 first:pt-0 last:pb-0"
  >
    {item.kind === "follow" ? (
      <Initial username={item.username} large />
    ) : (
      <div className="relative h-18 w-12 shrink-0 overflow-hidden rounded bg-surface-elevated">
        {item.posterSrc && (
          <Image
            src={item.posterSrc}
            alt=""
            fill
            sizes="48px"
            className="object-cover"
          />
        )}
      </div>
    )}

    <div className="flex min-w-0 flex-1 flex-col gap-1">
      <div className="flex items-start justify-between gap-2">
        <p className="flex min-w-0 items-center gap-2 text-sm text-muted-foreground">
          {item.kind !== "follow" && <Initial username={item.username} />}
          <span className="min-w-0">{summary(item)}</span>
        </p>
        <span className="shrink-0 text-xs text-subtle-foreground">
          {item.timeAgo}
        </span>
      </div>

      {item.kind === "log" && item.rating !== null && (
        <RatingStars value={item.rating} readOnly small />
      )}
      {(item.kind === "log" || item.kind === "like") && (
        <p className="text-sm leading-relaxed text-muted-foreground">
          {item.text}
        </p>
      )}
      {item.kind === "like" && (
        <span className="flex items-center gap-1 text-xs text-muted-foreground">
          <Heart aria-hidden className="size-3.5 fill-accent text-accent" />
          <span aria-hidden className="tabular-nums">
            {item.likes}
          </span>
          <span className="sr-only">{item.likes} likes</span>
        </span>
      )}
    </div>
  </li>
);

/**
 * Chapter 5: following people, their activity, public reviews and likes, as
 * a demo activity feed. In full motion mode the rows slide in one by one as
 * the scene circles its posters into rings.
 */
export const SocialSection = ({ items }: { items: SocialItem[] }) => {
  const root = useRef<HTMLElement>(null);
  useSectionMotion(root, (section) => {
    gsap.from(section.querySelectorAll("[data-feed-row]"), {
      opacity: 0,
      x: 24,
      stagger: 0.25,
      ease: "none",
      scrollTrigger: { trigger: section, ...CARD_SCROLL, scrub: true },
    });
  });

  return (
    <section
      ref={root}
      id="social"
      data-chapter="5"
      aria-labelledby="social-heading"
      className={CHAPTER_SECTION}
    >
      <div className={CHAPTER_STAGE}>
        <div className="mx-auto w-full max-w-5xl px-4 py-24">
          <div className="max-w-md">
            <p
              data-reveal
              className="font-mono text-xs tracking-[0.2em] text-accent uppercase"
            >
              05 · Social
            </p>
            <h2
              id="social-heading"
              data-reveal
              className="mt-4 text-3xl font-semibold tracking-tight text-balance text-foreground sm:text-4xl"
            >
              See what your friends are watching.
            </h2>
            <p
              data-reveal
              className="mt-4 text-lg text-pretty text-muted-foreground"
            >
              Follow people, keep up with their logs and reviews, and like the
              ones you agree with.
            </p>

            <div
              data-reveal
              data-demo-card
              className="mt-8 rounded-lg border border-border bg-surface/90 p-5 backdrop-blur-sm"
            >
              <ul aria-label="Activity" className="flex flex-col">
                {items.map((item) => (
                  <FeedRow key={item.key} item={item} />
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
