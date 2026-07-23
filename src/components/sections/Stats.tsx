"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { OverlayLoader } from "@/components/three/Loader";
import {
  usePrefersReducedMotion,
  useIsMobile,
  useInView,
  useMounted,
} from "@/lib/hooks";

const StatsCanvas = dynamic(
  () => import("@/components/three/StatsCanvas").then((m) => m.StatsCanvas),
  { ssr: false, loading: () => <OverlayLoader label="Loading stats visualization" /> }
);

type Metric = {
  value: number;
  fill: number; // 0..1 target fill height for its 3D cell
  label: string;
  format: (n: number) => string;
};

const METRICS: Metric[] = [
  {
    value: 5000,
    fill: 0.9,
    label: "MWh deployed",
    format: (n) => Math.round(n).toLocaleString(),
  },
  {
    value: 10000,
    fill: 0.8,
    label: "Charge cycles",
    format: (n) => `${Math.round(n).toLocaleString()}+`,
  },
  {
    value: 92,
    fill: 0.92,
    label: "Round-trip efficiency",
    format: (n) => `${n.toFixed(0)}%`,
  },
  {
    value: 180000,
    fill: 0.7,
    label: "Tonnes CO₂ avoided / yr",
    format: (n) => Math.round(n).toLocaleString(),
  },
];

const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);

export function Stats() {
  const reduced = usePrefersReducedMotion();
  const isMobile = useIsMobile();
  const mounted = useMounted();

  const sectionRef = useRef<HTMLDivElement>(null);
  const inView = useInView(sectionRef, { once: true, margin: "-100px" });

  const progressRef = useRef(0); // read by the 3D canvas each frame
  const [display, setDisplay] = useState<number[]>(() =>
    METRICS.map(() => 0)
  );

  // Count up (and drive the 3D fill) once, when scrolled into view.
  useEffect(() => {
    if (!inView) return;

    if (reduced) {
      progressRef.current = 1;
      // Jump straight to final values; this effect drives an animation (an
      // external system), which is the sanctioned use of setState in effects.
      // eslint-disable-next-line react-hooks/set-state-in-effect -- animation sync
      setDisplay(METRICS.map((m) => m.value));
      return;
    }

    let raf = 0;
    const start = performance.now();
    const duration = 1800;
    const tick = (now: number) => {
      const p = Math.min((now - start) / duration, 1);
      const eased = easeOut(p);
      progressRef.current = eased;
      setDisplay(METRICS.map((m) => m.value * eased));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, reduced]);

  return (
    <section id="stats" ref={sectionRef} className="scroll-mt-24 py-24 md:py-32">
      <div className="container-page">
        <div className="mb-14 max-w-3xl">
          <span className="eyebrow">
            <span className="h-px w-8 bg-pulse/60" />
            By the Numbers
          </span>
          <h2 className="mt-5 text-4xl font-semibold leading-[1.05] md:text-5xl">
            Impact you can measure.
          </h2>
        </div>

        <div className="grid items-center gap-10 lg:grid-cols-2">
          {/* 3D filling cells */}
          <div
            className="relative order-2 h-[360px] w-full lg:order-1 lg:h-[440px]"
            role="img"
            aria-label="Four battery cells filling up to represent deployed capacity, charge cycles, efficiency and CO2 avoided."
          >
            {mounted &&
              (reduced ? (
                <StaticBars fills={METRICS.map((m) => m.fill)} />
              ) : (
                <StatsCanvas
                  progress={progressRef}
                  fills={METRICS.map((m) => m.fill)}
                  lowPerf={isMobile}
                />
              ))}
          </div>

          {/* Count-up figures */}
          <div className="order-1 grid grid-cols-2 gap-4 lg:order-2">
            {METRICS.map((m, i) => (
              <div
                key={m.label}
                className="glass rounded-2xl p-6 md:p-8"
              >
                <div className="text-gradient text-4xl font-semibold tracking-tightest tabular-nums md:text-5xl">
                  {m.format(display[i] ?? 0)}
                </div>
                <p className="mt-3 text-sm text-white/55">{m.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/** Static, WebGL-free fill bars shown under prefers-reduced-motion. */
function StaticBars({ fills }: { fills: number[] }) {
  const colors = ["#00E5FF", "#00FFA3", "#4D7CFE", "#B8FFF9"];
  return (
    <div className="flex h-full items-end justify-center gap-4 px-4 pb-6 sm:gap-6">
      {fills.map((f, i) => (
        <div
          key={i}
          className="flex h-full w-14 items-end overflow-hidden rounded-xl border border-line bg-surface/40 sm:w-16"
        >
          <div
            className="w-full rounded-b-xl"
            style={{
              height: `${Math.round(f * 100)}%`,
              backgroundImage: `linear-gradient(to top, ${colors[i % colors.length]}, ${colors[i % colors.length]}55)`,
            }}
          />
        </div>
      ))}
    </div>
  );
}
