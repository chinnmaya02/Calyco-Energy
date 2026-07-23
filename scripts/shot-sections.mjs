import { chromium } from "playwright";

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
await page.goto("http://localhost:3000/", { waitUntil: "load", timeout: 60000 });
await page.waitForTimeout(2500);

async function shot(sel, name) {
  await page.evaluate((s) => {
    document.querySelector(s)?.scrollIntoView({ block: "start" });
  }, sel);
  await page.waitForTimeout(1000);
  const el = await page.$(sel);
  if (el) await el.screenshot({ path: `/tmp/logo/${name}.png` });
}

await shot("#products", "sec-products");
await shot("#team", "sec-team");
await shot("#contact", "sec-contact");
console.log("done");
await browser.close();
