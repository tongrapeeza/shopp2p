import sharp from 'sharp';
import fs from 'node:fs/promises';
import path from 'node:path';

const dir = path.resolve('public/assets/photos');
const outDir = path.resolve(process.env.QA_OUT || 'qa-output');
await fs.mkdir(outDir, { recursive: true });
const files = (await fs.readdir(dir)).filter((f) => f.endsWith('.jpg')).sort();
const perSheet = 24;
const cols = 4;
const tileW = 250;
const tileH = 190;
const rows = Math.ceil(perSheet / cols);

for (let s = 0; s * perSheet < files.length; s++) {
  const chunk = files.slice(s * perSheet, (s + 1) * perSheet);
  const canvasW = cols * tileW;
  const canvasH = rows * tileH;
  const composites = [];
  for (let i = 0; i < chunk.length; i++) {
    const file = chunk[i];
    const x = (i % cols) * tileW;
    const y = Math.floor(i / cols) * tileH;
    const buf = await sharp(path.join(dir, file))
      .resize({ width: tileW - 16, height: tileH - 42, fit: 'cover', position: 'attention' })
      .jpeg({ quality: 80 })
      .toBuffer();
    composites.push({ input: buf, left: x + 8, top: y + 8 });
    const label = file.replace('.jpg', '');
    const svg = Buffer.from(
      `<svg width="${tileW - 16}" height="26"><rect width="100%" height="100%" fill="#ffffff"/><text x="4" y="18" font-family="Arial" font-size="14" font-weight="700" fill="#111827">${label}</text></svg>`,
    );
    composites.push({ input: svg, left: x + 8, top: y + tileH - 32 });
  }
  await sharp({ create: { width: canvasW, height: canvasH, channels: 3, background: '#ffffff' } })
    .composite(composites)
    .png()
    .toFile(path.join(outDir, `contact-${s + 1}.png`));
  console.log(`contact-${s + 1}.png (${chunk.length})`);
}
