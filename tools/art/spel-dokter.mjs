// Dokter Mila (game "dokter"): Mila in a white doctor's coat with a stethoscope and a doctor's bag.
// Writes public/spel/dokter/mila-dokter.svg (full figure) and public/spel/dokter/tegel.svg (menu tile, 200×200).
// Usage: node tools/art/spel-dokter.mjs
import fs from 'node:fs';
import path from 'node:path';
import * as H from './lib.mjs';
import { mila } from './pages/mila/_kit.mjs';

const root = path.resolve(import.meta.dirname, '../..');
const out = path.join(root, 'public/spel/dokter');
fs.mkdirSync(out, { recursive: true });

const KRUIS = '#ff4d6d';
const SLANG = '#4a7bd9';

function tas(a, x, y, s) {
  // doctor's bag with a white cross
  a.region('tas-hengsel', H.diff(H.ellipse(x, y - s * 0.55, s * 0.36, s * 0.3), H.ellipse(x, y - s * 0.55, s * 0.22, s * 0.17)), { fill: '#7a4a2e' });
  a.region('tas', H.roundRect(x - s * 0.75, y - s * 0.5, s * 1.5, s, s * 0.22), { fill: '#d23c5a' });
  a.region('tas-kruis', H.union(H.roundRect(x - s * 0.1, y - s * 0.34, s * 0.2, s * 0.68, 6), H.roundRect(x - s * 0.34, y - s * 0.1, s * 0.68, s * 0.2, 6)), { fill: '#ffffff', w: 8 });
}

function dokterMila(a, o = {}) {
  const cx = 500, cy = 300, r = 172;
  const P = (x, y) => [cx + x * r, cy + y * r];
  mila(a, {
    cx, cy, r, shirt: '#ffffff', hartjes: false, kraag: false, zoom: 2.12,
    armL: { hand: P(-0.9, 1.95), armband: true, inHand: o.tas === false ? undefined : (art) => tas(art, ...P(-0.95, 2.28), 0.42 * r) },
    armR: { hand: P(1.12, 0.42), part: 'arm-zwaai' },
    naShirt: (art) => {
      // lapels of the coat
      art.region('revers-links', H.smooth([P(-0.24, 0.94), P(-0.02, 1.42), P(-0.2, 1.38), P(-0.46, 1.08)], true, 6), { fill: '#e6f1ff', w: 8 });
      art.region('revers-rechts', H.smooth([P(0.24, 0.94), P(0.02, 1.42), P(0.2, 1.38), P(0.46, 1.08)], true, 6), { fill: '#e6f1ff', w: 8 });
      art.line([P(0, 1.42), P(0, 2.1)], { open: true, w: 8 });
      for (const y of [1.58, 1.8]) art.ink(H.circle(...P(0.07, y), 0.035 * r));
      // pocket with red cross
      art.region('zak', H.roundRect(...P(-0.5, 1.6), 0.3 * r, 0.26 * r, 10), { fill: '#e6f1ff', w: 8 });
      art.region('zak-kruis', H.union(H.rect(...P(-0.375, 1.64), 0.05 * r, 0.18 * r), H.rect(...P(-0.435, 1.705), 0.17 * r, 0.05 * r)), { fill: KRUIS, w: 6 });
      // stethoscope around the neck
      art.region('slang', H.ribbon(H.smooth([P(-0.28, 1.36), P(-0.3, 1.08), P(-0.18, 0.97), P(0.18, 0.97), P(0.3, 1.08), P(0.3, 1.4), P(0.36, 1.62)], false, 10), 0.075 * r), { fill: SLANG, w: 8 });
      art.region('oordop', H.circle(...P(-0.28, 1.4), 0.07 * r), { fill: '#b7c3d1', w: 8 });
      art.region('borststuk', H.circle(...P(0.37, 1.7), 0.13 * r), { fill: '#d6dee8', w: 9 });
      art.region('borststuk-binnen', H.circle(...P(0.37, 1.7), 0.065 * r), { fill: '#a9b6c6', w: 6 });
    }
  });
}

// full figure
{
  const a = new H.Art();
  a.part('figuur', [500, 790], () => dokterMila(a));
  const svg = a.toSVG({ colored: true }).replace(/viewBox="[^"]*"/, 'viewBox="225 80 570 760"');
  fs.writeFileSync(path.join(out, 'mila-dokter.svg'), svg);
}

// menu tile: head + coat + stethoscope, with a plaster and a red-cross badge
{
  const a = new H.Art();
  dokterMila(a, { tas: false });
  // a big plaster (bottom left) and a cross badge (top right)
  const pl = H.rotate(H.roundRect(250, 560, 190, 70, 34), -28, 345, 595);
  a.region('pleister', pl, { fill: '#ffc98f' });
  a.region('pleister-kussen', H.rotate(H.roundRect(315, 572, 60, 46, 10), -28, 345, 595), { fill: '#fff1de', w: 7 });
  a.region('badge', H.circle(735, 230, 62), { fill: KRUIS });
  a.region('badge-kruis', H.union(H.roundRect(720, 190, 30, 80, 6), H.roundRect(695, 215, 80, 30, 6)), { fill: '#ffffff', w: 7 });
  const inner = a.toSVG({ colored: true, viewBox: '255 110 560 560' }).replace('<svg xmlns="http://www.w3.org/2000/svg"', '<svg x="0" y="0" width="200" height="200"');
  fs.writeFileSync(path.join(out, 'tegel.svg'), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">\n${inner}</svg>\n`);
}
console.log('✓ public/spel/dokter/mila-dokter.svg + tegel.svg');
