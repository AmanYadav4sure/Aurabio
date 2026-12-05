"use client";

import { useEffect, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useReducedMotion } from "motion/react";
import {
  Color,
  MathUtils,
  Mesh,
  MeshBasicMaterial,
  PlaneGeometry,
  PMREMGenerator,
  Scene,
  type Group,
  type MeshPhysicalMaterial,
} from "three";

function Sculpture() {
  const group = useRef<Group>(null);
  const metal = useRef<MeshPhysicalMaterial>(null);
  const gl = useThree((state) => state.gl);
  const reduced = useReducedMotion();

  useEffect(() => {
    const environment = new Scene();
    environment.background = new Color("#08080c");

    const geometry = new PlaneGeometry(10, 10);
    const key = new Mesh(
      geometry,
      new MeshBasicMaterial({ color: "#fff8ec" }),
    );
    key.position.set(0, 6, -7);
    key.lookAt(0, 0, 0);

    const fill = new Mesh(
      geometry,
      new MeshBasicMaterial({ color: "#c6ccd2" }),
    );
    fill.position.set(-7, 0, 2);
    fill.lookAt(0, 0, 0);

    const rim = new Mesh(
      geometry,
      new MeshBasicMaterial({ color: "#ffffff" }),
    );
    rim.position.set(6, -2, -4);
    rim.lookAt(0, 0, 0);

    environment.add(key, fill, rim);

    const renderer = new PMREMGenerator(gl);
    const target = renderer.fromScene(environment, 0.04);

    if (metal.current) {
      metal.current.envMap = target.texture;
      metal.current.needsUpdate = true;
    }

    return () => {
      if (metal.current) {
        metal.current.envMap = null;
        metal.current.needsUpdate = true;
      }
      target.dispose();
      renderer.dispose();
      geometry.dispose();
      (key.material as MeshBasicMaterial).dispose();
      (fill.material as MeshBasicMaterial).dispose();
      (rim.material as MeshBasicMaterial).dispose();
      environment.clear();
    };
  }, [gl]);

  useFrame((state, delta) => {
    if (!group.current || reduced) return;

    const time = state.clock.elapsedTime;
    group.current.rotation.x = MathUtils.damp(
      group.current.rotation.x,
      0.18 - state.pointer.y * 0.16,
      2,
      delta,
    );
    group.current.rotation.y = MathUtils.damp(
      group.current.rotation.y,
      time * 0.05 + state.pointer.x * 0.28,
      2,
      delta,
    );
    group.current.rotation.z = Math.sin(time * 0.16) * 0.04;
  });

  return (
    <group ref={group} rotation={[0.18, -0.35, 0.08]} scale={0.92}>
      <mesh>
        <torusKnotGeometry args={[1, 0.28, 200, 32, 2, 3]} />
        <meshPhysicalMaterial
          ref={metal}
          color="#e4e4df"
          metalness={1}
          roughness={0.12}
          clearcoat={1}
          clearcoatRoughness={0.06}
          envMapIntensity={1.65}
        />
      </mesh>

      <mesh rotation={[1.1, 0.4, 0.2]}>
        <torusGeometry args={[1.9, 0.005, 8, 180]} />
        <meshBasicMaterial color="#ffffff" transparent opacity={0.2} />
      </mesh>
    </group>
  );
}

export default function HeroScene() {
  const reduced = useReducedMotion();

  return (
    <Canvas
      className="h-full w-full"
      dpr={[1, 1.75]}
      camera={{ position: [0, 0, 5], fov: 36 }}
      gl={{
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      }}
      frameloop={reduced ? "demand" : "always"}
    >
      <ambientLight intensity={0.2} />
      <directionalLight position={[4, 5, 4]} intensity={3.4} color="#fff8ec" />
      <pointLight position={[-4, 1, 3]} intensity={18} color="#c6ccd2" />
      <pointLight position={[4, -3, -2]} intensity={12} color="#fff0d8" />
      <Sculpture />
    </Canvas>
  );
}
