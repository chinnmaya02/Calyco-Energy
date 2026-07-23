import { Section } from "@/components/ui/Section";
import { Reveal } from "@/components/ui/Reveal";
import { projects } from "@/lib/content";

export function Projects() {
  return (
    <Section id="projects" eyebrow={projects.eyebrow} title={projects.title}>
      <div className="divide-y divide-line overflow-hidden rounded-2xl border border-line">
        {projects.items.map((p, i) => (
          <Reveal key={p.name} delay={i * 0.06}>
            <div className="group grid grid-cols-2 items-center gap-4 bg-surface/30 px-6 py-7 transition-colors hover:bg-surface-2 md:grid-cols-4 md:px-8">
              <div className="col-span-2 md:col-span-1">
                <div className="text-lg font-semibold text-white transition-colors group-hover:text-pulse">
                  {p.name}
                </div>
              </div>
              <div className="text-sm text-white/50">{p.location}</div>
              <div className="text-sm text-white/50">
                <span className="rounded-full border border-line px-3 py-1 text-xs">
                  {p.type}
                </span>
              </div>
              <div className="text-right font-display text-2xl font-semibold text-gradient">
                {p.capacity}
              </div>
            </div>
          </Reveal>
        ))}
      </div>
    </Section>
  );
}
