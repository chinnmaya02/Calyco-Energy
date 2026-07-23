import { Section } from "@/components/ui/Section";
import { Reveal } from "@/components/ui/Reveal";
import { applications } from "@/lib/content";

export function Applications() {
  return (
    <Section
      id="applications"
      eyebrow={applications.eyebrow}
      title={applications.title}
    >
      <div className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-line bg-line md:grid-cols-3 lg:grid-cols-5">
        {applications.items.map((item, i) => (
          <Reveal key={item} delay={(i % 5) * 0.05}>
            <div className="group flex h-full min-h-36 flex-col justify-between bg-surface/60 p-6 transition-colors hover:bg-surface-2">
              <span className="text-xs font-medium text-white/50">
                {String(i + 1).padStart(2, "0")}
              </span>
              <span className="mt-6 text-sm font-medium leading-snug text-white/80 transition-colors group-hover:text-pulse">
                {item}
              </span>
            </div>
          </Reveal>
        ))}
      </div>
    </Section>
  );
}
