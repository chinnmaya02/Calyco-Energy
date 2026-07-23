/**
 * VIDEO 03A / 03B — day charging & night discharging loops (10s each).
 * Minimal diorama: solar + wind on the left, glowing battery cube center,
 * city skyline right. Day: sun arcs over, particles flow into the cube and
 * a charge bar fills. Night: flow reverses, windows light up one by one,
 * the bar drains.
 */

import {
  bell,
  bgGradient,
  clamp,
  easeInOutCubic,
  glow,
  mulberry32,
  particleStream,
  roundedRectPath,
  smoothstep,
  TWO_PI,
  vignette,
  type ClipDef,
} from "./helpers";

const D = 10;
const W = 1280;
const H = 848;
const GROUND = H * 0.76;

type Mode = "day" | "night";

function sky(ctx: CanvasRenderingContext2D, mode: Mode) {
  if (mode === "day") {
    const g = ctx.createLinearGradient(0, 0, 0, GROUND);
    g.addColorStop(0, "#0A1014");
    g.addColorStop(0.65, "#0D1418");
    g.addColorStop(1, "#14201F");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, GROUND);
  } else {
    const g = ctx.createLinearGradient(0, 0, 0, GROUND);
    g.addColorStop(0, "#050912");
    g.addColorStop(0.7, "#081020");
    g.addColorStop(1, "#0A1524");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, GROUND);
  }
}

function ground(ctx: CanvasRenderingContext2D, mode: Mode) {
  const g = ctx.createLinearGradient(0, GROUND, 0, H);
  g.addColorStop(0, mode === "day" ? "#0B1214" : "#070D18");
  g.addColorStop(1, "#030607");
  ctx.fillStyle = g;
  ctx.fillRect(0, GROUND, W, H - GROUND);
  // faint iso grid
  ctx.save();
  ctx.strokeStyle = mode === "day" ? "rgba(184,255,249,0.05)" : "rgba(100,150,255,0.05)";
  ctx.lineWidth = 1;
  for (let i = -8; i < 26; i++) {
    ctx.beginPath();
    ctx.moveTo(i * 90, GROUND);
    ctx.lineTo(i * 90 + 260, H);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(i * 90, GROUND);
    ctx.lineTo(i * 90 - 260, H);
    ctx.stroke();
  }
  ctx.restore();
}

/** Sun/moon along an arc; alpha fades at the ends to hide the loop wrap. */
function orb(ctx: CanvasRenderingContext2D, u: number, mode: Mode) {
  const x = 170 + u * (W - 340);
  const y = 210 - Math.sin(u * Math.PI) * 130;
  const fade = smoothstep(0, 0.08, u) * (1 - smoothstep(0.92, 1, u));
  if (mode === "day") {
    glow(ctx, x, y, 190, "rgba(240,205,140,1)", 0.5 * fade);
    ctx.save();
    ctx.globalAlpha = fade;
    ctx.fillStyle = "#F5DCA7";
    ctx.beginPath();
    ctx.arc(x, y, 30, 0, TWO_PI);
    ctx.fill();
    ctx.restore();
  } else {
    glow(ctx, x, y, 150, "rgba(170,195,255,1)", 0.3 * fade);
    ctx.save();
    ctx.globalAlpha = fade;
    ctx.fillStyle = "#DCE6FF";
    ctx.beginPath();
    ctx.arc(x, y, 24, 0, TWO_PI);
    ctx.fill();
    ctx.fillStyle = "rgba(160,175,220,0.5)";
    ctx.beginPath();
    ctx.arc(x - 8, y - 4, 5, 0, TWO_PI);
    ctx.arc(x + 7, y + 8, 3.5, 0, TWO_PI);
    ctx.fill();
    ctx.restore();
  }
}

function stars(ctx: CanvasRenderingContext2D, t: number) {
  const rnd = mulberry32(99);
  ctx.save();
  ctx.fillStyle = "#CFE1FF";
  for (let i = 0; i < 70; i++) {
    const x = rnd() * W;
    const y = rnd() * GROUND * 0.7;
    const k = 1 + Math.floor(rnd() * 3); // integer freq → seamless
    const a = 0.12 + 0.3 * Math.pow(0.5 + 0.5 * Math.sin(TWO_PI * (t / D) * k + rnd() * TWO_PI), 2);
    ctx.globalAlpha = a;
    ctx.fillRect(x, y, 1.6, 1.6);
  }
  ctx.restore();
}

function solarAndTurbine(ctx: CanvasRenderingContext2D, t: number, mode: Mode) {
  // three tilted panels
  for (let i = 0; i < 3; i++) {
    const x = 120 + i * 92;
    const y = GROUND - 6 - i * 26;
    ctx.save();
    ctx.translate(x, y);
    // legs
    ctx.strokeStyle = "rgba(255,255,255,0.22)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(18, 0);
    ctx.lineTo(30, -26);
    ctx.moveTo(66, 0);
    ctx.lineTo(58, -20);
    ctx.stroke();
    // panel face
    ctx.transform(1, -0.32, 0.42, 1, 0, 0);
    const g = ctx.createLinearGradient(0, -60, 90, 0);
    if (mode === "day") {
      g.addColorStop(0, "#1B3D51");
      g.addColorStop(1, "#0C1B26");
    } else {
      g.addColorStop(0, "#101D33");
      g.addColorStop(1, "#080F1D");
    }
    ctx.fillStyle = g;
    ctx.fillRect(0, -62, 92, 40);
    ctx.strokeStyle = mode === "day" ? "rgba(232,213,163,0.35)" : "rgba(120,160,255,0.2)";
    ctx.lineWidth = 1;
    for (let k = 1; k < 4; k++) {
      ctx.beginPath();
      ctx.moveTo(k * 23, -62);
      ctx.lineTo(k * 23, -22);
      ctx.stroke();
    }
    ctx.strokeRect(0, -62, 92, 40);
    ctx.restore();
  }
  // wind turbine
  const bx = 430;
  const hubY = GROUND - 300;
  ctx.save();
  ctx.strokeStyle = "rgba(220,235,240,0.5)";
  ctx.lineWidth = 6;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(bx, GROUND);
  ctx.lineTo(bx, hubY);
  ctx.stroke();
  const spin = TWO_PI * (t / D) * (mode === "day" ? 3 : 2); // integer revs → seamless
  for (let b = 0; b < 3; b++) {
    const a = spin + (b * TWO_PI) / 3;
    ctx.save();
    ctx.translate(bx, hubY);
    ctx.rotate(a);
    ctx.lineWidth = 5;
    ctx.strokeStyle = "rgba(225,240,245,0.65)";
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(8, -46, 2, -96);
    ctx.stroke();
    ctx.restore();
  }
  ctx.fillStyle = "#DFF0F5";
  ctx.beginPath();
  ctx.arc(bx, hubY, 7, 0, TWO_PI);
  ctx.fill();
  ctx.restore();
}

/** Battery cube with fill bar; fill ∈ [0,1]. */
function batteryCube(ctx: CanvasRenderingContext2D, fill: number, mode: Mode, t: number) {
  const cx = 640;
  const base = GROUND - 4;
  const s = 150; // face size
  const dx = 54; // iso offset
  const dy = 34;
  const topGlow = mode === "day" ? 0.35 + fill * 0.5 : 0.25 + fill * 0.6;

  glow(ctx, cx + s / 2, base - s / 2 - 10, 210 + 60 * fill, "rgba(0,210,225,1)", 0.16 + 0.2 * fill);

  // right face
  ctx.save();
  const right = ctx.createLinearGradient(cx + s, base - s, cx + s + dx, base - dy);
  right.addColorStop(0, "#0A353C");
  right.addColorStop(1, "#062026");
  ctx.fillStyle = right;
  ctx.beginPath();
  ctx.moveTo(cx + s, base);
  ctx.lineTo(cx + s + dx, base - dy);
  ctx.lineTo(cx + s + dx, base - dy - s);
  ctx.lineTo(cx + s, base - s);
  ctx.closePath();
  ctx.fill();
  // top face
  const top = ctx.createLinearGradient(cx, base - s - dy, cx + s, base - s);
  top.addColorStop(0, `rgba(23,130,140,${0.55 + topGlow * 0.4})`);
  top.addColorStop(1, "#0C3A42");
  ctx.fillStyle = top;
  ctx.beginPath();
  ctx.moveTo(cx, base - s);
  ctx.lineTo(cx + dx, base - s - dy);
  ctx.lineTo(cx + s + dx, base - s - dy);
  ctx.lineTo(cx + s, base - s);
  ctx.closePath();
  ctx.fill();
  // front face
  const front = ctx.createLinearGradient(cx, base - s, cx, base);
  front.addColorStop(0, `rgba(17,110,122,${0.5 + topGlow * 0.5})`);
  front.addColorStop(1, "#083036");
  ctx.fillStyle = front;
  roundedRectPath(ctx, cx, base - s, s, s, 6);
  ctx.fill();
  // inner core glow
  const pulse = 0.5 + 0.5 * Math.sin(TWO_PI * (t / D) * 2);
  const core = ctx.createRadialGradient(cx + s / 2, base - s / 2, 4, cx + s / 2, base - s / 2, s * 0.62);
  core.addColorStop(0, `rgba(0,229,255,${(0.28 + 0.5 * fill) * (0.8 + 0.2 * pulse)})`);
  core.addColorStop(1, "rgba(0,229,255,0)");
  ctx.fillStyle = core;
  roundedRectPath(ctx, cx, base - s, s, s, 6);
  ctx.fill();
  // charge bar along the front-left edge
  const barH = s * 0.86;
  const bx = cx + 10;
  const by = base - s * 0.93;
  ctx.fillStyle = "rgba(255,255,255,0.09)";
  roundedRectPath(ctx, bx, by, 7, barH, 3.5);
  ctx.fill();
  const fh = barH * clamp(fill, 0.02, 1);
  const barG = ctx.createLinearGradient(0, by + barH - fh, 0, by + barH);
  barG.addColorStop(0, "#B8FFF9");
  barG.addColorStop(1, "#00E5FF");
  ctx.fillStyle = barG;
  roundedRectPath(ctx, bx, by + barH - fh, 7, fh, 3.5);
  ctx.fill();
  glow(ctx, bx + 3, by + barH - fh, 26, "rgba(0,229,255,1)", 0.5);
  ctx.restore();
}

function skyline(ctx: CanvasRenderingContext2D, t: number, mode: Mode, u: number) {
  const buildings = [
    { x: 905, w: 62, h: 200, cols: 3 },
    { x: 975, w: 78, h: 300, cols: 4 },
    { x: 1061, w: 56, h: 240, cols: 3 },
    { x: 1125, w: 88, h: 350, cols: 4 },
    { x: 1221, w: 60, h: 180, cols: 3 },
  ];
  // window order is deterministic
  const rnd = mulberry32(7);
  type Win = { x: number; y: number; order: number };
  const wins: Win[] = [];
  for (const b of buildings) {
    const rows = Math.floor(b.h / 34);
    for (let r = 0; r < rows; r++)
      for (let c = 0; c < b.cols; c++) {
        wins.push({
          x: b.x + 10 + c * ((b.w - 20) / b.cols) + 2,
          y: GROUND - b.h + 14 + r * 32,
          order: rnd(),
        });
      }
  }
  wins.sort((a, b) => a.order - b.order);

  for (const b of buildings) {
    const g = ctx.createLinearGradient(0, GROUND - b.h, 0, GROUND);
    g.addColorStop(0, mode === "day" ? "#101B21" : "#0B1526");
    g.addColorStop(1, mode === "day" ? "#0A1216" : "#070E1B");
    ctx.fillStyle = g;
    ctx.fillRect(b.x, GROUND - b.h, b.w, b.h);
    // warm rim on the sun side by day
    if (mode === "day") {
      ctx.fillStyle = "rgba(232,213,163,0.16)";
      ctx.fillRect(b.x, GROUND - b.h, 2.5, b.h);
    }
  }

  // windows
  const lit = mode === "night" ? easeInOutCubic(u) : 0;
  // envelope hides the loop reset on 03B
  const env = mode === "night" ? smoothstep(0, 0.05, u) * (1 - smoothstep(0.96, 1, u)) : 1;
  wins.forEach((wn, i) => {
    const isLit = mode === "night" && i / wins.length < lit;
    if (isLit) {
      const litAt = wn.order; // approx: order fraction ~ lit time
      const pop = bell(lit, litAt, 0.05);
      ctx.fillStyle = `rgba(255,220,150,${(0.5 + 0.3 * pop) * env})`;
      ctx.fillRect(wn.x, wn.y, 9, 13);
      if (pop > 0.25) glow(ctx, wn.x + 4, wn.y + 6, 20, "rgba(255,210,130,1)", 0.25 * pop * env);
    } else {
      ctx.fillStyle = mode === "day" ? "rgba(184,255,249,0.07)" : "rgba(140,170,220,0.08)";
      ctx.fillRect(wn.x, wn.y, 9, 13);
    }
  });
}

function makeDiorama(mode: Mode): ClipDef {
  return {
    id: mode === "day" ? "03a-day" : "03b-night",
    label: mode === "day" ? "Day charging loop" : "Night discharging loop",
    duration: D,
    width: W,
    height: H,
    loop: true,
    posterT: mode === "day" ? 4.2 : 6.4,
    bitrateMbps: 3.6,
    render(ctx, t, w, h) {
      const u = t / D;
      bgGradient(ctx, w, h, "#04070A", "#020405");
      sky(ctx, mode);
      if (mode === "night") stars(ctx, t);
      orb(ctx, u, mode);
      ground(ctx, mode);
      skyline(ctx, t, mode, u);
      solarAndTurbine(ctx, t, mode);

      const fill = mode === "day" ? 0.06 + 0.9 * easeInOutCubic(u) : 0.96 - 0.9 * easeInOutCubic(u);
      batteryCube(ctx, fill, mode, t);

      if (mode === "day") {
        // panels → cube, turbine → cube
        particleStream(ctx, [255, GROUND - 90], [430, H * 0.42], [648, GROUND - 120], t, D, {
          count: 26, flow: 2, seed: 5, size: 2.4, color: "232,213,163", alpha: 0.75,
        });
        particleStream(ctx, [430, GROUND - 296], [540, H * 0.4], [668, GROUND - 140], t, D, {
          count: 22, flow: 2, seed: 15, size: 2.2, color: "184,255,249", alpha: 0.7,
        });
      } else {
        // cube → city (two streams to different buildings)
        particleStream(ctx, [790, GROUND - 110], [880, H * 0.44], [1010, GROUND - 220], t, D, {
          count: 26, flow: 2, seed: 31, size: 2.4, alpha: 0.8,
        });
        particleStream(ctx, [790, GROUND - 90], [950, H * 0.52], [1165, GROUND - 260], t, D, {
          count: 22, flow: 2, seed: 41, size: 2.2, alpha: 0.7,
        });
      }

      vignette(ctx, w, h, 0.5);
    },
  };
}

export const clip03aDay = makeDiorama("day");
export const clip03bNight = makeDiorama("night");
