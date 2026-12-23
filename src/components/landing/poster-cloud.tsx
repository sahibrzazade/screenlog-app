"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { LandingPoster } from "@/lib/landing/posters";

type Placement = { x: number; y: number; z: number; ry: number; rz: number };

/** Small seeded PRNG so the cloud looks the same on every visit. */
const seededRandom = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

/** Hero layout: posters scattered in depth, weighted to the right of the copy. */
const scatter = (count: number): Placement[] => {
  const random = seededRandom(7);
  return Array.from({ length: count }, () => ({
    x: (random() - 0.5) * 15 + 2.5,
    y: (random() - 0.5) * 7,
    z: -random() * 9 - 0.5,
    ry: (random() - 0.5) * 0.7,
    rz: (random() - 0.5) * 0.25,
  }));
};

const FADE_IN_PER_SECOND = 1.5;
const TILT = { x: 0.12, y: 0.25 };

export const PosterCloud = ({ posters }: { posters: LandingPoster[] }) => {
  const group = useRef<THREE.Group>(null);
  const meshes = useRef<(THREE.Mesh | null)[]>([]);
  const pointer = useRef({ x: 0, y: 0 });

  const placements = useMemo(() => scatter(posters.length), [posters.length]);
  const geometry = useMemo(() => new THREE.PlaneGeometry(1, 1.5), []);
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

    // Frame-rate independent easing towards the pointer tilt.
    const ease = 1 - Math.exp(-delta * 3);
    root.rotation.y += (pointer.current.x * TILT.y - root.rotation.y) * ease;
    root.rotation.x += (pointer.current.y * TILT.x - root.rotation.x) * ease;

    const time = state.clock.elapsedTime;
    meshes.current.forEach((mesh, index) => {
      if (!mesh) return;
      mesh.position.y = placements[index].y + Math.sin(time * 0.6 + index) * 0.05;
      const material = materials[index];
      if (material.map && material.opacity < 1) {
        material.opacity = Math.min(1, material.opacity + delta * FADE_IN_PER_SECOND);
      }
    });
  });

  return (
    <group ref={group}>
      {posters.map((poster, index) => {
        const placement = placements[index];
        return (
          <mesh
            key={poster.key}
            ref={(mesh) => {
              meshes.current[index] = mesh;
            }}
            geometry={geometry}
            material={materials[index]}
            position={[placement.x, placement.y, placement.z]}
            rotation={[0, placement.ry, placement.rz]}
          />
        );
      })}
    </group>
  );
};
