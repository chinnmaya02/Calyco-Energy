/** Playback QA for the redesign video slots (run against a dev server). */
import { chromium } from "playwright";

const OUT = process.env.QA_OUT || "/tmp";
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
await page.goto("http://localhost:3000/", { waitUntil: "load", timeout: 90000 });
await page.waitForTimeout(3000);

const sample = () =>
  page.evaluate(() =>
    [...document.querySelectorAll("video")].map((v) => ({
      label: (v.getAttribute("aria-label") || "").slice(0, 34),
      src: v.currentSrc.split("/").pop(),
      ready: v.readyState,
      paused: v.paused,
      t: +v.currentTime.toFixed(2),
      dur: +(v.duration || 0).toFixed(2),
    }))
  );

console.log("== initial (hero should be playing)");
console.table(await sample());

await page.screenshot({ path: `${OUT}/v1-hero-playing.png` });

// tier hover check
await page.evaluate(() => window.scrollTo({ top: document.querySelector("#system").offsetTop, behavior: "instant" }));
await page.waitForTimeout(1500);
const rackCard = page.locator("text=Calyco Rack").locator("xpath=ancestor::div[contains(@class,'group')]");
await rackCard.hover();
await page.waitForTimeout(1600);
const afterHover = (await sample()).filter((v) => v.label.includes("turntable"));
console.log("== tier turntables after hovering the rack card");
console.table(afterHover);
await page.screenshot({ path: `${OUT}/v2-tiers-hover.png` });

// OS play-once check
await page.evaluate(() => window.scrollTo({ top: document.querySelector("#software").offsetTop - 40, behavior: "instant" }));
await page.waitForTimeout(11500);
const os = (await sample()).find((v) => v.label.startsWith("Calyco OS"));
console.log("== OS clip after 11.5s in view (should be ended & holding)", os);
await page.screenshot({ path: `${OUT}/v3-os-held.png` });

// CTA aerial
await page.evaluate(() => window.scrollTo({ top: document.body.scrollHeight, behavior: "instant" }));
await page.waitForTimeout(1800);
const aerial = (await sample()).find((v) => v.label.startsWith("Aerial"));
console.log("== CTA aerial", aerial);
await page.screenshot({ path: `${OUT}/v4-cta-aerial.png` });

// hero loop wrap check (currentTime should wrap below duration forever)
await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
await page.waitForTimeout(1200);
const hero1 = (await sample())[0];
await page.waitForTimeout(4000);
const hero2 = (await sample())[0];
console.log("== hero loop advancing", hero1, "→", hero2);

await browser.close();
