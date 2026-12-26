"use client";

import { useRef } from "react";
import Link from "next/link";
import {
  CHAPTER_SECTION,
  CHAPTER_STAGE,
} from "@/components/landing/sections/chapter";
import { useSectionMotion } from "@/components/landing/sections/use-section-motion";

/**
 * Chapter 6: the closing call to action, over the scene's dim poster wall.
 * Only the shared fade-up: the CTA should simply be there to click.
 */
export const FinalCtaSection = () => {
  const root = useRef<HTMLElement>(null);
  useSectionMotion(root);

  return (
    <section
      ref={root}
      id="start"
      data-chapter="6"
      aria-labelledby="start-heading"
      className={CHAPTER_SECTION}
    >
      <div className={CHAPTER_STAGE}>
        <div className="mx-auto w-full max-w-5xl px-4 py-24">
          <div className="max-w-md">
            <p
              data-reveal
              className="font-mono text-xs tracking-[0.2em] text-accent uppercase"
            >
              06 · Get started
            </p>
            <h2
              id="start-heading"
              data-reveal
              className="mt-4 text-4xl font-semibold tracking-tight text-balance text-foreground sm:text-5xl"
            >
              Start your diary today.
            </h2>
            <p
              data-reveal
              className="mt-4 text-lg text-pretty text-muted-foreground"
            >
              Every movie, show and season you watch, logged in seconds and kept
              in one place.
            </p>

            <div data-reveal className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/signup"
                className="inline-flex min-h-11 items-center rounded-md bg-accent px-5 font-medium text-accent-foreground transition-colors hover:bg-accent-hover"
              >
                Start logging
              </Link>
              <Link
                href="/login"
                className="inline-flex min-h-11 items-center rounded-md border border-border bg-surface px-5 font-medium text-foreground transition-colors hover:bg-surface-elevated"
              >
                Log in
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
