"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import type { Group } from "three";

/**
 * The 3D hero: one low-poly wireframe core, a slow ring and a sparse point
 * field. It is loaded only after a WebGL check, keeps well under a few
 * thousand triangles, and stops animating for reduced-motion visitors.
 */
function Scene({ animate }: { animate: boolean }) {
  const group = useRef<Group>(null);

  const points = useMemo(() => {
    // Deterministic hash instead of Math.random so the scene is identical on
    // every render and the component stays pure.
    const hash = (seed: number) => {
      const value = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
      return value - Math.floor(value);
    };
    const count = 110;
    const positions = new Float32Array(count * 3);
    for (let index = 0; index < count; index += 1) {
      const radius = 2.1 + hash(index * 3 + 1) * 1.6;
      const theta = hash(index * 3 + 2) * Math.PI * 2;
      const phi = Math.acos(2 * hash(index * 3 + 3) - 1);
      positions[index * 3] = radius * Math.sin(phi) * Math.cos(theta);
      positions[index * 3 + 1] = radius * Math.cos(phi) * 0.55;
      positions[index * 3 + 2] = radius * Math.sin(phi) * Math.sin(theta);
    }
    return positions;
  }, []);

  useFrame((state, delta) => {
    if (!animate || !group.current) return;
    const elapsed = state.clock.getElapsedTime();
    group.current.rotation.y += delta * 0.09;
    group.current.rotation.x = Math.sin(elapsed * 0.16) * 0.06;
  });

  return (
    <group ref={group} rotation={[0.18, 0.4, 0]}>
      <mesh>
        <icosahedronGeometry args={[1.55, 1]} />
        <meshBasicMaterial color="#9a9aa8" wireframe transparent opacity={0.22} />
      </mesh>
      <mesh rotation={[Math.PI / 2.4, 0, 0.4]}>
        <torusGeometry args={[2.35, 0.006, 8, 96]} />
        <meshBasicMaterial color="#d8d8e2" transparent opacity={0.28} />
      </mesh>
      <points>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[points, 3]} />
        </bufferGeometry>
        <pointsMaterial
          color="#b9b9c8"
          size={0.018}
          sizeAttenuation
          transparent
          opacity={0.55}
        />
      </points>
    </group>
  );
}

export default function HeroCanvas({ animate }: { animate: boolean }) {
  return (
    <Canvas
      dpr={[1, 1.5]}
      camera={{ position: [0, 0, 5.4], fov: 42 }}
      frameloop={animate ? "always" : "demand"}
      gl={{ alpha: true, antialias: true, powerPreference: "low-power" }}
      style={{ pointerEvents: "none" }}
    >
      <Scene animate={animate} />
    </Canvas>
  );
}
