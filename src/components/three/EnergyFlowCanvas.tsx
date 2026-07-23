"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { Suspense, useMemo, useRef, type RefObject } from "react";
import * as THREE from "three";
import { CanvasLoader } from "@/components/three/Loader";
import { useElementInViewport } from "@/lib/hooks";

type NumRef = RefObject<number>;

/** Shared night-factor (0 = day/charging, 1 = night/discharging), lerped smoothly. */
function useNightFactor(target: NumRef) {
  const nf = useRef(0);
  useFrame((_, dt) => {
    const t = THREE.MathUtils.clamp(target.current ?? 0, 0, 1);
    nf.current += (t - nf.current) * Math.min(dt * 3, 0.1);
  });
  return nf;
}

/** Particles flowing along a curve; brightness/speed scale with `activity`. */
function Flow({
  curve,
  color,
  count,
  activityRef,
}: {
  curve: THREE.Curve<THREE.Vector3>;
  color: string;
  count: number;
  activityRef: NumRef;
}) {
  const ref = useRef<THREE.Points>(null);
  const matRef = useRef<THREE.PointsMaterial>(null);
  const ts = useRef<Float32Array>(
    new Float32Array(Array.from({ length: count }, (_, i) => i / count))
  );

  const positions = useMemo(() => new Float32Array(count * 3), [count]);

  useFrame((_, dt) => {
    const pts = ref.current;
    if (!pts) return;
    const activity = activityRef.current ?? 0;
    const speed = (0.05 + activity * 0.35) * Math.min(dt * 60, 2);
    const arr = pts.geometry.attributes.position.array as Float32Array;
    const tmp = new THREE.Vector3();
    for (let i = 0; i < count; i++) {
      let t = ts.current[i] + speed * 0.016;
      if (t > 1) t -= 1;
      ts.current[i] = t;
      curve.getPoint(t, tmp);
      arr[i * 3] = tmp.x;
      arr[i * 3 + 1] = tmp.y;
      arr[i * 3 + 2] = tmp.z;
    }
    pts.geometry.attributes.position.needsUpdate = true;
    if (matRef.current) matRef.current.opacity = 0.2 + activity * 0.8;
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        ref={matRef}
        color={color}
        size={0.12}
        transparent
        opacity={0.4}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        sizeAttenuation
      />
    </points>
  );
}

/** Thin glowing conduit under the particles to imply a transmission path. */
function Conduit({ curve }: { curve: THREE.Curve<THREE.Vector3> }) {
  const geo = useMemo(
    () => new THREE.TubeGeometry(curve, 40, 0.02, 6, false),
    [curve]
  );
  return (
    <mesh geometry={geo}>
      <meshBasicMaterial color="#1b2733" transparent opacity={0.6} />
    </mesh>
  );
}

function SolarWind({ nf }: { nf: NumRef }) {
  const blades = useRef<THREE.Group>(null);
  const panelMat = useRef<THREE.MeshStandardMaterial>(null);
  useFrame((_, dt) => {
    if (blades.current) blades.current.rotation.z += dt * 1.2;
    // Panels glow more during the day (charging).
    if (panelMat.current)
      panelMat.current.emissiveIntensity = 0.2 + (1 - (nf.current ?? 0)) * 0.8;
  });
  return (
    <group position={[-4, 0, 0]}>
      {/* Solar panel */}
      <group position={[0, -0.3, 0]} rotation={[-0.5, 0.3, 0]}>
        <mesh>
          <boxGeometry args={[1.3, 0.05, 0.9]} />
          <meshStandardMaterial
            ref={panelMat}
            color="#0a1830"
            emissive="#4D7CFE"
            emissiveIntensity={0.6}
            metalness={0.4}
            roughness={0.3}
          />
        </mesh>
      </group>
      {/* Wind turbine */}
      <group position={[-0.4, 0.2, -0.6]}>
        <mesh position={[0, 0.6, 0]}>
          <cylinderGeometry args={[0.04, 0.06, 1.6, 8]} />
          <meshStandardMaterial color="#c9d4dd" metalness={0.3} roughness={0.6} />
        </mesh>
        <group ref={blades} position={[0, 1.4, 0.05]}>
          {[0, 1, 2].map((i) => (
            <mesh key={i} rotation={[0, 0, (i * Math.PI * 2) / 3]}>
              <boxGeometry args={[0.06, 0.8, 0.02]} />
              <meshStandardMaterial color="#e8eef3" metalness={0.2} roughness={0.7} />
            </mesh>
          ))}
        </group>
      </group>
    </group>
  );
}

function Bess() {
  return (
    <group position={[0, 0, 0]}>
      <mesh>
        <boxGeometry args={[1.1, 1.1, 0.9]} />
        <meshStandardMaterial
          color="#0e141c"
          emissive="#00E5FF"
          emissiveIntensity={0.35}
          metalness={0.7}
          roughness={0.3}
        />
      </mesh>
      <lineSegments>
        <edgesGeometry args={[new THREE.BoxGeometry(1.1, 1.1, 0.9)]} />
        <lineBasicMaterial color="#00E5FF" transparent opacity={0.7} />
      </lineSegments>
    </group>
  );
}

function City({ nf }: { nf: NumRef }) {
  const windows = useRef<THREE.MeshStandardMaterial[]>([]);
  const heights = useMemo(() => [1.4, 2.1, 1.0, 1.7, 1.2], []);
  useFrame(() => {
    // City lights come on at night (discharging).
    const intensity = 0.1 + (nf.current ?? 0) * 1.4;
    for (const m of windows.current) if (m) m.emissiveIntensity = intensity;
  });
  return (
    <group position={[4, 0, 0]}>
      {heights.map((h, i) => (
        <mesh key={i} position={[(i - 2) * 0.42, h / 2 - 0.4, 0]}>
          <boxGeometry args={[0.34, h, 0.34]} />
          <meshStandardMaterial
            ref={(m) => {
              if (m) windows.current[i] = m;
            }}
            color="#0b1017"
            emissive="#00FFA3"
            emissiveIntensity={0.1}
            metalness={0.5}
            roughness={0.5}
          />
        </mesh>
      ))}
    </group>
  );
}

/** Sun (day) morphs into moon-blue glow (night). */
function Sky({ nf }: { nf: NumRef }) {
  const light = useRef<THREE.DirectionalLight>(null);
  const orb = useRef<THREE.MeshBasicMaterial>(null);
  const day = useMemo(() => new THREE.Color("#FFD27D"), []);
  const night = useMemo(() => new THREE.Color("#9FB4FF"), []);
  const tmp = useMemo(() => new THREE.Color(), []);
  useFrame(() => {
    const n = nf.current ?? 0;
    tmp.copy(day).lerp(night, n);
    if (light.current) {
      light.current.intensity = 2.2 - n * 1.4;
      light.current.color.copy(tmp);
    }
    if (orb.current) orb.current.color.copy(tmp);
  });
  return (
    <group>
      <directionalLight ref={light} position={[-4, 4, 3]} intensity={2.2} />
      <mesh position={[-4.5, 3, -2]}>
        <sphereGeometry args={[0.5, 24, 24]} />
        <meshBasicMaterial ref={orb} color="#FFD27D" />
      </mesh>
    </group>
  );
}

function Scene({ target, lowPerf }: { target: NumRef; lowPerf: boolean }) {
  const nf = useNightFactor(target);

  // Charging activity peaks by day; discharging activity peaks at night.
  const chargeAct = useRef(1);
  const dischargeAct = useRef(0);
  useFrame(() => {
    chargeAct.current = 1 - nf.current;
    dischargeAct.current = nf.current;
  });

  const curveA = useMemo(
    () =>
      new THREE.QuadraticBezierCurve3(
        new THREE.Vector3(-3.4, 0.1, 0),
        new THREE.Vector3(-1.7, 1.1, 0),
        new THREE.Vector3(-0.5, 0.1, 0)
      ),
    []
  );
  const curveB = useMemo(
    () =>
      new THREE.QuadraticBezierCurve3(
        new THREE.Vector3(0.5, 0.1, 0),
        new THREE.Vector3(1.9, 1.1, 0),
        new THREE.Vector3(3.4, 0.1, 0)
      ),
    []
  );

  const count = lowPerf ? 70 : 140;

  return (
    <>
      <ambientLight intensity={0.5} />
      <pointLight position={[0, 2, 4]} intensity={12} color="#00E5FF" />
      <Sky nf={nf} />

      <SolarWind nf={nf} />
      <Bess />
      <City nf={nf} />

      <Conduit curve={curveA} />
      <Conduit curve={curveB} />
      <Flow curve={curveA} color="#00E5FF" count={count} activityRef={chargeAct} />
      <Flow curve={curveB} color="#00FFA3" count={count} activityRef={dischargeAct} />
    </>
  );
}

export function EnergyFlowCanvas({
  target,
  lowPerf = false,
}: {
  target: NumRef;
  lowPerf?: boolean;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const visible = useElementInViewport(canvasRef);
  return (
    <Canvas
      ref={canvasRef}
      frameloop={visible ? "always" : "never"}
      dpr={lowPerf ? [1, 1.5] : [1, 2]}
      camera={{ position: [0, 1.2, 7.5], fov: 42 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
    >
      <Suspense fallback={<CanvasLoader />}>
        <Scene target={target} lowPerf={lowPerf} />
      </Suspense>
    </Canvas>
  );
}
