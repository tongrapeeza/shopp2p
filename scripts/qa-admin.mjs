import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import { strFromU8, unzipSync } from 'fflate';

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
const admin = await ctx.newPage();
const jsErrors = [];
admin.on('pageerror', (e) => jsErrors.push(String(e)));
admin.on('console', (m) => {
  if (m.type() === 'error' && !/404|Failed to load resource/.test(m.text())) jsErrors.push(m.text());
});
admin.on('dialog', (d) => d.accept());

const newPublicPage = async () => {
  const p = await ctx.newPage();
  p.on('dialog', (d) => d.accept());
  return p;
};
const goAdminTab = async (index) => {
  await admin.locator('.admin-nav-item').nth(index).click();
  await admin.waitForTimeout(350);
};
const logoutAdmin = async () => {
  await admin.locator('.admin-side-btn--logout').click();
  await admin.waitForTimeout(350);
};
const loginWith = async (username, password) => {
  await admin.locator('.admin-login__input input[name="username"]').fill(username);
  await admin.locator('.admin-login__input input[name="password"]').fill(password);
  await admin.locator('.admin-login button[type=submit]').click();
  await admin.waitForTimeout(500);
};
const adminData = async () => admin.evaluate(() => JSON.parse(localStorage.getItem('shopp2p_admin_data_v1') || 'null'));

let newCategoryId = '';
let backup = null;

await run('admin login rejects wrong credentials and accepts the seeded owner account', async () => {
  await admin.goto(base + '/admin', { waitUntil: 'networkidle' });
  await admin.waitForTimeout(300);
  assert.equal(await admin.locator('.admin-login__card h1').count(), 1);
  assert.equal(await admin.locator('.admin-login__input input').count(), 2);
  await admin.locator('.admin-login__input input[name="username"]').fill('admin');
  await admin.locator('.admin-login__input input[name="password"]').fill('wrong-pass');
  await admin.locator('.admin-login button[type=submit]').click();
  await admin.waitForTimeout(250);
  assert.match(await admin.locator('.admin-login__error').innerText(), /ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง/);
  await admin.locator('.admin-login__input input[name="username"]').fill('admin');
  await admin.locator('.admin-login__input input[name="password"]').fill('admin123');
  await admin.locator('.admin-login button[type=submit]').click();
  await admin.waitForTimeout(500);
  assert.equal(await admin.locator('.admin-topbar h1').innerText(), 'แดชบอร์ด');
  const stats = await admin.locator('.admin-stat strong').allInnerTexts();
  assert.deepEqual(stats, ['12', '85', '13', '19px']);
  assert.match(await admin.locator('.admin-member-chip').innerText(), /ผู้ดูแลหลัก/);
  assert.match(await admin.locator('.admin-member-chip').innerText(), /เจ้าของ/);
  // 7 tabs for the owner: dashboard, categories, products, leads, settings, members, data.
  assert.equal(await admin.locator('.admin-nav-item').count(), 7);
  // Public header/footer must not be rendered inside the admin shell.
  assert.equal(await admin.locator('.site-header').count(), 0);
  return 'owner login → dashboard 12 categories / 85 products / 13 leads · 7 tabs';
});

await run('add a new category with two subcategories in the admin', async () => {
  await goAdminTab(1);
  await admin.getByRole('button', { name: /เพิ่มหมวดหมู่หลัก/ }).click();
  await admin.waitForTimeout(250);
  const inputs = admin.locator('.admin-cat-editor .admin-form-grid input');
  await inputs.nth(0).fill('พลังงานทดสอบ');
  await inputs.nth(1).fill('Test Energy');
  const textareas = admin.locator('.admin-cat-editor .admin-form-grid textarea');
  await textareas.nth(0).fill('หมวดทดสอบสำหรับระบบหลังบ้าน');
  await textareas.nth(1).fill('Admin test category');
  // icon + tone selects
  const selects = admin.locator('.admin-cat-editor .admin-form-grid select');
  await selects.nth(0).selectOption('Sun');
  await selects.nth(1).selectOption('amber');
  // second checkbox = featured on home
  await admin.locator('.admin-cat-editor .admin-switches input').nth(1).check();
  await admin.getByRole('button', { name: /เพิ่มหมวดย่อย/ }).click();
  await admin.getByRole('button', { name: /เพิ่มหมวดย่อย/ }).click();
  await admin.waitForTimeout(200);
  let rows = admin.locator('.admin-sub-row');
  assert.equal(await rows.count(), 2);
  await rows.nth(0).locator('input').nth(0).fill('โซลาร์ทดสอบ');
  await rows.nth(0).locator('input').nth(1).fill('Test Solar');
  await rows.nth(0).locator('select').selectOption('Sun');
  await rows.nth(1).locator('input').nth(0).fill('แบตเตอรี่ทดสอบ');
  await rows.nth(1).locator('input').nth(1).fill('Test Battery');
  await rows.nth(1).locator('select').selectOption('BatteryCharging');
  await admin.getByRole('button', { name: /บันทึกหมวดหมู่/ }).click();
  await admin.waitForTimeout(400);
  const data = await adminData();
  const cat = data.categories.find((c) => c.nameEn === 'Test Energy');
  assert.ok(cat, 'new category not persisted');
  newCategoryId = cat.id;
  assert.equal(cat.subcategories.length, 2);
  assert.equal(cat.featuredHome, true);
  assert.equal(data.categories.length, 13);
  assert.equal(await admin.locator('.admin-cat-row').count(), 13);
  return `id=${newCategoryId}, 2 subcategories, ${data.products.length} products unchanged`;
});

await run('add a featured product under the new category', async () => {
  await goAdminTab(2);
  await admin.getByRole('button', { name: /เพิ่มสินค้า/ }).click();
  await admin.waitForTimeout(250);
  const modal = admin.locator('.modal').last();
  await modal.locator('.admin-field').filter({ hasText: 'ชื่อสินค้า (ไทย)' }).locator('input').fill('สินค้าทดสอบ');
  await modal.locator('.admin-field').filter({ hasText: 'ชื่อสินค้า (English)' }).locator('input').fill('Test Product');
  await modal.locator('.admin-field').filter({ hasText: 'หมวดหมู่หลัก' }).locator('select').selectOption(newCategoryId);
  await admin.waitForTimeout(150);
  const subVal = await modal.locator('.admin-field').filter({ hasText: 'หมวดย่อย' }).locator('select').inputValue();
  assert.ok(subVal, 'subcategory was not auto-selected');
  await modal.locator('.admin-field').filter({ hasText: 'ไอคอนสินค้า' }).locator('select').selectOption('Sun');
  await modal.locator('.admin-switch input').check();
  await modal.getByRole('button', { name: /บันทึกสินค้า/ }).click();
  await admin.waitForTimeout(400);
  assert.equal(await admin.locator('.modal').count(), 0);
  const data = await adminData();
  const prod = data.products.find((p) => p.nameEn === 'Test Product');
  assert.ok(prod);
  assert.equal(prod.categoryId, newCategoryId);
  assert.equal(prod.featured, true);
  assert.equal(data.products.length, 86);
  return `product id=${prod.id}, subcategory=${prod.subcategoryId}`;
});

await run('site settings: show 4 home blocks and an announcement bar', async () => {
  await goAdminTab(4);
  const selects = admin.locator('.admin-settings .admin-field select');
  await selects.nth(2).selectOption('4');
  const ann = admin.locator('.admin-settings .admin-field textarea');
  await ann.nth(0).fill('ประกาศทดสอบจากหลังบ้าน');
  await ann.nth(1).fill('Test announcement from the admin console');
  await admin.getByRole('button', { name: /บันทึกการตั้งค่า/ }).first().click();
  await admin.waitForTimeout(350);
  const data = await adminData();
  assert.equal(data.settings.homeFeaturedLimit, 4);
  assert.equal(data.settings.announcementTh, 'ประกาศทดสอบจากหลังบ้าน');
  return 'limit=4, announcement saved';
});

await run('public home and category pages reflect the admin changes (Thai default)', async () => {
  const pub = await newPublicPage();
  await pub.goto(base + '/', { waitUntil: 'networkidle' });
  await pub.waitForTimeout(500);
  assert.equal(await pub.locator('html').getAttribute('lang'), 'th');
  const blocks = await pub.locator('.category-block').allInnerTexts();
  assert.equal(blocks.length, 4);
  assert.ok(blocks.some((b) => b.includes('พลังงานทดสอบ')));
  assert.ok(blocks.some((b) => b.includes('สินค้าทดสอบ')));
  assert.match(await pub.locator('.announcement-bar').innerText(), /ประกาศทดสอบจากหลังบ้าน/);
  assert.match(await pub.locator('.cat-panel__all').innerText(), /13 หมวด/);

  await pub.goto(base + '/categories', { waitUntil: 'networkidle' });
  await pub.waitForTimeout(350);
  assert.equal(await pub.locator('.cat-card').count(), 13);
  await pub.locator('.cat-card').filter({ hasText: 'พลังงานทดสอบ' }).locator('.cat-card__main').click();
  await pub.waitForTimeout(350);
  assert.equal(await pub.locator('.cat-detail__copy h2').innerText(), 'พลังงานทดสอบ');
  assert.equal(await pub.locator('.cat-product-card').count(), 1);
  assert.match(await pub.locator('.cat-product-card').innerText(), /สินค้าทดสอบ/);
  assert.equal(await pub.locator('.cat-sub-chip').count(), 3); // All + 2 subcategories
  await pub.close();
  return 'home shows 4th block + announcement; /categories shows 13 cards and the new product';
});

await run('edit category name and verify it changes on the public site', async () => {
  await goAdminTab(1);
  await admin.locator('.admin-cat-row').filter({ hasText: 'พลังงานทดสอบ' }).locator('.admin-cat-row__main').click();
  await admin.waitForTimeout(250);
  await admin.locator('.admin-cat-editor .admin-form-grid input').nth(0).fill('พลังงานทดสอบ 2');
  await admin.getByRole('button', { name: /บันทึกหมวดหมู่/ }).click();
  await admin.waitForTimeout(350);
  const pub = await newPublicPage();
  await pub.goto(`${base}/categories?cat=${newCategoryId}`, { waitUntil: 'networkidle' });
  await pub.waitForTimeout(400);
  assert.equal(await pub.locator('.cat-detail__copy h2').innerText(), 'พลังงานทดสอบ 2');
  // subcategory filter works
  await pub.locator('.cat-sub-chip').filter({ hasText: 'แบตเตอรี่ทดสอบ' }).click();
  await pub.waitForTimeout(300);
  assert.match(await pub.locator('.empty-state').innerText(), /ยังไม่มีสินค้าที่ตรงกับตัวกรองนี้/);
  await pub.close();
  return 'renamed + subcategory filter empty state works';
});

await run('delete test product and category, verify public removal', async () => {
  await goAdminTab(2);
  await admin.locator('.admin-table tbody tr').filter({ hasText: 'สินค้าทดสอบ' }).getByRole('button', { name: /ลบ/ }).click();
  await admin.waitForTimeout(350);
  await goAdminTab(1);
  await admin.locator('.admin-cat-row').filter({ hasText: 'พลังงานทดสอบ 2' }).locator('.admin-icon-danger').click();
  await admin.waitForTimeout(400);
  const data = await adminData();
  assert.equal(data.products.length, 85);
  assert.equal(data.categories.length, 12);
  assert.ok(!data.categories.some((c) => c.id === newCategoryId));
  const pub = await newPublicPage();
  await pub.goto(base + '/categories', { waitUntil: 'networkidle' });
  await pub.waitForTimeout(300);
  assert.equal(await pub.locator('.cat-card').count(), 12);
  await pub.close();
  return 'back to 12 categories / 85 products';
});

await run('default language (English) and default text size (A+ 21px) apply on a fresh page', async () => {
  await goAdminTab(4);
  const selects = admin.locator('.admin-settings .admin-field select');
  await selects.nth(0).selectOption('en');
  await selects.nth(1).selectOption('lg');
  await admin.getByRole('button', { name: /บันทึกการตั้งค่า/ }).first().click();
  await admin.waitForTimeout(350);
  const pub = await newPublicPage();
  await pub.goto(base + '/', { waitUntil: 'networkidle' });
  await pub.waitForTimeout(500);
  assert.equal(await pub.locator('html').getAttribute('lang'), 'en');
  assert.equal(await pub.evaluate(() => getComputedStyle(document.documentElement).fontSize), '21px');
  assert.equal(await pub.locator('.announcement-bar').innerText(), 'Test announcement from the admin console');
  assert.match(await pub.locator('.trending-card h2').innerText(), /Selected Trending Products/);
  await pub.close();
  return 'en + 21px + English announcement';
});

await run('lead pipeline: status, hide from public, notes', async () => {
  await goAdminTab(3);
  const row = admin.locator('.admin-table--leads tbody tr').first();
  await row.locator('.admin-status-select').selectOption('contacted');
  await row.locator('.admin-visibility-btn').click();
  await admin.waitForTimeout(250);
  await row.locator('.admin-note-btn').click();
  await admin.waitForTimeout(200);
  await admin.locator('.admin-notes-form textarea').fill('โทรติดตามผู้ซื้อแล้ว รอ L/C draft');
  await admin.locator('.admin-notes-form').getByRole('button', { name: /บันทึก/ }).click();
  await admin.waitForTimeout(350);
  const data = await adminData();
  assert.equal(data.leadMeta['uae-pulses-1343973'].status, 'contacted');
  assert.equal(data.leadMeta['uae-pulses-1343973'].hidden, true);
  assert.match(data.leadMeta['uae-pulses-1343973'].notes, /L\/C draft/);

  const pub = await newPublicPage();
  await pub.goto(base + '/buyer-leads', { waitUntil: 'networkidle' });
  await pub.waitForTimeout(500);
  const rowsText = await pub.locator('.leads-table tbody').innerText();
  assert.ok(!rowsText.includes('United Arab Emirates'), 'hidden lead is still visible');
  assert.equal(await pub.locator('.leads-table tbody tr').count(), 12);
  assert.match(await pub.locator('.hero-stats').innerText(), /12/);
  await pub.goto(base + '/', { waitUntil: 'networkidle' });
  await pub.waitForTimeout(400);
  assert.ok(!(await pub.locator('.live-strip').innerText()).includes('United Arab Emirates'));
  await pub.close();
  return 'UAE lead hidden on Buyer Leads + home; status & note saved';
});

await run('members: owner can add editor, admin and viewer accounts with hashed passwords', async () => {
  await goAdminTab(5);
  assert.equal(await admin.locator('.admin-table--members tbody tr').count(), 1);

  const addMember = async ({ name, username, email, role, password }) => {
    await admin.locator('.admin-card__head--padded').getByRole('button', { name: /เพิ่มสมาชิก/ }).click();
    await admin.waitForTimeout(250);
    const modal = admin.locator('.modal').last();
    const field = (t) => modal.locator('.admin-field').filter({ hasText: t }).first();
    await field('ชื่อที่แสดง').locator('input').fill(name);
    await field('ชื่อผู้ใช้ (สำหรับล็อกอิน)').locator('input').fill(username);
    await field('อีเมล').locator('input').fill(email);
    await field('บทบาท').locator('select').selectOption(role);
    await field('รหัสผ่านเริ่มต้น').locator('input').fill(password);
    await modal.getByRole('button', { name: /เพิ่มสมาชิก/ }).click();
    await admin.waitForTimeout(400);
    assert.equal(await admin.locator('.modal').count(), 0, `modal stayed open for ${username}`);
  };

  await addMember({ name: 'สมชาย ฝ่ายจัดหา', username: 'Somchai', email: 'somchai@example.com', role: 'editor', password: 'editor123' });
  await addMember({ name: 'ผู้ช่วยผู้ดูแล', username: 'manager', email: 'manager@example.com', role: 'admin', password: 'manager123' });
  await addMember({ name: 'ผู้ชมทดสอบ', username: 'viewer1', email: '', role: 'viewer', password: 'viewer123' });

  const data = await adminData();
  assert.equal(data.members.length, 4);
  const ed = data.members.find((m) => m.username === 'somchai');
  assert.ok(ed, 'editor username must be lower-cased and saved');
  assert.equal(ed.name, 'สมชาย ฝ่ายจัดหา');
  assert.equal(ed.role, 'editor');
  assert.equal(ed.active, true);
  assert.equal(ed.email, 'somchai@example.com');
  assert.ok(/^[0-9a-f]{64}$/.test(ed.passwordHash), 'password must be a 64-char sha256 hex');
  assert.ok(ed.salt.length >= 16, 'per-member salt must exist');
  const raw = JSON.stringify(data.members);
  for (const pw of ['admin123', 'editor123', 'manager123', 'viewer123']) {
    assert.ok(!raw.includes(pw), `plaintext password ${pw} must never be stored`);
  }
  assert.equal(data.members.find((m) => m.username === 'manager').role, 'admin');
  assert.equal(data.members.find((m) => m.username === 'viewer1').role, 'viewer');
  assert.equal(await admin.locator('.admin-table--members tbody tr').count(), 4);

  // Duplicate usernames must be rejected with a toast.
  await admin.locator('.admin-card__head--padded').getByRole('button', { name: /เพิ่มสมาชิก/ }).click();
  await admin.waitForTimeout(200);
  const dupModal = admin.locator('.modal').last();
  const dupField = (t) => dupModal.locator('.admin-field').filter({ hasText: t }).first();
  await dupField('ชื่อที่แสดง').locator('input').fill('ซ้ำ');
  await dupField('ชื่อผู้ใช้ (สำหรับล็อกอิน)').locator('input').fill('somchai');
  await dupField('รหัสผ่านเริ่มต้น').locator('input').fill('abcdef');
  await dupModal.getByRole('button', { name: /เพิ่มสมาชิก/ }).click();
  await admin.waitForTimeout(350);
  assert.equal(await admin.locator('.modal').count(), 1, 'duplicate username must keep the modal open');
  assert.match(await admin.locator('.toast').innerText(), /ถูกใช้งานแล้ว/);
  await dupModal.locator('button[aria-label="Close dialog"]').click();
  await admin.waitForTimeout(200);
  assert.equal((await adminData()).members.length, 4);
  return '4 accounts (owner/editor/admin/viewer); usernames lower-cased; sha256+salt; no plaintext in localStorage; duplicate rejected';
});

await run('members: role-based navigation, admin cannot edit owner, suspended account is blocked', async () => {
  await logoutAdmin();
  await loginWith('somchai', 'editor123');
  assert.equal(await admin.locator('.admin-nav-item').count(), 4);
  const editorNav = (await admin.locator('.admin-nav-item').allInnerTexts()).join(' | ');
  assert.ok(editorNav.includes('สินค้าในแคตตาล็อก'));
  assert.ok(!/สมาชิกและสิทธิ์|ตั้งค่าเว็บไซต์|สำรอง/.test(editorNav), 'editor must not see restricted tabs');
  assert.match(await admin.locator('.admin-member-chip').innerText(), /ผู้แก้ไขเนื้อหา/);
  // Trying to open a restricted dashboard shortcut must be blocked with a toast and keep the dashboard.
  await admin.locator('.admin-stat--violet').click();
  await admin.waitForTimeout(300);
  assert.equal(await admin.locator('.admin-topbar h1').innerText(), 'แดชบอร์ด');
  assert.match(await admin.locator('.toast').innerText(), /ไม่มีสิทธิ์/);

  await logoutAdmin();
  await loginWith('manager', 'manager123');
  assert.equal(await admin.locator('.admin-nav-item').count(), 7);
  assert.match(await admin.locator('.admin-member-chip').innerText(), /ผู้ดูแล \(Admin\)/);
  await goAdminTab(5);
  const ownerRow = admin.locator('.admin-table--members tbody tr').filter({ hasText: '@admin' }).first();
  assert.equal(await ownerRow.locator('.admin-text-btn').nth(0).isDisabled(), true, 'admin must not edit the owner account');
  assert.equal(await ownerRow.locator('.admin-text-btn').nth(1).isDisabled(), true, 'admin must not delete the owner account');
  const selfRow = admin.locator('.admin-table--members tbody tr').filter({ hasText: '@manager' }).first();
  assert.equal(await selfRow.locator('.admin-text-btn').nth(1).isDisabled(), true, 'admin cannot delete own account');

  await logoutAdmin();
  await loginWith('viewer1', 'viewer123');
  assert.equal(await admin.locator('.admin-nav-item').count(), 1);
  assert.equal(await admin.locator('.admin-topbar h1').innerText(), 'แดชบอร์ด');
  assert.match(await admin.locator('.admin-member-chip').innerText(), /ผู้ชม/);

  // Owner suspends the viewer account, then the viewer can no longer sign in.
  await logoutAdmin();
  await loginWith('admin', 'admin123');
  await goAdminTab(5);
  const viewerRow = admin.locator('.admin-table--members tbody tr').filter({ hasText: '@viewer1' }).first();
  await viewerRow.getByRole('button', { name: /แก้ไข/ }).click();
  await admin.waitForTimeout(250);
  const modal = admin.locator('.modal').last();
  await modal.locator('.admin-switch input').uncheck();
  await modal.getByRole('button', { name: /บันทึกสมาชิก/ }).click();
  await admin.waitForTimeout(400);
  assert.equal((await adminData()).members.find((m) => m.username === 'viewer1').active, false);
  await logoutAdmin();
  await admin.locator('.admin-login__input input[name="username"]').fill('viewer1');
  await admin.locator('.admin-login__input input[name="password"]').fill('viewer123');
  await admin.locator('.admin-login button[type=submit]').click();
  await admin.waitForTimeout(300);
  assert.match(await admin.locator('.admin-login__error').innerText(), /ถูกระงับการใช้งาน/);
  await loginWith('admin', 'admin123');
  assert.equal(await admin.locator('.admin-topbar h1').innerText(), 'แดชบอร์ด');
  return 'editor 4 tabs · admin 7 tabs (owner row locked) · viewer 1 tab · suspended viewer blocked';
});

await run('members: owner is self-protected, member can be deleted, own password change works', async () => {
  await goAdminTab(5);
  const ownerRow = admin.locator('.admin-table--members tbody tr').filter({ hasText: '@admin' }).first();
  assert.equal(await ownerRow.locator('.admin-text-btn').nth(1).isDisabled(), true, 'owner cannot delete self');
  await ownerRow.getByRole('button', { name: /แก้ไข/ }).click();
  await admin.waitForTimeout(250);
  const modal = admin.locator('.modal').last();
  assert.equal(await modal.locator('.admin-field').filter({ hasText: 'บทบาท' }).locator('select').isDisabled(), true, 'self role is locked');
  assert.equal(await modal.locator('.admin-switch input').isDisabled(), true, 'self active flag is locked');
  await modal.locator('button[aria-label="Close dialog"]').click();
  await admin.waitForTimeout(200);

  // Delete the editor account (dialog auto-accepted).
  const editorRow = admin.locator('.admin-table--members tbody tr').filter({ hasText: '@somchai' }).first();
  await editorRow.getByRole('button', { name: /ลบ/ }).click();
  await admin.waitForTimeout(450);
  let data = await adminData();
  assert.equal(data.members.length, 3);
  assert.ok(!data.members.some((m) => m.username === 'somchai'));
  assert.equal(await admin.locator('.admin-table--members tbody tr').count(), 3);

  // Change own password from the members panel.
  const card = admin.locator('.admin-card').filter({ hasText: 'เปลี่ยนรหัสผ่านของฉัน' });
  const passInputs = card.locator('input[type="password"]');
  await passInputs.nth(0).fill('admin123');
  await passInputs.nth(1).fill('admin4567');
  await passInputs.nth(2).fill('admin4567');
  await card.getByRole('button', { name: /เปลี่ยนรหัสผ่าน/ }).click();
  await admin.waitForTimeout(450);
  data = await adminData();
  const owner = data.members.find((m) => m.username === 'admin');
  assert.notEqual(owner.passwordHash, '');
  assert.ok(!JSON.stringify(owner).includes('admin4567'));
  assert.equal(await admin.locator('.toast').innerText().then((t) => /เปลี่ยนรหัสผ่าน/.test(t)), true);

  await logoutAdmin();
  await loginWith('admin', 'admin123');
  assert.match(await admin.locator('.admin-login__error').innerText(), /ไม่ถูกต้อง/);
  await loginWith('admin', 'admin4567');
  assert.equal(await admin.locator('.admin-topbar h1').innerText(), 'แดชบอร์ด');
  return 'self-delete/role-change locked; editor removed (3 members left); old password rejected, new password accepted';
});

await run('backup export, reset, and import restore admin data', async () => {
  backup = await adminData();
  await goAdminTab(6);
  const downloadPromise = admin.waitForEvent('download');
  await admin.getByRole('button', { name: /ส่งออกไฟล์สำรอง/ }).click();
  const download = await downloadPromise;
  const suggested = download.suggestedFilename();
  assert.match(suggested, /^shopp2p-backup-\d{4}-\d{2}-\d{2}_\d{2}-\d{2}-\d{2}\.zip$/, 'ZIP file name must contain year-month-day_time');
  const filePath = 'C:/Users/Nokza/AppData/Local/Temp/opencode/shopp2p-admin-backup-test.zip';
  await download.saveAs(filePath);
  const zipBytes = new Uint8Array(await fs.readFile(filePath));
  assert.equal(zipBytes[0], 0x50, 'file is not a PKZIP archive');
  assert.equal(zipBytes[1], 0x4b, 'file is not a PKZIP archive');
  const entries = unzipSync(zipBytes);
  assert.ok(entries['shopp2p-admin-backup.json'], 'ZIP must contain shopp2p-admin-backup.json');
  const savedJson = JSON.parse(strFromU8(entries['shopp2p-admin-backup.json']));
  assert.equal(savedJson.categories.length, 12);
  assert.equal(savedJson.products.length, 85);
  assert.equal(savedJson.settings.defaultLanguage, 'en');
  assert.equal(savedJson.members.length, 3, 'backup ZIP must include the member accounts');
  assert.ok(savedJson.members.every((m) => m.username && m.passwordHash && m.salt), 'member hashes + salts must be exported');
  assert.ok(!JSON.stringify(savedJson).includes('admin4567'), 'plaintext password must not appear in the backup');

  await admin.getByRole('button', { name: /รีเซ็ตกลับค่าเริ่มต้น/ }).click();
  await admin.waitForTimeout(450);
  let data = await adminData();
  assert.equal(data.settings.defaultLanguage, 'auto');
  assert.equal(data.settings.homeFeaturedLimit, 3);
  assert.equal(data.leadMeta['uae-pulses-1343973'].hidden, false);
  assert.equal(data.leadMeta['uae-pulses-1343973'].status, 'new');
  assert.equal(data.members.length, 3, 'reset must keep member accounts');
  assert.ok(data.members.some((m) => m.id === 'member-owner' && m.role === 'owner' && m.active));

  // Import the ZIP backup that was just downloaded through the real file input.
  const buffer = Buffer.from(zipBytes);
  await admin.locator('input[type=file]').setInputFiles({ name: suggested, mimeType: 'application/zip', buffer });
  await admin.waitForTimeout(650);
  data = await adminData();
  assert.equal(data.settings.defaultLanguage, 'en');
  assert.equal(data.settings.defaultFontSize, 'lg');
  assert.equal(data.settings.homeFeaturedLimit, 4);
  assert.equal(data.leadMeta['uae-pulses-1343973'].hidden, true);
  assert.equal(data.leadMeta['uae-pulses-1343973'].status, 'contacted');
  assert.equal(data.members.length, 3, 'ZIP import must restore the member accounts');
  assert.ok(data.members.some((m) => m.username === 'manager' && m.role === 'admin'));
  assert.ok(data.members.some((m) => m.username === 'viewer1' && m.active === false));

  // Legacy plain-JSON backups must still import.
  await admin.getByRole('button', { name: /รีเซ็ตกลับค่าเริ่มต้น/ }).click();
  await admin.waitForTimeout(400);
  assert.equal((await adminData()).settings.homeFeaturedLimit, 3);
  await admin.locator('input[type=file]').setInputFiles({
    name: 'legacy-backup.json',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify(savedJson), 'utf8'),
  });
  await admin.waitForTimeout(600);
  assert.equal((await adminData()).settings.homeFeaturedLimit, 4);
  return `${suggested} (ZIP + JSON inside, PK header ok, 3 member accounts); reset defaults kept members; ZIP import + legacy JSON import restored settings + pipeline`;
});

await run('legacy single-passcode data and sessions migrate to the owner member account', async () => {
  const lctx = await browser.newContext({ viewport: { width: 1440, height: 1000 }, locale: 'th-TH' });
  const lp = await lctx.newPage();
  await lp.goto(base + '/admin', { waitUntil: 'networkidle' });
  await lp.waitForTimeout(400);
  await lp.evaluate(() => {
    const raw = JSON.parse(localStorage.getItem('shopp2p_admin_data_v1') || '{}');
    raw.adminPasscode = 'legacy-pass-9';
    raw.version = 1;
    delete raw.members;
    localStorage.setItem('shopp2p_admin_data_v1', JSON.stringify(raw));
    sessionStorage.setItem('shopp2p_admin_auth', '1'); // old session flag
  });
  await lp.reload({ waitUntil: 'networkidle' });
  await lp.waitForTimeout(500);
  // Legacy session "1" should map to the owner account without showing the login form.
  assert.equal(await lp.locator('.admin-topbar h1').innerText(), 'แดชบอร์ด');
  assert.match(await lp.locator('.admin-member-chip').innerText(), /ผู้ดูแลหลัก/);
  await lp.locator('.admin-side-btn--logout').click();
  await lp.waitForTimeout(300);
  await lp.locator('.admin-login__input input[name="username"]').fill('admin');
  await lp.locator('.admin-login__input input[name="password"]').fill('legacy-pass-9');
  await lp.locator('.admin-login button[type=submit]').click();
  await lp.waitForTimeout(500);
  assert.equal(await lp.locator('.admin-topbar h1').innerText(), 'แดชบอร์ด');
  const migrated = await lp.evaluate(() => JSON.parse(localStorage.getItem('shopp2p_admin_data_v1') || 'null'));
  assert.equal(migrated.members.length, 1);
  assert.equal(migrated.members[0].username, 'admin');
  assert.equal(migrated.members[0].role, 'owner');
  assert.ok(/^[0-9a-f]{64}$/.test(migrated.members[0].passwordHash));
  assert.ok(!JSON.stringify(migrated).includes('legacy-pass-9'), 'legacy plaintext passcode must not remain in storage');
  await lctx.close();
  return 'old data (no members) + old session → owner account admin / legacy passcode works, passcode now hashed';
});

await run('no uncaught JavaScript errors during the admin flow', async () => {
  assert.equal(jsErrors.length, 0, jsErrors.slice(0, 3).join(' | '));
  return '0 errors';
});

// Mobile admin smoke test in a fresh session.
await run('admin is usable on a 390px mobile viewport', async () => {
  const mctx = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: 'th-TH' });
  const p = await mctx.newPage();
  const errs = [];
  p.on('pageerror', (e) => errs.push(String(e)));
  p.on('dialog', (d) => d.accept());
  await p.goto(base + '/admin', { waitUntil: 'networkidle' });
  await p.locator('.admin-login__input input[name="username"]').fill('admin');
  await p.locator('.admin-login__input input[name="password"]').fill('admin123');
  await p.locator('.admin-login button[type=submit]').click();
  await p.waitForTimeout(450);
  const info = { tabs: [] };
  for (let i = 0; i < 7; i++) {
    await p.locator('.admin-nav-item').nth(i).click();
    await p.waitForTimeout(350);
    info.tabs.push(
      await p.evaluate(() => ({
        h1: document.querySelector('.admin-topbar h1')?.textContent,
        sw: document.documentElement.scrollWidth,
        cw: document.documentElement.clientWidth,
      })),
    );
  }
  await mctx.close();
  for (const t of info.tabs) assert.ok(t.sw <= t.cw + 1, `overflow on ${t.h1}: ${t.sw}/${t.cw}`);
  assert.equal(errs.length, 0, errs.slice(0, 2).join(' | '));
  return info.tabs.map((t) => `${t.h1}:${t.sw}/${t.cw}`).join(' · ');
});

await ctx.close();
await browser.close();
const failed = results.filter((r) => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} admin checks passed`);
if (failed.length) process.exit(1);
