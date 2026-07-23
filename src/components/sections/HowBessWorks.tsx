"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { howItWorks } from "@/lib/content";
import { PARTS, PART_INFO } from "@/components/three/bessParts";
import { OverlayLoader } from "@/components/three/Loader";
import { usePrefersReducedMotion, useIsMobile, useMounted } from "@/lib/hooks";
import { cn } from "@/lib/utils";

gsap.registerPlugin(ScrollTrigger);

const ExplodedBess = dynamic(
  () => import("@/components/three/ExplodedBess").then((m) => m.ExplodedBess),
  { ssr: false, loading: () => <OverlayLoader label="Loading exploded battery view" /> }
);

export function HowBessWorks() {
  const reduced = usePrefersReducedMotion();
  const isMobile = useIsMobile();

  const rootRef = useRef<HTMLDivElement>(null);
  const explodeRef = useRef(0);
  const activeRef = useRef(0);
  const [activeStage, setActiveStage] = useState(0);
  const mounted = useMounted();

  // Decide interaction mode only after mount (avoids SSR/hydration mismatch).
  const interactive = mounted && !reduced && !isMobile;

  // Desktop: pin the section and scrub the explode factor with scroll.
  useEffect(() => {
    if (!interactive || !rootRef.current) return;
    const st = ScrollTrigger.create({
      trigger: rootRef.current,
      start: "top top",
      end: "+=2000",
      pin: true,
      scrub: true,
      onUpdate: (self) => {
        const p = self.progress;
        explodeRef.current = p;
        const stage = Math.min(
          PARTS.length - 1,
          Math.floor(p * PARTS.length)
        );
        activeRef.current = stage;
        setActiveStage((prev) => (prev !== stage ? stage : prev));
      },
    });
    ScrollTrigger.refresh();
    return () => st.kill();
  }, [interactive]);

  // Mobile (motion allowed): show a fixed mid-explode, auto-rotating view.
  useEffect(() => {
    if (mounted && !reduced && isMobile) {
      explodeRef.current = 0.55;
      activeRef.current = -1; // no single focus; all labels dimmed-visible
    }
  }, [mounted, reduced, isMobile]);

  const heading = (
    <div className="max-w-3xl">
      <span className="eyebrow">
        <span className="h-px w-8 bg-pulse/60" />
        {howItWorks.eyebrow}
      </span>
      <h2 className="mt-5 text-4xl font-semibold leading-[1.05] md:text-5xl">
        {howItWorks.title}
      </h2>
    </div>
  );

  // ---- Reduced motion: fully static explanation, no canvas ----
  if (mounted && reduced) {
    return (
      <section id="how-it-works" className="scroll-mt-24 py-24 md:py-32">
        <div className="container-page">
          {heading}
          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {PARTS.map((p) => (
              <div
                key={p.id}
                className="rounded-2xl border border-line bg-surface/40 p-6"
              >
                <h3 className="text-lg font-semibold text-white">{p.label}</h3>
                <p className="mt-2 text-sm text-white/55">{PART_INFO[p.id]}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  // ---- Mobile: canvas above, annotation list below (no pin) ----
  if (mounted && isMobile) {
    return (
      <section id="how-it-works" className="scroll-mt-24 py-20">
        <div className="container-page">
          {heading}
          <div
            className="relative mt-10 h-[60vh] w-full"
            role="img"
            aria-label="Exploded view of a battery storage container showing cooling system, BMS, inverter, racks, modules and cells."
          >
            <ExplodedBess explode={explodeRef} active={activeRef} lowPerf />
          </div>
          <div className="mt-8 grid gap-3">
            {PARTS.map((p) => (
              <div
                key={p.id}
                className="rounded-xl border border-line bg-surface/40 p-4"
              >
                <h3 className="text-base font-semibold text-white">{p.label}</h3>
                <p className="mt-1 text-sm text-white/55">{PART_INFO[p.id]}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  // ---- Desktop: pinned, scroll-scrubbed exploded view ----
  return (
    <section
      id="how-it-works"
      ref={rootRef}
      className="relative h-screen overflow-hidden"
    >
      {/* Full-bleed 3D scene */}
      <div
        className="absolute inset-0"
        role="img"
        aria-label="Exploded view of a battery storage container that disassembles as you scroll, revealing the cooling system, BMS, inverter, racks, modules and cells."
      >
        {interactive && (
          <ExplodedBess explode={explodeRef} active={activeRef} />
        )}
      </div>

      {/* Overlay: heading + live annotation list */}
      <div className="pointer-events-none relative flex h-full items-center">
        <div className="container-page">
          <div className="max-w-md">
            {heading}
            <ol className="mt-8 space-y-2">
              {PARTS.map((p, i) => {
                const isActive = i === activeStage;
                return (
                  <li
                    key={p.id}
                    className={cn(
                      "rounded-xl border p-3 transition-all duration-300",
                      isActive
                        ? "glass border-pulse/40 shadow-glow"
                        : "border-transparent opacity-50"
                    )}
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className={cn(
                          "flex h-7 w-7 items-center justify-center rounded-md text-xs font-semibold transition-colors",
                          isActive
                            ? "bg-pulse text-void"
                            : "bg-white/8 text-white/60"
                        )}
                      >
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <span className="text-sm font-medium text-white">
                        {p.label}
                      </span>
                    </div>
                    {isActive && (
                      <p className="mt-2 pl-10 text-sm text-white/60">
                        {PART_INFO[p.id]}
                      </p>
                    )}
                  </li>
                );
              })}
            </ol>
            <p className="mt-6 text-xs uppercase tracking-[0.25em] text-white/55">
              Scroll to disassemble
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
