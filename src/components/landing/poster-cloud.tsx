"use client";

import { useEffect, useMemo, useRef, type RefObject } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import {
  POSTER_HEIGHT,
  POSTER_WIDTH,
  buildLayouts,
  emptyTransform,
  sampleLayouts,
} from "@/lib/landing/layouts";
import type { LandingPoster } from "@/lib/landing/posters";
import type { LandingSeason } from "@/lib/landing/seasons";

const FADE_IN_PER_SECOND = 1.5;
const TILT = { x: 0.12, y: 0.25 };
// How fast the posters catch up with the scroll position: about half a
// second behind, so they glide rather than snap (like scrub: 2).
const FOLLOW_RATE = 2;
const FLOAT = { amplitude: 0.05, speed: 0.6 };

/** Frame-rate independent easing factor towards a target. */
const easeFactor = (rate: number, delta: number) => 1 - Math.exp(-rate * delta);

// Posters are opaque and dimmed by darkening their colour instead of by
// transparency: transparent planes are depth-sorted per object, so posters
// passing through each other flicker as the sort order flips. Over the
// near-black page, a darkened poster looks like a faded one. The colour
// multiplies in linear space, so the gamma exponent keeps the on-screen
// brightness matching the layout's opacity value.
const GAMMA = 2.2;
const HIDDEN_BELOW = 0.01;

type PosterCloudProps = {
  posters: LandingPoster[];
  /** The featured show's seasons: extra posters that only show in the tv chapter. */
  seasons: LandingSeason[];
  /** Chapter progress from the page scroll (0 = hero). */
  progress: RefObject<number>;
};

export const PosterCloud = ({ posters, seasons, progress }: PosterCloudProps) => {
  const group = useRef<THREE.Group>(null);
  const meshes = useRef<(THREE.Mesh | null)[]>([]);
  const pointer = useRef({ x: 0, y: 0 });
  const shownProgress = useRef(progress.current);
  const transform = useRef(emptyTransform());
  // Per-poster fade-in, from 0 once its texture has loaded up to 1.
  const fades = useRef<number[]>([]);

  // Every mesh, in layout order: the scene's posters, then the seasons.
  const items = useMemo(
    () => [...posters, ...seasons].map(({ key, src }) => ({ key, src })),
    [posters, seasons],
  );
  const layouts = useMemo(
    () => buildLayouts(posters.length, seasons.length),
    [posters.length, seasons.length],
  );
  const geometry = useMemo(() => new THREE.PlaneGeometry(POSTER_WIDTH, POSTER_HEIGHT), []);
  const materials = useMemo(
    () =>
      items.map(
        () =>
          new THREE.MeshBasicMaterial({
            toneMapped: false,
            side: THREE.DoubleSide,
          }),
      ),
    [items],
  );

  // Load each poster on its own: one broken image only hides that poster.
  useEffect(() => {
    const loader = new THREE.TextureLoader();
    const textures: THREE.Texture[] = [];
    let cancelled = false;
    fades.current = items.map(() => 0);

    items.forEach((item, index) => {
      loader.load(item.src, (texture) => {
        if (cancelled) {
          texture.dispose();
          return;
        }
        texture.colorSpace = THREE.SRGBColorSpace;
        textures.push(texture);
        const material = materials[index];
        material.map = texture;
        material.needsUpdate = true;
      });
    });

    return () => {
      cancelled = true;
      textures.forEach((texture) => texture.dispose());
    };
  }, [items, materials]);

  useEffect(
    () => () => {
      geometry.dispose();
      materials.forEach((material) => material.dispose());
    },
    [geometry, materials],
  );

  useEffect(() => {
    const onMove = (event: PointerEvent) => {
      pointer.current = {
        x: event.clientX / window.innerWidth - 0.5,
        y: event.clientY / window.innerHeight - 0.5,
      };
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  useFrame((state, delta) => {
    const root = group.current;
    if (!root) return;

    const tilt = easeFactor(3, delta);
    root.rotation.y += (pointer.current.x * TILT.y - root.rotation.y) * tilt;
    root.rotation.x += (pointer.current.y * TILT.x - root.rotation.x) * tilt;

    shownProgress.current +=
      (progress.current - shownProgress.current) * easeFactor(FOLLOW_RATE, delta);

    const time = state.clock.elapsedTime;
    const t = transform.current;
    meshes.current.forEach((mesh, index) => {
      if (!mesh) return;
      sampleLayouts(layouts, index, shownProgress.current, t);
      mesh.position.set(t.x, t.y + Math.sin(time * FLOAT.speed + index) * FLOAT.amplitude, t.z);
      mesh.rotation.set(t.rx, t.ry, t.rz);
      mesh.scale.setScalar(t.scale);

      const material = materials[index];
      if (material.map && fades.current[index] < 1) {
        fades.current[index] = Math.min(1, fades.current[index] + delta * FADE_IN_PER_SECOND);
      }
      // Hidden until its texture loads, then fades in from the dark page.
      const brightness = t.opacity * (fades.current[index] ?? 0);
      mesh.visible = brightness > HIDDEN_BELOW;
      material.color.setScalar(brightness ** GAMMA);
    });
  });

  return (
    <group ref={group}>
      {items.map((item, index) => (
        <mesh
          key={item.key}
          ref={(mesh) => {
            meshes.current[index] = mesh;
          }}
          geometry={geometry}
          material={materials[index]}
        />
      ))}
    </group>
  );
};
