// Replaces selected reference images that were not a good visual match.
import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const OUT = path.resolve('public/assets/photos');
const creditsFile = path.resolve('src/data/asset-credits.json');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const UA = 'ShopP2P-demo/1.0 (local prototype asset fetch; contact: demo@example.com)';

const overrides = [
  ['prime-collection', 'Aeron chair', 'square', 700],
  ['easy-sourcing', 'Coworking', 'landscape', 1400],
  ['service-custom', 'Textile printing', 'landscape', 900],
  ['service-expo', 'Convention center', 'landscape', 900],
  ['event-secure', 'CCTV', 'landscape', 800],
  ['hot-furniture', 'Couch', 'landscape', 700],
  ['hot-apparel', 'Clothes hanger', 'landscape', 700],
  ['hot-bags', 'Suitcase', 'landscape', 700],
  ['trend-decoration', 'Living room', 'square', 600],
  ['trend-fashion', 'Sunglasses', 'square', 600],
  ['laser-machine', 'Laser cutter', 'square', 700],
  ['rice-milling-machine', 'White rice', 'square', 700],
  ['lead-foam', 'Pillow', 'landscape', 800],
];

const removeSlugs = ['cutting-machine', 'wire-mesh', 'container-house', 'door-hardware', 'sightseeing-bus', 'lead-fertilizer'];

let credits = [];
try { credits = JSON.parse(await fs.readFile(creditsFile, 'utf8')); } catch {}
credits = credits.filter((c) => ![...overrides.map((o) => o[0]), ...removeSlugs].includes(c.slug));
for (const slug of removeSlugs) {
  await fs.rm(path.join(OUT, `${slug}.jpg`), { force: true });
  console.log(`[fallback] removed ${slug}.jpg`);
}

async function getSummary(title) {
  const url = `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title.replace(/ /g, '_'))}?redirect=true`;
  for (let attempt = 0; attempt < 5; attempt++) {
    try {
      const res = await fetch(url, { headers: { 'User-Agent': UA, Accept: 'application/json' } });
      if (res.status === 429) { await sleep(4000 + attempt * 2500); continue; }
      if (!res.ok) return null;
      const text = await res.text();
      if (!text.startsWith('{')) { await sleep(2500); continue; }
      return JSON.parse(text);
    } catch { await sleep(2000); }
  }
  return null;
}

async function fetchImage(url) {
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const res = await fetch(url, { headers: { 'User-Agent': UA } });
      if (!res.ok) { await sleep(1300); continue; }
      return Buffer.from(await res.arrayBuffer());
    } catch { await sleep(1300); }
  }
  return null;
}

function largeSource(summary, width) {
  const orig = summary.originalimage?.source || '';
  const thumb = summary.thumbnail?.source || '';
  const m = orig.match(/^(https?:\/\/[^/]+\/[^/]+\/[^/]+\/thumb\/[^/]+\/[^/]+\/)(\d+)px-([^?]+)/);
  if (m) return `${m[1]}${Math.min(1600, Math.max(width, 900))}px-${m[3]}`;
  const tm = thumb.match(/^(https?:\/\/[^/]+\/[^/]+\/[^/]+\/thumb\/[^/]+\/[^/]+\/)(\d+)px-([^?]+)/);
  if (tm) return `${tm[1]}${Math.min(1600, Math.max(width, 900))}px-${tm[3]}`;
  return orig || thumb;
}

for (const [slug, title, preset, width] of overrides) {
  const summary = await getSummary(title);
  await sleep(1300);
  if (!summary) { console.log(`[fail] ${slug}: no summary`); continue; }
  const src = largeSource(summary, width);
  let buf = src ? await fetchImage(src) : null;
  if (!buf && summary.thumbnail?.source) buf = await fetchImage(summary.thumbnail.source);
  if (!buf) { console.log(`[fail] ${slug}: download`); continue; }
  try {
    const height = preset === 'square' ? width : Math.round(width * 0.72);
    await sharp(buf, { failOn: 'none' })
      .rotate()
      .resize({ width, height, fit: 'cover', position: 'attention', withoutEnlargement: false })
      .flatten({ background: '#eef1f5' })
      .jpeg({ quality: 82, mozjpeg: true })
      .toFile(path.join(OUT, `${slug}.jpg`));
    credits.push({
      slug,
      file: `/assets/photos/${slug}.jpg`,
      title: summary.title,
      article: `https://en.wikipedia.org/wiki/${encodeURIComponent(summary.title.replace(/ /g, '_'))}`,
      source: src || summary.thumbnail?.source,
      provider: 'Wikipedia / Wikimedia Commons',
      note: 'Reference photo used for prototype UI. Check the article/file page for the applicable licence and attribution before production use.',
    });
    console.log(`[saved] ${slug} <- ${summary.title}`);
  } catch (err) {
    console.log(`[sharp-err] ${slug}: ${err.message}`);
  }
  await sleep(500);
}
credits.sort((a, b) => a.slug.localeCompare(b.slug));
await fs.writeFile(creditsFile, JSON.stringify(credits, null, 2));
console.log(`Overrides done. ${credits.length} credits.`);
