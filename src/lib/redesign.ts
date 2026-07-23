/**
 * Content model for the "Calyco Redesign" page (from Calyco Redesign.dc.html
 * in the claude.ai/design project). Copy lives here so the section components
 * stay presentational, mirroring the pattern in content.ts.
 */

export const redesignNav = [
  { label: "System", href: "#system" },
  { label: "Inside", href: "#inside" },
  { label: "Software", href: "#software" },
  { label: "Projects", href: "#projects" },
  { label: "Company", href: "#company" },
] as const;

export const heroContent = {
  eyebrow: "Generate · Store · Deliver",
  titleLines: ["Power that", "waits for"],
  titleAccent: "the right moment.",
  body: "Utility-scale battery storage that turns intermittent renewables into firm, dispatchable power — for grids, factories and AI data centers.",
  ctaPrimary: "Design your system",
  ctaSecondary: "Watch the film · 90s",
  panelLabel: "CALYCO CONTAINER · 20FT UTILITY UNIT",
  panelStatus: "Charging",
  callouts: [
    {
      title: "Liquid cooling",
      body: "holds every cell at its ideal temperature",
      side: "left" as const,
    },
    {
      title: "5 MWh / container",
      body: "ships and commissions in weeks",
      side: "right" as const,
    },
  ],
} as const;

export const ticker = [
  { v: "5 GWh", l: "deployed & contracted" },
  { v: "92%", l: "round-trip efficiency" },
  { v: "<6 yrs", l: "typical payback" },
  { v: "180k t", l: "CO₂ avoided / yr" },
] as const;

export const statement = {
  dim1: "Renewables are abundant. ",
  bright1: "Availability is not.",
  dim2: " Solar and wind generate when nature decides — ",
  bright2: "Calyco makes clean power dispatchable, on demand.",
} as const;

export const explodedContent = {
  eyebrow: "Inside the container",
  titleLines: ["Six layers.", "One dispatchable", "machine."],
  layers: [
    { n: "01", title: "Cooling", body: "liquid thermal management" },
    { n: "02", title: "BMS", body: "cell-level balancing & isolation" },
    { n: "03", title: "Inverter / PCS", body: "grid-forming, black-start" },
    { n: "04", title: "Battery Racks", body: "hot-swappable DC blocks" },
    { n: "05", title: "Modules", body: "string-level monitoring" },
    { n: "06", title: "Cells", body: "LFP / sodium-ion, 10,000+ cycles" },
  ],
} as const;

export const energyFlowContent = {
  titleLines: ["One asset.", "Two jobs a day."],
  toggleDay: "Day · Charging",
  toggleNight: "Night · Discharging",
  day: {
    left: {
      eyebrow: "06:00 — 18:00",
      title: "Charging on surplus sun & wind",
      body: "Midday generation that would be curtailed flows into Calyco containers instead.",
    },
    right: {
      eyebrow: "18:00 — 06:00",
      title: "Ready for the evening peak",
      body: "Stored energy stands by for dispatch the moment demand climbs.",
    },
  },
  night: {
    left: {
      eyebrow: "06:00 — 18:00",
      title: "Charged and waiting",
      body: "The fleet holds a full state of charge, bid into evening markets.",
    },
    right: {
      eyebrow: "18:00 — 06:00",
      title: "Discharging into the peak",
      body: "Stored power flows to the grid, factories and homes — firm, clean, on schedule.",
    },
  },
} as const;

export const tiersContent = {
  eyebrow: "The system",
  titleLines: ["From a single cell", "to a gigawatt fleet."],
  tiers: [
    {
      clip: "04a-cell",
      spec: "LFP / Sodium-ion",
      name: "Calyco Cell",
      body: "Long-cycle chemistry built for 20-year utility duty and thermal stability.",
      metric: "10,000+ cycles",
    },
    {
      clip: "04b-rack",
      spec: "Modular DC block",
      name: "Calyco Rack",
      body: "Hot-swappable modules with integrated BMS and string-level monitoring.",
      metric: "1.5 MWh / unit",
    },
    {
      clip: "04c-container",
      spec: "20ft utility unit",
      name: "Calyco Container",
      body: "Liquid-cooled, fire-suppressed enclosure that ships and commissions fast.",
      metric: "5 MWh / container",
    },
    {
      clip: "04d-grid",
      spec: "Plant-scale array",
      name: "Calyco Grid",
      body: "Containers orchestrated into a single dispatchable virtual power plant.",
      metric: "GWh-scale",
    },
  ],
} as const;

export const osContent = {
  eyebrow: "Calyco OS",
  title: "Hardware stores it. Software makes it pay.",
  features: [
    {
      title: "Digital Twin",
      body: "real-time SOC, temperature and power flow for every cell",
    },
    {
      title: "Predictive Dispatch",
      body: "AI forecasting bids energy into the most valuable market",
    },
    {
      title: "Fleet Health",
      body: "anomaly detection and warranty-grade degradation tracking",
    },
    {
      title: "Grid Services API",
      body: "programmatic control for aggregators and utilities",
    },
  ],
  screenLabel: "CALYCO OS · FLEET VIEW",
  screenStatus: "247 assets online",
} as const;

export const bigStats = [
  { v: "5,000", l: "MWh deployed across utility, C&I and microgrid sites" },
  { v: "100%", l: "uptime through 14 grid outages for hyperscale compute" },
  { v: "+38%", l: "IPP revenue unlocked via energy arbitrage" },
  { v: "20 yr", l: "designed asset lifetime on proven chemistry" },
] as const;

export const ctaContent = {
  title: "Let's build your energy infrastructure.",
  body: "Tell us about your site, load profile and goals. Our engineers will scope a system and model the returns.",
  primary: "Design your system",
  secondary: "Talk to an engineer",
} as const;

/**
 * Video asset manifest. Files live in /public/videos as
 *   {base}.webm  (VP9)      — listed first, smallest
 *   {base}.mp4   (H.265/H.264) — Safari & fallback
 *   {base}-poster.jpg        — poster frame
 * Replace any of them with real gen-AI renders (same names) and the UI
 * picks them up unchanged. See VIDEO-PROMPTS.md for the generation prompts.
 */
export const videoSrc = (base: string) => ({
  webm: `/videos/${base}.webm`,
  mp4: `/videos/${base}.mp4`,
  poster: `/videos/${base}-poster.jpg`,
});
