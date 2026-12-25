// Plaatjes voor het spel "Mila's restaurant": public/spel/restaurant/*.svg
// Gebruik: node tools/art/spel-restaurant.mjs
// - mila.svg: Mila als kokkie (koksmuts + schortje), zwaai-arm als deel 'arm-zwaai'
// - gast-*.svg: zes gasten als borstbeeld (ze staan achter de toonbank)
// - tegel.svg: menutegel (Mila met koksmuts en een pizza)
import fs from 'node:fs';
import path from 'node:path';
import * as H from './lib.mjs';
import { mila, ouder, hartVorm, HUID } from './pages/mila/_kit.mjs';

const { circle, ellipse, smooth, union, diff, inter, ribbon, roundRect, poly, rotate } = H;
const root = path.resolve(import.meta.dirname, '../..');
const out = path.join(root, 'public/spel/restaurant');
fs.mkdirSync(out, { recursive: true });
const schrijf = (naam, svg) => { fs.writeFileSync(path.join(out, naam), svg); console.log('✓', naam, svg.length, 'bytes'); };
const binnen = svg => svg.replace(/^<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '');

/* ---------- Mila als kok ---------- */
function koksmuts(a, cx, cy, r) {
  const P = (x, y) => [cx + x * r, cy + y * r];
  const pof = union(circle(...P(-0.42, -1.28), 0.34 * r), circle(...P(0, -1.46), 0.42 * r), circle(...P(0.4, -1.3), 0.34 * r),
    roundRect(...P(-0.62, -1.3), 1.2 * r, 0.42 * r, 0.1 * r));
  a.part('muts', P(0, -0.95), () => {
    a.region('muts-pof', rotate(pof, -8, ...P(0, -0.95)), { fill: '#ffffff' });
    a.line(rotate(smooth([P(-0.2, -1.15), P(-0.16, -1.36), P(-0.22, -1.52)], false), -8, ...P(0, -0.95)), { open: true, w: 7 });
    a.line(rotate(smooth([P(0.2, -1.12), P(0.22, -1.3), P(0.16, -1.44)], false), -8, ...P(0, -0.95)), { open: true, w: 7 });
    a.region('muts-band', rotate(roundRect(...P(-0.66, -1.04), 1.28 * r, 0.3 * r, 0.12 * r), -8, ...P(0, -0.95)), { fill: '#f1ecf7' });
  });
}
function schort(a, cx, cy, r) {
  const P = (x, y) => [cx + x * r, cy + y * r];
  a.line(smooth([P(-0.26, 1.2), P(-0.2, 1.02), P(0, 0.96), P(0.2, 1.02), P(0.26, 1.2)], false), { open: true, w: 12 });
  const vorm = smooth([P(-0.28, 1.2), P(0.28, 1.2), P(0.3, 1.52), P(0.56, 1.58), P(0.62, 2.12), P(0, 2.2), P(-0.62, 2.12), P(-0.56, 1.58), P(-0.3, 1.52)], true, 6);
  a.region('schort', vorm, { fill: '#ffffff' });
  a.region('schort-zak', roundRect(...P(-0.24, 1.72), 0.48 * r, 0.26 * r, 0.08 * r), { fill: '#ffd1e6', w: 8 });
  a.region('schort-hart', hartVorm(...P(0, 1.84), 0.1 * r), { fill: '#ff5d8f', w: 6 });
  a.region('schort-hartje', hartVorm(...P(0, 1.36), 0.09 * r), { fill: '#ff9fcf', w: 6 });
}
function milaKok(a, armR) {
  const cx = 500, cy = 300, r = 172;
  const P = (x, y) => [cx + x * r, cy + y * r];
  mila(a, {
    cx, cy, r, shirt: '#ff9fcf', hartjes: false, kraag: false, zoom: 2.0, broek: '#9fd6ff', bloemen: false,
    armL: { hand: P(-0.86, 1.8), armband: true },
    armR: armR ?? { hand: P(1.12, 0.42), part: 'arm-zwaai' },
    naShirt: (art) => schort(art, cx, cy, r),
    naHoofd: (art) => koksmuts(art, cx, cy, r)
  });
}
{
  const a = new H.Art();
  a.part('figuur', [500, 790], () => milaKok(a));
  schrijf('mila.svg', a.toSVG({ colored: true }).replace(/viewBox="[^"]*"/, 'viewBox="225 -30 570 870"'));
}

/* ---------- gasten (borstbeeld, viewBox 0 0 1000 1000, hoofd rond (500, 420)) ---------- */
function oogjes(a, cx, cy, s, gap) {
  for (const x of [cx - gap, cx + gap]) {
    a.region('oog-' + x, ellipse(x, cy, 0.42 * s, 0.5 * s), { fill: '#ffffff', w: 8 });
    a.ink(ellipse(x, cy + 0.08 * s, 0.28 * s, 0.34 * s));
    a.shine(circle(x + 0.1 * s, cy - 0.08 * s, 0.1 * s));
  }
}
function lach(a, cx, cy, w, id = 'mond') {
  a.region(id, smooth([[cx - w, cy], [cx, cy + 0.08 * w], [cx + w, cy], [cx + 0.75 * w, cy + 0.55 * w], [cx, cy + 0.85 * w], [cx - 0.75 * w, cy + 0.55 * w]]), { fill: '#d9566e', w: 8 });
  a.region(id + '-tong', inter(smooth([[cx - w, cy], [cx, cy + 0.08 * w], [cx + w, cy], [cx + 0.75 * w, cy + 0.55 * w], [cx, cy + 0.85 * w], [cx - 0.75 * w, cy + 0.55 * w]]), ellipse(cx, cy + 0.85 * w, 0.5 * w, 0.35 * w)), { fill: '#ff8fa3', line: false });
}
const romp = (kleur, a, id = 'shirt') => a.region(id, smooth([[200, 1000], [210, 820], [300, 700], [500, 670], [700, 700], [790, 820], [800, 1000]], true, 8), { fill: kleur });

const GASTEN = {
  jongen(a) {
    romp('#7fb8ff', a);
    a.region('shirt-ster', H.smooth((() => { const p = []; for (let i = 0; i < 10; i++) { const an = (-90 + i * 36) * Math.PI / 180, rr = i % 2 ? 26 : 58; p.push([500 + Math.cos(an) * rr, 850 + Math.sin(an) * rr]); } return p; })(), true, 4), { fill: '#ffd23f', w: 8 });
    a.region('hals', roundRect(450, 600, 100, 100, 30), { fill: HUID });
    a.region('oren', union(circle(318, 450, 48), circle(682, 450, 48)), { fill: HUID });
    a.region('hoofd', ellipse(500, 430, 185, 175), { fill: HUID });
    a.region('haar', inter(ellipse(500, 420, 192, 185), smooth([[300, 400], [360, 330], [430, 350], [500, 320], [570, 350], [640, 330], [700, 400], [720, 200], [280, 200]], true, 8)), { fill: '#a0612f' });
    // petje
    a.region('pet-klep', ellipse(610, 300, 150, 40, 8), { fill: '#ff5d5d' });
    a.region('pet', union(inter(ellipse(500, 300, 190, 140), poly([[280, 310], [720, 310], [720, 140], [280, 140]]))), { fill: '#ff5d5d' });
    a.region('pet-knop', circle(500, 166, 20), { fill: '#ffd23f', w: 7 });
    oogjes(a, 500, 440, 64, 70);
    for (const [x, y] of [[400, 520], [420, 540], [385, 545], [600, 520], [580, 540], [615, 545]]) a.ink(circle(x, y, 7));
    a.line(smooth([[492, 490], [500, 500], [510, 490]], false), { open: true, w: 8 });
    lach(a, 500, 545, 62);
  },
  oma(a) {
    a.region('knot', circle(500, 205, 72), { fill: '#e3e3ee' });
    ouder(a, { cx: 500, cy: 430, r: 175, p: '', huid: '#ffd8bd', haarKleur: '#e3e3ee', shirt: '#c79bff', soort: 'mama' });
    // ketting
    for (let i = 0; i < 9; i++) { const an = (200 + i * 17.5) * Math.PI / 180; a.region('parel-' + i, circle(500 + Math.cos(an) * -150, 640 - Math.sin(an) * 40 + 40, 15), { fill: '#ffffff', w: 6 }); }
    // brilletje
    for (const x of [439, 561]) a.region('glas-' + x, diff(circle(x, 432, 52), circle(x, 432, 40)), { fill: '#ff7ab8', w: 6 });
    a.line([[491, 428], [509, 428]], { open: true, w: 10 });
    a.region('blos', union(ellipse(390, 520, 34, 20), ellipse(610, 520, 34, 20)), { fill: '#ffb3c6', line: false });
  },
  opa(a) {
    ouder(a, { cx: 500, cy: 430, r: 175, p: '', huid: '#ffd2b3', haarKleur: '#e8e8f0', shirt: '#6fd08c', soort: 'papa' });
    a.region('snor', union(ellipse(455, 525, 55, 24, 12), ellipse(545, 525, 55, 24, -12)), { fill: '#e8e8f0', w: 8 });
    for (const x of [439, 561]) a.region('glas-' + x, diff(circle(x, 432, 52), circle(x, 432, 40)), { fill: '#6b4423', w: 6 });
    a.line([[491, 428], [509, 428]], { open: true, w: 10 });
    a.region('strik', union(poly([[500, 700], [420, 660], [420, 745]]), poly([[500, 700], [580, 660], [580, 745]])), { fill: '#ff5d5d', w: 8 });
    a.region('strik-knoop', circle(500, 702, 22), { fill: '#ff8a8a', w: 7 });
  },
  beer(a) {
    romp('#b8743c', a);
    a.region('slab', smooth([[380, 700], [620, 700], [600, 880], [500, 930], [400, 880]], true, 6), { fill: '#ffd23f' });
    a.region('slab-hart', hartVorm(500, 800, 40), { fill: '#ff5d8f', w: 7 });
    a.region('oren', union(circle(345, 270, 70), circle(655, 270, 70)), { fill: '#b8743c' });
    a.region('oor-binnen', union(circle(350, 278, 36), circle(650, 278, 36)), { fill: '#f3b9a0', w: 7 });
    a.region('hoofd', union(ellipse(500, 440, 200, 185)), { fill: '#b8743c' });
    a.region('snuit', ellipse(500, 520, 92, 70), { fill: '#f5d6b4' });
    a.region('neus', ellipse(500, 488, 34, 24), { fill: '#2b2233', line: false });
    a.shine(ellipse(490, 482, 9, 5));
    oogjes(a, 500, 420, 54, 78);
    lach(a, 500, 530, 38);
    a.region('blos', union(ellipse(375, 500, 30, 18), ellipse(625, 500, 30, 18)), { fill: '#ff9f8f', line: false });
  },
  konijn(a) {
    romp('#ff9fcf', a);
    a.region('kraag', union(ellipse(440, 690, 70, 34, 18), ellipse(560, 690, 70, 34, -18)), { fill: '#ffffff' });
    a.region('oren', union(ellipse(410, 160, 56, 160, -10), ellipse(590, 160, 56, 160, 10)), { fill: '#f2f0f6' });
    a.region('oor-binnen', union(ellipse(412, 170, 28, 120, -10), ellipse(588, 170, 28, 120, 10)), { fill: '#ffb3c6', w: 7 });
    a.region('hoofd', ellipse(500, 440, 185, 175), { fill: '#f2f0f6' });
    oogjes(a, 500, 420, 58, 72);
    a.region('neus', smooth([[478, 490], [522, 490], [500, 515]], true, 4), { fill: '#ff8fb0', w: 7 });
    a.line(smooth([[500, 512], [500, 532]], false), { open: true, w: 8 });
    a.line(smooth([[500, 532], [470, 548], [450, 535]], false), { open: true, w: 8 });
    a.line(smooth([[500, 532], [530, 548], [550, 535]], false), { open: true, w: 8 });
    a.region('tandjes', roundRect(482, 538, 36, 34, 6), { fill: '#ffffff', w: 7 });
    a.line([[500, 540], [500, 570]], { open: true, w: 5 });
    for (const s of [-1, 1]) for (const dy of [-12, 12]) a.line([[500 + s * 90, 505 + dy * 0.6], [500 + s * 170, 495 + dy * 2]], { open: true, w: 6 });
    a.region('blos', union(ellipse(380, 500, 30, 18), ellipse(620, 500, 30, 18)), { fill: '#ffb3c6', line: false });
  },
  dino(a) {
    romp('#7ad66f', a);
    a.region('buik', ellipse(500, 900, 170, 170), { fill: '#fff07a' });
    const pieken = [];
    for (let i = 0; i < 5; i++) { const an = (-150 + i * 30) * Math.PI / 180, x = 500 + Math.cos(an) * 190, y = 410 + Math.sin(an) * 185; pieken.push(rotate(smooth([[x - 34, y + 10], [x, y - 66], [x + 34, y + 10]], true, 4), (-150 + i * 30) + 90, x, y)); }
    a.region('pieken', union(...pieken), { fill: '#ffa53c' });
    a.region('hoofd', union(ellipse(500, 430, 200, 180), ellipse(500, 520, 175, 110)), { fill: '#7ad66f' });
    a.region('vlekjes', union(circle(380, 330, 22), circle(620, 320, 16), circle(650, 360, 10)), { fill: '#4fb34a', line: false });
    oogjes(a, 500, 405, 66, 80);
    a.ink(ellipse(465, 505, 10, 7)); a.ink(ellipse(535, 505, 10, 7));
    lach(a, 500, 545, 80);
    a.region('tand', union(poly([[460, 548], [478, 548], [469, 570]]), poly([[522, 548], [540, 548], [531, 570]])), { fill: '#ffffff', w: 5 });
  }
};
for (const [naam, f] of Object.entries(GASTEN)) {
  const a = new H.Art();
  a.part('gast', [500, 1000], () => f(a));
  schrijf(`gast-${naam}.svg`, a.toSVG({ colored: true }).replace(/viewBox="[^"]*"/, 'viewBox="150 -20 700 1020"'));
}

/* ---------- menutegel: Mila met koksmuts en een pizza ---------- */
{
  const a = new H.Art();
  const cx = 500, cy = 300, r = 172;
  const P = (x, y) => [cx + x * r, cy + y * r];
  milaKok(a, { hand: P(0.95, 1.5) });
  const mi = binnen(a.toSVG({ colored: true }));
  const pts = [[-26, -18], [20, -30], [30, 14], [-8, 26], [-34, 16], [4, -2]];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">
  <svg x="-14" y="0" width="172" height="215" viewBox="250 -60 560 700">${mi}</svg>
  <g transform="translate(142 152) rotate(-10) scale(.95)" stroke="#2b2233" stroke-width="3.5" stroke-linejoin="round">
    <ellipse cx="0" cy="10" rx="60" ry="16" fill="#c98a4e"/>
    <circle cx="0" cy="0" r="52" fill="#f3b562"/><circle cx="0" cy="0" r="43" fill="#e8463a" stroke-width="2.5"/>
    <path d="M-36 -10 Q-30 -34 -4 -38 Q26 -38 36 -14 Q44 12 26 30 Q4 42 -20 34 Q-42 20 -36 -10Z" fill="#ffe07a" stroke="none"/>
    ${pts.map(([x, y], i) => i % 2 ? `<circle cx="${x}" cy="${y}" r="8" fill="#d9434b"/><circle cx="${x - 2}" cy="${y - 3}" r="2.2" fill="#fff" stroke="none" opacity=".6"/>` : `<rect x="${x - 10}" y="${y - 4}" width="20" height="8" rx="4" fill="#5cc85a" transform="rotate(${i * 40} ${x} ${y})"/>`).join('')}
    <path d="M-6 -14 h12 v-3 a8 6 0 0 0 -12 0Z M-2 -14 v6 h4 v-6" fill="#f0e2cf" stroke-width="2.5"/>
  </g>
  <g fill="none" stroke="#c9a98a" stroke-width="4.5" stroke-linecap="round"><path d="M150 92 q-7 -9 0 -18 q7 -9 0 -18"/><path d="M176 96 q-7 -9 0 -18 q7 -9 0 -18"/></g>
</svg>
`;
  schrijf('tegel.svg', svg);
}
