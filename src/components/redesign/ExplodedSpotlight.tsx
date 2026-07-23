"use client";

import { useEffect, useRef, useState } from "react";
import { Reveal } from "@/components/ui/Reveal";
import { usePrefersReducedMotion } from "@/lib/hooks";
import { explodedContent } from "@/lib/redesign";
import {
  clip02Explode,
  explodeActiveLayer,
  EXPLODE_SCRUB_END,
} from "@/lib/clips/clip02Explode";
import { cn } from "@/lib/utils";

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

/**
 * "Inside the container" — VIDEO 02, scrubbed by scroll position.
 * The exploded-assembly animation is rendered frame-exactly on canvas from
 * the same code that produced /videos/video-02-explode.mp4, so scrubbing is
 * perfectly smooth (no video seeking). Scrolling through the section
 * disassembles the container layer by layer; the list tracks the active layer.
 */
export function ExplodedSpotlight() {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [scrubActive, setActive] = useState(-1);
  const reduced = usePrefersReducedMotion();
  // under reduced motion the canvas holds the fully-exploded frame
  const active = reduced ? explodedContent.layers.length - 1 : scrubActive;

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    canvas.width = clip02Explode.width;
    canvas.height = clip02Explode.height;

    let raf = 0;
    let lastT = -1;
    let lastActive = -2;

    const draw = (t: number) => {
      if (Math.abs(t - lastT) < 0.004) return;
      lastT = t;
      clip02Explode.render(ctx, t, canvas.width, canvas.height);
      const idx = explodeActiveLayer(t);
      if (idx !== lastActive) {
        lastActive = idx;
        setActive(idx);
      }
    };

    if (reduced) {
      // static fully-exploded frame instead of scroll-linked motion
      draw(clip02Explode.posterT);
      return;
    }

    const loop = () => {
      raf = requestAnimationFrame(loop);
      const rect = wrap.getBoundingClientRect();
      const vh = window.innerHeight;
      if (rect.bottom < -300 || rect.top > vh + 300) return; // off-screen
      const total = rect.height - vh;
      const p = total > 0 ? clamp(-rect.top / total, 0, 1) : 0.6;
      draw(0.02 + p * (EXPLODE_SCRUB_END - 0.02));
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [reduced]);

  return (
    <section id="inside" className="scroll-mt-20">
      <div
        ref={wrapRef}
        className={cn(
          "relative mx-auto max-w-[1440px] px-4 md:px-7",
          !reduced && "h-[240vh] lg:h-[280vh]"
        )}
      >
        <div
          className={cn(
            "overflow-hidden rounded-[28px] border border-white/[.06]",
            !reduced &&
              "sticky top-[76px] md:top-[88px] h-[calc(100dvh-96px)] md:h-[calc(100dvh-112px)]"
          )}
          style={{
            background:
              "radial-gradient(90% 90% at 70% 30%, #0D161B 0%, #080D10 60%)",
          }}
        >
          <div className="grid h-full grid-rows-[auto_1fr] lg:grid-rows-1 lg:grid-cols-[0.9fr_1.1fr]">
            {/* copy + layer list */}
            <div className="flex flex-col justify-center px-6 py-8 md:px-12 lg:py-14 xl:pl-16">
              <Reveal>
                <span className="eyebrow">
                  <span className="h-px w-7 bg-pulse/50" />
                  {explodedContent.eyebrow}
                </span>
              </Reveal>
              <Reveal delay={0.05}>
                <h2 className="mt-5 font-display text-4xl font-semibold leading-[1.05] tracking-[-0.045em] md:text-5xl xl:text-[56px]">
                  {explodedContent.titleLines[0]}
                  <br />
                  {explodedContent.titleLines[1]}
                  <br />
                  {explodedContent.titleLines[2]}
                </h2>
              </Reveal>
              <div className="mt-6 flex flex-col gap-1 lg:mt-11">
                {explodedContent.layers.map((l, i) => (
                  <div
                    key={l.n}
                    className={cn(
                      "flex items-baseline gap-3 rounded-xl px-3 py-2 transition-colors duration-300 md:gap-4 md:px-4 md:py-3",
                      i === active
                        ? "bg-pulse/[.07]"
                        : "hover:bg-pulse/[.04]"
                    )}
                  >
                    <span
                      className={cn(
                        "min-w-6 text-[13px] transition-colors",
                        i === active ? "text-pulse" : "text-pulse/50"
                      )}
                    >
                      {l.n}
                    </span>
                    <span
                      className={cn(
                        "text-base font-medium transition-colors md:text-lg",
                        i === active ? "text-white" : "text-white/70"
                      )}
                    >
                      {l.title}
                    </span>
                    <span className="hidden text-sm text-white/45 sm:inline">
                      {l.body}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* scrubbed explode canvas */}
            <div className="relative min-h-[40vh] lg:min-h-0">
              <canvas
                ref={canvasRef}
                className="absolute inset-0 h-full w-full object-contain"
                aria-label="Exploded view of a Calyco container: cooling, BMS, inverter, racks, modules and cells separating as you scroll"
                role="img"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
