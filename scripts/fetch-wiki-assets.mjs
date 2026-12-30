// Fetches reference photos from Wikipedia/Wikimedia Commons and prepares local, resized JPEGs.
// Run with: node scripts/fetch-wiki-assets.mjs
import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const OUT = path.resolve('public/assets/photos');
await fs.mkdir(OUT, { recursive: true });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/** slug -> [candidate Wikipedia article titles], crop preset, output width */
const items = [
  ['hero-prefab', ['Modular building', 'Prefabricated building', 'Manufactured housing'], 'landscape', 1400],
  ['prime-collection', ['Office chair', 'Ergonomics'], 'square', 700],
  ['easy-sourcing', ['Laptop', 'Remote work', 'Telecommuting'], 'landscape', 1400],
  ['service-factory', ['Factory', 'Manufacturing', 'Assembly line'], 'landscape', 900],
  ['service-awards', ['Trophy', 'Award'], 'landscape', 900],
  ['service-custom', ['Screen printing', 'T-shirt printing', 'Printing'], 'landscape', 900],
  ['service-expo', ['Trade fair', 'Exhibition', 'Convention center'], 'landscape', 900],
  ['trade-show-feature', ['Shanghai', 'Pudong', 'Lujiazui'], 'landscape', 1400],
  ['event-robot', ['Humanoid robot', 'Robot', 'Industrial robot'], 'landscape', 800],
  ['event-fashion', ['Fashion show', 'Runway (fashion)'], 'landscape', 800],
  ['event-secure', ['Computer security', 'Security engineering', 'Surveillance'], 'landscape', 800],
  ['hot-furniture', ['Furniture', 'Couch', 'Chair'], 'landscape', 700],
  ['hot-apparel', ['Clothing', 'Clothes hanger', 'Fashion'], 'landscape', 700],
  ['hot-auto', ['Auto parts', 'Car', 'Engine'], 'landscape', 700],
  ['hot-bags', ['Handbag', 'Bag', 'Luggage'], 'landscape', 700],
  ['hot-computer', ['Laptop', 'Personal computer', 'Computer'], 'landscape', 700],
  ['hot-lighting', ['LED lamp', 'Light bulb', 'Lighting'], 'landscape', 700],
  ['trend-vehicle-parts', ['Auto parts', 'Tire', 'Car'], 'square', 600],
  ['trend-metal-machinery', ['Lathe', 'Milling (machining)', 'Machine tool'], 'square', 600],
  ['trend-pump', ['Pump', 'Vacuum pump', 'Centrifugal pump'], 'square', 600],
  ['trend-construction', ['Excavator', 'Backhoe loader', 'Caterpillar Inc.'], 'square', 600],
  ['trend-yiwu', ['Yiwu', 'Toy', 'Yiwu Market'], 'square', 600],
  ['trend-gifts', ['Christmas gift', 'Gift', 'Christmas'], 'square', 600],
  ['trend-decoration', ['Interior design', 'Living room', 'Home improvement'], 'square', 600],
  ['trend-stationery', ['Stationery', 'Office supplies', 'Pencil'], 'square', 600],
  ['trend-vehicles', ['Electric car', 'Bus', 'Car'], 'square', 600],
  ['trend-electronics', ['Headphones', 'Consumer electronics', 'Loudspeaker'], 'square', 600],
  ['trend-pet', ['Dog', 'Cat', 'Pet'], 'square', 600],
  ['trend-fashion', ['Fashion accessory', 'Sunglasses', 'Jewellery'], 'square', 600],
  ['excavators', ['Excavator', 'Backhoe loader'], 'square', 700],
  ['farm-tractor', ['Tractor'], 'square', 700],
  ['china-machinery', ['Industrial robot', 'Conveyor belt', 'Packaging machine'], 'square', 700],
  ['cnc-machine', ['Computer numerical control', 'Numerical control'], 'square', 700],
  ['cutting-machine', ['Laser cutting', 'Plasma cutting'], 'square', 700],
  ['egg-incubator', ['Incubator (egg)', 'Egg incubator'], 'square', 700],
  ['laser-machine', ['Laser engraving', 'Laser cutting'], 'square', 700],
  ['rice-milling-machine', ['Rice', 'Rice mill'], 'square', 700],
  ['wire-mesh', ['Wire mesh', 'Welded wire mesh', 'Chain-link fencing'], 'square', 700],
  ['prefab-house', ['Modular building', 'Prefabricated building'], 'square', 700],
  ['container-house', ['Shipping container architecture', 'Shipping container'], 'square', 700],
  ['wpc', ['Wood-plastic composite', 'Deck (building)'], 'square', 700],
  ['bathtub', ['Bathtub', 'Hot tub'], 'square', 700],
  ['sink', ['Sink', 'Kitchen sink'], 'square', 700],
  ['door-hardware', ['Door handle', 'Door furniture', 'Door'], 'square', 700],
  ['fence', ['Fence', 'Picket fence'], 'square', 700],
  ['forklift', ['Forklift'], 'square', 700],
  ['ambulance', ['Ambulance'], 'square', 700],
  ['electric-bike', ['E-bike', 'Electric bicycle'], 'square', 700],
  ['sightseeing-bus', ['Tour bus', 'Coach (bus)', 'Bus'], 'square', 700],
  ['motorcycle', ['Motorcycle'], 'square', 700],
  ['storage-cage', ['Storage cage', 'Warehouse', 'Wire mesh'], 'square', 700],
  ['food-truck', ['Food truck'], 'square', 700],
  ['electric-tricycle', ['Tricycle', 'Cycle rickshaw', 'Cargo bike'], 'square', 700],
  ['lead-pulses', ['Lentil', 'Chickpea'], 'landscape', 800],
  ['lead-cardamom', ['Cardamom', 'Elettaria cardamomum'], 'landscape', 800],
  ['lead-foam', ['Foam', 'Polyurethane', 'Mattress'], 'landscape', 800],
  ['lead-solar', ['Solar panel', 'Solar cell', 'Photovoltaics'], 'landscape', 800],
  ['lead-packaging', ['Packaging', 'Cardboard box', 'Corrugated box design'], 'landscape', 800],
  ['lead-cashew', ['Cashew', 'Cashew nut'], 'landscape', 800],
  ['lead-tuna', ['Yellowfin tuna', 'Tuna', 'Thunnus albacares'], 'landscape', 800],
  ['lead-barley', ['Barley', 'Hordeum vulgare'], 'landscape', 800],
  ['lead-charcoal', ['Charcoal', 'Briquette'], 'landscape', 800],
  ['lead-fertilizer', ['Fertilizer', 'NPK fertilizer'], 'landscape', 800],
];

const UA = 'ShopP2P-demo/1.0 (local prototype asset fetch; contact: demo@example.com)';
const creditsFile = path.resolve('src/data/asset-credits.json');
let credits = [];
try { credits = JSON.parse(await fs.readFile(creditsFile, 'utf8')); } catch {}
const done = new Set(credits.map((c) => c.slug));

async function getSummary(title) {
  const url = `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title.replace(/ /g, '_'))}?redirect=true`;
  for (let attempt = 0; attempt < 4; attempt++) {
    try {
      const res = await fetch(url, { headers: { 'User-Agent': UA, Accept: 'application/json' } });
      if (res.status === 429) { await sleep(3500 + attempt * 2500); continue; }
      if (!res.ok) return null;
      const text = await res.text();
      if (!text.startsWith('{')) { await sleep(2500); continue; }
      return JSON.parse(text);
    } catch {
      await sleep(2000);
    }
  }
  return null;
}

async function fetchImage(url) {
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const res = await fetch(url, { headers: { 'User-Agent': UA } });
      if (!res.ok) { await sleep(1200); continue; }
      const type = res.headers.get('content-type') || '';
      if (!type.startsWith('image/') && !type.includes('octet-stream')) return null;
      return Buffer.from(await res.arrayBuffer());
    } catch {
      await sleep(1200);
    }
  }
  return null;
}

// Build a larger thumbnail URL from the summary so hero images stay crisp.
function upscaleUrl(summary, width) {
  const orig = summary.originalimage?.source || '';
  const thumb = summary.thumbnail?.source || '';
  const m = orig.match(/^(https?:\/\/[^/]+\/[^/]+\/[^/]+\/thumb\/[^/]+\/[^/]+\/)(\d+)px-([^?]+)/);
  if (m) return `${m[1]}${Math.min(1600, Math.max(width, 800))}px-${m[3]}`;
  return orig || thumb;
}

for (const [slug, titles, preset, width] of items) {
  if (done.has(slug)) { console.log(`[skip] ${slug}`); continue; }
  let ok = false;
  for (const title of titles) {
    const summary = await getSummary(title);
    await sleep(1150);
    if (!summary || summary.type === 'disambiguation') continue;
    const imgUrl = upscaleUrl(summary, width);
    if (!imgUrl) continue;
    let buf = await fetchImage(imgUrl);
    if (!buf && summary.thumbnail?.source) buf = await fetchImage(summary.thumbnail.source);
    if (!buf) continue;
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
        source: imgUrl,
        provider: 'Wikipedia / Wikimedia Commons',
        note: 'Reference photo used for prototype UI. Check the article/file page for the applicable licence and attribution before production use.',
      });
      await fs.writeFile(creditsFile, JSON.stringify(credits, null, 2));
      console.log(`[saved] ${slug} <- ${summary.title} (${imgUrl.slice(0, 70)}…)`);
      ok = true;
      break;
    } catch (err) {
      console.log(`[sharp-err] ${slug} ${title}: ${err.message}`);
    }
  }
  if (!ok) console.log(`[FAIL] ${slug}`);
  await sleep(350);
}
console.log(`Done. ${credits.length} images available.`);
