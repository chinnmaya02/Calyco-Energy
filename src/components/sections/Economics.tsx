import { Section } from "@/components/ui/Section";
import { Reveal } from "@/components/ui/Reveal";
import { economics } from "@/lib/content";

export function Economics() {
  return (
    <Section
      id="economics"
      eyebrow={economics.eyebrow}
      title={economics.title}
      intro={economics.body}
    >
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {economics.metrics.map((m, i) => (
          <Reveal key={m.label} delay={i * 0.08}>
            <div className="glass h-full rounded-2xl p-8 text-center">
              <div className="text-gradient-ion text-4xl font-semibold tracking-tightest md:text-5xl">
                {m.value}
              </div>
              <p className="mt-3 text-sm text-white/55">{m.label}</p>
            </div>
          </Reveal>
        ))}
      </div>
    </Section>
  );
}
