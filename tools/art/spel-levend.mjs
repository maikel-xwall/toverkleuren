// Menu tile for "Levende kleurplaten" (sub-menu with the living worlds): public/spel/levend/tegel.svg
// Usage: node tools/art/spel-levend.mjs (after the world generators): a round picture in four parts
// (farm, sea, space, jungle) with a character from each world.
import fs from 'node:fs';
import path from 'node:path';
import { INK, ster, root } from './spel-levend-kit.mjs';

const lees = (map, n) => fs.readFileSync(path.join(root, 'public/spel', map, n + '.svg'), 'utf8');
const stuk = (map, n, x, y, w, h) => {
  const s = lees(map, n);
  return `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="${s.match(/viewBox="([^"]*)"/)[1]}">${s.replace(/^<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '')}</svg>`;
};
const taart = (a0, a1, kleur) => {
  const p = a => [100 + Math.cos(a * Math.PI / 180) * 92, 100 + Math.sin(a * Math.PI / 180) * 92].map(v => v.toFixed(1)).join(' ');
  return `<path d="M100 100 L${p(a0)} A92 92 0 0 1 ${p(a1)} Z" fill="${kleur}"/>`;
};
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">
  <defs><clipPath id="levend-rond"><circle cx="100" cy="100" r="92"/></clipPath></defs>
  ${taart(180, 270, '#2b2f6b')}${taart(270, 360, '#a8e07a')}${taart(0, 90, '#43addf')}${taart(90, 180, '#bfe8ff')}
  <g clip-path="url(#levend-rond)"><path d="M0 156 Q50 144 100 152 V200 H0 Z" fill="#8fd46b"/><path d="M100 176 Q150 166 200 176 V200 H100 Z" fill="#f6dc9c"/>
    <circle cx="120" cy="118" r="5" fill="#dff6ff" stroke="${INK}" stroke-width="2"/><circle cx="130" cy="108" r="3.5" fill="#dff6ff" stroke="${INK}" stroke-width="2"/></g>
  <path d="${ster(30, 62, 8, 3.5)}" fill="#ffe45c" stroke="${INK}" stroke-width="2.5"/><circle cx="62" cy="32" r="3" fill="#fff"/><circle cx="20" cy="94" r="2.5" fill="#fff"/>
  <circle cx="100" cy="100" r="92" fill="none" stroke="${INK}" stroke-width="5"/>
  <path d="M100 8 V192 M8 100 H192" stroke="${INK}" stroke-width="3" opacity=".25"/>
  ${stuk('ruimte', 'raket', 36, 12, 62, 92)}
  ${stuk('jungle', 'aap', 110, 6, 70, 96)}
  ${stuk('boerderij', 'koe', 6, 106, 100, 82)}
  ${stuk('oceaan', 'vis', 108, 120, 84, 62)}
</svg>
`;
fs.writeFileSync(path.join(root, 'public/spel/levend/tegel.svg'), svg);
console.log('✓ levend/tegel.svg', svg.length, 'bytes');
