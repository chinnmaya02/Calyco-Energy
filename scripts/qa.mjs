import { chromium } from "playwright";
import fs from "node:fs";

const URL = "http://localhost:3000/";
const OUT = "/tmp/calyco-shots";
fs.mkdirSync(OUT, { recursive: true });

const log = (...a) => console.log(...a);

async function measureFps(page, ms) {
  return page.evaluate(
    (ms) =>
      new Promise((res) => {
        let frames = 0;
        const start = performance.now();
        function loop() {
          frames++;
          const elapsed = performance.now() - start;
          if (elapsed < ms) requestAnimationFrame(loop);
          else res(Math.round(frames / (elapsed / 1000)));
        }
        requestAnimationFrame(loop);
      }),
    ms
  );
}

async function scrollToSelector(page, sel) {
  await page.evaluate((sel) => {
    const el = document.querySelector(sel);
    if (el) el.scrollIntoView({ behavior: "instant", block: "start" });
  }, sel);
  await page.waitForTimeout(1200);
}

async function run() {
  const browser = await chromium.launch();
  const results = {};

  // ---------- Desktop pass ----------
  const ctx = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 1,
  });
  const page = await ctx.newPage();

  const consoleErrors = [];
  const pageErrors = [];
  page.on("console", (m) => {
    if (m.type() === "error") consoleErrors.push(m.text());
  });
  page.on("pageerror", (e) => pageErrors.push(e.message));

  await page.goto(URL, { waitUntil: "load", timeout: 60000 });
  await page.waitForTimeout(3000); // hydrate + canvases boot

  const canvasCount = await page.evaluate(
    () => document.querySelectorAll("canvas").length
  );
  results.canvasCount = canvasCount;

  await page.screenshot({ path: `${OUT}/01-hero.png` });

  // CDP performance metrics
  const client = await ctx.newCDPSession(page);
  await client.send("Performance.enable");
  const perf = async () => {
    const { metrics } = await client.send("Performance.getMetrics");
    return Object.fromEntries(metrics.map((m) => [m.name, m.value]));
  };

  // Hero visible: sample 3s of main-thread script time + fps
  const h0 = await perf();
  const heroFps = await measureFps(page, 3000);
  const h1 = await perf();
  results.heroScriptSec = +(h1.ScriptDuration - h0.ScriptDuration).toFixed(3);
  results.heroTaskSec = +(h1.TaskDuration - h0.TaskDuration).toFixed(3);
  results.heroFps = heroFps;

  // Section screenshots
  await scrollToSelector(page, "#how-it-works");
  await page.screenshot({ path: `${OUT}/02-howitworks.png` });
  await scrollToSelector(page, "#energy-flow");
  await page.screenshot({ path: `${OUT}/03-energyflow.png` });
  await scrollToSelector(page, "#stats");
  await page.screenshot({ path: `${OUT}/04-stats.png` });

  // Jump to footer: all canvases should now be off-screen (paused)
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await page.waitForTimeout(2000);
  await page.screenshot({ path: `${OUT}/05-footer.png` });

  const f0 = await perf();
  const footerFps = await measureFps(page, 3000);
  const f1 = await perf();
  results.footerScriptSec = +(f1.ScriptDuration - f0.ScriptDuration).toFixed(3);
  results.footerTaskSec = +(f1.TaskDuration - f0.TaskDuration).toFixed(3);
  results.footerFps = footerFps;

  results.consoleErrors = consoleErrors;
  results.pageErrors = pageErrors;
  await ctx.close();

  // ---------- Reduced-motion pass ----------
  const rmCtx = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    reducedMotion: "reduce",
  });
  const rmPage = await rmCtx.newPage();
  const rmErrors = [];
  rmPage.on("console", (m) => {
    if (m.type() === "error") rmErrors.push(m.text());
  });
  rmPage.on("pageerror", (e) => rmErrors.push(e.message));
  await rmPage.goto(URL, { waitUntil: "load", timeout: 60000 });
  await rmPage.waitForTimeout(2500);
  results.reducedMotionErrors = rmErrors;
  results.reducedMotionCanvasCount = await rmPage.evaluate(
    () => document.querySelectorAll("canvas").length
  );
  await rmPage.screenshot({ path: `${OUT}/06-reduced-hero.png` });
  await rmCtx.close();

  // ---------- Mobile pass ----------
  const mCtx = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
  });
  const mPage = await mCtx.newPage();
  await mPage.goto(URL, { waitUntil: "load", timeout: 60000 });
  await mPage.waitForTimeout(2000);
  await mPage.screenshot({ path: `${OUT}/07-mobile-hero.png` });
  await mCtx.close();

  await browser.close();

  log("\n===== CALYCO BROWSER QA =====");
  log(JSON.stringify(results, null, 2));
  log("\nScreenshots in", OUT);
}

run().catch((e) => {
  console.error("QA FAILED:", e);
  process.exit(1);
});
