/**
 * Records the procedural VIDEO 01–06 clips from /video-lab into /public/videos.
 *
 *   node scripts/render-videos.mjs            # all clips
 *   node scripts/render-videos.mjs 01-hero    # specific clip(s)
 *
 * Pipeline per clip:
 *   Chromium canvas → MediaRecorder VP9 .webm  (shipped, listed first)
 *                   → MediaRecorder H.264 .mp4 → avconvert → HEVC .mp4 (shipped
 *                     when supported and ≤ the 6 MB budget, else H.264 kept)
 *   poster JPEG at each clip's posterT.
 *
 * Starts `next dev` on :3199 if nothing is listening there already.
 */

import { chromium } from "playwright";
import { spawn, spawnSync, execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync, statSync, renameSync, existsSync, unlinkSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";

const PORT = process.env.CALYCO_PORT || 3199;
const URL_BASE = process.env.CALYCO_URL || `http://localhost:${PORT}`;
const OUT_DIR = fileURLToPath(new URL("../public/videos/", import.meta.url));
const BUDGET = 6 * 1024 * 1024;

const wanted = process.argv.slice(2);

async function up(url) {
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(2500) });
    return res.ok || res.status === 404;
  } catch {
    return false;
  }
}

async function ensureServer() {
  if (await up(URL_BASE)) return null;
  console.log(`starting next dev on :${PORT} …`);
  const child = spawn("npx", ["next", "dev", "-p", String(PORT)], {
    cwd: fileURLToPath(new URL("..", import.meta.url)),
    stdio: ["ignore", "pipe", "pipe"],
    env: { ...process.env, BROWSER: "none" },
  });
  child.stdout.on("data", () => {});
  child.stderr.on("data", () => {});
  const deadline = Date.now() + 150_000;
  while (Date.now() < deadline) {
    if (await up(URL_BASE)) return child;
    await new Promise((r) => setTimeout(r, 1500));
  }
  child.kill();
  throw new Error("next dev did not come up in time");
}

function hevcPreset() {
  try {
    // avconvert prints its preset list to stderr
    const res = spawnSync("avconvert", ["--help"], { encoding: "utf8" });
    const help = `${res.stdout ?? ""}${res.stderr ?? ""}`;
    for (const p of ["PresetHEVC1920x1080", "PresetHEVC3840x2160", "PresetHEVCHighestQuality"]) {
      if (help.includes(p)) return p;
    }
  } catch {
    /* no avconvert */
  }
  return null;
}

function tryHevc(preset, h264Path, finalPath) {
  const tmp = path.join(tmpdir(), `calyco-hevc-${Date.now()}.mp4`);
  try {
    execFileSync(
      "avconvert",
      ["--preset", preset, "--source", h264Path, "--output", tmp, "--replace"],
      { stdio: "pipe" }
    );
    const size = statSync(tmp).size;
    if (size > 0 && size <= BUDGET) {
      renameSync(tmp, finalPath);
      return { codec: "hevc", size };
    }
    unlinkSync(tmp);
    return null;
  } catch {
    if (existsSync(tmp)) unlinkSync(tmp);
    return null;
  }
}

const mb = (n) => `${(n / 1024 / 1024).toFixed(2)} MB`;

async function main() {
  mkdirSync(OUT_DIR, { recursive: true });
  const server = await ensureServer();
  const preset = hevcPreset();
  if (!preset) console.warn("avconvert HEVC preset not found — shipping H.264 MP4s");

  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1680, height: 1150 } });
  page.setDefaultTimeout(240_000);

  // clip list comes from the lab page itself
  await page.goto(`${URL_BASE}/video-lab`, { waitUntil: "load" });
  await page.waitForFunction(() => window.__labReady === true);
  const all = await page.evaluate(() =>
    Array.from(document.querySelectorAll("a[href^='/video-lab?clip=']")).map((a) =>
      new URL(a.href).searchParams.get("clip")
    )
  );
  const ids = wanted.length ? wanted : all;
  console.log(`rendering ${ids.length} clips → ${OUT_DIR}`);

  const summary = [];
  for (const id of ids) {
    process.stdout.write(`\n■ ${id} … `);
    await page.goto(`${URL_BASE}/video-lab?clip=${id}`, { waitUntil: "load" });
    await page.waitForFunction(() => window.__labReady === true);
    const res = await page.evaluate(() => window.__calycoRecord());

    const base = path.join(OUT_DIR, `video-${id}`);
    const webm = Buffer.from(res.webmB64, "base64");
    writeFileSync(`${base}.webm`, webm);
    writeFileSync(`${base}-poster.jpg`, Buffer.from(res.posterB64, "base64"));

    let mp4Note = "no mp4 support in recorder";
    if (res.mp4B64) {
      const h264 = Buffer.from(res.mp4B64, "base64");
      const h264Path = `${base}.h264.tmp.mp4`;
      writeFileSync(h264Path, h264);
      let final = null;
      if (preset) final = tryHevc(preset, h264Path, `${base}.mp4`);
      if (final) {
        unlinkSync(h264Path);
        mp4Note = `mp4 hevc ${mb(final.size)}`;
      } else {
        renameSync(h264Path, `${base}.mp4`);
        mp4Note = `mp4 h264 ${mb(h264.length)}`;
      }
    }

    const webmSize = webm.length;
    const over = webmSize > BUDGET ? "  ⚠ webm over 6MB" : "";
    console.log(`webm ${mb(webmSize)} · ${mp4Note}${over}`);
    summary.push({ id, webm: mb(webmSize), mp4: mp4Note });
  }

  console.log("\ndone:");
  for (const s of summary) console.log(`  video-${s.id}: webm ${s.webm} · ${s.mp4}`);

  await browser.close();
  if (server) server.kill();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
