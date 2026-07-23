import { Reveal } from "@/components/ui/Reveal";
import { vision } from "@/lib/content";

export function Vision() {
  return (
    <section id="vision" className="relative scroll-mt-24 overflow-hidden py-32 md:py-44">
      <div className="absolute inset-0 bg-radial-pulse opacity-60" />
      <div className="absolute inset-x-0 top-0 hairline" />
      <div className="container-page relative">
        <div className="mx-auto max-w-4xl text-center">
          <Reveal>
            <span className="eyebrow">
              <span className="h-px w-8 bg-pulse/60" />
              {vision.eyebrow}
            </span>
          </Reveal>
          <Reveal delay={0.05}>
            <h2 className="mt-6 text-4xl font-semibold leading-[1.05] md:text-6xl">
              <span className="text-gradient">{vision.title}</span>
            </h2>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-white/60 md:text-xl">
              {vision.body}
            </p>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
