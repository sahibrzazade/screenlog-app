import { describe, it, expect, vi, afterEach } from "vitest";
import { act, renderHook } from "@testing-library/react";
import {
  detectMotionCapabilities,
  resolveMotionMode,
  useMotionMode,
  type MotionCapabilities,
} from "@/lib/landing/motion";

const capable: MotionCapabilities = {
  reducedMotion: false,
  webgl: true,
  coarsePointer: false,
  narrowViewport: false,
};

type Listener = () => void;

// Minimal matchMedia stand-in: `matches` is driven by the set of active
// queries, and `fire()` notifies every subscribed listener.
const fakeMatchMedia = (active: Set<string>) => {
  const listeners = new Set<Listener>();
  const matchMedia = (query: string) => ({
    get matches() {
      return active.has(query);
    },
    addEventListener: (_: string, listener: Listener) => listeners.add(listener),
    removeEventListener: (_: string, listener: Listener) =>
      listeners.delete(listener),
  });
  const fire = () => listeners.forEach((listener) => listener());
  return { matchMedia, fire, listeners };
};

const REDUCED = "(prefers-reduced-motion: reduce)";
const COARSE = "(pointer: coarse)";
const NARROW = "(max-width: 767px)";

describe("resolveMotionMode", () => {
  it("is full on a capable desktop", () => {
    expect(resolveMotionMode(capable)).toBe("full");
  });

  it("is static whenever reduced motion is requested, even on a capable device", () => {
    expect(resolveMotionMode({ ...capable, reducedMotion: true })).toBe("static");
    expect(
      resolveMotionMode({ ...capable, reducedMotion: true, webgl: false }),
    ).toBe("static");
  });

  it("is lite without WebGL", () => {
    expect(resolveMotionMode({ ...capable, webgl: false })).toBe("lite");
  });

  it("is lite on a coarse pointer or a narrow viewport", () => {
    expect(resolveMotionMode({ ...capable, coarsePointer: true })).toBe("lite");
    expect(resolveMotionMode({ ...capable, narrowViewport: true })).toBe("lite");
  });
});

describe("detectMotionCapabilities", () => {
  it("reads media queries and WebGL support", () => {
    const { matchMedia } = fakeMatchMedia(new Set([COARSE]));
    expect(detectMotionCapabilities({ matchMedia, hasWebGL: () => true })).toEqual({
      reducedMotion: false,
      webgl: true,
      coarsePointer: true,
      narrowViewport: false,
    });
  });

  it("reports reduced motion, narrow viewport and missing WebGL", () => {
    const { matchMedia } = fakeMatchMedia(new Set([REDUCED, NARROW]));
    expect(detectMotionCapabilities({ matchMedia, hasWebGL: () => false })).toEqual({
      reducedMotion: true,
      webgl: false,
      coarsePointer: false,
      narrowViewport: true,
    });
  });
});

describe("useMotionMode", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("resolves the mode from the browser and follows media query changes", () => {
    const active = new Set<string>();
    const fake = fakeMatchMedia(active);
    vi.stubGlobal("matchMedia", fake.matchMedia);

    const { result, unmount } = renderHook(() =>
      useMotionMode({ hasWebGL: () => true }),
    );
    expect(result.current).toBe("full");

    act(() => {
      active.add(REDUCED);
      fake.fire();
    });
    expect(result.current).toBe("static");

    unmount();
    expect(fake.listeners.size).toBe(0);
  });

  it("is lite when WebGL is unavailable", () => {
    vi.stubGlobal("matchMedia", fakeMatchMedia(new Set()).matchMedia);
    const { result } = renderHook(() => useMotionMode({ hasWebGL: () => false }));
    expect(result.current).toBe("lite");
  });
});
