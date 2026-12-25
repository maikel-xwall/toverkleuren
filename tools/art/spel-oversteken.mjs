// Art for the game "Mila steekt over": public/spel/oversteken/*.svg
// Usage: node tools/art/spel-oversteken.mjs
import fs from 'node:fs';
import path from 'node:path';
import * as H from './lib.mjs';
import { mila, ouder } from './pages/mila/_kit.mjs';

const root = path.resolve(import.meta.dirname, '../..');
const out = path.join(root, 'public/spel/oversteken');
fs.mkdirSync(out, { recursive: true });

// thicker outlines so Mila stays readable when she is small on the road
const dik = svg => svg.replace(/stroke-width="(\d+(?:\.\d+)?)"/g, (_, w) => `stroke-width="${Math.round(+w * 1.45)}"`);

function milaSvg(armen) {
  const art = new H.Art();
  const cx = 500, cy = 300, r = 172;
  const P = (x, y) => [cx + x * r, cy + y * r];
  const cfg = armen === 'omhoog'
    ? { armL: { hand: P(-1.42, 0.62), armband: true }, armR: { hand: P(1.42, 0.62) } }
    : { armL: { hand: P(-0.84, 1.74), armband: true }, armR: { hand: P(0.84, 1.74) } };
  art.part('figuur', [500, 790], () => mila(art, { cx, cy, r, ...cfg }));
  return dik(art.toSVG({ colored: true }).replace(/viewBox="[^"]*"/, armen === 'omhoog' ? 'viewBox="160 80 700 770"' : 'viewBox="250 80 520 770"'));
}

function mamaSvg() {
  const art = new H.Art();
  ouder(art, { cx: 500, cy: 420, r: 200, p: 'mama-', soort: 'mama', haarKleur: '#a8643a', shirt: '#7fd3ff', huid: '#ffd2b3' });
  return dik(art.toSVG({ colored: true }).replace(/viewBox="[^"]*"/, 'viewBox="230 160 540 640"'));
}

const milaStaan = milaSvg('omlaag');
fs.writeFileSync(path.join(out, 'mila.svg'), milaStaan);
fs.writeFileSync(path.join(out, 'mila-juich.svg'), milaSvg('omhoog'));
fs.writeFileSync(path.join(out, 'mama.svg'), mamaSvg());

// menu tile: Mila on a zebra crossing, a friendly car waiting
const binnen = milaStaan.replace(/^<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '');
const auto = fs.readFileSync(path.join(root, 'public/woorden/auto.svg'), 'utf8').replace(/^<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '');
const tegel = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">
  <rect x="4" y="118" width="192" height="70" rx="16" fill="#6f7686" stroke="#2b2233" stroke-width="4"/>
  ${[0, 1, 2, 3].map(i => `<rect x="38" y="${126 + i * 15}" width="66" height="8" rx="3" fill="#ffffff"/>`).join('')}
  <svg x="112" y="96" width="92" height="92" viewBox="0 0 120 120"><g transform="translate(120 0) scale(-1 1)">${auto}</g></svg>
  <g transform="translate(140 56)" stroke="#2b2233" stroke-width="3" stroke-linejoin="round">
    <path d="M0 0 Q6 -20 28 -18 Q50 -16 50 0 Q48 16 28 16 L14 26 L16 14 Q-2 10 0 0 Z" fill="#ffffff"/>
    <text x="25" y="5" font-family="Arial, sans-serif" font-weight="bold" font-size="14" text-anchor="middle" fill="#2b2233" stroke-width="0">toet!</text>
  </g>
  <svg x="8" y="4" width="128" height="190" viewBox="250 80 520 770">${binnen}</svg>
</svg>
`;
fs.writeFileSync(path.join(out, 'tegel.svg'), tegel);
console.log('✓ public/spel/oversteken: mila.svg mila-juich.svg mama.svg tegel.svg');
