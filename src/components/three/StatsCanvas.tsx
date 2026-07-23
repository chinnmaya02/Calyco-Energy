"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { Suspense, useRef, type RefObject } from "react";
import * as THREE from "three";
import { CanvasLoader } from "@/components/three/Loader";
import { useElementInViewport } from "@/lib/hooks";

type NumRef = RefObject<number>;

const CELL_HEIGHT = 2.6;

/** A single translucent battery cell whose emissive core fills bottom-up. */
function Cell({
  x,
  fillTarget,
  color,
  progress,
  reduced,
}: {
  x: number;
  fillTarget: number;
  color: string;
  progress: NumRef;
  reduced: boolean;
}) {
  const fill = useRef<THREE.Mesh>(null);
  const group = useRef<THREE.Group>(null);

  useFrame((state) => {
    const p = progress.current ?? 0;
    const frac = Math.max(0.001, p * fillTarget);
    if (fill.current) {
      fill.current.scale.y = frac;
      // Grow from the bottom of the shell.
      fill.current.position.y = -CELL_HEIGHT / 2 + (CELL_HEIGHT * frac) / 2;
      const mat = fill.current.material as THREE.MeshStandardMaterial;
      mat.emissiveIntensity = 0.6 + frac * 1.6;
    }
    if (group.current && !reduced) {
      group.current.position.y = Math.sin(state.clock.elapsedTime * 0.8 + x) * 0.08;
    }
  });

  return (
    <group ref={group} position={[x, 0, 0]}>
      {/* Shell */}
      <mesh>
        <cylinderGeometry args={[0.42, 0.42, CELL_HEIGHT, 24, 1, true]} />
        <meshStandardMaterial
          color="#0D1117"
          transparent
          opacity={0.25}
          metalness={0.6}
          roughness={0.2}
          side={THREE.DoubleSide}
        />
      </mesh>
      {/* Caps */}
      <mesh position={[0, CELL_HEIGHT / 2, 0]}>
        <cylinderGeometry args={[0.44, 0.44, 0.12, 24]} />
        <meshStandardMaterial color="#c9d4dd" metalness={0.7} roughness={0.35} />
      </mesh>
      {/* Fill core (scaled on Y) */}
      <mesh ref={fill} position={[0, -CELL_HEIGHT / 2, 0]}>
        <cylinderGeometry args={[0.34, 0.34, CELL_HEIGHT, 24]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={0.6}
          metalness={0.3}
          roughness={0.4}
        />
      </mesh>
    </group>
  );
}

function Scene({
  progress,
  fills,
  reduced,
}: {
  progress: NumRef;
  fills: number[];
  reduced: boolean;
}) {
  const colors = ["#00E5FF", "#00FFA3", "#4D7CFE", "#B8FFF9"];
  const spacing = 1.25;
  const offset = ((fills.length - 1) * spacing) / 2;
  return (
    <>
      <ambientLight intensity={0.5} />
      <pointLight position={[3, 4, 5]} intensity={30} color="#4D7CFE" />
      <pointLight position={[-3, -2, 4]} intensity={20} color="#00FFA3" />
      {fills.map((f, i) => (
        <Cell
          key={i}
          x={i * spacing - offset}
          fillTarget={f}
          color={colors[i % colors.length]}
          progress={progress}
          reduced={reduced}
        />
      ))}
    </>
  );
}

export function StatsCanvas({
  progress,
  fills,
  reduced = false,
  lowPerf = false,
}: {
  progress: NumRef;
  fills: number[];
  reduced?: boolean;
  lowPerf?: boolean;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const visible = useElementInViewport(canvasRef);
  return (
    <Canvas
      ref={canvasRef}
      frameloop={visible ? "always" : "never"}
      dpr={lowPerf ? [1, 1.5] : [1, 2]}
      camera={{ position: [0, 0.5, 6.5], fov: 42 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
    >
      <Suspense fallback={<CanvasLoader />}>
        <Scene progress={progress} fills={fills} reduced={reduced} />
      </Suspense>
    </Canvas>
  );
}
