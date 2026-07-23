import { chromium } from "playwright";
import { mkdirSync } from "node:fs";

const OUT = "/private/tmp/claude-501/-Users-mac-Documents-Code-learn/2b1209d5-0f6c-44e7-9bf8-af0b06f6bd9c/scratchpad/shots";
mkdirSync(OUT, { recursive: true });

const browser = await chromium.launch();
const errors = [];

// ---- desktop pass
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
page.on("console", (m) => m.type() === "error" && errors.push(`desktop: ${m.text()}`));
page.on("pageerror", (e) => errors.push(`desktop pageerror: ${e.message}`));
await page.goto("http://localhost:3000/", { waitUntil: "load", timeout: 90000 });
await page.waitForTimeout(2600);

async function shotAt(y, name, settle = 1400) {
  await page.evaluate((yy) => window.scrollTo({ top: yy, behavior: "instant" }), y);
  await page.waitForTimeout(settle);
  await page.screenshot({ path: `${OUT}/${name}.png` });
}

const H = await page.evaluate(() => document.body.scrollHeight);
console.log("scrollHeight", H);

await shotAt(0, "01-hero");
await shotAt(760, "02-ticker-statement");

// exploded scrub: capture early, mid and late scrub states
const ex = await page.evaluate(() => {
  const el = document.querySelector("#inside");
  return { top: el.offsetTop, h: el.offsetHeight };
});
await shotAt(ex.top + ex.h * 0.18, "03-exploded-early");
await shotAt(ex.top + ex.h * 0.55, "04-exploded-mid");
await shotAt(ex.top + ex.h * 0.92, "05-exploded-late");

const at = async (sel) => page.evaluate((s) => document.querySelector(s)?.offsetTop ?? 0, sel);
await shotAt((await at("#system")) - 700, "06-flow");
await shotAt((await at("#system")) - 80, "07-tiers");
await shotAt((await at("#software")) - 60, "08-os");
await shotAt((await at("#projects")) - 120, "09-numbers");
await shotAt(H, "10-cta");

// day/night toggle check
await page.evaluate(() => {
  const btns = [...document.querySelectorAll("button[role=tab]")];
  btns[1]?.click();
});
await page.waitForTimeout(900);
await shotAt((await at("#system")) - 700, "11-flow-night", 800);

// ---- mobile pass
const mob = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
mob.on("console", (m) => m.type() === "error" && errors.push(`mobile: ${m.text()}`));
mob.on("pageerror", (e) => errors.push(`mobile pageerror: ${e.message}`));
await mob.goto("http://localhost:3000/", { waitUntil: "load", timeout: 90000 });
await mob.waitForTimeout(2200);
await mob.screenshot({ path: `${OUT}/m1-hero.png` });
const mh = await mob.evaluate(() => document.body.scrollHeight);
await mob.evaluate(() => window.scrollTo({ top: document.querySelector("#inside").offsetTop + document.querySelector("#inside").offsetHeight * 0.5, behavior: "instant" }));
await mob.waitForTimeout(1400);
await mob.screenshot({ path: `${OUT}/m2-exploded.png` });
await mob.evaluate(() => window.scrollTo({ top: document.querySelector("#system").offsetTop - 60, behavior: "instant" }));
await mob.waitForTimeout(1200);
await mob.screenshot({ path: `${OUT}/m3-tiers.png` });
await mob.evaluate((y) => window.scrollTo({ top: y, behavior: "instant" }), mh);
await mob.waitForTimeout(1200);
await mob.screenshot({ path: `${OUT}/m4-cta.png` });

// ---- reduced motion pass
const rm = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" });
rm.on("pageerror", (e) => errors.push(`reduced pageerror: ${e.message}`));
await rm.goto("http://localhost:3000/", { waitUntil: "load", timeout: 90000 });
await rm.waitForTimeout(2000);
const rmState = await rm.evaluate(() => {
  const vids = [...document.querySelectorAll("video")];
  return vids.map((v) => ({ label: v.getAttribute("aria-label")?.slice(0, 30), paused: v.paused }));
});
console.log("reduced-motion videos paused:", JSON.stringify(rmState));
await rm.evaluate(() => window.scrollTo({ top: document.querySelector("#inside").offsetTop + 100, behavior: "instant" }));
await rm.waitForTimeout(900);
await rm.screenshot({ path: `${OUT}/r1-exploded-reduced.png` });

console.log("errors:", errors.length ? errors.join("\n") : "none");
await browser.close();
