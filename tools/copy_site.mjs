// Copies the public website into dist/ for Netlify to publish.
// The built pages are committed; this only selects which files go online,
// leaving out sources (src/), tools, docs and full-size photo masters.
import { cpSync, mkdirSync, rmSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const root = new URL('..', import.meta.url).pathname;
const dist = join(root, 'dist');
rmSync(dist, { recursive: true, force: true });
mkdirSync(dist, { recursive: true });

const pageDirs = readdirSync(root).filter((d) => {
  const p = join(root, d);
  return statSync(p).isDirectory() && existsSync(join(p, 'index.html'));
});
const files = ['index.html', '404.html', 'logo.webp', '_headers', 'robots.txt'];

for (const f of files) if (existsSync(join(root, f))) cpSync(join(root, f), join(dist, f));
for (const d of pageDirs) cpSync(join(root, d), join(dist, d), { recursive: true });
cpSync(join(root, 'assets'), join(dist, 'assets'), {
  recursive: true,
  filter: (src) => !src.includes('/assets/img/src'),
});
console.log('Published to dist/:', [...files.filter((f) => existsSync(join(root, f))), ...pageDirs.map((d) => d + '/'), 'assets/'].join(', '));
