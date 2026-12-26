"use client";

import { useRef } from "react";
import Image from "next/image";
import { ChevronRight } from "lucide-react";
import { DEMO_LISTS } from "@/components/landing/demo-data";
import {
  CARD_SCROLL,
  CHAPTER_SECTION,
  CHAPTER_STAGE,
} from "@/components/landing/sections/chapter";
import { useSectionMotion } from "@/components/landing/sections/use-section-motion";
import { gsap } from "@/lib/landing/gsap";

const TOP_SLOTS = 4;

export type ListsSectionProps = {
  username: string;
  /** Small (w154) poster URLs; empty slots stay as tiles. */
  lists: { key: string; title: string; count: number; posters: string[] }[];
  /** The profile's showcase, w185 posters (never the scene's w342). */
  topMovies: { key: string; title: string; src: string }[];
};

const TILE =
  "relative h-15 w-10 shrink-0 overflow-hidden rounded bg-surface-elevated ring-2 ring-surface";

/** The real list card's overlapping poster stack (src/components/list-cards.tsx). */
const PosterStack = ({ posters }: { posters: string[] }) => (
  <div aria-hidden className="flex shrink-0 *:not-first:-ml-5">
    {Array.from({ length: DEMO_LISTS.postersPerList }, (_, index) => (
      <div key={index} className={TILE}>
        {posters[index] && (
          <Image
            src={posters[index]}
            alt=""
            fill
            sizes="40px"
            className="object-cover"
          />
        )}
      </div>
    ))}
  </div>
);

/**
 * Chapter 4: watchlist, lists and the profile showcase, on a demo profile
 * card. In full motion mode its parts come in one by one as the scene stacks
 * its posters into piles.
 */
export const ListsSection = ({
  username,
  lists,
  topMovies,
}: ListsSectionProps) => {
  const root = useRef<HTMLElement>(null);
  useSectionMotion(root, (section) => {
    gsap.from(section.querySelectorAll("[data-list-part]"), {
      opacity: 0,
      y: 10,
      stagger: 0.25,
      ease: "none",
      scrollTrigger: { trigger: section, ...CARD_SCROLL, scrub: true },
    });
  });

  return (
    <section
      ref={root}
      id="lists"
      data-chapter="4"
      aria-labelledby="lists-heading"
      className={CHAPTER_SECTION}
    >
      <div className={CHAPTER_STAGE}>
        <div className="mx-auto w-full max-w-5xl px-4 py-24">
          <div className="max-w-md">
            <p
              data-reveal
              className="font-mono text-xs tracking-[0.2em] text-accent uppercase"
            >
              04 · Lists &amp; profile
            </p>
            <h2
              id="lists-heading"
              data-reveal
              className="mt-4 text-3xl font-semibold tracking-tight text-balance text-foreground sm:text-4xl"
            >
              Keep track of what&apos;s next.
            </h2>
            <p
              data-reveal
              className="mt-4 text-lg text-pretty text-muted-foreground"
            >
              Save titles to your watchlist, make lists for any mood, and pin
              your favorites to your profile.
            </p>

            <article
              data-reveal
              data-demo-card
              className="mt-8 rounded-lg border border-border bg-surface/90 p-5 backdrop-blur-sm"
            >
              <div data-list-part className="flex items-center gap-3">
                <span
                  aria-hidden
                  className="flex size-9 items-center justify-center rounded-full bg-accent/15 font-semibold text-accent uppercase"
                >
                  {username[0]}
                </span>
                <span className="font-semibold text-foreground">
                  @{username}
                </span>
              </div>

              <div data-list-part className="mt-4">
                <h3 className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                  Top movies
                </h3>
                <ul
                  aria-label="Top movies"
                  className="mt-2 grid grid-cols-4 gap-2"
                >
                  {Array.from({ length: TOP_SLOTS }, (_, index) => {
                    const movie = topMovies[index];
                    return (
                      <li
                        key={movie?.key ?? index}
                        className="relative aspect-2/3 overflow-hidden rounded bg-surface-elevated"
                      >
                        {movie && (
                          <Image
                            src={movie.src}
                            alt={movie.title}
                            fill
                            sizes="96px"
                            className="object-cover"
                          />
                        )}
                      </li>
                    );
                  })}
                </ul>
              </div>

              <ul aria-label="Lists" className="mt-4 flex flex-col gap-2">
                {lists.map((list) => (
                  <li
                    key={list.key}
                    data-list-part
                    className="flex items-center gap-3 rounded-md border border-border px-4 py-3"
                  >
                    <PosterStack posters={list.posters} />
                    <span className="min-w-0 flex-1">
                      <span className="block font-semibold text-foreground">
                        {list.title}
                      </span>
                      <span className="block text-sm text-muted-foreground">
                        {list.count} titles
                      </span>
                    </span>
                    <ChevronRight
                      aria-hidden
                      className="size-5 shrink-0 text-muted-foreground"
                    />
                  </li>
                ))}
              </ul>
            </article>
          </div>
        </div>
      </div>
    </section>
  );
};
