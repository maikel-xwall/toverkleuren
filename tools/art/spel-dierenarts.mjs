// Plaatjes voor het spel "Dierenarts Mila": public/spel/dierenarts/*.svg
// Gebruik: node tools/art/spel-dierenarts.mjs
// De dieren komen uit de kleurplaten (huisdieren/boerderij), ingekleurd en bijgesneden.
import fs from 'node:fs';
import path from 'node:path';
import * as H from './lib.mjs';
import { mila, hartVorm } from './pages/mila/_kit.mjs';
import hond from './pages/huisdieren/hond.mjs';
import kat from './pages/huisdieren/kat.mjs';
import konijn from './pages/huisdieren/konijn.mjs';
import varken from './pages/boerderij/varken.mjs';
import pony from './pages/boerderij/pony.mjs';

const root = path.resolve(import.meta.dirname, '../..');
const out = path.join(root, 'public/spel/dierenarts');
fs.mkdirSync(out, { recursive: true });
const schrijf = (naam, svg) => { fs.writeFileSync(path.join(out, naam), svg); console.log('✓', naam, svg.length, 'bytes'); };

/** Loop door de boom en pas fn toe op elke kinderlijst. */
function elkeLijst(nodes, fn) { fn(nodes); for (const n of nodes) if (n.t === 'part') elkeLijst(n.kids, fn); }

/* ---------- dieren ---------- */
const dieren = {
  hond: { mod: hond, vb: '190 160 640 790' },
  kat: { mod: kat, vb: '170 120 680 830' },
  konijn: {
    mod: konijn, vb: '200 50 620 900',
    // de wortel in de pootjes wordt een eigen deel: pas zichtbaar als het konijn gegeten heeft
    pas(art) {
      let klaar = false;
      elkeLijst(art.root, kids => {
        const i = kids.findIndex(n => n.t === 'region' && n.id === 'wortel-loof');
        if (i >= 0 && !klaar && (klaar = true)) kids.splice(i, 4, { t: 'part', name: 'wortel', pivot: [640, 650], kids: kids.slice(i, i + 4) });
      });
    }
  },
  varken: {
    mod: varken, vb: '120 170 780 700',
    pas(art) { art.root = art.root.filter(n => !(n.t === 'region' && n.id === 'modder')); }
  },
  pony: { mod: pony, vb: '100 120 790 730' }
};
for (const [naam, d] of Object.entries(dieren)) {
  const art = new H.Art();
  d.mod(art, H);
  d.pas?.(art);
  const svg = art.toSVG({ colored: true }).replace(/viewBox="[^"]*"/, `viewBox="${d.vb}"`);
  schrijf(naam + '.svg', svg);
}

/* ---------- Mila in haar groene dierenartsjas ---------- */
function milaDokter(art, cx, cy, r, armR) {
  const P = (x, y) => [cx + x * r, cy + y * r];
  const { circle, ellipse, smooth, ribbon, union, roundRect } = H;
  mila(art, {
    cx, cy, r, shirt: '#58d19a', hartjes: false, zoom: 2.2, kraagKleur: '#ffffff',
    armL: { hand: P(-0.86, 1.8), armband: true },
    armR,
    naShirt(a) {
      // middennaad en knoopjes van de jas
      a.line([P(0, 1.12), P(0, 2.2)], { open: true, w: 8 });
      // zakje met pootafdruk
      const zak = roundRect(...P(-0.52, 1.66), 0.38 * r, 0.32 * r, 0.07 * r);
      a.region('zakje', zak, { fill: '#8ee6b9' });
      const [zx, zy] = P(-0.33, 1.84);
      a.region('poot-afdruk', union(ellipse(zx, zy + 0.03 * r, 0.075 * r, 0.06 * r),
        circle(zx - 0.08 * r, zy - 0.05 * r, 0.03 * r), circle(zx - 0.028 * r, zy - 0.09 * r, 0.03 * r),
        circle(zx + 0.028 * r, zy - 0.09 * r, 0.03 * r), circle(zx + 0.08 * r, zy - 0.05 * r, 0.03 * r)), { fill: '#ffffff', w: 6 });
      // stethoscoop om de nek
      a.line(smooth([P(-0.22, 0.98), P(-0.3, 1.25), P(-0.2, 1.5), P(0.06, 1.55), P(0.22, 1.42), P(0.3, 1.25), P(0.22, 0.98)], false), { open: true, w: 22 });
      a.region('stetho', ribbon(smooth([P(-0.22, 0.98), P(-0.3, 1.25), P(-0.2, 1.5), P(0.06, 1.55), P(0.22, 1.42), P(0.3, 1.25), P(0.22, 0.98)], false), 0.06 * r, 0.06 * r), { fill: '#7f8cff', line: false });
      a.region('stetho-kop', circle(...P(0.06, 1.6), 0.1 * r), { fill: '#c9d1ff' });
      a.ink(circle(...P(0.06, 1.6), 0.035 * r));
    }
  });
}
{
  const art = new H.Art();
  const cx = 500, cy = 300, r = 172;
  const P = (x, y) => [cx + x * r, cy + y * r];
  art.part('figuur', [500, 790], () => milaDokter(art, cx, cy, r, { hand: P(1.12, 0.42), part: 'arm-zwaai' }));
  schrijf('mila.svg', art.toSVG({ colored: true }).replace(/viewBox="[^"]*"/, 'viewBox="230 80 560 770"'));
}

/* ---------- menutegel: Mila met een blij hondje en een hartje ---------- */
{
  const art = new H.Art();
  const cx = 500, cy = 300, r = 172;
  const P = (x, y) => [cx + x * r, cy + y * r];
  milaDokter(art, cx, cy, r, { hand: P(0.95, 1.55) });
  const mi = art.toSVG({ colored: true }).replace(/^<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '');
  const dog = new H.Art();
  hond(dog, H);
  const hd = dog.toSVG({ colored: true }).replace(/^<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '');
  const hart = H.pathD(hartVorm(0, 0, 16));
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">
  <circle cx="100" cy="112" r="84" fill="#fff1c9"/>
  <svg x="-6" y="4" width="132" height="190" viewBox="230 80 560 770">${mi}</svg>
  <svg x="92" y="78" width="112" height="120" viewBox="190 160 640 790">${hd}</svg>
  <path d="${hart}" transform="translate(160 40) rotate(12)" fill="#ff5d8f" stroke="#2b2233" stroke-width="3.5" stroke-linejoin="round"/>
  <path d="${hart}" transform="translate(178 70) scale(.6) rotate(-10)" fill="#ff9fcf" stroke="#2b2233" stroke-width="5" stroke-linejoin="round"/>
</svg>
`;
  schrijf('tegel.svg', svg);
}
