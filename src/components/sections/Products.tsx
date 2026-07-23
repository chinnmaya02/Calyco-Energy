import { Section } from "@/components/ui/Section";
import { Reveal } from "@/components/ui/Reveal";
import { TiltCard } from "@/components/ui/TiltCard";
import { products } from "@/lib/content";

export function Products() {
  return (
    <Section id="products" eyebrow={products.eyebrow} title={products.title}>
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {products.items.map((p, i) => (
          <Reveal key={p.name} delay={i * 0.08}>
            <TiltCard className="h-full">
              <div className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-gradient-to-b from-surface/70 to-void p-7 transition-all hover:border-pulse/40 hover:shadow-glow">
                {/* Lift inner content slightly on the Z axis for depth */}
                <div className="mb-8 h-24 [transform:translateZ(30px)]">
                  <ProductGlyph index={i} />
                </div>
                <div className="text-xs uppercase tracking-[0.2em] text-pulse/80">
                  {p.spec}
                </div>
                <h3 className="mt-2 text-xl font-semibold">{p.name}</h3>
                <p className="mt-3 flex-1 text-sm leading-relaxed text-white/55">
                  {p.body}
                </p>
                <div className="mt-6 border-t border-line pt-4 text-lg font-semibold text-gradient-ion">
                  {p.metric}
                </div>
              </div>
            </TiltCard>
          </Reveal>
        ))}
      </div>
    </Section>
  );
}

/**
 * Hierarchy icon that actually means something: a single cell scales up into
 * a rack, then a container of cells, then an orchestrated fleet (VPP) —
 * mirroring the four product tiers.
 */
function ProductGlyph({ index }: { index: number }) {
  const glyphs = [CellGlyph, RackGlyph, ContainerGlyph, FleetGlyph];
  const Glyph = glyphs[index] ?? CellGlyph;
  return (
    <div className="flex h-full items-center text-pulse/80 transition-colors duration-500 group-hover:text-ion">
      <Glyph />
    </div>
  );
}

function CellGlyph() {
  return (
    <svg viewBox="0 0 64 48" className="h-16 w-auto" fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="27" y="8" width="10" height="34" rx="4" fill="currentColor" fillOpacity="0.08" />
      <rect x="29.5" y="4.5" width="5" height="4" rx="1.5" fill="currentColor" stroke="none" />
      <line x1="29" y1="17" x2="35" y2="17" opacity="0.5" />
      <line x1="29" y1="33" x2="35" y2="33" opacity="0.5" />
    </svg>
  );
}

function RackGlyph() {
  return (
    <svg viewBox="0 0 64 48" className="h-16 w-auto" fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="22" y="5" width="20" height="38" rx="3" fill="currentColor" fillOpacity="0.05" />
      {[9, 17, 25, 33].map((y) => (
        <rect
          key={y}
          x="26"
          y={y}
          width="12"
          height="5"
          rx="1.5"
          fill="currentColor"
          fillOpacity="0.15"
          strokeWidth="1.5"
        />
      ))}
    </svg>
  );
}

function ContainerGlyph() {
  return (
    <svg viewBox="0 0 64 48" className="h-16 w-auto" fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="8" y="12" width="48" height="26" rx="3" fill="currentColor" fillOpacity="0.05" />
      {[0, 1, 2, 3, 4].map((c) => (
        <rect
          key={c}
          x={13 + c * 9}
          y="17"
          width="6"
          height="16"
          rx="1.5"
          fill="currentColor"
          fillOpacity="0.15"
          strokeWidth="1.5"
        />
      ))}
      <line x1="16" y1="38" x2="16" y2="41" />
      <line x1="48" y1="38" x2="48" y2="41" />
    </svg>
  );
}

function FleetGlyph() {
  return (
    <svg viewBox="0 0 64 48" className="h-16 w-auto" fill="none" stroke="currentColor" strokeWidth="2">
      <g opacity="0.5">
        <line x1="32" y1="24" x2="14" y2="12" />
        <line x1="32" y1="24" x2="50" y2="12" />
        <line x1="32" y1="24" x2="16" y2="36" />
        <line x1="32" y1="24" x2="48" y2="36" />
      </g>
      <rect x="27" y="19" width="10" height="10" rx="2" fill="currentColor" fillOpacity="0.2" />
      {[
        [10, 8],
        [46, 8],
        [12, 32],
        [44, 32],
      ].map(([x, y], i) => (
        <rect
          key={i}
          x={x}
          y={y}
          width="8"
          height="8"
          rx="2"
          fill="currentColor"
          fillOpacity="0.12"
          strokeWidth="1.5"
        />
      ))}
    </svg>
  );
}
