"use client";

import { useRef } from "react";
import { Reveal } from "@/components/ui/Reveal";
import { VideoSlot, type VideoSlotHandle } from "./VideoSlot";
import { tiersContent } from "@/lib/redesign";

/**
 * Product tiers — VIDEO 04: each card's media area plays its 4s 360°
 * turntable while hovered (poster still otherwise; in-view autoplay on touch).
 */
export function ProductTiers() {
  return (
    <section id="system" className="scroll-mt-24 pt-28 md:pt-32">
      <div className="mx-auto max-w-[1440px] px-6 md:px-10">
        <Reveal>
          <span className="eyebrow">
            <span className="h-px w-7 bg-pulse/50" />
            {tiersContent.eyebrow}
          </span>
        </Reveal>
        <Reveal delay={0.05}>
          <h2 className="mb-12 mt-5 font-display text-4xl font-semibold leading-[1.05] tracking-[-0.045em] md:mb-14 md:text-5xl xl:text-[56px]">
            {tiersContent.titleLines[0]}
            <br />
            {tiersContent.titleLines[1]}
          </h2>
        </Reveal>
      </div>
      <div className="mx-auto grid max-w-[1440px] gap-4 px-4 sm:grid-cols-2 md:px-7 xl:grid-cols-4">
        {tiersContent.tiers.map((tier, i) => (
          <TierCard key={tier.name} tier={tier} index={i} />
        ))}
      </div>
    </section>
  );
}

function TierCard({
  tier,
  index,
}: {
  tier: (typeof tiersContent.tiers)[number];
  index: number;
}) {
  const slot = useRef<VideoSlotHandle | null>(null);
  return (
    <Reveal delay={index * 0.06} className="h-full">
      <div
        className="group relative flex h-full flex-col overflow-hidden rounded-3xl border border-white/[.07] bg-[#0A0F12] transition-colors duration-500 hover:border-pulse/35"
        onPointerEnter={() => slot.current?.hoverStart()}
        onPointerLeave={() => slot.current?.hoverEnd()}
      >
        <div
          className="relative h-[210px] overflow-hidden md:h-[220px]"
          style={{
            background:
              "radial-gradient(80% 90% at 50% 100%, rgba(0,229,255,0.10), transparent 70%)",
          }}
        >
          <VideoSlot
            ref={slot}
            base={`video-${tier.clip}`}
            mode="hover"
            label={`${tier.name} turntable`}
          />
        </div>
        <div className="flex flex-1 flex-col px-6 pb-7 pt-6">
          <div className="text-[11px] uppercase tracking-[0.2em] text-pulse/75">
            {tier.spec}
          </div>
          <div className="mt-2 font-display text-[23px] font-semibold tracking-[-0.02em] text-white">
            {tier.name}
          </div>
          <p className="mt-2.5 flex-1 text-sm leading-relaxed text-white/50">
            {tier.body}
          </p>
          <div className="mt-5 font-display text-[19px] font-semibold text-ion">
            {tier.metric}
          </div>
        </div>
      </div>
    </Reveal>
  );
}
