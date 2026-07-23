"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Lightformer, Html } from "@react-three/drei";
import {
  Suspense,
  useMemo,
  useRef,
  type ReactNode,
  type RefObject,
} from "react";
import * as THREE from "three";
import { CanvasLoader } from "@/components/three/Loader";
import { PARTS, type PartDef } from "@/components/three/bessParts";
import { useElementInViewport } from "@/lib/hooks";

type NumRef = RefObject<number>;

/** Wrapper that translates a part outward with the explode factor and hosts its label. */
function Part({
  index,
  def,
  explode,
  active,
  children,
}: {
  index: number;
  def: PartDef;
  explode: NumRef;
  active: NumRef;
  children: ReactNode;
}) {
  const group = useRef<THREE.Group>(null);
  const labelRef = useRef<HTMLDivElement>(null);

  useFrame(() => {
    const e = explode.current ?? 0;
    if (group.current) {
      group.current.position.set(
        def.dir[0] * def.mag * e,
        def.dir[1] * def.mag * e,
        def.dir[2] * def.mag * e
      );
    }
    // Label appears as things separate; the focused part is emphasised.
    if (labelRef.current) {
      const focused = Math.round(active.current ?? 0) === index;
      const base = THREE.MathUtils.clamp((e - 0.15) * 2, 0, 1);
      labelRef.current.style.opacity = String(base * (focused ? 1 : 0.4));
      labelRef.current.style.transform = `scale(${focused ? 1 : 0.9})`;
    }
  });

  return (
    <group ref={group}>
      {children}
      <Html
        center
        prepend
        zIndexRange={[20, 0]}
        style={{ pointerEvents: "none", transition: "opacity 0.2s, transform 0.2s" }}
      >
        <div ref={labelRef} style={{ opacity: 0 }}>
          <div className="flex items-center gap-1.5 whitespace-nowrap rounded-full border border-pulse/40 bg-void/80 px-3 py-1 text-[11px] font-medium text-white backdrop-blur">
            <span className="h-1.5 w-1.5 rounded-full bg-pulse shadow-glow" />
            {def.label}
          </div>
        </div>
      </Html>
    </group>
  );
}

/** A reusable metallic body material tuned to the brand. */
function bodyMat(color = "#0e141c") {
  return (
    <meshStandardMaterial color={color} metalness={0.7} roughness={0.35} />
  );
}

function ExplodedModel({
  explode,
  active,
  lowPerf,
}: {
  explode: NumRef;
  active: NumRef;
  lowPerf: boolean;
}) {
  // Cells inside the focused module (kept low for perf).
  const cellCols = lowPerf ? 3 : 4;
  const cellRows = lowPerf ? 3 : 4;
  const cells = useMemo(() => {
    const arr: [number, number, number][] = [];
    const gap = 0.26;
    for (let x = 0; x < cellCols; x++) {
      for (let y = 0; y < cellRows; y++) {
        arr.push([
          (x - (cellCols - 1) / 2) * gap,
          (y - (cellRows - 1) / 2) * gap,
          0,
        ]);
      }
    }
    return arr;
  }, [cellCols, cellRows]);

  return (
    <group>
      {/* Enclosure frame — stays central, hints at the container shell */}
      <group>
        <mesh>
          <boxGeometry args={[2.6, 2.4, 2]} />
          <meshStandardMaterial
            color="#0D1117"
            transparent
            opacity={0.08}
            metalness={0.5}
            roughness={0.3}
            side={THREE.DoubleSide}
          />
        </mesh>
        <lineSegments>
          <edgesGeometry args={[new THREE.BoxGeometry(2.6, 2.4, 2)]} />
          <lineBasicMaterial color="#00E5FF" transparent opacity={0.35} />
        </lineSegments>
      </group>

      {/* Cooling system — top */}
      <Part index={0} def={PARTS[0]} explode={explode} active={active}>
        <group position={[0, 1.25, 0]}>
          <mesh>
            <boxGeometry args={[2.4, 0.24, 1.8]} />
            {bodyMat("#101820")}
          </mesh>
          {[-0.7, -0.23, 0.23, 0.7].map((x) => (
            <mesh key={x} position={[x, 0.18, 0]}>
              <boxGeometry args={[0.28, 0.14, 1.7]} />
              <meshStandardMaterial
                color="#0e141c"
                emissive="#4D7CFE"
                emissiveIntensity={0.5}
                metalness={0.6}
                roughness={0.5}
              />
            </mesh>
          ))}
        </group>
      </Part>

      {/* BMS — right */}
      <Part index={1} def={PARTS[1]} explode={explode} active={active}>
        <group position={[1.15, 0.3, 0.4]}>
          <mesh>
            <boxGeometry args={[0.5, 0.9, 0.6]} />
            {bodyMat()}
          </mesh>
          <mesh position={[0, 0, 0.31]}>
            <planeGeometry args={[0.36, 0.6]} />
            <meshStandardMaterial
              color="#001318"
              emissive="#00E5FF"
              emissiveIntensity={0.7}
            />
          </mesh>
        </group>
      </Part>

      {/* Inverter / PCS — left */}
      <Part index={2} def={PARTS[2]} explode={explode} active={active}>
        <group position={[-1.15, 0.3, 0.4]}>
          <mesh>
            <boxGeometry args={[0.5, 0.9, 0.6]} />
            {bodyMat()}
          </mesh>
          <mesh position={[0, 0, 0.31]}>
            <planeGeometry args={[0.36, 0.6]} />
            <meshStandardMaterial
              color="#00180f"
              emissive="#00FFA3"
              emissiveIntensity={0.7}
            />
          </mesh>
        </group>
      </Part>

      {/* Battery racks — three columns, separate backward */}
      <Part index={3} def={PARTS[3]} explode={explode} active={active}>
        <group>
          {[-0.72, 0, 0.72].map((x) => (
            <mesh key={x} position={[x, 0, -0.2]}>
              <boxGeometry args={[0.6, 2, 1.4]} />
              <meshStandardMaterial
                color="#0b1017"
                metalness={0.65}
                roughness={0.4}
              />
            </mesh>
          ))}
        </group>
      </Part>

      {/* Modules — stacked slabs that fan down */}
      <Part index={4} def={PARTS[4]} explode={explode} active={active}>
        <group position={[0, 0, 0.15]}>
          {[-0.75, -0.25, 0.25, 0.75].map((y) => (
            <mesh key={y} position={[0, y, 0]}>
              <boxGeometry args={[2, 0.34, 1.2]} />
              <meshStandardMaterial
                color="#0e141c"
                emissive="#00E5FF"
                emissiveIntensity={0.15}
                metalness={0.6}
                roughness={0.45}
              />
            </mesh>
          ))}
        </group>
      </Part>

      {/* Cells — the grid inside one module */}
      <Part index={5} def={PARTS[5]} explode={explode} active={active}>
        <group position={[0, 0.25, 0.2]}>
          {cells.map((p, i) => (
            <mesh key={i} position={p}>
              <boxGeometry args={[0.2, 0.2, 0.2]} />
              <meshStandardMaterial
                color="#0a1016"
                emissive="#00E5FF"
                emissiveIntensity={0.9}
                metalness={0.5}
                roughness={0.3}
              />
            </mesh>
          ))}
        </group>
      </Part>
    </group>
  );
}

/** Camera pulls back and orbits as the unit disassembles. */
function Rig({ explode }: { explode: NumRef }) {
  useFrame((state) => {
    const e = explode.current ?? 0;
    const t = state.clock.elapsedTime;
    const radius = 6.2 + e * 2.2;
    const angle = t * 0.08 + e * 0.6;
    const tx = Math.sin(angle) * radius;
    const tz = Math.cos(angle) * radius;
    const ty = 1.2 + e * 1.4;
    state.camera.position.x += (tx - state.camera.position.x) * 0.05;
    state.camera.position.y += (ty - state.camera.position.y) * 0.05;
    state.camera.position.z += (tz - state.camera.position.z) * 0.05;
    state.camera.lookAt(0, 0, 0);
  });
  return null;
}

export function ExplodedBess({
  explode,
  active,
  lowPerf = false,
}: {
  explode: NumRef;
  active: NumRef;
  lowPerf?: boolean;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const visible = useElementInViewport(canvasRef);
  return (
    <Canvas
      ref={canvasRef}
      frameloop={visible ? "always" : "never"}
      dpr={lowPerf ? [1, 1.5] : [1, 2]}
      camera={{ position: [0, 1.2, 7], fov: 45 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
    >
      <Suspense fallback={<CanvasLoader />}>
        <ambientLight intensity={0.4} />
        <pointLight position={[5, 5, 5]} intensity={35} color="#4D7CFE" />
        <pointLight position={[-5, 2, 4]} intensity={25} color="#00FFA3" />
        <Environment resolution={256} frames={1}>
          <Lightformer intensity={2} color="#4D7CFE" position={[-5, 3, 4]} scale={[8, 8, 1]} />
          <Lightformer intensity={1.6} color="#00E5FF" position={[5, -2, 3]} scale={[6, 6, 1]} />
          <Lightformer intensity={1.2} color="#00FFA3" position={[0, 4, -4]} scale={[10, 4, 1]} />
        </Environment>
        <ExplodedModel explode={explode} active={active} lowPerf={lowPerf} />
        <Rig explode={explode} />
      </Suspense>
    </Canvas>
  );
}
