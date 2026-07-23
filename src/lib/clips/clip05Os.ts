/**
 * VIDEO 05 — Calyco OS screen capture (10s, plays once, holds last frame).
 * A motion comp of the FleetView dashboard: the fleet map pans, a price-spike
 * marker pulses at ~3.2s, a Dispatch event fires at 5s, the revenue sparkline
 * ticks up and the SOC dial drops 3%.
 */

import {
  bell,
  clamp,
  easeOutCubic,
  glow,
  lerp,
  mulberry32,
  roundedRectPath,
  smoothstep,
  TWO_PI,
  vignette,
  type ClipDef,
} from "./helpers";

const D = 10;
const W = 1280;
const H = 736;

const FONT = (wpx: number, weight = 500) =>
  `${weight} ${wpx}px Inter, system-ui, sans-serif`;
const MONO_NUM = (wpx: number, weight = 600) =>
  `${weight} ${wpx}px "Space Grotesk", Inter, system-ui, sans-serif`;

const DISPATCH_T = 5;
const SPIKE_T = 3.2;

function panel(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) {
  ctx.fillStyle = "#0B1116";
  roundedRectPath(ctx, x, y, w, h, 12);
  ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.07)";
  ctx.lineWidth = 1;
  roundedRectPath(ctx, x + 0.5, y + 0.5, w - 1, h - 1, 12);
  ctx.stroke();
}

function label(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, size = 11) {
  ctx.font = FONT(size, 500);
  ctx.fillStyle = "rgba(255,255,255,0.4)";
  ctx.save();
  try {
    // letterSpacing is supported in Chromium's canvas; harmless elsewhere
    (ctx as CanvasRenderingContext2D & { letterSpacing?: string }).letterSpacing = "2px";
  } catch { /* older engines */ }
  ctx.fillText(text.toUpperCase(), x, y);
  ctx.restore();
}

/** SOC drops 82 → 79 after dispatch. */
const socAt = (t: number) => 82 - 3 * smoothstep(DISPATCH_T + 0.4, DISPATCH_T + 2.6, t);
const powerAt = (t: number) => 0.2 + 3.2 * smoothstep(DISPATCH_T, DISPATCH_T + 1.2, t);
const revenueAt = (t: number) => {
  // steps up after dispatch
  let v = 40.1;
  for (let i = 0; i < 5; i++) v += 0.22 * smoothstep(DISPATCH_T + 0.6 + i * 0.7, DISPATCH_T + 1.1 + i * 0.7, t);
  return v;
};

function fleetMap(ctx: CanvasRenderingContext2D, t: number, x: number, y: number, w: number, h: number) {
  panel(ctx, x, y, w, h);
  ctx.save();
  roundedRectPath(ctx, x, y, w, h, 12);
  ctx.clip();

  // slow pan
  const pan = -34 * easeOutCubic(t / D);
  ctx.translate(pan, 0);

  // graticule
  ctx.strokeStyle = "rgba(255,255,255,0.045)";
  ctx.lineWidth = 1;
  for (let i = 0; i < 16; i++) {
    ctx.beginPath();
    ctx.moveTo(x + i * 52, y);
    ctx.lineTo(x + i * 52, y + h);
    ctx.stroke();
  }
  for (let i = 0; i < 12; i++) {
    ctx.beginPath();
    ctx.moveTo(x, y + i * 52);
    ctx.lineTo(x + w + 60, y + i * 52);
    ctx.stroke();
  }
  // coastline-ish strokes
  ctx.strokeStyle = "rgba(0,229,255,0.13)";
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(x + 30, y + h * 0.72);
  ctx.bezierCurveTo(x + w * 0.3, y + h * 0.52, x + w * 0.42, y + h * 0.86, x + w * 0.72, y + h * 0.66);
  ctx.bezierCurveTo(x + w * 0.86, y + h * 0.56, x + w * 0.94, y + h * 0.7, x + w + 40, y + h * 0.62);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x + 60, y + h * 0.2);
  ctx.bezierCurveTo(x + w * 0.32, y + h * 0.3, x + w * 0.5, y + h * 0.12, x + w * 0.9, y + h * 0.26);
  ctx.stroke();

  // sites
  const rnd = mulberry32(4);
  const sites: [number, number][] = [];
  for (let i = 0; i < 9; i++) sites.push([x + 60 + rnd() * (w - 100), y + 50 + rnd() * (h - 110)]);
  sites.forEach(([sx, sy], i) => {
    const isHot = i === 4; // the site where the price spike lands
    const breath = 0.6 + 0.4 * Math.sin(TWO_PI * (t / D) * 2 + i);
    glow(ctx, sx, sy, 26, isHot ? "rgba(0,255,163,1)" : "rgba(0,229,255,1)", 0.16 * breath);
    ctx.fillStyle = isHot && t > DISPATCH_T ? "#00FFA3" : "#00E5FF";
    ctx.beginPath();
    ctx.arc(sx, sy, isHot ? 5 : 3.6, 0, TWO_PI);
    ctx.fill();

    if (isHot) {
      // price-spike pulse rings
      const since = t - SPIKE_T;
      if (since > 0) {
        for (let k = 0; k < 3; k++) {
          const ph = (since * 0.7 + k * 0.33) % 1;
          const fadeout = t > DISPATCH_T + 1.5 ? clamp(1 - (t - DISPATCH_T - 1.5) / 1.2, 0, 1) : 1;
          ctx.strokeStyle = `rgba(255,196,0,${(1 - ph) * 0.55 * fadeout})`;
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.arc(sx, sy, 8 + ph * 34, 0, TWO_PI);
          ctx.stroke();
        }
        if (t < DISPATCH_T + 2) {
          ctx.fillStyle = `rgba(255,196,0,${0.9 * clamp(since * 3, 0, 1)})`;
          ctx.font = FONT(11, 600);
          ctx.fillText("₹ PRICE SPIKE", sx + 14, sy - 12);
        }
      }
      // dispatch beam to the grid edge
      if (t > DISPATCH_T) {
        const p = smoothstep(DISPATCH_T, DISPATCH_T + 0.8, t);
        const gx = x + w - 30;
        const gy = y + 60;
        ctx.strokeStyle = `rgba(0,255,163,${0.65 * p})`;
        ctx.lineWidth = 1.6;
        ctx.setLineDash([6, 6]);
        ctx.lineDashOffset = -t * 40;
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.quadraticCurveTo(lerp(sx, gx, 0.5), sy - 70, lerp(sx, gx, p), lerp(sy, gy, p) + Math.sin(p * Math.PI) * -30);
        ctx.stroke();
        ctx.setLineDash([]);
      }
    }
  });
  ctx.restore();

  label(ctx, "Fleet map", x + 16, y + 26);

  // dispatch toast
  const since = t - DISPATCH_T;
  if (since > 0) {
    const slide = easeOutCubic(clamp(since / 0.5, 0, 1));
    const tx = x + 16;
    const ty = y + h - 54 + (1 - slide) * 24;
    ctx.save();
    ctx.globalAlpha = slide;
    ctx.fillStyle = "rgba(6,20,16,0.92)";
    roundedRectPath(ctx, tx, ty, 250, 38, 10);
    ctx.fill();
    ctx.strokeStyle = "rgba(0,255,163,0.5)";
    roundedRectPath(ctx, tx + 0.5, ty + 0.5, 249, 37, 10);
    ctx.stroke();
    const blink = since < 1.5 ? 0.5 + 0.5 * Math.sin(since * 12) : 1;
    ctx.fillStyle = `rgba(0,255,163,${blink})`;
    ctx.beginPath();
    ctx.arc(tx + 18, ty + 19, 4, 0, TWO_PI);
    ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.92)";
    ctx.font = FONT(13, 600);
    ctx.fillText("DISPATCH · 3.4 MW → GRID", tx + 34, ty + 24);
    ctx.restore();
  }
}

function statTiles(ctx: CanvasRenderingContext2D, t: number, x: number, y: number, w: number) {
  const tw = (w - 24) / 3;
  const tiles = [
    { l: "Fleet SOC", v: `${socAt(t).toFixed(0)}%`, accent: t > DISPATCH_T + 0.4 && t < DISPATCH_T + 2.8 },
    { l: "Power flow", v: `+${powerAt(t).toFixed(1)} MW`, accent: t > DISPATCH_T && t < DISPATCH_T + 1.6 },
    { l: "24h revenue", v: `$${revenueAt(t).toFixed(1)}k`, accent: false },
  ];
  tiles.forEach((tile, i) => {
    const tx = x + i * (tw + 12);
    panel(ctx, tx, y, tw, 84);
    ctx.font = FONT(12);
    ctx.fillStyle = "rgba(255,255,255,0.45)";
    ctx.fillText(tile.l, tx + 16, y + 28);
    ctx.font = MONO_NUM(26);
    ctx.fillStyle = tile.accent ? "#00FFA3" : "#FFFFFF";
    ctx.fillText(tile.v, tx + 16, y + 62);
  });
}

function priceChart(ctx: CanvasRenderingContext2D, t: number, x: number, y: number, w: number, h: number) {
  panel(ctx, x, y, w, h);
  label(ctx, "Market price · ₹/MWh", x + 16, y + 26);
  ctx.save();
  roundedRectPath(ctx, x, y, w, h, 12);
  ctx.clip();

  const rnd = mulberry32(12);
  const n = 46;
  const pts: [number, number][] = [];
  for (let i = 0; i < n; i++) {
    const px = x + 14 + (i / (n - 1)) * (w - 28);
    let v = 0.45 + 0.18 * Math.sin(i * 0.5) + (rnd() - 0.5) * 0.12;
    // the spike lives at 72% along the series
    const spikeIdx = Math.floor(n * 0.72);
    if (i === spikeIdx) v = 0.95;
    if (i === spikeIdx - 1 || i === spikeIdx + 1) v = 0.68;
    pts.push([px, y + h - 18 - v * (h - 52)]);
  }
  // progressive reveal, done by SPIKE_T + a beat
  const reveal = smoothstep(0.2, SPIKE_T + 0.4, t);
  const shown = Math.max(2, Math.floor(n * reveal));

  ctx.strokeStyle = "#FFC400";
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  pts.slice(0, shown).forEach(([px, py], i) => (i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py)));
  ctx.stroke();

  const spikePt = pts[Math.floor(n * 0.72)];
  if (t > SPIKE_T) {
    const pulse = 0.5 + 0.5 * Math.sin((t - SPIKE_T) * 6);
    glow(ctx, spikePt[0], spikePt[1], 30, "rgba(255,196,0,1)", 0.3 + 0.25 * pulse);
    ctx.fillStyle = "#FFC400";
    ctx.beginPath();
    ctx.arc(spikePt[0], spikePt[1], 4, 0, TWO_PI);
    ctx.fill();
  }
  ctx.restore();
}

function revenueSpark(ctx: CanvasRenderingContext2D, t: number, x: number, y: number, w: number, h: number) {
  panel(ctx, x, y, w, h);
  label(ctx, "Dispatch revenue · 24h", x + 16, y + 26);
  ctx.save();
  roundedRectPath(ctx, x, y, w, h, 12);
  ctx.clip();

  const baseY = y + h - 16;
  const n = 40;
  const pts: [number, number][] = [];
  for (let i = 0; i < n; i++) {
    const px = x + 14 + (i / (n - 1)) * (w - 28);
    let v = 0.2 + 0.3 * (i / n) + 0.08 * Math.sin(i * 0.9);
    // steps up after dispatch: later points lift as t advances
    const frac = i / n;
    const lift = smoothstep(DISPATCH_T + 0.5 + frac * 2.4, DISPATCH_T + 1.1 + frac * 2.4, t);
    v += lift * 0.34 * smoothstep(0.55, 1, frac);
    pts.push([px, baseY - v * (h - 58)]);
  }
  ctx.beginPath();
  ctx.moveTo(pts[0][0], baseY);
  pts.forEach(([px, py]) => ctx.lineTo(px, py));
  ctx.lineTo(pts[n - 1][0], baseY);
  ctx.closePath();
  const fillG = ctx.createLinearGradient(0, y + 30, 0, baseY);
  fillG.addColorStop(0, "rgba(0,229,255,0.35)");
  fillG.addColorStop(1, "rgba(0,229,255,0)");
  ctx.fillStyle = fillG;
  ctx.fill();
  ctx.strokeStyle = "#00E5FF";
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  pts.forEach(([px, py], i) => (i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py)));
  ctx.stroke();
  // tick flash on each step
  for (let s = 0; s < 5; s++) {
    const st = DISPATCH_T + 0.8 + s * 0.7;
    const b = bell(t, st, 0.25);
    if (b > 0.05) glow(ctx, pts[n - 1][0] - 8, pts[n - 1][1], 26, "rgba(0,255,163,1)", 0.4 * b);
  }
  ctx.restore();
}

function socDial(ctx: CanvasRenderingContext2D, t: number, x: number, y: number, w: number, h: number) {
  panel(ctx, x, y, w, h);
  label(ctx, "Fleet SOC", x + 16, y + 26);
  const cx = x + w / 2;
  const cy = y + h / 2 + 14;
  const R = Math.min(w, h) * 0.3;
  const soc = socAt(t) / 100;
  const start = Math.PI * 0.75;
  const end = Math.PI * 2.25;
  ctx.lineCap = "round";
  ctx.strokeStyle = "rgba(255,255,255,0.09)";
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(cx, cy, R, start, end);
  ctx.stroke();
  const dropFlash = bell(t, DISPATCH_T + 1.4, 1.1);
  const grad = ctx.createLinearGradient(cx - R, cy, cx + R, cy);
  grad.addColorStop(0, "#00E5FF");
  grad.addColorStop(1, dropFlash > 0.3 ? "#00FFA3" : "#B8FFF9");
  ctx.strokeStyle = grad;
  ctx.beginPath();
  ctx.arc(cx, cy, R, start, start + (end - start) * soc);
  ctx.stroke();
  ctx.font = MONO_NUM(30);
  ctx.fillStyle = "#FFFFFF";
  ctx.textAlign = "center";
  ctx.fillText(`${Math.round(soc * 100)}%`, cx, cy + 10);
  ctx.font = FONT(11);
  ctx.fillStyle = "rgba(255,255,255,0.4)";
  ctx.fillText("state of charge", cx, cy + 30);
  ctx.textAlign = "left";
}

export const clip05Os: ClipDef = {
  id: "05-os",
  label: "Calyco OS screen capture",
  duration: D,
  width: W,
  height: H,
  loop: false,
  posterT: 9.6,
  bitrateMbps: 3.4,
  render(ctx, t, w, h) {
    ctx.fillStyle = "#080D10";
    ctx.fillRect(0, 0, w, h);

    // top bar
    ctx.font = FONT(11, 500);
    label(ctx, "Calyco OS · Fleet view", 24, 34);
    const blink = 0.55 + 0.45 * Math.sin(TWO_PI * (t / D) * 5);
    ctx.fillStyle = `rgba(0,255,163,${blink})`;
    ctx.beginPath();
    ctx.arc(w - 178, 29, 4, 0, TWO_PI);
    ctx.fill();
    ctx.font = FONT(12);
    ctx.fillStyle = "#00FFA3";
    ctx.fillText("247 assets online", w - 166, 34);

    const mapW = w * 0.485;
    fleetMap(ctx, t, 20, 52, mapW, h - 72);

    const rx = 20 + mapW + 16;
    const rw = w - rx - 20;
    statTiles(ctx, t, rx, 52, rw);
    priceChart(ctx, t, rx, 152, rw, 186);
    revenueSpark(ctx, t, rx, 354, rw, 170);
    socDial(ctx, t, rx, 540, (rw - 12) / 2, h - 560);

    // second mini panel next to the dial: dispatch log
    const lx = rx + (rw - 12) / 2 + 12;
    panel(ctx, lx, 540, (rw - 12) / 2, h - 560);
    label(ctx, "Events", lx + 14, 566);
    const events: [number, string, string][] = [
      [1.2, "Forecast updated", "rgba(255,255,255,0.55)"],
      [SPIKE_T, "Price spike detected", "#FFC400"],
      [DISPATCH_T, "Dispatch executed", "#00FFA3"],
      [DISPATCH_T + 2.2, "SOC rebalanced", "rgba(0,229,255,0.9)"],
    ];
    let row = 0;
    for (const [at, txt, color] of events) {
      if (t < at) continue;
      const a = clamp((t - at) / 0.4, 0, 1);
      ctx.globalAlpha = a;
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(lx + 20, 588 + row * 26, 2.5, 0, TWO_PI);
      ctx.fill();
      ctx.font = FONT(12);
      ctx.fillText(txt, lx + 32, 592 + row * 26);
      ctx.globalAlpha = 1;
      row++;
    }

    vignette(ctx, w, h, 0.25);
  },
};
