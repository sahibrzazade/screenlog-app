"use client";

import { useRef, useState } from "react";
import { CalendarDays, RotateCcw } from "lucide-react";
import { RatingStars } from "@/components/rating-stars";
import { DEMO_LOG } from "@/components/landing/demo-data";
import {
  CARD_SCROLL,
  CHAPTER_SECTION,
  CHAPTER_STAGE,
} from "@/components/landing/sections/chapter";
import { useSectionMotion } from "@/components/landing/sections/use-section-motion";
import { ScrollTrigger } from "@/lib/landing/gsap";

/** Share of the card's scroll spent filling the stars; the rest types the note. */
const STARS_SHARE = 0.5;

const clamp01 = (value: number) => Math.min(1, Math.max(0, value));

type LogRateSectionProps = {
  /** The title the poster scene brings to the front in this chapter. */
  title: string;
  year: string | null;
  /** The title's TMDB score in stars; null leaves the stars out. */
  rating: number | null;
};

/**
 * Chapter 1: logging and half-star rating, shown on a demo log card for the
 * featured poster. In full motion mode, scrolling the card up fills its stars
 * in half steps, then types the note out; lite mode only fades the content in.
 */
export const LogRateSection = ({
  title,
  year,
  rating,
}: LogRateSectionProps) => {
  const root = useRef<HTMLElement>(null);
  // How far the card's animation has got, 0..1; complete unless it is playing.
  const [progress, setProgress] = useState(1);
  const mode = useSectionMotion(root, (section) => {
    const follow = (self: ScrollTrigger) => setProgress(self.progress);
    ScrollTrigger.create({
      trigger: section,
      ...CARD_SCROLL,
      onUpdate: follow,
      onRefresh: follow,
    });
    return () => setProgress(1);
  });
  const typing = mode === "full";

  const halfSteps = (rating ?? 0) * 2;
  const shownRating =
    Math.round(clamp01(progress / STARS_SHARE) * halfSteps) / 2;
  const typedNote = DEMO_LOG.note.slice(
    0,
    Math.round(
      clamp01((progress - STARS_SHARE) / (1 - STARS_SHARE)) *
        DEMO_LOG.note.length,
    ),
  );

  return (
    <section
      ref={root}
      id="log"
      data-chapter="1"
      aria-labelledby="log-heading"
      className={CHAPTER_SECTION}
    >
      <div className={CHAPTER_STAGE}>
        <div className="mx-auto w-full max-w-5xl px-4 py-24">
          <div className="max-w-md">
            <p
              data-reveal
              className="font-mono text-xs tracking-[0.2em] text-accent uppercase"
            >
              01 · Log &amp; rate
            </p>
            <h2
              id="log-heading"
              data-reveal
              className="mt-4 text-3xl font-semibold tracking-tight text-balance text-foreground sm:text-4xl"
            >
              Log it in seconds.
            </h2>
            <p
              data-reveal
              className="mt-4 text-lg text-pretty text-muted-foreground"
            >
              Rate in half stars, add a short review and the date you watched
              it. Rewatches get their own entry.
            </p>

            <article
              data-reveal
              data-demo-card
              className="mt-8 rounded-lg border border-border bg-surface/90 p-5 backdrop-blur-sm"
            >
              <div className="flex items-baseline justify-between gap-4">
                <h3 className="font-semibold text-foreground">{title}</h3>
                {year && (
                  <span className="font-mono text-xs text-subtle-foreground">
                    {year}
                  </span>
                )}
              </div>
              <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
                <span className="flex items-center gap-1.5">
                  <CalendarDays aria-hidden="true" className="size-4" />
                  Watched {DEMO_LOG.watchedOn}
                </span>
                {DEMO_LOG.rewatch && (
                  <span className="flex items-center gap-1.5">
                    <RotateCcw aria-hidden="true" className="size-4" />
                    Rewatch
                  </span>
                )}
              </div>
              {rating !== null && (
                <div className="mt-4">
                  <RatingStars value={typing ? shownRating : rating} readOnly />
                </div>
              )}
              <p className="mt-4 min-h-[2lh] border-t border-border pt-4 text-sm text-muted-foreground">
                {typing ? (
                  <>
                    {/* Screen readers get the whole note, not each typed letter. */}
                    <span className="sr-only">{DEMO_LOG.note}</span>
                    <span aria-hidden="true">
                      {typedNote}
                      <span className="ml-px inline-block h-[1.1em] w-px translate-y-[0.2em] animate-pulse bg-accent" />
                    </span>
                  </>
                ) : (
                  DEMO_LOG.note
                )}
              </p>
            </article>
          </div>
        </div>
      </div>
    </section>
  );
};
