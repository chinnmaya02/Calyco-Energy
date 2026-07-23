"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import { Suspense, useMemo, useRef, type RefObject } from "react";
import * as THREE from "three";
import { CanvasLoader } from "@/components/three/Loader";
import { useElementInViewport } from "@/lib/hooks";

type ProgressRef = RefObject<number>;

type HeroCanvasProps = {
  progress: ProgressRef;
  /** Lower particle budget + dpr for mobile / weaker GPUs. */
  lowPerf?: boolean;
};

/**
 * Streaming energy particles flowing THROUGH the unit:
 * cyan on the intake side (charging) shifting to green on the output side
 * (discharging), so a single continuous flow reads as store-and-deliver.
 */
function EnergyStream({
  progress,
  count,
}: {
  progress: ProgressRef;
  count: number;
}) {
  const pointsRef = useRef<THREE.Points>(null);

  const { positions, colors, speeds } = useMemo(() => {
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const speeds = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = THREE.MathUtils.randFloat(-7, 7);
      positions[i * 3 + 1] = THREE.MathUtils.randFloatSpread(2.2);
      positions[i * 3 + 2] = THREE.MathUtils.randFloatSpread(2.2);
      speeds[i] = THREE.MathUtils.randFloat(1.4, 3.4);
    }
    return { positions, colors, speeds };
  }, [count]);

  const cyan = useMemo(() => new THREE.Color("#00E5FF"), []);
  const green = useMemo(() => new THREE.Color("#00FFA3"), []);

  useFrame((_, dt) => {
    const pts = pointsRef.current;
    if (!pts) return;
    const p = progress.current ?? 0;
    const flow = 0.4 + p * 1.6; // stream accelerates as the story advances
    const pos = pts.geometry.attributes.position.array as Float32Array;
    const col = pts.geometry.attributes.color.array as Float32Array;
    const dclamp = Math.min(dt, 0.05);
    for (let i = 0; i < count; i++) {
      pos[i * 3] += speeds[i] * flow * dclamp;
      const x = pos[i * 3];
      // Funnel toward the core near the container, then fan back out.
      if (x > -3 && x < 0.2) {
        pos[i * 3 + 1] *= 0.985;
        pos[i * 3 + 2] *= 0.985;
      }
      if (x > 7) {
        pos[i * 3] = -7;
        pos[i * 3 + 1] = THREE.MathUtils.randFloatSpread(2.2);
        pos[i * 3 + 2] = THREE.MathUtils.randFloatSpread(2.2);
      }
      // Colour by position: charge (cyan) -> stored -> discharge (green).
      const t = THREE.MathUtils.clamp((x + 7) / 14, 0, 1);
      const r = cyan.r + (green.r - cyan.r) * t;
      const g = cyan.g + (green.g - cyan.g) * t;
      const b = cyan.b + (green.b - cyan.b) * t;
      col[i * 3] = r;
      col[i * 3 + 1] = g;
      col[i * 3 + 2] = b;
    }
    pts.geometry.attributes.position.needsUpdate = true;
    pts.geometry.attributes.color.needsUpdate = true;
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-color" args={[colors, 3]} />
      </bufferGeometry>
      <pointsMaterial
        size={0.045}
        vertexColors
        transparent
        opacity={0.9}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        sizeAttenuation
      />
    </points>
  );
}

/** Grid of battery cells that illuminate progressively with scroll. */
function BatteryCells({ progress }: { progress: ProgressRef }) {
  const cols = 6;
  const rows = 4;
  const depth = 3;

  const matRefs = useRef<THREE.MeshStandardMaterial[]>([]);
  const cells = useMemo(() => {
    const gap = 0.42;
    const items: { pos: [number, number, number]; order: number }[] = [];
    for (let x = 0; x < cols; x++) {
      for (let y = 0; y < rows; y++) {
        for (let z = 0; z < depth; z++) {
          items.push({
            pos: [
              (x - (cols - 1) / 2) * gap,
              (y - (rows - 1) / 2) * gap,
              (z - (depth - 1) / 2) * gap,
            ],
            order: x / (cols - 1),
          });
        }
      }
    }
    return items;
  }, []);

  useFrame(() => {
    const p = progress.current ?? 0;
    const charge = THREE.MathUtils.clamp((p - 0.25) / 0.5, 0, 1);
    for (let i = 0; i < cells.length; i++) {
      const mat = matRefs.current[i];
      if (!mat) continue;
      const lit = THREE.MathUtils.clamp((charge - cells[i].order) * 4, 0, 1);
      mat.emissiveIntensity = 0.05 + lit * 2.6;
    }
  });

  return (
    <group>
      {cells.map((c, i) => (
        <mesh key={i} position={c.pos}>
          <boxGeometry args={[0.3, 0.3, 0.3]} />
          <meshStandardMaterial
            ref={(m) => {
              if (m) matRefs.current[i] = m;
            }}
            color="#0a1016"
            emissive="#00E5FF"
            emissiveIntensity={0.05}
            metalness={0.6}
            roughness={0.35}
          />
        </mesh>
      ))}
    </group>
  );
}

/** Glowing outer enclosure + light container detailing (base, vents, seams). */
function Enclosure() {
  const geo = useMemo(() => new THREE.BoxGeometry(3.1, 2.3, 1.9), []);
  const edges = useMemo(() => new THREE.EdgesGeometry(geo), [geo]);
  return (
    <group>
      {/* Translucent shell */}
      <mesh geometry={geo}>
        <meshStandardMaterial
          color="#0D1117"
          transparent
          opacity={0.12}
          metalness={0.6}
          roughness={0.25}
          side={THREE.DoubleSide}
        />
      </mesh>
      {/* Glowing frame */}
      <lineSegments geometry={edges}>
        <lineBasicMaterial color="#00E5FF" transparent opacity={0.55} />
      </lineSegments>
      {/* Base plinth */}
      <mesh position={[0, -1.28, 0]}>
        <boxGeometry args={[3.3, 0.22, 2.1]} />
        <meshStandardMaterial color="#0a0e14" metalness={0.7} roughness={0.4} />
      </mesh>
      {/* Roof vents */}
      {[-0.9, 0, 0.9].map((x) => (
        <mesh key={x} position={[x, 1.2, 0]}>
          <boxGeometry args={[0.7, 0.06, 1.4]} />
          <meshStandardMaterial
            color="#0e141c"
            emissive="#4D7CFE"
            emissiveIntensity={0.4}
            metalness={0.6}
            roughness={0.5}
          />
        </mesh>
      ))}
    </group>
  );
}

/** Camera dolly synced to the hero scroll story. */
function Rig({ progress }: { progress: ProgressRef }) {
  useFrame((state) => {
    const p = progress.current ?? 0;
    const t = state.clock.elapsedTime;
    const targetX = Math.sin(p * Math.PI * 0.6) * 4 + Math.sin(t * 0.15) * 0.3;
    const targetZ = 8 - p * 2.5;
    state.camera.position.x += (targetX - state.camera.position.x) * 0.04;
    state.camera.position.z += (targetZ - state.camera.position.z) * 0.04;
    state.camera.position.y += (0.6 - state.camera.position.y) * 0.04;
    state.camera.lookAt(0, 0, 0);
  });
  return null;
}

function Scene({ progress, count }: { progress: ProgressRef; count: number }) {
  const group = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (!group.current) return;
    // Auto-rotate + subtle mouse-parallax tilt toward the cursor.
    const base = Math.sin(state.clock.elapsedTime * 0.15) * 0.15;
    const targetY = base + state.pointer.x * 0.35;
    const targetX = -state.pointer.y * 0.2;
    group.current.rotation.y +=
      (targetY - group.current.rotation.y) * 0.05;
    group.current.rotation.x +=
      (targetX - group.current.rotation.x) * 0.05;
  });

  return (
    <>
      <ambientLight intensity={0.35} />
      <pointLight position={[6, 4, 6]} intensity={40} color="#4D7CFE" />
      <pointLight position={[-6, -2, 4]} intensity={30} color="#00FFA3" />
      <pointLight position={[0, 0, 3]} intensity={12} color="#00E5FF" />

      {/* Procedural studio environment (no external HDRI download). */}
      <Environment resolution={256} frames={1}>
        <color attach="background" args={["#05070A"]} />
        <Lightformer
          intensity={2}
          color="#4D7CFE"
          position={[-5, 3, 4]}
          scale={[8, 8, 1]}
        />
        <Lightformer
          intensity={1.6}
          color="#00E5FF"
          position={[5, -2, 3]}
          scale={[6, 6, 1]}
        />
        <Lightformer
          intensity={1.2}
          color="#00FFA3"
          position={[0, 4, -4]}
          scale={[10, 4, 1]}
        />
      </Environment>

      <group ref={group}>
        <Enclosure />
        <BatteryCells progress={progress} />
      </group>
      <EnergyStream progress={progress} count={count} />
      <Rig progress={progress} />
    </>
  );
}

export function HeroCanvas({ progress, lowPerf = false }: HeroCanvasProps) {
  const count = lowPerf ? 280 : 700;
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const visible = useElementInViewport(canvasRef);
  return (
    <Canvas
      ref={canvasRef}
      frameloop={visible ? "always" : "never"}
      dpr={lowPerf ? [1, 1.5] : [1, 2]}
      camera={{ position: [0, 0.6, 8], fov: 42 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
    >
      <Suspense fallback={<CanvasLoader />}>
        <Scene progress={progress} count={count} />
      </Suspense>
    </Canvas>
  );
}
