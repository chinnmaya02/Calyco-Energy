/**
 * Central content model for the Calyco Energy site.
 * Keeps copy out of components so sections stay presentational and
 * content can later be sourced from a CMS (Sanity) without refactors.
 */

export const brand = {
  name: "Calyco",
  full: "Calyco Energy",
  tagline: "Generate. Store. Deliver.",
  mission:
    "Transform energy from a commodity into an intelligent, always-available digital infrastructure layer.",
} as const;

export type NavLink = { label: string; href: string };

export const navLinks: NavLink[] = [
  { label: "How it works", href: "#how-it-works" },
  { label: "Products", href: "#products" },
  { label: "Software", href: "#software" },
  { label: "Applications", href: "#applications" },
  { label: "Projects", href: "#projects" },
  { label: "Company", href: "#vision" },
];

export const hero = {
  title: "Store Energy. Deliver Power. Anytime.",
  subtitle:
    "Utility-scale battery storage for renewable integration, data centers and grid resilience.",
  scenes: [
    {
      id: "generation",
      label: "01 — Generation",
      title: "Clean power, captured.",
      body: "Solar and wind generate more energy than the grid can use in the moment.",
    },
    {
      id: "capture",
      label: "02 — Capture",
      title: "Routed into storage.",
      body: "Surplus electrons travel through transmission into Calyco containers.",
    },
    {
      id: "storage",
      label: "03 — Storage",
      title: "Cells activate.",
      body: "Thousands of cells charge in sequence until the container is full.",
    },
    {
      id: "delivery",
      label: "04 — Delivery",
      title: "Dispatched on demand.",
      body: "When the sun sets, stored power flows to cities, factories and data centers.",
    },
  ],
} as const;

export const problem = {
  eyebrow: "The Problem",
  title: "Renewables are abundant. Availability is not.",
  body: "Solar and wind now out-compete fossil fuels on cost, but they generate when nature decides, not when demand peaks. Without storage, clean energy is curtailed by day and replaced by fossil peakers at night.",
  stats: [
    { value: "30%+", label: "of renewable generation curtailed at peak supply" },
    { value: "2×", label: "evening demand vs midday solar output" },
    { value: "24/7", label: "load profile of modern AI data centers" },
  ],
};

export const whyStorage = {
  eyebrow: "Why Storage Matters",
  title: "Storage is the missing layer of the energy internet.",
  body: "Batteries decouple generation from consumption. They turn intermittent renewables into firm, dispatchable power and give operators a controllable asset on both sides of the meter.",
  points: [
    {
      title: "Firm the grid",
      body: "Absorb midday surplus and discharge into the evening peak.",
    },
    {
      title: "Stabilize frequency",
      body: "Respond in milliseconds to keep the grid at 50/60 Hz.",
    },
    {
      title: "Guarantee uptime",
      body: "Seamless backup for critical loads and hyperscale compute.",
    },
  ],
};

export const howItWorks = {
  eyebrow: "How BESS Works",
  title: "From electron to dispatch in four stages.",
  steps: [
    {
      n: "01",
      title: "Charge",
      body: "Surplus power from solar, wind or the grid flows into the cells as chemical energy.",
    },
    {
      n: "02",
      title: "Manage",
      body: "The BMS balances every cell while the EMS optimizes for price, health and demand.",
    },
    {
      n: "03",
      title: "Cool",
      body: "Liquid thermal management holds cells at their ideal temperature for safety and life.",
    },
    {
      n: "04",
      title: "Discharge",
      body: "Inverters convert stored DC into grid-synchronized AC, dispatched on command.",
    },
  ],
};

export const applications = {
  eyebrow: "Applications",
  title: "One platform. Every use case.",
  items: [
    "Renewable Energy Integration",
    "Peak Shaving",
    "Demand Charge Reduction",
    "Energy Arbitrage",
    "Frequency Regulation",
    "Microgrids",
    "Data Centers",
    "EV Charging Infrastructure",
    "Industrial Backup Power",
    "Virtual Power Plants",
  ],
};

export const products = {
  eyebrow: "Products",
  title: "Engineered as a system, not a box.",
  items: [
    {
      name: "Calyco Cell",
      spec: "LFP / Sodium-ion",
      body: "Long-cycle chemistry built for 20-year utility duty and thermal stability.",
      metric: "10,000+ cycles",
    },
    {
      name: "Calyco Rack",
      spec: "Modular DC block",
      body: "Hot-swappable modules with integrated BMS and string-level monitoring.",
      metric: "1.5 MWh / unit",
    },
    {
      name: "Calyco Container",
      spec: "20ft utility unit",
      body: "Liquid-cooled, fire-suppressed enclosure that ships and commissions fast.",
      metric: "5 MWh / container",
    },
    {
      name: "Calyco Grid",
      spec: "Plant-scale array",
      body: "Containers orchestrated into a single dispatchable virtual power plant.",
      metric: "GWh-scale",
    },
  ],
};

export const software = {
  eyebrow: "Software Platform",
  title: "Calyco OS — the intelligence layer.",
  body: "Every asset is a live node. Calyco OS forecasts, optimizes and dispatches across your fleet, turning hardware into a self-improving energy network.",
  features: [
    { title: "Digital Twin", body: "Real-time SOC, temperature and power flow for every cell." },
    { title: "Predictive Dispatch", body: "AI forecasting bids energy into the most valuable market." },
    { title: "Fleet Health", body: "Anomaly detection and warranty-grade degradation tracking." },
    { title: "Grid Services API", body: "Programmatic control for aggregators and utilities." },
  ],
};

export const techStack = {
  eyebrow: "Technology Stack",
  title: "Built on proven, safe chemistry and modern controls.",
  layers: [
    { title: "Cell Chemistry", body: "LFP and sodium-ion for safety, abundance and longevity." },
    { title: "Battery Management", body: "Cell-level balancing, isolation and state estimation." },
    { title: "Thermal System", body: "Closed-loop liquid cooling with predictive control." },
    { title: "Power Conversion", body: "Grid-forming inverters with black-start capability." },
    { title: "Energy Management", body: "Site-level optimization across markets and loads." },
    { title: "Cloud Intelligence", body: "Fleet analytics, forecasting and remote operations." },
  ],
};

export const projects = {
  eyebrow: "Projects",
  title: "Deployed where the grid needs it most.",
  items: [
    { name: "Rajasthan Solar Firming", capacity: "250 MWh", location: "Rajasthan, IN", type: "Utility" },
    { name: "Chennai Data Center Backup", capacity: "80 MWh", location: "Tamil Nadu, IN", type: "C&I" },
    { name: "Gujarat Wind Integration", capacity: "180 MWh", location: "Gujarat, IN", type: "Utility" },
    { name: "Bengaluru Microgrid", capacity: "40 MWh", location: "Karnataka, IN", type: "Microgrid" },
  ],
};

export const caseStudies = {
  eyebrow: "Case Studies",
  title: "Outcomes, not just megawatt-hours.",
  items: [
    {
      client: "Hyperscale Data Center",
      result: "100% uptime through 14 grid outages",
      body: "A 80 MWh Calyco system carried critical AI compute load with sub-cycle transfer, eliminating diesel dependency.",
    },
    {
      client: "Solar IPP",
      result: "+38% revenue via energy arbitrage",
      body: "Calyco OS shifted midday surplus into evening peaks, monetizing curtailed generation across day-ahead markets.",
    },
  ],
};

export const economics = {
  eyebrow: "Economics & ROI",
  title: "Storage that pays for itself.",
  body: "Model revenue across arbitrage, capacity, ancillary services and demand-charge savings. Typical utility projects reach payback in under six years with a 20-year asset life.",
  metrics: [
    { value: "< 6 yrs", label: "Typical payback period" },
    { value: "20 yrs", label: "Designed asset lifetime" },
    { value: "92%", label: "Round-trip efficiency" },
    { value: "4", label: "Stacked revenue streams" },
  ],
};

export const vision = {
  eyebrow: "Company Vision",
  title: "An always-on planet, powered by intelligence.",
  body: "We are building the storage and software backbone for a grid that never dims. Calyco makes clean energy firm, dispatchable and abundant, everywhere it is needed.",
};

export const team = {
  eyebrow: "Team",
  title: "Engineers from energy, silicon and software.",
  members: [
    { name: "Leadership", role: "Energy systems & power electronics" },
    { name: "Software", role: "Controls, ML forecasting & platform" },
    { name: "Operations", role: "EPC, safety & field deployment" },
  ],
};

export const contact = {
  eyebrow: "Contact",
  title: "Let's build your energy infrastructure.",
  body: "Tell us about your site, load profile and goals. Our engineers will scope a system and model the returns.",
  ctas: [
    { label: "Design your system", primary: true },
    { label: "Talk to an engineer", primary: false },
    { label: "Get the spec sheet", primary: false },
  ],
};
