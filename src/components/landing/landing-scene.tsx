"use client";

import dynamic from "next/dynamic";
import { AuthPosterGrid } from "@/components/auth-poster-grid";
import { useMotionMode } from "@/lib/landing/motion";
import type { LandingPoster } from "@/lib/landing/posters";
import type { LandingSeason } from "@/lib/landing/seasons";

// three.js + R3F live in this lazy chunk, so only guests in full motion
// mode ever download them.
const SceneCanvas = dynamic(
  () => import("@/components/landing/scene-canvas").then((mod) => mod.SceneCanvas),
  { ssr: false },
);

// The collage repeats the posters so they tile even very tall screens; dimmed
// and small, the repetition reads as texture.
const COLLAGE_REPEATS = 2;

/**
 * The landing page's poster backdrop: the 3D scene in `full` motion mode,
 * otherwise a static collage. The server renders the collage (its motion
 * snapshot is `static`), so it also shows without JavaScript.
 */
type LandingSceneProps = {
  posters: LandingPoster[];
  /** The featured show's seasons, which only the 3D scene shows. */
  seasons: LandingSeason[];
};

export const LandingScene = ({ posters, seasons }: LandingSceneProps) => {
  const mode = useMotionMode();
  if (posters.length === 0) return null;
  if (mode === "full") return <SceneCanvas posters={posters} seasons={seasons} />;

  const thumbnails = posters.map((poster) => poster.thumbSrc);
  return (
    <AuthPosterGrid
      posterPaths={Array.from({ length: COLLAGE_REPEATS }, () => thumbnails).flat()}
    />
  );
};
