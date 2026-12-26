"use client";

import { useRef } from "react";
import { RatingStars } from "@/components/rating-stars";
import {
  CARD_SCROLL,
  CHAPTER_SECTION,
  CHAPTER_STAGE,
} from "@/components/landing/sections/chapter";
import { useSectionMotion } from "@/components/landing/sections/use-section-motion";
import { gsap } from "@/lib/landing/gsap";
import type { LandingSeason } from "@/lib/landing/seasons";

/** What a season row needs; its poster only matters to the 3D scene. */
export type SeasonRow = Omit<LandingSeason, "src">;

type TvSeasonsSectionProps = {
  /** The show the poster scene brings forward in this chapter. */
  title: string;
  year: string | null;
  /** TMDB scores in stars; null leaves the stars out. */
  rating: number | null;
  seasons: SeasonRow[];
};

const episodeCount = (episodes: number) =>
  `${episodes} episode${episodes === 1 ? "" : "s"}`;

/**
 * Chapter 2: rating a show season by season. The card shows the featured
 * show's real seasons and their TMDB ratings; in full motion mode the season
 * rows slide in one by one as the scene fans the season posters out.
 */
export const TvSeasonsSection = ({
  title,
  year,
  rating,
  seasons,
}: TvSeasonsSectionProps) => {
  const root = useRef<HTMLElement>(null);
  useSectionMotion(root, (section) => {
    gsap.from(section.querySelectorAll("[data-season]"), {
      opacity: 0,
      x: -16,
      stagger: 0.2,
      ease: "none",
      scrollTrigger: { trigger: section, ...CARD_SCROLL, scrub: true },
    });
  });

  return (
    <section
      ref={root}
      id="tv"
      data-chapter="2"
      aria-labelledby="tv-heading"
      className={CHAPTER_SECTION}
    >
      <div className={CHAPTER_STAGE}>
        <div className="mx-auto w-full max-w-5xl px-4 py-24">
          <div className="max-w-md">
            <p
              data-reveal
              className="font-mono text-xs tracking-[0.2em] text-accent uppercase"
            >
              02 · TV seasons
            </p>
            <h2
              id="tv-heading"
              data-reveal
              className="mt-4 text-3xl font-semibold tracking-tight text-balance text-foreground sm:text-4xl"
            >
              Rate every season on its own.
            </h2>
            <p
              data-reveal
              className="mt-4 text-lg text-pretty text-muted-foreground"
            >
              A show is rarely one score. Rate each season and see where it
              peaked.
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
              {rating !== null && (
                <div className="mt-3">
                  <RatingStars value={rating} readOnly />
                </div>
              )}

              {seasons.length > 0 && (
                <ul
                  aria-label="Seasons"
                  className="mt-4 divide-y divide-border border-t border-border"
                >
                  {seasons.map((season) => (
                    <li
                      key={season.key}
                      data-season
                      className="flex items-center justify-between gap-4 py-2.5"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-foreground">
                          {season.name}
                        </p>
                        <p className="text-xs text-subtle-foreground">
                          {episodeCount(season.episodes)}
                        </p>
                      </div>
                      {season.rating !== null ? (
                        <RatingStars value={season.rating} readOnly small />
                      ) : (
                        <span className="text-xs text-subtle-foreground">
                          No ratings yet
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </article>
          </div>
        </div>
      </div>
    </section>
  );
};
