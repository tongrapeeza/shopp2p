// Post-build step for GitHub Pages: SPA deep-link fallback and no Jekyll processing.
import fs from 'node:fs/promises';
import path from 'node:path';

const dist = path.resolve('dist');
await fs.copyFile(path.join(dist, 'index.html'), path.join(dist, '404.html'));
await fs.writeFile(path.join(dist, '.nojekyll'), '');
console.log('Post-build: created dist/404.html and dist/.nojekyll');
