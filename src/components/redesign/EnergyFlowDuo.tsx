"use client";

import { useState } from "react";
import { Reveal } from "@/components/ui/Reveal";
import { VideoSlot } from "./VideoSlot";
import { energyFlowContent } from "@/lib/redesign";
import { cn } from "@/lib/utils";

type Mode = "day" | "night";

/**
 * "One asset. Two jobs a day." — VIDEO 03A (day charging) and 03B (night
 * discharging) side by side. The toggle swaps the copy and shifts emphasis
 * between the two loops, crossfading their brightness.
 */
export function EnergyFlowDuo() {
  const [mode, setMode] = useState<Mode>("day");
  const copy = energyFlowContent[mode];

  return (
    <section className="scroll-mt-24 pt-24 md:pt-28">
      <div className="mx-auto max-w-[1440px] px-6 md:px-10">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <Reveal>
            <h2 className="font-display text-4xl font-semibold leading-[1.05] tracking-[-0.045em] md:text-5xl xl:text-[56px]">
              {energyFlowContent.titleLines[0]}
              <br />
              {energyFlowContent.titleLines[1]}
            </h2>
          </Reveal>
          <Reveal delay={0.08}>
            <div
              className="flex rounded-full border border-white/10 bg-[#0A0F12] p-1"
              role="tablist"
              aria-label="Charging cycle"
            >
              {(["day", "night"] as const).map((m) => (
                <button
                  key={m}
                  role="tab"
                  aria-selected={mode === m}
                  onClick={() => setMode(m)}
                  className={cn(
                    "rounded-full px-5 py-2.5 text-sm font-semibold transition-colors md:px-[22px]",
                    mode === m ? "bg-pulse text-[#04161A]" : "text-white/60 hover:text-white"
                  )}
                >
                  {m === "day"
                    ? energyFlowContent.toggleDay
                    : energyFlowContent.toggleNight}
                </button>
              ))}
            </div>
          </Reveal>
        </div>
      </div>

      <div className="mx-auto mt-10 grid max-w-[1440px] gap-5 px-4 md:px-7 lg:grid-cols-2">
        <FlowCard
          video="video-03a-day"
          videoLabel="Diorama: solar and wind charging the battery by day"
          eyebrow={copy.left.eyebrow}
          title={copy.left.title}
          body={copy.left.body}
          emphasized={mode === "day"}
        />
        <FlowCard
          video="video-03b-night"
          videoLabel="Diorama: the battery powering the city at night"
          eyebrow={copy.right.eyebrow}
          title={copy.right.title}
          body={copy.right.body}
          emphasized={mode === "night"}
        />
      </div>
    </section>
  );
}

function FlowCard({
  video,
  videoLabel,
  eyebrow,
  title,
  body,
  emphasized,
}: {
  video: string;
  videoLabel: string;
  eyebrow: string;
  title: string;
  body: string;
  emphasized: boolean;
}) {
  return (
    <div
      className={cn(
        "relative min-h-[420px] overflow-hidden rounded-[28px] border transition-all duration-700 md:min-h-[460px]",
        emphasized
          ? "border-pulse/25 bg-[#0A1114]"
          : "border-white/[.06] bg-[#0A0F12]"
      )}
    >
      <div
        className={cn(
          "absolute inset-0 transition-opacity duration-700",
          emphasized ? "opacity-90" : "opacity-40"
        )}
      >
        <VideoSlot base={video} mode="loop" label={videoLabel} />
      </div>
      {/* readability scrim over the top of the diorama */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "linear-gradient(180deg, rgba(6,8,9,0.82) 0%, rgba(6,8,9,0.35) 38%, rgba(6,8,9,0) 62%)",
        }}
      />
      <div className="relative z-[2] px-7 pt-9 md:px-11 md:pt-11">
        <div className="text-xs tracking-[0.25em] text-white/55">{eyebrow}</div>
        <div className="mt-3 font-display text-2xl font-semibold tracking-[-0.03em] text-white md:text-[32px]">
          {title}
        </div>
        <p className="mt-3 max-w-[380px] text-base leading-relaxed text-white/60">
          {body}
        </p>
      </div>
    </div>
  );
}
