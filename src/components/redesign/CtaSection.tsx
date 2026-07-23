import { MagneticButton } from "@/components/ui/MagneticButton";
import { Reveal } from "@/components/ui/Reveal";
import { VideoSlot } from "./VideoSlot";
import { ctaContent } from "@/lib/redesign";

/**
 * Closing CTA — VIDEO 06: slow aerial push-in over a container site at dusk,
 * looping under a 40–50% dark overlay.
 */
export function CtaSection() {
  return (
    <section id="company" className="scroll-mt-24">
      <div className="mx-auto max-w-[1440px] px-4 pb-10 md:px-7">
        <div
          id="contact"
          className="relative flex min-h-[520px] scroll-mt-28 flex-col items-center justify-center overflow-hidden rounded-[28px] border border-white/[.06] bg-[#080D10] px-6 py-20 text-center md:px-10"
        >
          <div className="absolute inset-0 opacity-80">
            <VideoSlot
              base="video-06-aerial"
              mode="loop"
              label="Aerial view of a Calyco storage site at dusk"
            />
          </div>
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "radial-gradient(80% 90% at 50% 100%, rgba(0,229,255,0.13), transparent 60%), linear-gradient(180deg, rgba(6,8,9,0.55), rgba(6,8,9,0.82))",
            }}
          />
          <div className="relative flex flex-col items-center">
            <Reveal>
              <h2 className="max-w-[800px] font-display text-4xl font-semibold leading-[1.06] tracking-[-0.045em] md:text-5xl xl:text-[64px]">
                {ctaContent.title}
              </h2>
            </Reveal>
            <Reveal delay={0.08}>
              <p className="mt-6 max-w-[560px] text-lg leading-relaxed text-white/65">
                {ctaContent.body}
              </p>
            </Reveal>
            <Reveal delay={0.14}>
              <div className="mt-10 flex flex-wrap justify-center gap-3.5">
                <MagneticButton
                  href="mailto:hello@calyco.energy?subject=Design%20my%20system"
                  className="px-8 py-4 text-base"
                >
                  {ctaContent.primary}
                </MagneticButton>
                <MagneticButton
                  href="mailto:engineering@calyco.energy"
                  variant="ghost"
                  className="px-8 py-4 text-base"
                >
                  {ctaContent.secondary}
                </MagneticButton>
              </div>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
