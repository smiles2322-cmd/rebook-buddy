// Copies Tammy's Rebook Buddy web app (www/) plus the legal pages into dist/ for Vercel and for the offline Capacitor iOS bundle.
import fs from 'node:fs';
import path from 'node:path';
const root = path.resolve(new URL('..', import.meta.url).pathname);
const out = path.join(root, 'dist');
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });
for (const it of fs.readdirSync(path.join(root, 'www'))) fs.cpSync(path.join(root, 'www', it), path.join(out, it), { recursive: true });
for (const p of ['privacy', 'terms', 'support', 'marketing']) {
  fs.mkdirSync(path.join(out, p), { recursive: true });
  fs.copyFileSync(path.join(root, 'www', p + '.html'), path.join(out, p, 'index.html'));
}
console.log('dist ready:', fs.readdirSync(out).join(', '));
