import { Section } from "@/components/ui/Section";
import { Reveal } from "@/components/ui/Reveal";
import { software } from "@/lib/content";

export function SoftwarePlatform() {
  return (
    <Section
      id="software"
      eyebrow={software.eyebrow}
      title={software.title}
      intro={software.body}
    >
      <div className="grid gap-8 lg:grid-cols-2">
        {/* Feature list */}
        <div className="grid gap-4 sm:grid-cols-2">
          {software.features.map((f, i) => (
            <Reveal key={f.title} delay={i * 0.06}>
              <div className="h-full rounded-2xl border border-line bg-surface/40 p-6">
                <h3 className="text-lg font-semibold text-white">{f.title}</h3>
                <p className="mt-2 text-sm text-white/55">{f.body}</p>
              </div>
            </Reveal>
          ))}
        </div>

        {/* Faux telemetry panel — the "digital twin" feel */}
        <Reveal delay={0.1}>
          <div className="glass relative h-full overflow-hidden rounded-2xl p-8">
            <div className="flex items-center justify-between">
              <span className="text-xs uppercase tracking-[0.2em] text-white/40">
                Calyco OS · Live
              </span>
              <span className="flex items-center gap-2 text-xs text-ion">
                <span className="h-2 w-2 animate-pulse rounded-full bg-ion" />
                Online
              </span>
            </div>

            <div className="mt-8 grid grid-cols-2 gap-6">
              <Telemetry label="State of Charge" value="82%" bar={82} />
              <Telemetry label="Round-trip Eff." value="92%" bar={92} />
              <Telemetry label="Cell Temp" value="27°C" bar={45} />
              <Telemetry label="Power Flow" value="+3.4 MW" bar={68} />
            </div>

            <div className="mt-8 h-24 w-full">
              <Sparkline />
            </div>
          </div>
        </Reveal>
      </div>
    </Section>
  );
}

function Telemetry({
  label,
  value,
  bar,
}: {
  label: string;
  value: string;
  bar: number;
}) {
  return (
    <div>
      <div className="flex items-baseline justify-between">
        <span className="text-xs text-white/45">{label}</span>
        <span className="font-display text-lg font-semibold text-white">
          {value}
        </span>
      </div>
      <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/8">
        <div
          className="h-full rounded-full bg-gradient-to-r from-volt to-pulse"
          style={{ width: `${bar}%` }}
        />
      </div>
    </div>
  );
}

function Sparkline() {
  const pts = [10, 16, 12, 22, 18, 30, 26, 38, 32, 44, 40, 52];
  const max = 60;
  const path = pts
    .map((p, i) => {
      const x = (i / (pts.length - 1)) * 100;
      const y = 100 - (p / max) * 100;
      return `${i === 0 ? "M" : "L"}${x},${y}`;
    })
    .join(" ");
  return (
    <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="h-full w-full">
      <defs>
        <linearGradient id="spark" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#00E5FF" stopOpacity="0.4" />
          <stop offset="100%" stopColor="#00E5FF" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={`${path} L100,100 L0,100 Z`} fill="url(#spark)" />
      <path d={path} fill="none" stroke="#00E5FF" strokeWidth="1.2" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}
