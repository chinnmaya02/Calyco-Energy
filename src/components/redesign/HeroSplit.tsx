import { MagneticButton } from "@/components/ui/MagneticButton";
import { Reveal } from "@/components/ui/Reveal";
import { VideoSlot } from "./VideoSlot";
import { heroContent } from "@/lib/redesign";

/**
 * Hero — split panels. Left: message + CTAs on a deep radial panel.
 * Right: VIDEO 01 hero loop (container turntable) with HTML callouts on top,
 * per the hims-style direction in the design file.
 */
export function HeroSplit() {
  return (
    <section id="top" className="pt-24 md:pt-28">
      <div className="mx-auto max-w-[1440px] px-4 md:px-7">
        <div className="grid gap-5 lg:grid-cols-[0.92fr_1.08fr]">
          {/* message panel */}
          <div
            className="relative flex min-h-[520px] flex-col justify-between overflow-hidden rounded-[28px] p-8 sm:p-12 xl:p-14 lg:min-h-[640px]"
            style={{
              background:
                "radial-gradient(120% 100% at 0% 0%, #0E1B1E 0%, #0A1114 55%, #080D10 100%)",
            }}
          >
            <div>
              <Reveal>
                <span className="eyebrow">
                  <span className="h-px w-7 bg-pulse/50" />
                  {heroContent.eyebrow}
                </span>
              </Reveal>
              <Reveal delay={0.06}>
                <h1 className="mt-7 font-display text-5xl font-semibold leading-[1.02] tracking-[-0.045em] sm:text-6xl xl:text-[72px]">
                  {heroContent.titleLines[0]}
                  <br />
                  {heroContent.titleLines[1]}
                  <br />
                  <span className="bg-gradient-to-r from-mist to-pulse bg-clip-text text-transparent">
                    {heroContent.titleAccent}
                  </span>
                </h1>
              </Reveal>
              <Reveal delay={0.12}>
                <p className="mt-7 max-w-[420px] text-lg leading-relaxed text-white/60">
                  {heroContent.body}
                </p>
              </Reveal>
            </div>
            <Reveal delay={0.18}>
              <div className="mt-10 flex flex-wrap items-center gap-3.5">
                <MagneticButton href="#contact" className="px-7 py-4 text-base">
                  {heroContent.ctaPrimary}
                </MagneticButton>
                <MagneticButton
                  href="#software"
                  variant="ghost"
                  className="px-7 py-4 text-base"
                >
                  {heroContent.ctaSecondary}
                </MagneticButton>
              </div>
            </Reveal>
          </div>

          {/* film panel — VIDEO 01 */}
          <div className="relative min-h-[420px] overflow-hidden rounded-[28px] bg-[#080D10] sm:min-h-[520px] lg:min-h-[640px]">
            <div className="absolute inset-0">
              <VideoSlot
                base="video-01-hero"
                mode="loop"
                preload="auto"
                label="Calyco Container on a dark stage, charging"
              />
            </div>
            <div
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  "radial-gradient(70% 60% at 50% 45%, rgba(0,229,255,0.10), transparent 70%)",
              }}
            />

            {/* callouts stay HTML, as annotated */}
            <div className="pointer-events-none absolute left-[7%] top-[12%] hidden md:block">
              <div className="text-sm font-semibold text-white/90">
                {heroContent.callouts[0].title}
              </div>
              <div className="mt-1 max-w-[170px] text-[13px] leading-snug text-white/50">
                {heroContent.callouts[0].body}
              </div>
              <svg width="120" height="90" className="mt-1.5 block">
                <path
                  d="M4,4 L4,60 L110,86"
                  fill="none"
                  stroke="rgba(0,229,255,0.6)"
                  strokeWidth="1.5"
                />
                <circle cx="4" cy="4" r="3.5" fill="#00E5FF" />
              </svg>
            </div>
            <div className="pointer-events-none absolute right-[7%] top-[30%] hidden text-right md:block">
              <div className="text-sm font-semibold text-white/90">
                {heroContent.callouts[1].title}
              </div>
              <div className="ml-auto mt-1 max-w-[170px] text-[13px] leading-snug text-white/50">
                {heroContent.callouts[1].body}
              </div>
              <svg width="120" height="80" className="ml-auto mt-1.5 block">
                <path
                  d="M116,4 L116,50 L10,76"
                  fill="none"
                  stroke="rgba(0,229,255,0.6)"
                  strokeWidth="1.5"
                />
                <circle cx="116" cy="4" r="3.5" fill="#00E5FF" />
              </svg>
            </div>

            {/* bottom status bar */}
            <div
              className="absolute inset-x-0 bottom-0 flex items-center justify-between px-6 py-5 md:px-8"
              style={{
                background:
                  "linear-gradient(180deg, transparent, rgba(4,7,8,0.85))",
              }}
            >
              <span className="text-[11px] tracking-[0.25em] text-white/55 md:text-xs">
                {heroContent.panelLabel}
              </span>
              <span className="flex items-center gap-2 text-[13px] text-ion">
                <span className="h-[7px] w-[7px] animate-pulse-line rounded-full bg-ion" />
                {heroContent.panelStatus}
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
