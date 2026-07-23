import { Section } from "@/components/ui/Section";
import { Reveal } from "@/components/ui/Reveal";
import { LogoMark } from "@/components/ui/Logo";
import { team } from "@/lib/content";

export function Team() {
  return (
    <Section id="team" eyebrow={team.eyebrow} title={team.title}>
      <div className="grid gap-6 md:grid-cols-3">
        {team.members.map((m, i) => (
          <Reveal key={m.name} delay={i * 0.08}>
            <div className="group relative h-full overflow-hidden rounded-2xl border border-line bg-surface/40 p-8 transition-colors hover:border-pulse/40">
              {/* Accent hairline lights up on hover */}
              <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-pulse/60 to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
              <div className="flex items-start justify-between">
                <span className="font-display text-6xl font-semibold leading-none text-white/10 transition-colors duration-500 group-hover:text-white/20">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <LogoMark className="h-6 text-pulse/30 transition-colors duration-500 group-hover:text-pulse" />
              </div>
              <h3 className="mt-8 text-xl font-semibold">{m.name}</h3>
              <p className="mt-2 text-sm text-white/55">{m.role}</p>
            </div>
          </Reveal>
        ))}
      </div>
    </Section>
  );
}
