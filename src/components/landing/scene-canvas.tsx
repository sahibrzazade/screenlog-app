"use client";

import { useRef } from "react";
import { Canvas } from "@react-three/fiber";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { PosterCloud } from "@/components/landing/poster-cloud";
import { CAMERA_FOV, CAMERA_Z } from "@/lib/landing/layouts";
import type { LandingPoster } from "@/lib/landing/posters";

gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP);

const backgroundColor = () =>
  getComputedStyle(document.documentElement).getPropertyValue("--background").trim();

/**
 * Chapter progress: every section after the hero adds 0 → 1 as it scrolls
 * from the bottom of the viewport up to 25% from the top, so the total runs
 * 0 (hero) → 6 (final CTA).
 */
const trackChapters = (progress: { current: number }) => {
  const triggers: ScrollTrigger[] = [];
  const update = () => {
    progress.current = triggers.reduce((sum, trigger) => sum + trigger.progress, 0);
  };
  gsap.utils
    .toArray<HTMLElement>("[data-chapter]")
    .filter((section) => Number(section.dataset.chapter) > 0)
    .forEach((section) => {
      triggers.push(
        ScrollTrigger.create({
          trigger: section,
          start: "top bottom",
          end: "top 25%",
          onUpdate: update,
          onRefresh: update,
        }),
      );
    });
  update();
};

/** Smooth scrolling for the landing page only, driven by GSAP's ticker. */
const startSmoothScroll = () => {
  const lenis = new Lenis({ autoRaf: false });
  lenis.on("scroll", ScrollTrigger.update);
  const tick = (time: number) => lenis.raf(time * 1000);
  gsap.ticker.add(tick);
  gsap.ticker.lagSmoothing(0);
  return () => {
    gsap.ticker.remove(tick);
    gsap.ticker.lagSmoothing(500, 33);
    lenis.destroy();
  };
};

/** The hero headline's words drift up and fade as it scrolls away. */
const animateHeadline = () => {
  const headline = document.querySelector("[data-hero-headline]");
  if (!headline) return;
  const split = SplitText.create(headline, { type: "words" });
  gsap.to(split.words, {
    yPercent: -60,
    opacity: 0,
    stagger: 0.05,
    ease: "none",
    scrollTrigger: { trigger: headline, start: "top 35%", end: "bottom top", scrub: true },
  });
};

/**
 * Fixed, full-viewport canvas behind the landing page, plus the scroll
 * choreography that drives it. Decorative only: hidden from assistive tech
 * and never takes pointer input. Mounted only in `full` motion mode.
 */
export const SceneCanvas = ({ posters }: { posters: LandingPoster[] }) => {
  const progress = useRef(0);

  // useGSAP reverts every ScrollTrigger, tween and SplitText made here on unmount.
  useGSAP(() => {
    const stopSmoothScroll = startSmoothScroll();
    trackChapters(progress);
    animateHeadline();
    return stopSmoothScroll;
  });

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10">
      <Canvas
        dpr={[1, 2]}
        // A near plane of 1 (not 0.1) keeps depth precise between close posters.
        camera={{ fov: CAMERA_FOV, near: 1, far: 60, position: [0, 0, CAMERA_Z] }}
        gl={{ alpha: true }}
      >
        {/* Gentle depth haze: the farthest posters fade by about a quarter. */}
        <fog attach="fog" args={[backgroundColor(), 10, 40]} />
        <PosterCloud posters={posters} progress={progress} />
      </Canvas>
      {/* Keeps the copy on the left readable over the posters. */}
      <div className="absolute inset-0 bg-linear-to-r from-background via-background/60 to-transparent" />
    </div>
  );
};
