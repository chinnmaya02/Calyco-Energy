import { Reveal } from "@/components/ui/Reveal";
import { ticker } from "@/lib/redesign";

/** Slim stat ticker directly under the hero panels. */
export function TickerStats() {
  return (
    <div className="mx-auto max-w-[1440px] px-4 pt-5 md:px-7">
      <Reveal>
        <div className="grid grid-cols-2 overflow-hidden rounded-[20px] border border-white/[.07] bg-[#0A0F12] lg:grid-cols-4">
          {ticker.map((t, i) => (
            <div
              key={t.l}
              className={[
                "flex items-baseline gap-3 px-6 py-6 md:px-8",
                "border-white/[.06]",
                i % 2 === 0 ? "border-r" : "lg:border-r",
                i < 2 ? "border-b lg:border-b-0" : "",
                i === 3 ? "lg:border-r-0" : "",
              ].join(" ")}
            >
              <span className="whitespace-nowrap font-display text-2xl font-semibold tracking-[-0.03em] text-white md:text-[32px]">
                {t.v}
              </span>
              <span className="text-sm text-white/50">{t.l}</span>
            </div>
          ))}
        </div>
      </Reveal>
    </div>
  );
}
