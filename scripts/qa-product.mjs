import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';

const base = process.env.QA_BASE || 'http://127.0.0.1:5173';
const browser = await chromium.launch({
  executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: true,
});

const results = [];
async function run(name, fn) {
  try {
    const detail = await fn();
    results.push({ name, ok: true });
    console.log(`PASS ${name}${detail ? ` — ${detail}` : ''}`);
  } catch (err) {
    results.push({ name, ok: false, detail: err.message });
    console.log(`FAIL ${name} — ${err.message}`);
  }
}

const ctx = await browser.newContext({ viewport: { width: 1440, height: 1000 }, locale: 'th-TH' });
const page = await ctx.newPage();
const jsErrors = [];
page.on('pageerror', (e) => jsErrors.push(String(e)));
page.on('console', (m) => {
  if (m.type() === 'error' && !/404|Failed to load resource/.test(m.text())) jsErrors.push(m.text());
});
page.on('dialog', (d) => d.accept());

let newProductId = '';

await run('default product detail page shows rich sourcing content', async () => {
  await page.goto(base + '/product/excavators', { waitUntil: 'networkidle' });
  await page.waitForTimeout(400);
  assert.match(await page.locator('.product-hero__info h1').innerText(), /รถขุด/);
  assert.ok((await page.locator('.product-hero__alt').innerText()).includes('Excavators'));
  assert.equal(await page.locator('.product-card-panel').count(), 2);
  assert.equal(await page.locator('.product-checklist__item').count(), 6);
  assert.ok((await page.locator('.product-specs-empty').innerText()).includes('ยังไม่มีการเผยแพร่ข้อมูลจำเพาะ'));
  assert.ok((await page.locator('.product-related-card').count()) >= 3, 'related products');
  assert.match(await page.locator('.breadcrumb').innerText(), /หมวดหมู่ทั้งหมด/);
  assert.match(await page.title(), /ShopP2P/);
  return `${await page.locator('.product-related-card').count()} related products, 6 checklist items`;
});

await run('RFQ from the product page is prefilled with the product and category', async () => {
  await page.getByRole('button', { name: /ขอใบเสนอราคาสินค้านี้/ }).first().click();
  await page.waitForTimeout(350);
  const modal = page.locator('.modal');
  assert.equal(await modal.count(), 1);
  const productVal = await modal.locator('label.field input').first().inputValue();
  assert.match(productVal, /รถขุด/);
  const catVal = await modal.locator('label.field select').first().inputValue();
  assert.equal(catVal, 'Machinery & Equipment');
  await modal.locator('button[aria-label="Close dialog"]').click();
  await page.waitForTimeout(250);
  assert.equal(await page.locator('.modal').count(), 0);
  return `RFQ product field = “${productVal.slice(0, 40)}…” · category = ${catVal}`;
});

await run('clicking a product card in /categories opens the detail page (not the RFQ modal)', async () => {
  await page.goto(base + '/categories?cat=electronics', { waitUntil: 'networkidle' });
  await page.waitForTimeout(400);
  const first = page.locator('.cat-product-card h4 a').first();
  const name = (await first.innerText()).trim();
  await first.click();
  await page.waitForTimeout(450);
  assert.match(page.url(), /\/product\/[a-z0-9-]+$/);
  assert.equal((await page.locator('.product-hero__info h1').innerText()).trim(), name);
  // The request-quotation button inside the card must still open the RFQ modal.
  await page.goBack();
  await page.waitForTimeout(450);
  await page.locator('.cat-product-card__body button').first().click();
  await page.waitForTimeout(300);
  assert.equal(await page.locator('.modal').count(), 1);
  await page.keyboard.press('Escape');
  await page.waitForTimeout(200);
  return `card → ${new URL(page.url()).pathname}${new URL(page.url()).search}`;
});

await run('clicking a product tile on the home page opens the detail page', async () => {
  await page.goto(base + '/', { waitUntil: 'networkidle' });
  await page.waitForTimeout(450);
  const tile = page.locator('.category-block .product-card').first();
  const href = await tile.getAttribute('href');
  assert.match(href || '', /\/product\//);
  await tile.click();
  await page.waitForTimeout(450);
  assert.ok(page.url().includes('/product/'));
  assert.equal(await page.locator('.product-hero__info h1').count(), 1);
  return `home tile → ${href}`;
});

await run('trending tile navigates to a catalogue page instead of opening RFQ', async () => {
  await page.goto(base + '/', { waitUntil: 'networkidle' });
  await page.waitForTimeout(400);
  const trend = page.locator('.trend-item').first();
  const href = await trend.getAttribute('href');
  assert.ok(href && (/\/product\//.test(href) || /\/categories/.test(href)), `unexpected href ${href}`);
  await trend.click();
  await page.waitForTimeout(450);
  assert.equal(await page.locator('.modal').count(), 0);
  assert.ok(page.url().includes('/product/') || page.url().includes('/categories'));
  return `trend → ${href}`;
});

await run('admin can add product details and the public page displays them', async () => {
  await page.goto(base + '/admin', { waitUntil: 'networkidle' });
  await page.waitForTimeout(300);
  await page.locator('.admin-login__input input[name="username"]').fill('admin');
  await page.locator('.admin-login__input input[name="password"]').fill('admin123');
  await page.locator('.admin-login button[type=submit]').click();
  await page.waitForTimeout(450);
  await page.locator('.admin-nav-item').nth(2).click();
  await page.waitForTimeout(350);
  await page.getByRole('button', { name: /เพิ่มสินค้า/ }).click();
  await page.waitForTimeout(300);
  const modal = page.locator('.modal').last();
  const field = (text) => modal.locator('.admin-field').filter({ hasText: text }).first();
  await field('ชื่อสินค้า (ไทย)').locator('input').fill('ปั๊มน้ำโซลาร์ทดสอบ');
  await field('ชื่อสินค้า (English)').locator('input').fill('Solar Water Pump QA');
  await field('หมวดหมู่หลัก').locator('select').selectOption('energy');
  await page.waitForTimeout(200);
  await field('คำอธิบายสินค้า (ไทย)').locator('textarea').fill('ปั๊มน้ำโซลาร์สำหรับสูบน้ำในพื้นที่การเกษตร ทำงานด้วยพลังงานแสงอาทิตย์โดยตรง');
  await field('Product description (English)').locator('textarea').fill('Solar-powered water pump for irrigation and rural water supply.');
  await field('MOQ').locator('input').fill('10 sets');
  await field('ระยะเวลาผลิต (Lead time)').locator('input').fill('25–30 days');
  await field('แหล่งผลิต (Origin)').locator('input').fill('China / Thailand');
  await field('ข้อมูลจำเพาะ (ไทย)').locator('textarea').fill('กำลังไฟ: 750 W\nแรงดันไฟ: 220V / 380V\nรับประกัน: 12 เดือน');
  await field('Specifications (English)').locator('textarea').fill('Power: 750 W\nVoltage: 220V / 380V\nWarranty: 12 months');
  await modal.locator('.admin-switch input').check();
  await page.waitForTimeout(200); // let React commit the last field edits before saving
  await modal.getByRole('button', { name: /บันทึกสินค้า/ }).click();
  await page.waitForTimeout(450);
  assert.equal(await page.locator('.modal').count(), 0);

  const data = await page.evaluate(() => JSON.parse(localStorage.getItem('shopp2p_admin_data_v1') || 'null'));
  const prod = data.products.find((p) => p.nameEn === 'Solar Water Pump QA');
  assert.ok(prod, 'product not saved');
  assert.equal(prod.moq, '10 sets', `saved product: ${JSON.stringify(prod)}`);
  assert.equal(prod.leadTime, '25–30 days');
  newProductId = prod.id;

  await page.goto(`${base}/product/${prod.id}`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(450);
  assert.equal(await page.locator('.product-hero__info h1').innerText(), 'ปั๊มน้ำโซลาร์ทดสอบ');
  assert.match(await page.locator('.product-hero__lead').innerText(), /สูบน้ำในพื้นที่การเกษตร/);
  const facts = await page.locator('.product-hero__facts').innerText();
  assert.match(facts, /10 sets/);
  assert.match(facts, /25–30 days/);
  assert.match(facts, /China \/ Thailand/);
  assert.equal(await page.locator('.product-specs dl > div').count(), 3);
  const specs = await page.locator('.product-specs').innerText();
  assert.match(specs, /กำลังไฟ/);
  assert.match(specs, /750 W/);
  return `id=${prod.id}, 3 facts + 3 specs shown on public page`;
});

await run('English view of a product detail page has no Thai text and uses localized fields', async () => {
  const ectx = await browser.newContext({ viewport: { width: 1440, height: 1000 }, locale: 'en-US' });
  const p = await ectx.newPage();
  await p.goto(base + '/product/excavators', { waitUntil: 'networkidle' });
  await p.waitForTimeout(450);
  assert.equal(await p.locator('.product-hero__info h1').innerText(), 'Excavators');
  const thai = await p.evaluate(() => (document.querySelector('main').innerText.match(/[\u0E00-\u0E7F]/g) || []).length);
  assert.equal(thai, 0, `Thai characters found on English page: ${thai}`);
  assert.match(await p.locator('.product-checklist').innerText(), /Specification sheet/);
  assert.match(await p.locator('.product-hero__actions').innerText(), /Request a quotation for this product/);
  await p.close();
  await ectx.close();
  return 'Excavators + English checklist + 0 Thai characters';
});

await run('unknown product id shows a friendly not-found state', async () => {
  await page.goto(base + '/product/does-not-exist', { waitUntil: 'networkidle' });
  await page.waitForTimeout(350);
  assert.equal(await page.locator('.product-missing').count(), 1);
  assert.match(await page.locator('.product-missing').innerText(), /ไม่พบสินค้านี้/);
  await page.locator('.product-missing').getByRole('link', { name: /ดูหมวดหมู่ทั้งหมด/ }).click();
  await page.waitForTimeout(400);
  assert.ok(page.url().includes('/categories'));
  return 'graceful fallback + link to /categories';
});

await run('admin deletes the test product and the detail URL falls back to not-found', async () => {
  await page.goto(base + '/admin', { waitUntil: 'networkidle' });
  await page.waitForTimeout(350);
  // Session may still be active; log in only if the login screen is shown.
  if (await page.locator('.admin-login__input input[name="username"]').count()) {
    await page.locator('.admin-login__input input[name="username"]').fill('admin');
    await page.locator('.admin-login__input input[name="password"]').fill('admin123');
    await page.locator('.admin-login button[type=submit]').click();
    await page.waitForTimeout(450);
  }
  await page.locator('.admin-nav-item').nth(2).click();
  await page.waitForTimeout(350);
  for (let i = 0; i < 10; i++) {
    const del = page.locator('.admin-table tbody tr').filter({ hasText: 'ปั๊มน้ำโซลาร์ทดสอบ' }).locator('.admin-text-btn--danger').first();
    if ((await del.count()) === 0) break;
    await del.click();
    await page.waitForTimeout(350);
  }
  assert.equal(await page.locator('.admin-table tbody tr').filter({ hasText: 'ปั๊มน้ำโซลาร์ทดสอบ' }).count(), 0);
  await page.goto(`${base}/product/${newProductId}`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(350);
  assert.equal(await page.locator('.product-missing').count(), 1);
  return 'deleted product → /product/:id shows not-found';
});

await run('no uncaught JavaScript errors during product flows', async () => {
  assert.equal(jsErrors.length, 0, jsErrors.slice(0, 3).join(' | '));
  return '0 errors';
});

await run('product detail page has no horizontal overflow on mobile (390px, TH + EN)', async () => {
  const sizes = [];
  for (const locale of ['th-TH', 'en-US']) {
    const mctx = await browser.newContext({ viewport: { width: 390, height: 844 }, locale });
    const p = await mctx.newPage();
    await p.goto(base + '/product/excavators', { waitUntil: 'networkidle' });
    await p.waitForTimeout(400);
    const info = await p.evaluate(() => ({
      sw: document.documentElement.scrollWidth,
      cw: document.documentElement.clientWidth,
      h1: document.querySelector('.product-hero__info h1')?.textContent,
    }));
    sizes.push(`${locale}:${info.sw}/${info.cw}`);
    assert.ok(info.sw <= info.cw + 1, `overflow on ${locale}: ${info.sw}/${info.cw}`);
    await mctx.close();
  }
  return sizes.join(' · ');
});

await ctx.close();
await browser.close();
const failed = results.filter((r) => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} product detail checks passed`);
if (failed.length) process.exit(1);
