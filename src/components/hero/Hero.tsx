"use client";

import { useRef, useState } from "react";
import dynamic from "next/dynamic";
import {
  motion,
  useScroll,
  useTransform,
  useMotionValueEvent,
  type MotionValue,
} from "framer-motion";
import { hero } from "@/lib/content";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { usePrefersReducedMotion, useIsMobile } from "@/lib/hooks";
import { OverlayLoader } from "@/components/three/Loader";

// The 3D scene is client-only; skip SSR to avoid hydrating a WebGL canvas.
const HeroCanvas = dynamic(
  () => import("./HeroCanvas").then((m) => m.HeroCanvas),
  { ssr: false, loading: () => <OverlayLoader label="Loading 3D battery scene" /> }
);

function SceneText({
  index,
  total,
  progress,
  label,
  title,
  body,
}: {
  index: number;
  total: number;
  progress: MotionValue<number>;
  label: string;
  title: string;
  body: string;
}) {
  const start = 0.12 + (index / total) * 0.82;
  const span = 0.82 / total;
  const opacity = useTransform(
    progress,
    [start - span * 0.4, start + span * 0.25, start + span * 0.75, start + span],
    [0, 1, 1, 0]
  );
  const y = useTransform(
    progress,
    [start - span * 0.4, start + span * 0.5, start + span],
    [30, 0, -30]
  );

  return (
    <motion.div
      style={{ opacity, y }}
      className="pointer-events-none absolute inset-x-0 bottom-[14vh] px-6"
    >
      <div className="container-page">
        <div className="max-w-xl">
          <span className="eyebrow">{label}</span>
          <h3 className="mt-4 text-4xl font-semibold leading-[1.05] md:text-6xl">
            {title}
          </h3>
          <p className="mt-4 text-lg text-white/60 md:text-xl">{body}</p>
        </div>
      </div>
    </motion.div>
  );
}

/** Static, motion-free hero for prefers-reduced-motion users. */
function StaticHero() {
  return (
    <section
      id="top"
      className="relative flex min-h-screen items-center justify-center overflow-hidden px-6 py-32 text-center"
    >
      <div className="absolute inset-0 bg-radial-pulse opacity-70" />
      <div
        className="absolute inset-0 bg-grid-faint [background-size:60px_60px] opacity-[0.3] [mask-image:radial-gradient(ellipse_at_center,black,transparent_75%)]"
        aria-hidden
      />
      <div className="relative">
        <span className="eyebrow mb-6">
          <span className="h-px w-8 bg-pulse/60" />
          Generate. Store. Deliver.
        </span>
        <h1 className="max-w-4xl text-5xl font-semibold leading-[1.02] md:text-7xl">
          <span className="text-gradient">Store Energy.</span>
          <br />
          Deliver Power. Anytime.
        </h1>
        <p className="mx-auto mt-6 max-w-2xl text-lg text-white/60 md:text-xl">
          {hero.subtitle}
        </p>
        <div className="mt-10 flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
          <MagneticButton href="#contact">Design your system</MagneticButton>
          <MagneticButton href="#how-it-works" variant="ghost">
            See how it works
          </MagneticButton>
        </div>
      </div>
    </section>
  );
}

export function Hero() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef(0);
  const reduced = usePrefersReducedMotion();
  const isMobile = useIsMobile();

  const { scrollYProgress } = useScroll({
    target: wrapRef,
    offset: ["start start", "end end"],
  });

  // Once the intro fades, mark it inert so its (invisible) CTAs leave the
  // tab order and stop receiving pointer events.
  const [introHidden, setIntroHidden] = useState(false);

  useMotionValueEvent(scrollYProgress, "change", (v) => {
    progressRef.current = v;
    const hidden = v > 0.1;
    setIntroHidden((prev) => (prev !== hidden ? hidden : prev));
  });

  const introOpacity = useTransform(scrollYProgress, [0, 0.1], [1, 0]);
  const introY = useTransform(scrollYProgress, [0, 0.1], [0, -40]);
  const hint = useTransform(scrollYProgress, [0, 0.06], [1, 0]);

  // Respect reduced motion with a fully static hero.
  if (reduced) return <StaticHero />;

  return (
    <section id="top" ref={wrapRef} className="relative h-[300vh]">
      <div className="sticky top-0 h-screen w-full overflow-hidden">
        {/* Ambient backdrop */}
        <div className="absolute inset-0 bg-radial-pulse opacity-70" />
        <div className="absolute inset-0 bg-grid-faint [background-size:60px_60px] opacity-[0.35] [mask-image:radial-gradient(ellipse_at_center,black,transparent_75%)]" />

        {/* 3D scene */}
        <div
          className="absolute inset-0"
          role="img"
          aria-label="Interactive 3D battery storage container with energy particles flowing through it, charging and discharging."
        >
          <HeroCanvas progress={progressRef} lowPerf={isMobile} />
        </div>

        {/* Intro headline */}
        <motion.div
          style={{
            opacity: introOpacity,
            y: introY,
            pointerEvents: introHidden ? "none" : "auto",
          }}
          aria-hidden={introHidden}
          inert={introHidden || undefined}
          className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center"
        >
          <span className="eyebrow mb-6">
            <span className="h-px w-8 bg-pulse/60" />
            Generate. Store. Deliver.
          </span>
          <h1 className="max-w-4xl text-5xl font-semibold leading-[1.02] md:text-7xl lg:text-8xl">
            <span className="text-gradient">Store Energy.</span>
            <br />
            Deliver Power. Anytime.
          </h1>
          <p className="mt-6 max-w-2xl text-lg text-white/60 md:text-xl">
            {hero.subtitle}
          </p>
          <div className="mt-10 flex flex-col items-center gap-4 sm:flex-row">
            <MagneticButton href="#contact">Design your system</MagneticButton>
            <MagneticButton href="#how-it-works" variant="ghost">
              See how it works
            </MagneticButton>
          </div>
        </motion.div>

        {/* Scene captions */}
        {hero.scenes.map((s, i) => (
          <SceneText
            key={s.id}
            index={i}
            total={hero.scenes.length}
            progress={scrollYProgress}
            label={s.label}
            title={s.title}
            body={s.body}
          />
        ))}

        {/* Scroll hint */}
        <motion.div
          style={{ opacity: hint }}
          className="absolute inset-x-0 bottom-8 flex justify-center"
        >
          <div className="flex flex-col items-center gap-2 text-xs uppercase tracking-[0.3em] text-white/60">
            Scroll
            <span className="h-10 w-px animate-pulse-line bg-gradient-to-b from-pulse to-transparent" />
          </div>
        </motion.div>
      </div>
    </section>
  );
}
