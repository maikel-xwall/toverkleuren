// Art for the game "Super Milan": public/spel/milan/*.svg
// Milan is a boy of about 4: short dark wavy hair with volume on top, big dark-brown eyes, dark eyebrows,
// warm light-olive skin, a red t-shirt, blue shorts and white sneakers. Same style as Mila (big head, thick outline).
// Poses (all share one viewBox, feet on the same line, so the game can swap them): ren1, ren2, spring, juich.
// Usage: node tools/art/spel-milan.mjs
import fs from 'node:fs';
import path from 'node:path';
import * as H from './lib.mjs';
import { mila, hartVorm, sterVorm } from './pages/mila/_kit.mjs';

const root = path.resolve(import.meta.dirname, '../..');
const out = path.join(root, 'public/spel/milan');
fs.mkdirSync(out, { recursive: true });
const { union, inter, diff, ellipse, circle, smooth, ribbon, rotate, capsule } = H;

const HUID = '#ecbd95';
const HAAR = '#3a2620';
const HAAR_GLANS = '#5e4134';
const SHIRT = '#ef4b3f';
const BROEK = '#3f7ee0';
const SCHOEN = '#ffffff';
const ZOOL = '#3f7ee0';
const IRIS = '#5b331d';

// thicker outlines: the characters are fairly small on a phone
const dik = (svg, k = 1.4) => svg.replace(/stroke-width="(\d+(?:\.\d+)?)"/g, (_, w) => `stroke-width="${Math.round(+w * k)}"`);
const binnen = svg => svg.replace(/^<svg[^>]*>\n?/, '').replace(/<\/svg>\s*$/, '');

const cx = 500, cy = 300, r = 172;
const P = (x, y) => [cx + x * r, cy + y * r];
export const MILAN_VIEWBOX = '250 40 520 760'; // feet (ground) at y = 776 → 96.8% of the height

/* ---------- Milan ---------- */
function arm(a, id, sch, elle, hand) {
  a.region(id, union(ribbon(smooth([sch, elle, hand], false, 8), 0.3 * r, 0.24 * r), circle(hand[0], hand[1], 0.16 * r)), { fill: HUID });
  // short sleeve along the upper arm
  const d = [elle[0] - sch[0], elle[1] - sch[1]], L = Math.hypot(...d);
  const e = [sch[0] + d[0] / L * 0.26 * r, sch[1] + d[1] / L * 0.26 * r];
  a.region(id + '-mouw', capsule(sch, e, 0.46 * r, 0.4 * r), { fill: SHIRT });
}
function been(a, id, heup, knie, voet, kant = 1, voor = false) {
  a.region(id, ribbon(smooth([heup, knie, voet], false, 8), 0.36 * r, 0.3 * r), { fill: HUID });
  // sneaker: toe points forward (kant = 1 → right); `voor` = seen from the front (points outward a little)
  const [fx, fy] = voet;
  let schoen = union(ellipse(fx + kant * 0.12 * r, fy + 0.1 * r, 0.3 * r, 0.15 * r), ellipse(fx - kant * 0.04 * r, fy + 0.02 * r, 0.18 * r, 0.16 * r));
  if (voor) schoen = rotate(schoen, kant * 8, fx, fy);
  a.region(id + '-schoen', schoen, { fill: SCHOEN });
  a.region(id + '-zool', inter(schoen, H.rect(fx - 0.6 * r, fy + 0.15 * r, 1.2 * r, 0.3 * r)), { fill: ZOOL, w: 8 });
  a.line(smooth([[fx - kant * 0.02 * r, fy - 0.02 * r], [fx + kant * 0.08 * r, fy + 0.0 * r], [fx + kant * 0.16 * r, fy + 0.04 * r]], false, 4), { open: true, w: 7 });
}

function milanHoofd(a, o) {
  const fx = o.fx ?? 0.12; // features shifted to the right: he looks where he runs
  const Q = (x, y) => P(x + fx, y);
  // ears
  a.region('oor-links', ellipse(...P(-0.97, 0.2), 0.17 * r, 0.22 * r, -8), { fill: HUID });
  a.line(smooth([P(-1.0, 0.1), P(-1.05, 0.2), P(-0.99, 0.3)], false, 6), { open: true, w: 7 });
  if (fx < 0.05) {
    a.region('oor-rechts', ellipse(...P(0.97, 0.2), 0.17 * r, 0.22 * r, 8), { fill: HUID });
    a.line(smooth([P(1.0, 0.1), P(1.05, 0.2), P(0.99, 0.3)], false, 6), { open: true, w: 7 });
  }
  // face with chubby cheeks and neck
  const face = union(ellipse(cx, cy, 0.92 * r, 0.9 * r), circle(...P(-0.46, 0.38), 0.42 * r), circle(...P(0.5, 0.38), 0.42 * r),
    H.poly([P(-0.2, 0.6), P(0.2, 0.6), P(0.21, 1.0), P(-0.21, 1.0)]), ellipse(...P(0, 1.0), 0.21 * r, 0.08 * r));
  a.region('gezicht', face, { fill: HUID });
  // hair: short, dark, wavy, with volume on top; ears stay free
  const lijn = smooth([P(-1.2, 0.08), P(-0.98, 0.06), P(-0.84, -0.22), P(-0.55, -0.42), P(-0.2, -0.5), P(fx + 0.02, -0.4), P(fx + 0.22, -0.52),
    P(fx + 0.42, -0.44), P(0.75, -0.36), P(0.92, -0.12), P(1.2, -0.1), P(1.3, -1.8), P(-1.3, -1.8)], true, 8);
  const kap = inter(ellipse(cx, cy - 0.06 * r, 1.0 * r, 0.98 * r), lijn);
  const krullen = union(circle(...P(-0.74, -0.6), 0.3 * r), circle(...P(-0.42, -0.9), 0.33 * r), circle(...P(-0.02, -1.02), 0.34 * r),
    circle(...P(0.38, -0.96), 0.33 * r), circle(...P(0.72, -0.68), 0.3 * r), ellipse(...P(fx + 0.12, -0.5), 0.22 * r, 0.13 * r, -18));
  a.region('haar', union(kap, krullen), { fill: HAAR });
  // shiny waves in the hair (no outline)
  for (const [pts, w] of [[[P(-0.62, -0.78), P(-0.45, -0.98), P(-0.25, -1.02)], 0.07], [[P(0.1, -1.12), P(0.3, -1.1), P(0.48, -0.98)], 0.07], [[P(-0.82, -0.36), P(-0.7, -0.52), P(-0.55, -0.6)], 0.06]]) {
    a.region('glans-' + a.ids.size, ribbon(smooth(pts, false, 6), w * r, w * 0.6 * r), { fill: HAAR_GLANS, line: false });
  }
  // big dark-brown eyes with dark eyebrows
  const ey = cy + 0.06 * r;
  const look = o.look ?? (fx > 0.05 ? 0.035 : 0);
  for (const [x, kant] of [[-0.35, 'links'], [0.37, 'rechts']]) {
    const [ex] = Q(x, 0);
    const ew = 0.18 * r, eh = 0.21 * r;
    a.region('oog-' + kant, ellipse(ex, ey, ew, eh), { fill: '#ffffff', w: 8 });
    a.region('iris-' + kant, ellipse(ex + look * r, ey + 0.02 * r, ew * 0.78, eh * 0.78), { fill: IRIS, line: false });
    a.ink(ellipse(ex + look * r, ey + 0.03 * r, ew * 0.42, eh * 0.44));
    a.shine(circle(ex + look * r + ew * 0.3, ey - eh * 0.22, ew * 0.28));
    a.shine(circle(ex + look * r - ew * 0.25, ey + eh * 0.32, ew * 0.12));
    const s = kant === 'links' ? -1 : 1;
    a.line(smooth([[ex - 0.17 * r, ey - 0.31 * r + (s < 0 ? 0.03 : 0) * r], [ex, ey - 0.4 * r], [ex + 0.17 * r, ey - 0.31 * r + (s > 0 ? 0.03 : 0) * r]], false, 6), { open: true, w: 13 });
  }
  // nose
  a.line(smooth([Q(0.0, 0.36), Q(0.07, 0.42), Q(0.0, 0.46)], false, 6), { open: true, w: 8 });
  // mouth: big happy smile (open)
  const m = o.mond ?? 1;
  a.region('mond', smooth([Q(-0.24, 0.57), Q(0, 0.61), Q(0.24, 0.57), Q(0.19, 0.57 + 0.15 * m), Q(0, 0.57 + 0.24 * m), Q(-0.19, 0.57 + 0.15 * m)]), { fill: '#c94459' });
  if (m > 1) a.region('tong', inter(smooth([Q(-0.24, 0.57), Q(0, 0.61), Q(0.24, 0.57), Q(0.19, 0.57 + 0.15 * m), Q(0, 0.57 + 0.24 * m), Q(-0.19, 0.57 + 0.15 * m)]),
    ellipse(...Q(0, 0.57 + 0.24 * m), 0.16 * r, 0.12 * r)), { fill: '#ff8fa3', w: 6 });
}

const ROMP = () => smooth([P(-0.25, 0.92), P(0.25, 0.92), P(0.52, 1.02), P(0.6, 1.3), P(0.63, 1.82), P(0.3, 1.88), P(-0.3, 1.88), P(-0.63, 1.82), P(-0.6, 1.3), P(-0.52, 1.02)]);
const BROEKVORM = () => smooth([P(-0.6, 1.72), P(0.6, 1.72), P(0.66, 1.96), P(0.68, 2.14), P(0.08, 2.14), P(0, 2.02), P(-0.08, 2.14), P(-0.68, 2.14), P(-0.66, 1.96)], true, 6);

const POSES = {
  ren1: { armen: [[P(-0.5, 1.12), P(-0.82, 1.42), P(-1.02, 1.64)], [P(0.5, 1.12), P(0.86, 1.34), P(1.06, 1.1)]],
    benen: [[P(-0.24, 2.0), P(-0.36, 2.3), P(-0.74, 2.36)], [P(0.24, 2.0), P(0.52, 2.22), P(0.7, 2.52)]] },
  ren2: { armen: [[P(-0.5, 1.12), P(-0.84, 1.3), P(-1.02, 1.08)], [P(0.5, 1.12), P(0.74, 1.46), P(1.0, 1.6)]],
    benen: [[P(-0.24, 2.0), P(-0.14, 2.3), P(-0.5, 2.4)], [P(0.24, 2.0), P(0.22, 2.28), P(0.14, 2.54)]] },
  spring: { armen: [[P(-0.5, 1.12), P(-0.92, 1.02), P(-1.22, 0.74)], [P(0.5, 1.12), P(0.98, 1.0), P(1.3, 0.76)]],
    benen: [[P(-0.24, 2.0), P(-0.12, 2.26), P(-0.48, 2.38)], [P(0.24, 2.0), P(0.54, 2.12), P(0.4, 2.42)]], mond: 1.4 },
  juich: { armen: [[P(-0.5, 1.12), P(-0.98, 0.8), P(-1.22, 0.32)], [P(0.5, 1.12), P(0.98, 0.8), P(1.22, 0.32)]],
    benen: [[P(-0.24, 2.0), P(-0.32, 2.26), P(-0.36, 2.52)], [P(0.24, 2.0), P(0.32, 2.26), P(0.36, 2.52)]], fx: 0, mond: 1.5, voor: true }
};

function milanSvg(pose) {
  const c = POSES[pose];
  const a = new H.Art();
  const [achterArm, voorArm] = c.armen;
  const [achterBeen, voorBeen] = c.benen;
  arm(a, 'arm-achter', ...achterArm);
  if (c.voor) { been(a, 'been-links', ...achterBeen, -1, true); been(a, 'been-rechts', ...voorBeen, 1, true); }
  else { been(a, 'been-achter', ...achterBeen); been(a, 'been-voor', ...voorBeen); }
  a.region('broek', BROEKVORM(), { fill: BROEK });
  a.region('shirt', ROMP(), { fill: SHIRT });
  a.line(smooth([P(-0.22, 0.95), P(0, 1.06), P(0.22, 0.95)], false, 6), { open: true, w: 8 });
  arm(a, 'arm-voor', ...voorArm);
  milanHoofd(a, { fx: c.fx, mond: c.mond });
  return dik(a.toSVG({ colored: true }).replace(/viewBox="[^"]*"/, `viewBox="${MILAN_VIEWBOX}"`));
}

/* ---------- Mila (waiting in the castle, then cheering) ---------- */
function milaSvg(soort) {
  const a = new H.Art();
  const Pm = (x, y) => [500 + x * 172, 300 + y * 172];
  const armen = soort === 'juich'
    ? { armL: { hand: Pm(-1.42, 0.62), armband: true }, armR: { hand: Pm(1.42, 0.62) } }
    : { armL: { hand: Pm(-0.82, 1.78), armband: true }, armR: { hand: Pm(1.12, 0.42) } };
  mila(a, { cx: 500, cy: 300, r: 172, ...armen });
  return dik(a.toSVG({ colored: true }).replace(/viewBox="[^"]*"/, 'viewBox="160 80 700 770"'));
}

/* ---------- castle (original: pink & purple, three towers, flags, a balcony for Mila) ---------- */
const Sw = w => `stroke="#2b2233" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const S = Sw(5);
const kanteel = (x0, x1, y, h = 16) => {
  let d = '', n = Math.max(2, Math.round((x1 - x0) / 26)), w = (x1 - x0) / (n * 2 - 1);
  for (let i = 0; i < n; i++) d += `<rect x="${(x0 + i * 2 * w).toFixed(1)}" y="${y - h}" width="${w.toFixed(1)}" height="${h + 4}" rx="3"/>`;
  return d;
};
const vlag = (x, y, kleur, hart = false) => `<path d="M${x} ${y} V${y - 46}" fill="none" ${S}/>
  <path d="M${x + 2} ${y - 46} Q${x + 26} ${y - 52} ${x + 42} ${y - 38} Q${x + 24} ${y - 30} ${x + 2} ${y - 30} Z" fill="${kleur}" ${Sw(4)}/>
  ${hart ? `<path d="M${x + 18} ${y - 36} c-4 -4 -9 -1 -6 3 l6 5 l6 -5 c3 -4 -2 -7 -6 -3 z" fill="#fff"/>` : ''}`;
const KASTEEL_VB = '0 0 420 470';
const kasteel = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${KASTEEL_VB}">
<g ${S}>
  ${vlag(66, 70, '#ffd23f')}${vlag(356, 70, '#7fe0d0')}${vlag(210, 34, '#ff6fae', true)}
  <rect x="104" y="226" width="212" height="244" fill="#ffc6e3"/>
  <g fill="#ffc6e3">${kanteel(104, 316, 226)}</g>
  <rect x="22" y="160" width="88" height="310" rx="6" fill="#ffb0d6"/>
  <rect x="310" y="160" width="88" height="310" rx="6" fill="#ffb0d6"/>
  <path d="M10 166 L66 66 L122 166 Z" fill="#a66bff"/><path d="M298 166 L354 66 L410 166 Z" fill="#a66bff"/>
  <rect x="156" y="120" width="108" height="140" fill="#ffb0d6"/>
  <path d="M144 126 L210 30 L276 126 Z" fill="#9257f0"/>
  <path d="M168 248 V196 Q168 160 210 158 Q252 160 252 196 V248 Z" fill="#6c4a85"/>
  <path d="M48 230 Q48 210 66 208 Q84 210 84 230 V262 H48 Z" fill="#7fd3ff"/>
  <path d="M336 230 Q336 210 354 208 Q372 210 372 230 V262 H336 Z" fill="#7fd3ff"/>
  <path d="M48 330 Q48 310 66 308 Q84 310 84 330 V360 H48 Z" fill="#7fd3ff"/>
  <path d="M336 330 Q336 310 354 308 Q372 310 372 330 V360 H336 Z" fill="#7fd3ff"/>
  <path d="M164 470 V384 Q164 336 210 334 Q256 336 256 384 V470 Z" fill="#4a2f5a"/>
  <path d="M126 300 c-8 -9 -22 -2 -15 9 l15 13 l15 -13 c7 -11 -7 -18 -15 -9 z" fill="#ff6fae" stroke-width="4"/>
  <path d="M294 300 c-8 -9 -22 -2 -15 9 l15 13 l15 -13 c7 -11 -7 -18 -15 -9 z" fill="#ff6fae" stroke-width="4"/>
</g>
<g fill="none" stroke="#e58fbd" stroke-width="4" stroke-linecap="round">
  <path d="M120 400 h22 M286 400 h22 M132 430 h18 M276 432 h20 M36 410 h20 M352 404 h22 M40 200 h18 M360 196 h20 M174 284 h18 M232 290 h16"/>
</g>
</svg>`;
// the balcony railing in front of Mila (same viewBox as the castle, drawn over her)
const balkon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${KASTEEL_VB}">
<g ${S}>
  <path d="M150 226 H270 V262 H150 Z" fill="#ffd8ec"/>
  <path d="M168 230 V258 M186 230 V258 M204 230 V258 M222 230 V258 M240 230 V258 M256 230 V258" stroke-width="4"/>
  <path d="M142 224 H278 V234 H142 Z" fill="#a66bff"/>
</g></svg>`;
// the gate door (slides up when Milan presses the button)
const poort = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="160 330 100 140" preserveAspectRatio="none">
<g ${S}>
  <path d="M164 470 V384 Q164 336 210 334 Q256 336 256 384 V470 Z" fill="#d1925a"/>
  <path d="M187 342 V470 M210 334 V470 M233 342 V470" stroke-width="4"/>
  <path d="M210 398 c-8 -9 -22 -2 -15 9 l15 13 l15 -13 c7 -11 -7 -18 -15 -9 z" fill="#ff6fae" stroke-width="4"/>
  <circle cx="244" cy="430" r="5" fill="#ffd23f" stroke-width="3"/>
</g></svg>`;

/* ---------- obstacles, stars, decoration (simple flat svg) ---------- */
const svg = (vb, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}"><g ${S}>${body}</g></svg>`;
const DINGEN = {
  // log lying on the grass
  boomstam: svg('0 0 140 74', `<rect x="10" y="10" width="112" height="58" rx="22" fill="#b9733f"/>
    <path d="M34 22 Q60 18 90 24 M30 52 Q66 58 98 50" fill="none" stroke-width="4"/>
    <ellipse cx="114" cy="39" rx="20" ry="29" fill="#f1c88c"/><ellipse cx="114" cy="39" rx="11" ry="17" fill="none" stroke-width="4"/>
    <ellipse cx="114" cy="39" rx="3" ry="6" fill="#b9733f" stroke-width="3"/>
    <path d="M52 10 Q56 -2 66 4 Q62 10 56 12" fill="#7ccf5a" stroke-width="4"/>`),
  // two round stones with a bit of moss
  steen: svg('0 0 120 80', `<path d="M8 76 Q4 40 30 26 Q54 12 72 30 Q84 42 82 76 Z" fill="#b8b4c8"/>
    <path d="M62 76 Q62 48 86 44 Q112 44 114 76 Z" fill="#a39fb6"/>
    <path d="M22 34 Q34 22 50 24 Q40 30 30 40 Z" fill="#8fd46b" stroke-width="4"/>
    <path d="M30 58 q8 -4 14 0 M88 62 q6 -3 12 0" fill="none" stroke-width="4"/>`),
  // a puddle (flat)
  plas: svg('0 0 160 44', `<path d="M10 26 Q6 8 40 8 Q70 2 100 8 Q150 4 152 24 Q154 40 110 38 Q80 42 50 38 Q12 42 10 26 Z" fill="#7fc8ff"/>
    <path d="M36 20 Q56 14 76 18 M98 16 Q112 14 124 18" fill="none" stroke="#fff" stroke-width="5"/>`),
  // friendly hedgehog that stays sitting (looks at Milan, to the left)
  egel: svg('0 0 130 92', `<path d="M30 84 L24 56 L12 50 L28 40 L22 22 L42 28 L48 8 L62 24 L74 6 L82 26 L98 12 L100 32 L118 28 L112 48 L126 56 L112 66 L118 84 Z" fill="#8a5a3c"/>
    <path d="M12 84 Q4 74 10 62 Q20 46 44 50 Q60 56 62 72 Q62 84 52 86 Z" fill="#f2cf9f"/>
    <circle cx="8" cy="66" r="7" fill="#2b2233" stroke-width="3"/>
    <circle cx="30" cy="60" r="5.5" fill="#2b2233" stroke="none"/><circle cx="31.8" cy="58.2" r="1.8" fill="#fff" stroke="none"/>
    <path d="M22 76 Q30 82 38 76" fill="none" stroke-width="4"/>
    <ellipse cx="44" cy="68" rx="6" ry="4" fill="#ffb3c7" stroke="none"/>
    <path d="M30 86 v-6 M54 86 v-6 M92 86 v-6" stroke-width="5"/>`),
  // snail with a spiral shell (looks to the left)
  slak: svg('0 0 130 92', `<path d="M6 86 Q2 78 10 74 L18 58 Q14 42 20 38 Q26 36 28 48 L30 60 Q40 72 60 74 L118 74 Q126 80 120 86 Z" fill="#ffd77a"/>
    <path d="M14 40 L8 22 M24 38 L26 20" fill="none" stroke-width="4"/><circle cx="8" cy="20" r="5" fill="#2b2233" stroke="none"/><circle cx="26" cy="18" r="5" fill="#2b2233" stroke="none"/>
    <circle cx="80" cy="46" r="32" fill="#ff8fb8"/>
    <path d="M80 46 m0 -4 a4 4 0 1 1 -4 4 a9 9 0 0 1 9 -9 a14 14 0 0 1 14 14 a19 19 0 0 1 -19 19 a24 24 0 0 1 -24 -24" fill="none" stroke-width="4"/>
    <circle cx="22" cy="58" r="2.8" fill="#2b2233" stroke="none"/><path d="M16 66 Q22 70 28 66" fill="none" stroke-width="3.5"/>`),
  // collectible star
  ster: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><path d="${H.pathD(sterVorm(50, 52, 46, 22, 5))}" fill="#ffd23f" stroke="#2b2233" stroke-width="6" stroke-linejoin="round"/>
    <path d="M36 40 Q42 32 50 30" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/>
    <circle cx="42" cy="56" r="4.5" fill="#2b2233"/><circle cx="58" cy="56" r="4.5" fill="#2b2233"/><path d="M43 66 Q50 72 57 66" fill="none" stroke="#2b2233" stroke-width="4" stroke-linecap="round"/></svg>`,
  boom: svg('0 0 160 220', `<rect x="68" y="120" width="26" height="96" rx="8" fill="#b9733f"/>
    <path d="M80 10 Q118 8 130 44 Q158 56 150 92 Q156 128 118 136 Q96 152 70 140 Q30 148 16 116 Q0 84 24 62 Q28 22 80 10 Z" fill="#5fc35a"/>
    <circle cx="52" cy="70" r="8" fill="#ff6f6f"/><circle cx="104" cy="54" r="8" fill="#ff6f6f"/><circle cx="116" cy="104" r="8" fill="#ff6f6f"/><circle cx="66" cy="112" r="8" fill="#ff6f6f"/>`),
  struik: svg('0 0 140 80', `<path d="M8 76 Q0 52 22 44 Q26 20 52 24 Q66 4 90 18 Q118 14 120 40 Q140 48 132 76 Z" fill="#6fcf5f"/>
    <circle cx="42" cy="48" r="6" fill="#ffffff" stroke-width="3"/><circle cx="84" cy="38" r="6" fill="#ffe14d" stroke-width="3"/><circle cx="106" cy="58" r="6" fill="#ff9fcf" stroke-width="3"/>`),
  zonnebloem: svg('0 0 80 170', `<path d="M40 60 V166" stroke="#3aa04a" stroke-width="8"/><path d="M40 120 Q60 100 72 112 Q60 128 40 124 Z" fill="#6fcf5f" stroke-width="4"/>
    ${[0, 45, 90, 135, 180, 225, 270, 315].map(d => `<ellipse cx="40" cy="20" rx="9" ry="18" transform="rotate(${d} 40 44)" fill="#ffd23f" stroke-width="4"/>`).join('')}
    <circle cx="40" cy="44" r="15" fill="#b9733f" stroke-width="4"/>`),
  hek: svg('0 0 200 90', `<path d="M4 34 H196 M4 64 H196" stroke="#2b2233" stroke-width="14"/><path d="M4 34 H196 M4 64 H196" stroke="#f3d7a8" stroke-width="7"/>
    ${[16, 64, 112, 160].map(x => `<path d="M${x} 86 V18 L${x + 12} 6 L${x + 24} 18 V86 Z" fill="#fbe3bb"/>`).join('')}`)
};

/* ---------- repeating background tiles (sky clouds, hills, ground) ---------- */
const wolken = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 200"><g ${Sw(4)} fill="#ffffff">
  <path d="M60 110 Q50 80 82 76 Q92 50 124 60 Q146 44 166 66 Q196 64 194 92 Q204 116 176 118 H78 Q56 120 60 110 Z"/>
  <path d="M420 60 Q414 38 440 36 Q452 18 478 28 Q500 20 510 42 Q534 44 530 64 Q532 78 508 78 H436 Q418 78 420 60 Z"/>
  <path d="M640 140 Q632 116 660 112 Q672 92 698 102 Q722 96 728 118 Q752 122 744 142 Q742 152 720 152 H654 Q636 152 640 140 Z"/>
</g></svg>`;
// periodic hills: sums of sines with whole periods, so the tile repeats without a seam
const golf = (y0, parts) => {
  const pts = [];
  for (let x = 0; x <= 1000; x += 10) pts.push([x, y0 + parts.reduce((s, [amp, n, f]) => s + amp * Math.sin((x / 1000) * n * Math.PI * 2 + f), 0)]);
  return 'M-4 300 L-4 ' + pts[0][1].toFixed(1) + ' ' + pts.map(([x, y]) => `L${x} ${y.toFixed(1)}`).join(' ') + ' L1004 ' + pts[pts.length - 1][1].toFixed(1) + ' L1004 300 Z';
};
const heuvels = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 300" preserveAspectRatio="none"><g ${Sw(4)}>
  <path d="${golf(120, [[50, 2, 0.6], [18, 3, 1.2]])}" fill="#a8e08a"/>
  <path d="${golf(215, [[30, 1, 2.2], [16, 3, 0.3]])}" fill="#8fd46b"/>
</g></svg>`;
const grond = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 140" preserveAspectRatio="none">
  <rect x="0" y="0" width="400" height="140" fill="#c98f5a"/>
  <g fill="#b47a48"><circle cx="60" cy="80" r="8"/><circle cx="170" cy="104" r="6"/><circle cx="270" cy="72" r="9"/><circle cx="350" cy="112" r="6"/><circle cx="110" cy="124" r="5"/></g>
  <path d="M0 0 H400 V30 Q380 42 360 30 Q340 42 320 30 Q300 42 280 30 Q260 42 240 30 Q220 42 200 30 Q180 42 160 30 Q140 42 120 30 Q100 42 80 30 Q60 42 40 30 Q20 42 0 30 Z" fill="#79c95a"/>
  <path d="M0 2 H400" stroke="#2b2233" stroke-width="6"/>
  <path d="M0 30 Q20 42 40 30 Q60 42 80 30 Q100 42 120 30 Q140 42 160 30 Q180 42 200 30 Q220 42 240 30 Q260 42 280 30 Q300 42 320 30 Q340 42 360 30 Q380 42 400 30" fill="none" stroke="#2b2233" stroke-width="4"/>
  <g stroke="#2b2233" stroke-width="3"><circle cx="50" cy="12" r="6" fill="#ffffff"/><circle cx="150" cy="16" r="6" fill="#ffe14d"/><circle cx="250" cy="10" r="6" fill="#ff9fcf"/><circle cx="330" cy="16" r="6" fill="#ffffff"/></g>
</svg>`;

/* ---------- write ---------- */
const milan = {};
for (const pose of Object.keys(POSES)) {
  milan[pose] = milanSvg(pose);
  fs.writeFileSync(path.join(out, `milan-${pose}.svg`), milan[pose]);
}
fs.writeFileSync(path.join(out, 'mila-zwaai.svg'), milaSvg('zwaai'));
fs.writeFileSync(path.join(out, 'mila-juich.svg'), milaSvg('juich'));
fs.writeFileSync(path.join(out, 'kasteel.svg'), kasteel);
fs.writeFileSync(path.join(out, 'balkon.svg'), balkon);
fs.writeFileSync(path.join(out, 'poort.svg'), poort);
for (const [k, s] of Object.entries(DINGEN)) fs.writeFileSync(path.join(out, k + '.svg'), s);
fs.writeFileSync(path.join(out, 'wolken.svg'), wolken);
fs.writeFileSync(path.join(out, 'heuvels.svg'), heuvels);
fs.writeFileSync(path.join(out, 'grond.svg'), grond);

// menu tile: Milan jumping over a log, the castle behind him
const tegel = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">
  <svg x="100" y="26" width="98" height="120" viewBox="${KASTEEL_VB}">${binnen(kasteel)}</svg>
  <path d="M4 166 Q60 142 120 154 Q164 160 196 144 V188 Q196 196 188 196 H12 Q4 196 4 188 Z" fill="#8fd46b" stroke="#2b2233" stroke-width="4" stroke-linejoin="round"/>
  <svg x="26" y="160" width="58" height="31" viewBox="0 0 140 74">${binnen(DINGEN.boomstam)}</svg>
  <svg x="4" y="86" width="26" height="26" viewBox="0 0 100 100">${binnen(DINGEN.ster)}</svg>
  <svg x="10" y="-6" width="116" height="144" viewBox="${MILAN_VIEWBOX}">${binnen(milan.spring)}</svg>
</svg>`;
fs.writeFileSync(path.join(out, 'tegel.svg'), tegel);
console.log('✓ public/spel/milan:', fs.readdirSync(out).join(' '));
