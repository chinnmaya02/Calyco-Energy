import { HeroSplit } from "@/components/redesign/HeroSplit";
import { TickerStats } from "@/components/redesign/TickerStats";
import { Statement } from "@/components/redesign/Statement";
import { ExplodedSpotlight } from "@/components/redesign/ExplodedSpotlight";
import { EnergyFlowDuo } from "@/components/redesign/EnergyFlowDuo";
import { ProductTiers } from "@/components/redesign/ProductTiers";
import { CalycoOS } from "@/components/redesign/CalycoOS";
import { BigNumbers } from "@/components/redesign/BigNumbers";
import { CtaSection } from "@/components/redesign/CtaSection";

/**
 * Calyco redesign (from "Calyco Redesign.dc.html" in the claude.ai/design
 * project): hero split with the VIDEO 01 loop, stat ticker, statement,
 * scroll-scrubbed exploded container (VIDEO 02), day/night energy-flow duo
 * (VIDEO 03A/B), tier turntables (VIDEO 04), Calyco OS capture (VIDEO 05),
 * numbers, and the aerial CTA (VIDEO 06).
 */
export default function Home() {
  return (
    <>
      <HeroSplit />
      <TickerStats />
      <Statement />
      <ExplodedSpotlight />
      <EnergyFlowDuo />
      <ProductTiers />
      <CalycoOS />
      <BigNumbers />
      <CtaSection />
    </>
  );
}
