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
    results.push({ name, ok: true, detail });
    console.log(`PASS ${name}${detail ? ` — ${detail}` : ''}`);
  } catch (err) {
    results.push({ name, ok: false, detail: err.message });
    console.log(`FAIL ${name} — ${err.message}`);
  }
}

const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, locale: 'en-US' });
const page = await context.newPage();
const consoleErrors = [];
page.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(m.text()); });
page.on('pageerror', (e) => consoleErrors.push(String(e)));

await run('home loads', async () => {
  await page.goto(base + '/', { waitUntil: 'networkidle' });
  assert.equal(await page.locator('h1, .hero-search').count() > 0, true);
  assert.equal(await page.title(), 'ShopP2P | Global B2B Sourcing & Buyer Leads');
  return await page.locator('.trend-item').count() + ' trending items';
});

await run('search suggestions + buyer filter', async () => {
  const input = page.locator('.hero-search__main input');
  await input.fill('lentils');
  await page.waitForSelector('.search-suggest button');
  const n = await page.locator('.search-suggest button').count();
  assert.ok(n >= 1, 'no suggestions');
  await page.locator('.search-suggest button').first().click();
  await page.waitForURL(/\/buyer-leads\?q=/);
  await page.waitForTimeout(400);
  const rows = await page.locator('.leads-table tbody tr').count();
  assert.ok(rows >= 1, 'no filtered rows');
  return `${n} suggestions, ${rows} lead rows`;
});

await run('lead detail modal + email draft', async () => {
  await page.goto(base + '/buyer-leads', { waitUntil: 'networkidle' });
  await page.locator('.leads-table tbody tr').first().click();
  const dialog = page.locator('[role="dialog"]').last();
  await dialog.waitFor({ state: 'visible' });
  const title = await dialog.locator('.modal__title').innerText();
  assert.match(title, /Red Lentils/i);
  await dialog.getByRole('button', { name: /Draft outreach email|ร่างอีเมลติดต่อ/ }).click();
  await page.waitForTimeout(250);
  const emailDialog = page.locator('[role="dialog"]').last();
  const emailTitle = await emailDialog.locator('.modal__title').innerText();
  assert.match(emailTitle, /Draft outreach email|ร่างอีเมล/);
  const body = await emailDialog.locator('.email-body textarea').inputValue();
  assert.match(body, /Red Lentils/i);
  await emailDialog.getByRole('tab', { name: /Follow-up 1/ }).click();
  const body2 = await emailDialog.locator('.email-body textarea').inputValue();
  assert.match(body2, /following up/i);
  await emailDialog.locator('.modal__head .icon-btn').click();
  return `title: ${title.split('\n')[0]}`;
});

await run('filters, search, save to pipeline persists', async () => {
  await page.goto(base + '/buyer-leads', { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: /Need verification|ต้องตรวจสอบ/ }).first().click();
  await page.waitForTimeout(200);
  let rows = await page.locator('.leads-table tbody tr').count();
  assert.equal(rows, 1, 'pending filter rows');
  await page.getByRole('button', { name: /^(All|ทั้งหมด)/ }).click();
  const search = page.locator('.toolbar__search input');
  await search.fill('solar');
  await page.waitForTimeout(250);
  rows = await page.locator('.leads-table tbody tr').count();
  // Saudi + Malaysia solar listings plus the Togo charcoal listing (taxonomy: Energy & Solar).
  assert.equal(rows, 3, 'solar search rows');
  await search.fill('');
  await page.locator('.leads-table tbody tr').first().locator('.row-actions .icon-btn').first().click();
  await page.waitForTimeout(200);
  const stored = await page.evaluate(() => JSON.parse(localStorage.getItem('shopp2p_pipeline') || '[]'));
  assert.ok(stored.includes('uae-pulses-1343973'), 'pipeline not stored');
  await page.getByRole('button', { name: /Saved only|เฉพาะที่บันทึก/ }).click();
  await page.waitForTimeout(200);
  rows = await page.locator('.leads-table tbody tr').count();
  assert.equal(rows, 1, 'saved-only rows');
  return `pipeline=${stored.length}`;
});

await run('risk lead shows warning', async () => {
  await page.goto(base + '/buyer-leads?lead=togo-charcoal-freshdi', { waitUntil: 'networkidle' });
  const dialog = page.locator('[role="dialog"]').last();
  await dialog.waitFor({ state: 'visible' });
  assert.match(await dialog.innerText(), /tender fee|ค่าธรรมเนียมประมูล|upfront fee/i);
  await dialog.locator('.modal__head .icon-btn').click();
  return 'risk warning present';
});

await run('RFQ modal submit creates draft', async () => {
  await page.goto(base + '/', { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: 'Post My RFQ' }).first().click();
  const dialog = page.locator('[role="dialog"]').last();
  await dialog.waitFor({ state: 'visible' });
  await dialog.locator('input').nth(0).fill('Red lentils 1x20ft');
  await dialog.locator('input[placeholder="e.g. 1"]').fill('1');
  await dialog.locator('input[placeholder="Your name"]').fill('Test Buyer');
  await dialog.locator('input[type="email"]').fill('buyer@example.com');
  await dialog.getByRole('button', { name: /Save RFQ Draft|บันทึก RFQ Draft/ }).click();
  await page.waitForTimeout(250);
  assert.match(await dialog.innerText(), /has been saved as a draft|ถูกบันทึกเป็นร่างแล้ว/);
  const stored = await page.evaluate(() => JSON.parse(localStorage.getItem('shopp2p_rfqs') || '[]'));
  assert.equal(stored.length, 1);
  await dialog.locator('.modal__head .icon-btn').click();
  return `saved RFQ ${stored[0].ref}`;
});

await run('supplier search filters briefs', async () => {
  await page.goto(base + '/suppliers', { waitUntil: 'networkidle' });
  assert.equal(await page.locator('.platform-card').count(), 10);
  await page.locator('.supplier-search input').fill('solar');
  await page.locator('.supplier-search button[type="submit"]').click();
  await page.waitForTimeout(300);
  const briefs = await page.locator('.brief-card').count();
  assert.equal(briefs, 1, 'solar brief count');
  assert.match(await page.locator('.brief-card').first().innerText(), /Solar Panels/);
  return `${briefs} matched brief / 10 platforms`;
});

await run('trade desk calculator & outreach tabs', async () => {
  await page.goto(base + '/trade-desk', { waitUntil: 'networkidle' });
  const price = await page.locator('.calc-result__head h3').innerText();
  assert.match(price, /\$1\.293/);
  const margin = page.locator('.calc-field').filter({ hasText: /Target net profit margin|กำไรสุทธิเป้าหมาย/ }).locator('input');
  await margin.fill('20');
  await page.waitForTimeout(200);
  const price2 = await page.locator('.calc-result__head h3').innerText();
  assert.notEqual(price, price2);
  await page.locator('.outreach-stage').filter({ hasText: 'Follow-up 1' }).click();
  const body = await page.locator('.email-preview__body').innerText();
  assert.match(body, /following up/i);
  await page.locator('.doc-item').filter({ hasText: 'Proforma Invoice' }).locator('button').click();
  assert.match(await page.locator('.doc-item.is-open').innerText(), /Proforma Invoice/);
  return `${price.trim()} -> ${price2.trim()}`;
});

await run('no console errors across main flows', async () => {
  assert.equal(consoleErrors.length, 0, consoleErrors.slice(0, 3).join(' | '));
  return '0 errors';
});

await run('i18n default follows browser locale (th-TH -> Thai, en-US -> English)', async () => {
  for (const [locale, expected, heading] of [
    ['th-TH', 'th', 'สินค้ายอดนิยมที่คัดสรร'],
    ['en-US', 'en', 'Selected Trending Products'],
  ]) {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, locale });
    const p = await ctx.newPage();
    await p.goto(base + '/', { waitUntil: 'networkidle' });
    await p.waitForTimeout(300);
    const got = await p.evaluate(() => ({
      lang: document.documentElement.lang,
      stored: localStorage.getItem('shopp2p_lang'),
      heading: document.querySelector('.trending-card h2')?.textContent,
    }));
    await ctx.close();
    assert.equal(got.lang, expected, `${locale} html lang`);
    assert.equal(got.heading, heading, `${locale} heading`);
    assert.equal(got.stored, null, 'no stored choice before the user picks one');
  }
  return 'th-TH=Thai / en-US=English';
});

await run('i18n flag switch changes language and persists in localStorage', async () => {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, locale: 'th-TH' });
  const p = await ctx.newPage();
  await p.goto(base + '/', { waitUntil: 'networkidle' });
  assert.equal(await p.locator('html').getAttribute('lang'), 'th');
  // Default typography is intentionally larger (19px root).
  assert.equal(await p.evaluate(() => getComputedStyle(document.documentElement).fontSize), '19px');
  assert.equal(await p.evaluate(() => localStorage.getItem('shopp2p_fontsize')), null);
  // Switch to English using the UK flag button in the top-right header.
  await p.locator('.header-actions .lang-switch button').nth(1).click();
  await p.waitForTimeout(250);
  assert.equal(await p.locator('html').getAttribute('lang'), 'en');
  assert.equal(await p.evaluate(() => localStorage.getItem('shopp2p_lang')), 'en');
  assert.match(await p.locator('.trending-card h2').innerText(), /Selected Trending Products/);
  // Reload: the saved choice must win over the Thai browser locale.
  await p.reload({ waitUntil: 'networkidle' });
  assert.equal(await p.locator('html').getAttribute('lang'), 'en');
  // Switch back to Thai using the Thai flag button.
  await p.locator('.header-actions .lang-switch button').nth(0).click();
  await p.waitForTimeout(250);
  assert.equal(await p.locator('html').getAttribute('lang'), 'th');
  assert.equal(await p.evaluate(() => localStorage.getItem('shopp2p_lang')), 'th');
  assert.match(await p.locator('.trending-card h2').innerText(), /สินค้ายอดนิยมที่คัดสรร/);
  // Thai content on inner pages + lead modal.
  await p.goto(base + '/buyer-leads', { waitUntil: 'networkidle' });
  assert.match(await p.locator('.leads-table tbody tr').first().innerText(), /ถูกปกปิดโดยแพลตฟอร์ม/);
  await p.locator('.leads-table tbody tr').first().click();
  const dialog = p.locator('[role="dialog"]').last();
  await dialog.waitFor({ state: 'visible' });
  assert.match(await dialog.innerText(), /สรุปโอกาสทางธุรกิจ/);
  await dialog.locator('.modal__head .icon-btn').click();
  // English content on the same page.
  await p.locator('.header-actions .lang-switch button').nth(1).click();
  await p.waitForTimeout(250);
  assert.match(await p.locator('.leads-table tbody tr').first().innerText(), /Protected by platform/);
  await ctx.close();
  return 'TH ⇄ EN + reload persistence + localized lead data';
});

await run('font size control A− / A / A+ scales all text and persists', async () => {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, locale: 'th-TH' });
  const p = await ctx.newPage();
  await p.goto(base + '/', { waitUntil: 'networkidle' });
  const rootSize = () => p.evaluate(() => getComputedStyle(document.documentElement).fontSize);
  const stored = () => p.evaluate(() => localStorage.getItem('shopp2p_fontsize'));
  assert.equal(await rootSize(), '19px');
  assert.equal(await p.locator('.header-actions .font-switch__btn').count(), 3);

  await p.locator('.header-actions .font-switch__btn--lg').click();
  await p.waitForTimeout(200);
  assert.equal(await rootSize(), '21px');
  assert.equal(await stored(), 'lg');
  // Brand text also scales because it is rem-based (1.5rem × 21px).
  assert.equal(await p.evaluate(() => getComputedStyle(document.querySelector('.logo__name')).fontSize), '31.5px');

  await p.locator('.header-actions .font-switch__btn--sm').click();
  await p.waitForTimeout(200);
  assert.equal(await rootSize(), '17px');
  assert.equal(await stored(), 'sm');

  // Saved choice survives a reload (overrides the default md).
  await p.reload({ waitUntil: 'networkidle' });
  assert.equal(await rootSize(), '17px');
  assert.equal(await p.locator('.header-actions .font-switch__btn--sm').getAttribute('aria-pressed'), 'true');

  await p.locator('.header-actions .font-switch__btn--md').click();
  await p.waitForTimeout(200);
  assert.equal(await rootSize(), '19px');
  await ctx.close();

  // Mobile: flag + text-size controls must sit in the top-right and fit at A+.
  const mctx = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: 'th-TH' });
  const mp = await mctx.newPage();
  await mp.goto(base + '/', { waitUntil: 'networkidle' });
  await mp.locator('.header-mobile-tools .font-switch__btn--lg').click();
  await mp.waitForTimeout(250);
  const mobile = await mp.evaluate(() => {
    const tools = document.querySelector('.header-mobile-tools').getBoundingClientRect();
    const btn = document.querySelector('.header-mobile-tools .font-switch__btn--lg').getBoundingClientRect();
    return {
      fontSize: getComputedStyle(document.documentElement).fontSize,
      toolsRight: tools.right,
      btnRight: btn.right,
      innerWidth: window.innerWidth,
      overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    };
  });
  await mctx.close();
  assert.equal(mobile.fontSize, '21px');
  assert.ok(mobile.toolsRight <= mobile.innerWidth + 0.5 && mobile.btnRight <= mobile.innerWidth + 0.5, 'mobile controls overflow');
  assert.ok(mobile.overflow <= 1, `mobile page overflow ${mobile.overflow}px`);
  return '19px default → 21px A+ → 17px A− → reload persistence';
});

// Mobile overflow checks
for (const path of ['/', '/buyer-leads', '/suppliers', '/trade-desk']) {
  await run(`mobile overflow ${path}`, async () => {
    const p = await context.newPage();
    await p.setViewportSize({ width: 390, height: 844 });
    await p.goto(base + path, { waitUntil: 'networkidle' });
    await p.waitForTimeout(400);
    const m = await p.evaluate(() => ({
      sw: document.documentElement.scrollWidth,
      cw: document.documentElement.clientWidth,
      offenders: Array.from(document.querySelectorAll('body *')).filter((el) => {
        const r = el.getBoundingClientRect();
        return r.right > window.innerWidth + 2 && r.width > 8 && getComputedStyle(el).position !== 'fixed';
      }).slice(0, 4).map((el) => `${el.tagName}.${String(el.className).split(' ').slice(0, 2).join('.')}`),
    }));
    await p.close();
    assert.ok(m.sw <= m.cw + 1, `overflow ${m.sw} > ${m.cw}: ${m.offenders.join(', ')}`);
    return `${m.sw}/${m.cw}`;
  });
}

await browser.close();
const failed = results.filter((r) => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} checks passed`);
if (failed.length) process.exit(1);
