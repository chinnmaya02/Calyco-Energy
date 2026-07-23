import { Reveal } from "@/components/ui/Reveal";
import { bigStats } from "@/lib/redesign";

/** Proof, in four large numbers. */
export function BigNumbers() {
  return (
    <section id="projects" className="scroll-mt-24">
      <div className="mx-auto grid max-w-[1440px] grid-cols-1 gap-10 px-6 py-28 sm:grid-cols-2 md:px-10 md:py-36 xl:grid-cols-4 xl:gap-5">
        {bigStats.map((s, i) => (
          <Reveal key={s.l} delay={i * 0.06}>
            <div className="border-t border-white/[.12] pt-7">
              <div className="font-display text-6xl font-semibold leading-none tracking-[-0.05em] text-white xl:text-[74px]">
                {s.v}
              </div>
              <div className="mt-3.5 text-base text-white/50">{s.l}</div>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
