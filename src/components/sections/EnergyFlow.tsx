"use client";

import { useRef, useState } from "react";
import dynamic from "next/dynamic";
import { useScroll, useMotionValueEvent } from "framer-motion";
import { OverlayLoader } from "@/components/three/Loader";
import { usePrefersReducedMotion, useIsMobile, useMounted } from "@/lib/hooks";
import { cn } from "@/lib/utils";

const EnergyFlowCanvas = dynamic(
  () => import("@/components/three/EnergyFlowCanvas").then((m) => m.EnergyFlowCanvas),
  { ssr: false, loading: () => <OverlayLoader label="Loading energy flow scene" /> }
);

export function EnergyFlow() {
  const reduced = usePrefersReducedMotion();
  const isMobile = useIsMobile();
  const mounted = useMounted();

  // 0 = day / charging, 1 = night / discharging. Read by the canvas each frame.
  const targetRef = useRef(0);
  const manualRef = useRef(false);
  const [mode, setMode] = useState<0 | 1>(0);

  const sectionRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });

  // Auto day -> night as the section scrolls through, unless user toggled.
  useMotionValueEvent(scrollYProgress, "change", (v) => {
    if (manualRef.current) return;
    const next: 0 | 1 = v > 0.55 ? 1 : 0;
    targetRef.current = next;
    setMode((prev) => (prev !== next ? next : prev));
  });

  function choose(next: 0 | 1) {
    manualRef.current = true;
    targetRef.current = next;
    setMode(next);
  }

  const toggle = (
    <div className="inline-flex items-center gap-1 rounded-full border border-line bg-surface/60 p-1">
      <button
        onClick={() => choose(0)}
        aria-pressed={mode === 0}
        className={cn(
          "rounded-full px-4 py-2 text-sm font-medium transition-colors",
          mode === 0 ? "bg-pulse text-void" : "text-white/60 hover:text-white"
        )}
      >
        Day · Charging
      </button>
      <button
        onClick={() => choose(1)}
        aria-pressed={mode === 1}
        className={cn(
          "rounded-full px-4 py-2 text-sm font-medium transition-colors",
          mode === 1 ? "bg-ion text-void" : "text-white/60 hover:text-white"
        )}
      >
        Night · Discharging
      </button>
    </div>
  );

  const heading = (
    <div className="max-w-3xl">
      <span className="eyebrow">
        <span className="h-px w-8 bg-pulse/60" />
        Energy Flow
      </span>
      <h2 className="mt-5 text-4xl font-semibold leading-[1.05] md:text-5xl">
        From generation to grid, on your schedule.
      </h2>
      <p className="mt-5 text-lg text-white/60">
        By day, surplus solar and wind charge the system. By night, that stored
        power discharges to the grid, factories and homes.
      </p>
    </div>
  );

  // Reduced motion: static two-state diagram, no canvas.
  if (mounted && reduced) {
    return (
      <section id="energy-flow" className="scroll-mt-24 py-24 md:py-32">
        <div className="container-page">
          {heading}
          <div className="mt-12 grid gap-6 md:grid-cols-2">
            <div className="rounded-2xl border border-line bg-surface/40 p-8">
              <h3 className="text-lg font-semibold text-pulse">Day · Charging</h3>
              <p className="mt-2 text-sm text-white/60">
                Solar and wind → BESS. Surplus renewable energy is captured and
                stored instead of being curtailed.
              </p>
            </div>
            <div className="rounded-2xl border border-line bg-surface/40 p-8">
              <h3 className="text-lg font-semibold text-ion">
                Night · Discharging
              </h3>
              <p className="mt-2 text-sm text-white/60">
                BESS → grid and homes. Stored power is dispatched into the
                evening demand peak.
              </p>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      id="energy-flow"
      ref={sectionRef}
      className="scroll-mt-24 py-24 md:py-32"
    >
      <div className="container-page">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          {heading}
          {mounted && toggle}
        </div>

        <div
          className="relative mt-10 h-[55vh] w-full overflow-hidden rounded-3xl border border-line bg-gradient-to-b from-surface/40 to-void md:h-[60vh]"
          role="img"
          aria-label="Animated diagram of energy flowing from solar panels and a wind turbine into a battery storage unit and out to a city, switching between daytime charging and nighttime discharging."
        >
          {mounted && (
            <EnergyFlowCanvas target={targetRef} lowPerf={isMobile} />
          )}
          {/* Node labels */}
          <div className="pointer-events-none absolute inset-x-0 bottom-4 flex justify-between px-8 text-xs uppercase tracking-[0.2em] text-white/60">
            <span>Solar · Wind</span>
            <span className="text-pulse">Calyco BESS</span>
            <span>Grid · Homes</span>
          </div>
        </div>
      </div>
    </section>
  );
}
