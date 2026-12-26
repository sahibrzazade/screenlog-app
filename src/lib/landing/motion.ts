import { useCallback, useSyncExternalStore } from "react";

/**
 * How much motion the landing page runs:
 * - `full`: 3D poster scene + scroll-driven GSAP.
 * - `lite`: no 3D scene; sections keep light fades (no WebGL, touch, small screens).
 * - `static`: no canvas and no animation; everything visible immediately.
 */
export type MotionMode = "full" | "lite" | "static";

export type MotionCapabilities = {
  reducedMotion: boolean;
  webgl: boolean;
  coarsePointer: boolean;
  narrowViewport: boolean;
};

const QUERIES = {
  reducedMotion: "(prefers-reduced-motion: reduce)",
  coarsePointer: "(pointer: coarse)",
  narrowViewport: "(max-width: 767px)",
} as const;

type MatchMedia = (query: string) => {
  matches: boolean;
  addEventListener: (type: "change", listener: () => void) => void;
  removeEventListener: (type: "change", listener: () => void) => void;
};

type DetectOptions = {
  matchMedia: MatchMedia;
  hasWebGL: () => boolean;
};

export const resolveMotionMode = (capabilities: MotionCapabilities): MotionMode => {
  if (capabilities.reducedMotion) return "static";
  if (!capabilities.webgl) return "lite";
  if (capabilities.coarsePointer || capabilities.narrowViewport) return "lite";
  return "full";
};

export const detectMotionCapabilities = ({
  matchMedia,
  hasWebGL,
}: DetectOptions): MotionCapabilities => ({
  reducedMotion: matchMedia(QUERIES.reducedMotion).matches,
  webgl: hasWebGL(),
  coarsePointer: matchMedia(QUERIES.coarsePointer).matches,
  narrowViewport: matchMedia(QUERIES.narrowViewport).matches,
});

let webglSupport: boolean | undefined;

/** Probes WebGL once per page load, then releases the probe context. */
export const hasWebGL = (): boolean => {
  if (webglSupport !== undefined) return webglSupport;
  try {
    const canvas = document.createElement("canvas");
    const context = canvas.getContext("webgl2") ?? canvas.getContext("webgl");
    context?.getExtension("WEBGL_lose_context")?.loseContext();
    webglSupport = context !== null;
  } catch {
    webglSupport = false;
  }
  return webglSupport;
};

const subscribe = (onChange: () => void) => {
  const lists = Object.values(QUERIES).map((query) => window.matchMedia(query));
  lists.forEach((list) => list.addEventListener("change", onChange));
  return () => lists.forEach((list) => list.removeEventListener("change", onChange));
};

/** The server (and first hydration pass) renders the static page: no canvas. */
const getServerSnapshot = (): MotionMode => "static";

/**
 * Current motion mode, updated when reduced-motion, pointer or viewport
 * media queries change.
 */
export const useMotionMode = (
  options: { hasWebGL?: () => boolean } = {},
): MotionMode => {
  const probe = options.hasWebGL ?? hasWebGL;
  const getSnapshot = useCallback(
    () =>
      resolveMotionMode(
        detectMotionCapabilities({
          matchMedia: (query) => window.matchMedia(query),
          hasWebGL: probe,
        }),
      ),
    [probe],
  );
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
};
