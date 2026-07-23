import { Section } from "@/components/ui/Section";
import { Reveal } from "@/components/ui/Reveal";
import { techStack } from "@/lib/content";

export function TechnologyStack() {
  return (
    <Section
      id="technology"
      eyebrow={techStack.eyebrow}
      title={techStack.title}
    >
      <div className="grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
        {techStack.layers.map((l, i) => (
          <Reveal key={l.title} delay={(i % 3) * 0.06}>
            <div className="group h-full bg-surface/60 p-8 transition-colors hover:bg-surface-2">
              <div className="flex items-center gap-3">
                <span className="h-8 w-1 rounded-full bg-gradient-to-b from-pulse to-volt transition-all group-hover:from-ion group-hover:to-ion" />
                <span className="text-xs font-medium uppercase tracking-[0.2em] text-white/40">
                  Layer {String(i + 1).padStart(2, "0")}
                </span>
              </div>
              <h3 className="mt-5 text-xl font-semibold">{l.title}</h3>
              <p className="mt-2 text-sm text-white/55">{l.body}</p>
            </div>
          </Reveal>
        ))}
      </div>
    </Section>
  );
}
