"use client";

import { motion, useScroll, useSpring } from "framer-motion";
import { usePrefersReducedMotion } from "@/lib/hooks";

/**
 * A thin "energy line" fixed to the left edge that draws itself downward as
 * the whole page scrolls, tying the sections together. Purely decorative.
 */
export function ScrollEnergyLine() {
  const reduce = usePrefersReducedMotion();
  const { scrollYProgress } = useScroll();
  const scaleY = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 30,
    restDelta: 0.001,
  });

  if (reduce) return null;

  return (
    <div
      aria-hidden
      className="pointer-events-none fixed left-2 top-0 z-40 hidden h-screen w-px md:block"
    >
      <div className="absolute inset-0 bg-white/5" />
      <motion.div
        style={{ scaleY, transformOrigin: "top" }}
        className="absolute inset-0 bg-gradient-to-b from-pulse via-volt to-ion shadow-glow"
      />
    </div>
  );
}
