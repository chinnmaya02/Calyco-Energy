/**
 * Shared drawing math for the procedural video clips (see clips/index.ts).
 * Every animated term in a looping clip must use frequencies of k·2π/duration
 * so the last frame lands exactly on the first — that is what makes the
 * MediaRecorder exports seamless loops.
 */

export const TWO_PI = Math.PI * 2;

export type ClipDef = {
  id: string;
  label: string;
  duration: number;
  width: number;
  height: number;
  loop: boolean;
  /** Time (s) of the frame used as the poster image. */
  posterT: number;
  /** MediaRecorder videoBitsPerSecond target, in Mbps. */
  bitrateMbps: number;
  render: (ctx: CanvasRenderingContext2D, t: number, w: number, h: number) => void;
};

export const clamp = (v: number, a: number, b: number) =>
  Math.min(b, Math.max(a, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const smoothstep = (a: number, b: number, v: number) => {
  const t = clamp((v - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};
export const easeOutCubic = (t: number) => 1 - Math.pow(1 - clamp(t, 0, 1), 3);
export const easeInOutCubic = (t: number) => {
  const x = clamp(t, 0, 1);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
};
/** Bell curve centered on `c`, ~zero outside c±w. Used for rim-light flashes. */
export const bell = (t: number, c: number, w: number) => {
  const x = (t - c) / w;
  return Math.exp(-x * x * 4);
};
export const fract = (v: number) => v - Math.floor(v);

/** Deterministic PRNG so star fields / window orders are stable per frame. */
export function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* ---------------------------------------------------------------- 3D mini rig */

export type V3 = [number, number, number];

export const rotY = ([x, y, z]: V3, a: number): V3 => {
  const c = Math.cos(a);
  const s = Math.sin(a);
  return [x * c + z * s, y, -x * s + z * c];
};
export const rotX = ([x, y, z]: V3, a: number): V3 => {
  const c = Math.cos(a);
  const s = Math.sin(a);
  return [x, y * c - z * s, y * s + z * c];
};

export type Camera = {
  cx: number;
  cy: number;
  /** focal length in scene units */
  f: number;
  /** z pushed away from camera */
  zOff: number;
  yaw: number;
  pitch: number;
  scale: number;
};

export function project(p: V3, cam: Camera): [number, number, number] {
  const r = rotX(rotY(p, cam.yaw), cam.pitch);
  const z = r[2] + cam.zOff;
  const k = cam.f / Math.max(1, cam.f + z);
  return [cam.cx + r[0] * k * cam.scale, cam.cy + r[1] * k * cam.scale, z];
}

export type Face = {
  pts: [number, number][];
  depth: number;
  /** unrotated outward normal, used for simple top-light shading */
  normal: V3;
};

/**
 * Faces of an axis-aligned box centered at `c` (before camera rotation),
 * half-extents hw/hh/hd. Faces come back depth-sorted, farthest first.
 */
export function boxFaces(
  c: V3,
  hw: number,
  hh: number,
  hd: number,
  cam: Camera
): Face[] {
  const corner = (sx: number, sy: number, sz: number): V3 => [
    c[0] + sx * hw,
    c[1] + sy * hh,
    c[2] + sz * hd,
  ];
  // y is screen-down, so -1 is the top of the box.
  const defs: { idx: [V3, V3, V3, V3]; normal: V3 }[] = [
    { idx: [corner(-1, -1, -1), corner(1, -1, -1), corner(1, 1, -1), corner(-1, 1, -1)], normal: [0, 0, -1] }, // front
    { idx: [corner(1, -1, -1), corner(1, -1, 1), corner(1, 1, 1), corner(1, 1, -1)], normal: [1, 0, 0] }, // right
    { idx: [corner(-1, -1, 1), corner(-1, -1, -1), corner(-1, 1, -1), corner(-1, 1, 1)], normal: [-1, 0, 0] }, // left
    { idx: [corner(-1, -1, 1), corner(1, -1, 1), corner(1, -1, -1), corner(-1, -1, -1)], normal: [0, -1, 0] }, // top
    { idx: [corner(1, -1, 1), corner(-1, -1, 1), corner(-1, 1, 1), corner(1, 1, 1)], normal: [0, 0, 1] }, // back
    { idx: [corner(-1, 1, -1), corner(1, 1, -1), corner(1, 1, 1), corner(-1, 1, 1)], normal: [0, 1, 0] }, // bottom
  ];
  const faces: Face[] = defs.map((d) => {
    const proj = d.idx.map((p) => project(p, cam));
    return {
      pts: proj.map((p) => [p[0], p[1]] as [number, number]),
      depth: proj.reduce((s, p) => s + p[2], 0) / 4,
      normal: d.normal,
    };
  });
  faces.sort((a, b) => b.depth - a.depth);
  return faces;
}

/** True if the projected polygon winds counter-clockwise (i.e. faces camera). */
export function facesCamera(pts: [number, number][]) {
  let area = 0;
  for (let i = 0; i < pts.length; i++) {
    const [x1, y1] = pts[i];
    const [x2, y2] = pts[(i + 1) % pts.length];
    area += x1 * y2 - x2 * y1;
  }
  return area < 0;
}

export function pathPoly(ctx: CanvasRenderingContext2D, pts: [number, number][]) {
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.closePath();
}

/**
 * Map the unit square onto a quad with an affine fit of corners 0/1/3.
 * Slightly wrong under strong perspective, invisible at our camera distances.
 * Callers draw content in [0,1]² inside `fn`.
 */
export function inQuad(
  ctx: CanvasRenderingContext2D,
  q: [number, number][],
  fn: () => void
) {
  const [p0, p1, , p3] = q;
  ctx.save();
  pathPoly(ctx, q);
  ctx.clip();
  ctx.transform(p1[0] - p0[0], p1[1] - p0[1], p3[0] - p0[0], p3[1] - p0[1], p0[0], p0[1]);
  fn();
  ctx.restore();
}

/* ------------------------------------------------------------------ ambience */

export function bgGradient(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  top = "#05080A",
  bottom = "#020507"
) {
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, top);
  g.addColorStop(1, bottom);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
}

/** Soft cyan-tinted radial blob, additive. The building block of haze/glow. */
export function glow(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  color: string,
  alpha: number
) {
  if (alpha <= 0.002 || r <= 0) return;
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, "rgba(0,0,0,0)");
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  ctx.globalAlpha = alpha;
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TWO_PI);
  ctx.fill();
  ctx.restore();
}

/** Single soft top-light cone, per the style anchor. */
export function topLightCone(
  ctx: CanvasRenderingContext2D,
  cx: number,
  topY: number,
  floorY: number,
  topHalf: number,
  floorHalf: number,
  alpha: number
) {
  const g = ctx.createLinearGradient(0, topY, 0, floorY);
  g.addColorStop(0, `rgba(190,235,240,${alpha})`);
  g.addColorStop(1, "rgba(190,235,240,0)");
  ctx.save();
  ctx.globalCompositeOperation = "screen";
  ctx.beginPath();
  ctx.moveTo(cx - topHalf, topY);
  ctx.lineTo(cx + topHalf, topY);
  ctx.lineTo(cx + floorHalf, floorY);
  ctx.lineTo(cx - floorHalf, floorY);
  ctx.closePath();
  ctx.fillStyle = g;
  ctx.fill();
  ctx.restore();
}

export function vignette(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  strength = 0.5
) {
  const g = ctx.createRadialGradient(
    w / 2,
    h * 0.45,
    Math.min(w, h) * 0.45,
    w / 2,
    h * 0.5,
    Math.max(w, h) * 0.75
  );
  g.addColorStop(0, "rgba(0,0,0,0)");
  g.addColorStop(1, `rgba(0,0,0,${strength})`);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
}

/** Drifting volumetric haze — periodic in `t/duration` so loops stay seamless. */
export function haze(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  duration: number,
  alpha = 0.05
) {
  const p = (t / duration) * TWO_PI;
  glow(ctx, w * (0.3 + 0.06 * Math.sin(p)), h * 0.62, w * 0.4, "rgba(70,150,160,1)", alpha);
  glow(ctx, w * (0.72 + 0.05 * Math.sin(p * 2 + 2)), h * 0.5, w * 0.36, "rgba(50,120,140,1)", alpha * 0.8);
  glow(ctx, w * 0.5, h * (0.3 + 0.04 * Math.sin(p + 4)), w * 0.45, "rgba(90,160,170,1)", alpha * 0.5);
}

/**
 * Particles flowing along a quadratic bezier. `flow` in curve-lengths per
 * loop must be an integer for seamless loops.
 */
export function particleStream(
  ctx: CanvasRenderingContext2D,
  a: [number, number],
  c: [number, number],
  b: [number, number],
  t: number,
  duration: number,
  {
    count = 26,
    flow = 2,
    size = 2.6,
    color = "0,229,255",
    alpha = 0.9,
    jitter = 6,
    seed = 7,
  } = {}
) {
  const rnd = mulberry32(seed);
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  for (let i = 0; i < count; i++) {
    const off = rnd();
    const j1 = (rnd() - 0.5) * 2 * jitter;
    const j2 = (rnd() - 0.5) * 2 * jitter;
    const sz = size * (0.6 + rnd() * 0.8);
    const u = fract((t / duration) * flow + off);
    const x =
      (1 - u) * (1 - u) * a[0] + 2 * (1 - u) * u * c[0] + u * u * b[0] + j1;
    const y =
      (1 - u) * (1 - u) * a[1] + 2 * (1 - u) * u * c[1] + u * u * b[1] + j2;
    const fade = smoothstep(0, 0.12, u) * (1 - smoothstep(0.86, 1, u));
    if (fade <= 0.01) continue;
    ctx.globalAlpha = alpha * fade;
    const g = ctx.createRadialGradient(x, y, 0, x, y, sz * 3);
    g.addColorStop(0, `rgba(${color},0.9)`);
    g.addColorStop(0.35, `rgba(${color},0.35)`);
    g.addColorStop(1, `rgba(${color},0)`);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, sz * 3, 0, TWO_PI);
    ctx.fill();
  }
  ctx.restore();
}

export function roundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}
