/**
 * Lightweight, dependency-free definitions for the exploded BESS parts.
 * Kept separate from ExplodedBess.tsx (which pulls in three/R3F) so that
 * non-3D consumers (e.g. the annotation list) can import PARTS without
 * eagerly loading the WebGL bundle — preserving the dynamic import/code split.
 *
 * To swap in a real GLTF later: keep these ids matching your model's node
 * names, then map each node in ExplodedBess.tsx using `dir`/`mag` to control
 * how far it travels during the explode.
 */

export type PartDef = {
  id: string;
  label: string;
  /** Unit direction the part travels as it separates. */
  dir: [number, number, number];
  /** How far it travels at full explode. */
  mag: number;
};

export const PARTS: PartDef[] = [
  { id: "cooling", label: "Cooling System", dir: [0, 1, 0], mag: 2.4 },
  { id: "bms", label: "BMS", dir: [1, 0.2, 0.6], mag: 3.2 },
  { id: "inverter", label: "Inverter / PCS", dir: [-1, 0.2, 0.6], mag: 3.2 },
  { id: "racks", label: "Battery Racks", dir: [0, 0, 1], mag: 1.6 },
  { id: "modules", label: "Modules", dir: [0, -1, 0.4], mag: 2.2 },
  { id: "cells", label: "Cells", dir: [0.6, -0.6, 1], mag: 3.0 },
];

/** Descriptions paired 1:1 with PARTS (same order) for annotations. */
export const PART_INFO: Record<string, string> = {
  cooling: "Liquid thermal management holds every cell at its ideal temperature.",
  bms: "Cell-level balancing, isolation and state-of-charge estimation.",
  inverter: "Grid-forming conversion between stored DC and grid AC.",
  racks: "Modular DC blocks that scale capacity string by string.",
  modules: "Hot-swappable groups of cells with local monitoring.",
  cells: "LFP / sodium-ion chemistry engineered for 20-year duty.",
};
