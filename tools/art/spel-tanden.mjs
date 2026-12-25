// Art for the game "Mila's tandenpoetsen": public/spel/tanden/hoofd.svg (close-up of Mila's head, without mouth:
// the game draws the open mouth with teeth on top) and public/spel/tanden/tegel.svg (menu tile).
// Usage: node tools/art/spel-tanden.mjs
import fs from 'node:fs';
import path from 'node:path';
import * as H from './lib.mjs';
import { milaHaar, HUID, HAAR, BRIL } from './pages/mila/_kit.mjs';

const { circle, ellipse, smooth, union, inter, diff, capsule, poly, rotate } = H;
const root = path.resolve(import.meta.dirname, '../..');
const uit = path.join(root, 'public/spel/tanden');
fs.mkdirSync(uit, { recursive: true });

// Must match the constants in src/ui/games/tanden.ts
const cx = 500, cy = 420, r = 300;
const P = (x, y) => [cx + x * r, cy + y * r];
const ring = (x, y, R, rr) => diff(circle(x, y, R), circle(x, y, rr));

function hoofd(a) {
  milaHaar(a, { cx, cy, r });
  a.region('shirt', ellipse(...P(0, 1.78), 1.02 * r, 0.46 * r), { fill: '#ff9fcf' });
  // round face with a wide, soft jaw (room for a big open mouth) and a neck
  const face = union(ellipse(cx, cy, 0.95 * r, 0.9 * r), ellipse(...P(0, 0.42), 0.84 * r, 0.72 * r),
    circle(...P(-0.52, 0.36), 0.44 * r), circle(...P(0.52, 0.36), 0.44 * r),
    poly([P(-0.24, 0.95), P(0.24, 0.95), P(0.25, 1.5), P(-0.25, 1.5)]));
  a.region('gezicht', face, { fill: HUID });
  a.region('kraag', union(ellipse(...P(-0.2, 1.4), 0.25 * r, 0.14 * r, 18), ellipse(...P(0.2, 1.4), 0.25 * r, 0.14 * r, -18)), { fill: '#ffffff' });
  // fringe
  const lokken = union(ellipse(cx, cy - 0.86 * r, 1.1 * r, 0.4 * r),
    circle(...P(-0.68, -0.6), 0.27 * r), circle(...P(-0.23, -0.68), 0.28 * r), circle(...P(0.23, -0.67), 0.28 * r), circle(...P(0.68, -0.58), 0.27 * r),
    ellipse(...P(-0.9, -0.16), 0.16 * r, 0.34 * r, 10), ellipse(...P(0.9, -0.16), 0.16 * r, 0.34 * r, -10));
  a.region('pony', inter(ellipse(cx, cy - 0.03 * r, 1.02 * r, 0.97 * r), lokken), { fill: HAAR });
  a.line(smooth([P(-0.5, -0.88), P(-0.42, -0.76), P(-0.45, -0.64)], false), { open: true, w: 8 });
  a.line(smooth([P(0.44, -0.86), P(0.5, -0.74), P(0.47, -0.62)], false), { open: true, w: 8 });
  // nose
  a.line(smooth([P(-0.07, 0.3), P(0, 0.35), P(0.07, 0.3)], false), { open: true, w: 9 });
  // eyes behind big round glasses
  const R = 0.37 * r, th = 0.15 * r, ey = cy - 0.14 * r, lx = cx - 0.45 * r, rx = cx + 0.45 * r;
  a.part('ogen', [cx, ey], () => {
    for (const [x, s, kant] of [[lx, -1, 'links'], [rx, 1, 'rechts']]) {
      const ew = 0.135 * r, eh = 0.165 * r, oy = 4;
      a.region('oog-' + kant, ellipse(x, ey + 0.02 * r, ew, eh), { fill: '#ffffff', w: 8 });
      a.ink(ellipse(x, ey + oy + 0.03 * r, ew * 0.66, eh * 0.7));
      a.shine(circle(x + ew * 0.25, ey + oy - eh * 0.2, ew * 0.26));
      a.shine(circle(x - ew * 0.2, ey + oy + eh * 0.3, ew * 0.12));
      for (const k of [0.15, 0.35]) {
        const ang = -Math.PI / 2 + s * k * Math.PI;
        const bx = x + Math.cos(ang) * ew, by = ey + 0.02 * r + Math.sin(ang) * eh;
        a.line([[bx, by], [bx + Math.cos(ang) * 0.055 * r, by + Math.sin(ang) * 0.055 * r]], { open: true, w: 8 });
      }
    }
  });
  a.region('bril', union(ring(lx, ey, R, R - th), ring(rx, ey, R, R - th),
    capsule([lx + R - 10, ey - 0.08 * r], [rx - R + 10, ey - 0.08 * r], 0.11 * r)), { fill: BRIL });
  a.line([[lx - R, ey - 0.05 * r], [cx - 0.98 * r, ey - 0.1 * r]], { open: true, w: 10 });
  a.line([[rx + R, ey - 0.05 * r], [cx + 0.98 * r, ey - 0.1 * r]], { open: true, w: 10 });
  // bow
  const k = P(0.52, -0.84);
  const lus = dir => smooth([[k[0], k[1]], [k[0] + dir * 0.18 * r, k[1] - 0.28 * r], [k[0] + dir * 0.42 * r, k[1] - 0.22 * r], [k[0] + dir * 0.44 * r, k[1] + 0.12 * r], [k[0] + dir * 0.2 * r, k[1] + 0.2 * r]]);
  const linten = union(smooth([[k[0] - 0.05 * r, k[1]], [k[0] - 0.16 * r, k[1] + 0.34 * r], [k[0] - 0.04 * r, k[1] + 0.3 * r]], true, 4),
    smooth([[k[0] + 0.05 * r, k[1]], [k[0] + 0.18 * r, k[1] + 0.32 * r], [k[0] + 0.06 * r, k[1] + 0.3 * r]], true, 4));
  a.region('strik', rotate(union(lus(-1), lus(1), linten), 18, k[0], k[1]), { fill: '#ff8cc6' });
  a.line(rotate(smooth([[k[0] - 0.12 * r, k[1] - 0.04 * r], [k[0] - 0.28 * r, k[1] - 0.12 * r]], false, 4), 18, k[0], k[1]), { open: true, w: 8 });
  a.line(rotate(smooth([[k[0] + 0.12 * r, k[1] - 0.04 * r], [k[0] + 0.28 * r, k[1] - 0.12 * r]], false, 4), 18, k[0], k[1]), { open: true, w: 8 });
  a.region('strik-knoop', ellipse(k[0], k[1], 0.14 * r, 0.13 * r), { fill: '#ffd23f' });
}

/* ---- the open mouth (same geometry as src/ui/games/tanden.ts) ---- */
const MW = 0.58 * r, MD = 0.54 * r;
const topY = u => cy + 0.46 * r - 0.07 * r * u * u;
const botY = u => topY(u) + MD * Math.sqrt(Math.max(0, 1 - u * u));
function mondPad() {
  const pts = [];
  for (let i = 0; i <= 24; i++) { const u = -1 + i / 12; pts.push(`${(cx + u * MW).toFixed(1)} ${topY(u).toFixed(1)}`); }
  for (let i = 24; i >= 0; i--) { const u = -1 + i / 12; pts.push(`${(cx + u * MW).toFixed(1)} ${botY(u).toFixed(1)}`); }
  return 'M' + pts.join('L') + 'Z';
}
function mond() {
  const d = mondPad();
  let s = `<defs><clipPath id="tegel-mond"><path d="${d}"/></clipPath></defs><path d="${d}" fill="#7a1f3d"/><g clip-path="url(#tegel-mond)">`;
  s += `<ellipse cx="${cx}" cy="${cy + 0.88 * r}" rx="${0.3 * r}" ry="${0.13 * r}" fill="#ff8fa3"/>`;
  for (let i = 0; i < 6; i++) {
    const x = cx + (i - 2.5) * 0.1667 * r, u = (x - cx) / MW, y = topY(u);
    s += `<rect x="${x - 0.08 * r}" y="${y - 40}" width="${0.16 * r}" height="${0.17 * r + 40}" rx="16" fill="#fff" stroke="#2b2233" stroke-width="6"/>`;
  }
  for (let i = 0; i < 6; i++) {
    const x = cx + (i - 2.5) * 0.14 * r, u = (x - cx) / MW, y = botY(u);
    s += `<rect x="${x - 0.067 * r}" y="${y - 0.15 * r}" width="${0.134 * r}" height="${0.15 * r + 40}" rx="14" fill="#fff" stroke="#2b2233" stroke-width="6"/>`;
  }
  return s + `</g><path d="${d}" fill="none" stroke="#2b2233" stroke-width="12" stroke-linejoin="round"/>`;
}

const art = new H.Art();
hoofd(art);
const kop = art.toSVG({ colored: true, viewBox: '0 0 1000 1200' });
fs.writeFileSync(path.join(uit, 'hoofd.svg'), kop);
console.log('✓ hoofd.svg', kop.length, 'bytes');

// Tile: the head with a big clean grin + a toothbrush and some sparkles
const binnen = kop.replace(/^<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '');
const ster = (x, y, s, c) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 -20 Q4 -4 20 0 Q4 4 0 20 Q-4 4 -20 0 Q-4 -4 0 -20Z" fill="${c}" stroke="#2b2233" stroke-width="${3 / s}"/>`;
const borstel = `<g transform="translate(770 690) rotate(-35)">
  <rect x="-40" y="-26" width="250" height="52" rx="26" fill="#4cc9f0" stroke="#2b2233" stroke-width="12"/>
  <rect x="-150" y="-30" width="140" height="44" rx="14" fill="#4cc9f0" stroke="#2b2233" stroke-width="12"/>
  <rect x="-145" y="-92" width="125" height="64" rx="8" fill="#ffffff" stroke="#2b2233" stroke-width="12"/>
  <path d="M-115 -86V-34M-83 -86V-34M-51 -86V-34" stroke="#2b2233" stroke-width="7" stroke-linecap="round"/>
  <path d="M-160 -96Q-170 -140 -125 -138Q-100 -170 -70 -142Q-30 -150 -22 -110Q-14 -92 -40 -92H-140Q-158 -92 -160 -96Z" fill="#a8e6cf" stroke="#2b2233" stroke-width="10"/>
</g>`;
const tegel = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><g transform="scale(${200 / 900}) translate(-50 -50)">${binnen}${mond()}
${borstel}${ster(170, 640, 1.8, '#ffd23f')}${ster(830, 470, 1.4, '#7fd3ff')}${ster(430, 600, 0.9, '#ffffff')}${ster(610, 590, 0.7, '#ffffff')}</g></svg>
`;
fs.writeFileSync(path.join(uit, 'tegel.svg'), tegel);
console.log('✓ tegel.svg', tegel.length, 'bytes');
