"use client";

import type { RefObject } from "react";
import { gsap, useGSAP } from "@/lib/landing/gsap";
import { useMotionMode } from "@/lib/landing/motion";

/**
 * Shared motion for a landing section: in `lite` and `full` mode its
 * `[data-reveal]` elements fade up in turn as the section scrolls in; in
 * `full` mode `onFull` adds the section's own scroll animation and may return
 * a cleanup. `static` mode (reduced motion, and the server render) animates
 * nothing, so everything shows at once. Everything is reverted on unmount.
 */
export const useSectionMotion = (
  root: RefObject<HTMLElement | null>,
  onFull?: (section: HTMLElement) => void | (() => void),
) => {
  const mode = useMotionMode();

  useGSAP(
    () => {
      const section = root.current;
      if (mode === "static" || !section) return;

      gsap.from("[data-reveal]", {
        opacity: 0,
        y: 12,
        duration: 0.7,
        stagger: 0.12,
        ease: "power2.out",
        scrollTrigger: { trigger: section, start: "top 75%" },
      });
      if (mode === "full") return onFull?.(section);
    },
    { scope: root, dependencies: [mode], revertOnUpdate: true },
  );

  return mode;
};
