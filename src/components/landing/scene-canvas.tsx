"use client";

import { Canvas } from "@react-three/fiber";
import { PosterCloud } from "@/components/landing/poster-cloud";
import type { LandingPoster } from "@/lib/landing/posters";

const backgroundColor = () =>
  getComputedStyle(document.documentElement).getPropertyValue("--background").trim();

/**
 * Fixed, full-viewport canvas behind the landing page. Decorative only:
 * hidden from assistive tech and never takes pointer input.
 */
export const SceneCanvas = ({ posters }: { posters: LandingPoster[] }) => (
  <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10">
    <Canvas dpr={[1, 2]} camera={{ fov: 45, position: [0, 0, 8] }} gl={{ alpha: true }}>
      <fog attach="fog" args={[backgroundColor(), 9, 26]} />
      <PosterCloud posters={posters} />
    </Canvas>
    {/* Keeps the hero copy on the left readable over the posters. */}
    <div className="absolute inset-0 bg-linear-to-r from-background via-background/60 to-transparent" />
  </div>
);
