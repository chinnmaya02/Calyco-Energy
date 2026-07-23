import { Section } from "@/components/ui/Section";
import { Reveal } from "@/components/ui/Reveal";
import { whyStorage } from "@/lib/content";

export function WhyStorage() {
  return (
    <Section
      id="why"
      eyebrow={whyStorage.eyebrow}
      title={whyStorage.title}
      intro={whyStorage.body}
    >
      <div className="grid gap-6 md:grid-cols-3">
        {whyStorage.points.map((p, i) => (
          <Reveal key={p.title} delay={i * 0.08}>
            <div className="group relative h-full overflow-hidden rounded-2xl border border-line bg-surface/40 p-8 transition-colors hover:border-pulse/40">
              <div className="absolute -right-10 -top-10 h-32 w-32 rounded-full bg-pulse/10 blur-2xl transition-opacity group-hover:opacity-100 opacity-0" />
              <div className="text-sm font-medium text-pulse">
                {String(i + 1).padStart(2, "0")}
              </div>
              <h3 className="mt-4 text-2xl font-semibold">{p.title}</h3>
              <p className="mt-3 text-white/55">{p.body}</p>
            </div>
          </Reveal>
        ))}
      </div>
    </Section>
  );
}
