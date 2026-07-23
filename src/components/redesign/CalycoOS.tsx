import { Reveal } from "@/components/ui/Reveal";
import { VideoSlot } from "./VideoSlot";
import { osContent } from "@/lib/redesign";

/**
 * Calyco OS — VIDEO 05: a product-UI motion capture (fleet map pans, price
 * spike hits, dispatch fires, revenue ticks up, SOC dips). Plays once when
 * scrolled into view, then holds its last frame.
 */
export function CalycoOS() {
  return (
    <section id="software" className="scroll-mt-24 pt-28 md:pt-32">
      <div className="mx-auto max-w-[1440px] px-4 md:px-7">
        <div
          className="relative grid overflow-hidden rounded-[28px] border border-white/[.06] lg:grid-cols-[0.85fr_1.15fr]"
          style={{
            background:
              "radial-gradient(100% 100% at 100% 0%, #0C1418 0%, #080D10 60%)",
          }}
        >
          <div className="flex flex-col justify-center px-6 py-12 md:px-12 lg:py-16 xl:pl-16">
            <Reveal>
              <span className="eyebrow">
                <span className="h-px w-7 bg-pulse/50" />
                {osContent.eyebrow}
              </span>
            </Reveal>
            <Reveal delay={0.05}>
              <h2 className="mt-5 font-display text-4xl font-semibold leading-[1.06] tracking-[-0.045em] md:text-5xl xl:text-[52px]">
                {osContent.title}
              </h2>
            </Reveal>
            <div className="mt-9 flex flex-col gap-[18px]">
              {osContent.features.map((f, i) => (
                <Reveal key={f.title} delay={0.1 + i * 0.05}>
                  <div className="flex items-baseline gap-3.5">
                    <span className="h-[7px] w-[7px] flex-none -translate-y-0.5 rounded-full bg-pulse" />
                    <div>
                      <span className="text-[17px] font-semibold text-white">
                        {f.title}
                      </span>
                      <span className="text-[15px] text-white/50">
                        {" "}
                        — {f.body}
                      </span>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>

          {/* dashboard shell, rising from the panel edge */}
          <div className="relative flex items-end px-4 pt-6 sm:px-8 lg:pl-6 lg:pr-14 lg:pt-14">
            <Reveal className="w-full" delay={0.1}>
              <div
                className="relative w-full overflow-hidden rounded-t-2xl border border-b-0 border-white/[.09] bg-[#0B1116]"
                style={{
                  boxShadow: "0 -30px 80px -40px rgba(0,229,255,0.2)",
                  aspectRatio: "1280 / 736",
                }}
              >
                <VideoSlot
                  base="video-05-os"
                  mode="once"
                  label="Calyco OS fleet view: price spike detected, dispatch executed, revenue rising"
                />
              </div>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
