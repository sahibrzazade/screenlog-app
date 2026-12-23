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

const FADE_IN_PER_SECOND = 1.5;
const TILT = { x: 0.12, y: 0.25 };
// How fast the posters catch up with the scroll position (like scrub: 1).
const FOLLOW_RATE = 4;
const FLOAT = { amplitude: 0.05, speed: 0.6 };

/** Frame-rate independent easing factor towards a target. */
const easeFactor = (rate: number, delta: number) => 1 - Math.exp(-rate * delta);

type PosterCloudProps = {
  posters: LandingPoster[];
  /** Chapter progress from the page scroll (0 = hero). */
  progress: RefObject<number>;
};

export const PosterCloud = ({ posters, progress }: PosterCloudProps) => {
  const group = useRef<THREE.Group>(null);
  const meshes = useRef<(THREE.Mesh | null)[]>([]);
  const pointer = useRef({ x: 0, y: 0 });
  const shownProgress = useRef(progress.current);
  const transform = useRef(emptyTransform());
  // Per-poster fade-in, from 0 once its texture has loaded up to 1.
  const fades = useRef<number[]>([]);

  const layouts = useMemo(() => buildLayouts(posters.length), [posters.length]);
  const geometry = useMemo(() => new THREE.PlaneGeometry(POSTER_WIDTH, POSTER_HEIGHT), []);
  const materials = useMemo(
    () =>
      posters.map(
        () =>
          new THREE.MeshBasicMaterial({
            transparent: true,
            opacity: 0,
            toneMapped: false,
            side: THREE.DoubleSide,
          }),
      ),
    [posters],
  );

  // Load each poster on its own: one broken image only hides that poster.
  useEffect(() => {
    const loader = new THREE.TextureLoader();
    const textures: THREE.Texture[] = [];
    let cancelled = false;
    fades.current = posters.map(() => 0);

    posters.forEach((poster, index) => {
      loader.load(poster.src, (texture) => {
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
  }, [posters, materials]);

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
      material.opacity = t.opacity * (fades.current[index] ?? 0);
      mesh.visible = material.opacity > 0.001;
    });
  });

  return (
    <group ref={group}>
      {posters.map((poster, index) => (
        <mesh
          key={poster.key}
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
