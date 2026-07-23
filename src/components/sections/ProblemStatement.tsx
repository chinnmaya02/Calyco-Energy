import { Section } from "@/components/ui/Section";
import { Reveal } from "@/components/ui/Reveal";
import { problem } from "@/lib/content";

export function ProblemStatement() {
  return (
    <Section
      id="problem"
      eyebrow={problem.eyebrow}
      title={problem.title}
      intro={problem.body}
    >
      <div className="grid gap-4 sm:grid-cols-3">
        {problem.stats.map((s, i) => (
          <Reveal key={s.label} delay={i * 0.08}>
            <div className="glass h-full rounded-2xl p-8">
              <div className="text-gradient text-5xl font-semibold tracking-tightest">
                {s.value}
              </div>
              <p className="mt-4 text-sm leading-relaxed text-white/55">
                {s.label}
              </p>
            </div>
          </Reveal>
        ))}
      </div>
    </Section>
  );
}
