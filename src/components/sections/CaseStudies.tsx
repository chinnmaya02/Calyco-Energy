import { Section } from "@/components/ui/Section";
import { Reveal } from "@/components/ui/Reveal";
import { caseStudies } from "@/lib/content";

export function CaseStudies() {
  return (
    <Section
      id="case-studies"
      eyebrow={caseStudies.eyebrow}
      title={caseStudies.title}
    >
      <div className="grid gap-6 md:grid-cols-2">
        {caseStudies.items.map((c, i) => (
          <Reveal key={c.client} delay={i * 0.1}>
            <div className="relative h-full overflow-hidden rounded-3xl border border-line bg-gradient-to-br from-surface/70 to-void p-8 md:p-10">
              <div className="absolute -right-16 -top-16 h-48 w-48 rounded-full bg-pulse/10 blur-3xl" />
              <span className="text-xs uppercase tracking-[0.2em] text-white/40">
                {c.client}
              </span>
              <div className="mt-6 text-3xl font-semibold leading-tight text-gradient md:text-4xl">
                {c.result}
              </div>
              <p className="mt-5 text-white/55">{c.body}</p>
            </div>
          </Reveal>
        ))}
      </div>
    </Section>
  );
}
