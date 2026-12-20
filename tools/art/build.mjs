// Genereert de kleurplaat-SVG's in assets/pages vanuit tools/art/pages/<thema>/<id>.mjs
// Gebruik: npm run art
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import * as H from './lib.mjs';

const root = path.resolve(import.meta.dirname, '../..');
const src = path.join(root, 'tools/art/pages');
const only = process.argv[2];
for (const theme of fs.readdirSync(src)) {
  if (only && only !== theme && !fs.existsSync(path.join(src, theme, only + '.mjs'))) continue;
  const outDir = path.join(root, 'assets/pages', theme);
  fs.mkdirSync(outDir, { recursive: true });
  for (const f of fs.readdirSync(path.join(src, theme)).filter(f => f.endsWith('.mjs') && !f.startsWith('_'))) {
    const id = f.replace('.mjs', '');
    if (only && only !== id && only !== theme) continue;
    const mod = await import(pathToFileURL(path.join(src, theme, f)).href);
    const art = new H.Art();
    mod.default(art, H);
    fs.writeFileSync(path.join(outDir, id + '.svg'), art.toSVG());
    // ingekleurd voorbeeld (gebruikt voor de themategel)
    fs.mkdirSync(path.join(root, 'tools/art/preview', theme), { recursive: true });
    fs.writeFileSync(path.join(root, 'tools/art/preview', theme, id + '.svg'), art.toSVG({ colored: true }));
    console.log('✓', theme + '/' + id, art.ids.size, 'vlakken');
  }
}

// Themategels: ingekleurde kleurplaat op een gekleurde achtergrond (tools/art/pages/<thema>/tegel.json)
for (const theme of fs.readdirSync(src)) {
  if (only && only !== theme) continue;
  const cfg = path.join(src, theme, 'tegel.json');
  if (!fs.existsSync(cfg)) continue;
  const t = JSON.parse(fs.readFileSync(cfg, 'utf8'));
  const prev = fs.readFileSync(path.join(root, 'tools/art/preview', theme, t.kleurplaat + '.svg'), 'utf8');
  const inner = prev.replace(/^<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1000">
  <defs><linearGradient id="tegel-${theme}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${t.boven}"/><stop offset="1" stop-color="${t.onder}"/></linearGradient></defs>
  <rect width="1000" height="1000" rx="140" fill="url(#tegel-${theme})"/>
  ${t.extra ?? ''}
  <g transform="translate(${t.x ?? 60} ${t.y ?? 60}) scale(${t.schaal ?? 0.88})">${inner}</g>
</svg>\n`;
  fs.writeFileSync(path.join(root, 'assets/pages', theme, 'tegel.svg'), svg);
  console.log('✓ tegel', theme);
}
