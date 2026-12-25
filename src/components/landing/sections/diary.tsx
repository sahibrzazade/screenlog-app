"use client";

import { useRef } from "react";
import Image from "next/image";
import { RotateCw } from "lucide-react";
import { RatingStars } from "@/components/rating-stars";
import {
  CARD_SCROLL,
  CHAPTER_SECTION,
  CHAPTER_STAGE,
} from "@/components/landing/sections/chapter";
import { useSectionMotion } from "@/components/landing/sections/use-section-motion";
import {
  formatDayOfMonth,
  formatWeekday,
  groupByMonth,
} from "@/lib/diary-dates";
import { gsap } from "@/lib/landing/gsap";

/** One row of the demo diary, shaped like the real diary's entries. */
export type DiaryDemoEntry = {
  key: string;
  title: string;
  mediaType: "movie" | "show";
  year: string | null;
  /** TMDB's score in stars; null leaves the stars out. */
  rating: number | null;
  /** Small (w154) poster; null shows an empty tile. */
  posterSrc: string | null;
  watchedDate: string;
  rewatch: boolean;
};

const TYPE_LABEL = { movie: "Movie", show: "Show" } as const;

/**
 * Chapter 3: the diary, every log in watch order and grouped by month, in
 * the real diary's row layout. In full motion mode the rows land one by one
 * as the scene lines its posters up into a timeline.
 */
export const DiarySection = ({ entries }: { entries: DiaryDemoEntry[] }) => {
  const root = useRef<HTMLElement>(null);
  useSectionMotion(root, (section) => {
    gsap.from(section.querySelectorAll("[data-diary-row]"), {
      opacity: 0,
      y: 10,
      stagger: 0.2,
      ease: "none",
      scrollTrigger: { trigger: section, ...CARD_SCROLL, scrub: true },
    });
  });

  return (
    <section
      ref={root}
      id="diary"
      data-chapter="3"
      aria-labelledby="diary-heading"
      className={CHAPTER_SECTION}
    >
      <div className={CHAPTER_STAGE}>
        <div className="mx-auto w-full max-w-5xl px-4 py-24">
          <div className="max-w-md">
            <p
              data-reveal
              className="font-mono text-xs tracking-[0.2em] text-accent uppercase"
            >
              03 · Diary
            </p>
            <h2
              id="diary-heading"
              data-reveal
              className="mt-4 text-3xl font-semibold tracking-tight text-balance text-foreground sm:text-4xl"
            >
              Every watch, in order.
            </h2>
            <p
              data-reveal
              className="mt-4 text-lg text-pretty text-muted-foreground"
            >
              Each log lands in your diary on the day you watched it, so you can
              look back at any month.
            </p>

            <div
              data-reveal
              data-demo-card
              className="mt-8 rounded-lg border border-border bg-surface/90 px-3 py-2 backdrop-blur-sm"
            >
              {groupByMonth(entries).map((month) => (
                <div key={month.key}>
                  <h3 className="border-b border-border px-2 py-2 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                    {month.label}
                  </h3>
                  <ol className="flex flex-col py-1">
                    {month.entries.map((entry, index) => (
                      <DiaryRow
                        key={entry.key}
                        entry={entry}
                        firstOfDay={
                          index === 0 ||
                          month.entries[index - 1].watchedDate !==
                            entry.watchedDate
                        }
                      />
                    ))}
                  </ol>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

/** The real diary's row (src/components/diary-timeline.tsx), without the link. */
const DiaryRow = ({
  entry,
  firstOfDay,
}: {
  entry: DiaryDemoEntry;
  firstOfDay: boolean;
}) => (
  <li data-diary-row className="flex items-center gap-3 px-2 py-2">
    <span className="flex w-9 shrink-0 flex-col items-center leading-tight">
      {firstOfDay && (
        <time dateTime={entry.watchedDate} className="contents">
          <span className="text-xl font-semibold text-foreground tabular-nums">
            {formatDayOfMonth(entry.watchedDate)}
          </span>
          <span className="text-xs text-subtle-foreground">
            {formatWeekday(entry.watchedDate)}
          </span>
        </time>
      )}
    </span>

    <span className="relative h-15 w-10 shrink-0 overflow-hidden rounded bg-surface-elevated">
      {entry.posterSrc && (
        <Image
          src={entry.posterSrc}
          alt=""
          fill
          sizes="40px"
          className="object-cover"
        />
      )}
    </span>

    <span className="flex min-w-0 flex-1 items-center justify-between gap-3">
      <span className="flex min-w-0 flex-col gap-0.5">
        <span className="truncate font-medium text-foreground">
          {entry.title}
        </span>
        <span className="text-xs text-muted-foreground">
          {TYPE_LABEL[entry.mediaType]}
          {entry.year && ` · ${entry.year}`}
        </span>
      </span>
      <span className="flex shrink-0 items-center gap-2">
        {entry.rewatch && (
          <>
            <RotateCw className="size-4 text-muted-foreground" aria-hidden />
            <span className="sr-only">Rewatch</span>
          </>
        )}
        {entry.rating !== null && (
          <RatingStars value={entry.rating} readOnly small />
        )}
      </span>
    </span>
  </li>
);
