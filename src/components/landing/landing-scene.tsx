"use client";

import dynamic from "next/dynamic";
import { useMotionMode } from "@/lib/landing/motion";
import type { LandingPoster } from "@/lib/landing/posters";

// three.js + R3F live in this lazy chunk, so only guests in full motion
// mode ever download them.
const SceneCanvas = dynamic(
  () => import("@/components/landing/scene-canvas").then((mod) => mod.SceneCanvas),
  { ssr: false },
);

/** The 3D poster scene, mounted only in `full` motion mode. */
export const LandingScene = ({ posters }: { posters: LandingPoster[] }) => {
  const mode = useMotionMode();
  if (mode !== "full" || posters.length === 0) return null;
  return <SceneCanvas posters={posters} />;
};
