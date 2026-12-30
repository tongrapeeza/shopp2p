// Local QA helper: captures pages at desktop/tablet/mobile sizes with the installed Chrome.
// Usage: node scripts/qa-shots.mjs [path,...] [width]
import { chromium } from 'playwright-core';
import fs from 'node:fs/promises';
import path from 'node:path';

const outDir = path.resolve(process.env.QA_OUT || 'qa-output');
await fs.mkdir(outDir, { recursive: true });
const base = process.env.QA_BASE || 'http://127.0.0.1:5173';
const pages = (process.argv[2] || '/,/buyer-leads,/suppliers,/trade-desk').split(',');
const widths = (process.argv[3] || '1440').split(',').map(Number);

const browser = await chromium.launch({
  executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: true,
});

for (const width of widths) {
  const context = await browser.newContext({
    viewport: { width, height: width <= 500 ? 844 : 1000 },
    deviceScaleFactor: 1,
  });
  for (const p of pages) {
    const page = await context.newPage();
    const errors = [];
    page.on('console', (msg) => { if (msg.type() === 'error') errors.push(msg.text()); });
    page.on('pageerror', (err) => errors.push(String(err)));
    await page.goto(base + p, { waitUntil: 'networkidle', timeout: 45000 }).catch(() => {});
    await page.waitForTimeout(800);
    const name = `${p === '/' ? 'home' : p.replace(/^\//, '').replace(/[/?=&]/g, '_')}-${width}.png`;
    await page.screenshot({ path: path.join(outDir, name), fullPage: true });
    const metrics = await page.evaluate(() => ({
      title: document.title,
      scrollW: document.documentElement.scrollWidth,
      clientW: document.documentElement.clientWidth,
      bodyH: document.body.scrollHeight,
      brokenImgs: Array.from(document.images).filter((i) => i.complete && i.naturalWidth === 0).map((i) => i.getAttribute('src')).slice(0, 8),
    }));
    console.log(JSON.stringify({ width, page: p, file: name, errors: errors.slice(0, 5), ...metrics }));
    await page.close();
  }
  await context.close();
}
await browser.close();
