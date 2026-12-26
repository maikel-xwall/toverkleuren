// Game "Super Milan": Milan runs to the castle to rescue Mila. Tap anywhere (or space) = jump.
// Side-scrolling, very forgiving: no lives, no losing. A jump is "aimed" at the next obstacle (always clears it if the tap
// comes roughly in time), a second tap in the air jumps again, and if you don't jump Milan bumps gently ("Oeps!") and
// climbs over by himself after a moment. Puddles: you walk through with wet feet.
// One requestAnimationFrame loop moves everything with transforms. World units: 1 u = min(field height / 100, field width / 125) px.
import './milan.css';
import type { Veld } from '../spellen';
import { h, wait } from '../dom';
import { sound } from '../../audio/sound';
import { fx } from '../../engine/fx';
import { DANK, HELP, KNOP, LOF, OEPS, OEPS_NAT, POORT, SPRING, STERREN, TIK, VLAGGEN } from './milan-zinnen';
export { zinnen } from './milan-zinnen';

const IMG = 'spel/milan/';
const POSES = ['ren1', 'ren2', 'spring', 'juich'] as const;
type Pose = typeof POSES[number];

/* ---------- level (x in u) ---------- */
type Soort = 'boomstam' | 'steen' | 'plas' | 'egel' | 'slak';
const MATEN: Record<Soort, { w: number; h: number; hit: number; y: number }> = {
  // w/h = picture size, hit = height you have to clear, y = how far the picture sinks into the grass
  boomstam: { w: 24, h: 12.7, hit: 11, y: -1.5 },
  steen: { w: 20, h: 13.3, hit: 12, y: -1.5 },
  plas: { w: 30, h: 8.3, hit: 0, y: -4.5 },
  egel: { w: 20, h: 14.2, hit: 12, y: -1.5 },
  slak: { w: 20, h: 14.2, hit: 11, y: -1.5 }
};
const HINDER: [Soort, number][] = [
  ['boomstam', 120], ['steen', 255], ['plas', 385], ['egel', 515],
  ['boomstam', 720], ['slak', 845], ['plas', 960], ['steen', 1075], ['egel', 1190],
  ['boomstam', 1390], ['slak', 1500], ['steen', 1610],
  ['plas', 1800], ['egel', 1905], ['boomstam', 2015], ['slak', 2125]
];
const VLAG_X = [620, 1290, 1700, 2200];
const KNOP_X = 2290;           // the big button (centre)
const KASTEEL_X = 2316;        // left edge of the castle
const KASTEEL_W = 71.5, KASTEEL_H = 80; // viewBox 420 × 470
const SNEL = 42;               // running speed (u/s)
const MILAN_H = 34, MILAN_W = MILAN_H * 520 / 760, VOET = 0.968; // feet line in the picture
const HALF = 6;                // half the width of Milan's body (collisions)

/** Decoration (behind the path): [picture, x, width, height]. */
const DECOR: [string, number, number, number][] = [];
{
  const deel = (x0: number, x1: number, soorten: [string, number, number][]) => {
    let x = x0, i = 0;
    while (x < x1) { const [s, w, hh] = soorten[i++ % soorten.length]; DECOR.push([s, x, w, hh]); x += 55 + ((i * 37) % 40); }
  };
  deel(-40, 660, [['struik', 22, 12.5], ['hek', 34, 15], ['zonnebloem', 9, 20], ['struik', 20, 11.5]]);
  deel(680, 1720, [['boom', 30, 41], ['struik', 22, 12.5], ['boom', 26, 36], ['struik', 18, 10.5]]);
  deel(1740, 2250, [['zonnebloem', 9, 20], ['hek', 34, 15], ['zonnebloem', 8, 18], ['struik', 20, 11.5]]);
}

/** Stars to collect: [x, height above the grass]. Some on the path (always), most in the air (jump). */
function sterPlekken(): [number, number][] {
  const s: [number, number][] = [];
  for (const [soort, x] of HINDER) {
    const m = MATEN[soort];
    s.push([x + m.w / 2, soort === 'plas' ? 22 : m.hit + 22]);
  }
  for (const x of [190, 330, 460, 790, 1010, 1130, 1450, 1555, 1855, 2070]) {
    const laag = (x / 10) % 2 === 1;
    s.push([x - 8, laag ? 8 : 22], [x, laag ? 10 : 28], [x + 8, laag ? 8 : 22]);
  }
  return s;
}

const HAND = `<svg viewBox="0 0 64 64"><path d="M24 36 V12 a5 5 0 0 1 10 0 V30 V26 a5 5 0 0 1 10 0 V31 a5 5 0 0 1 10 0 V42 C54 53 47 60 37 60 C29 60 25 56 21 50 L13 40 a5 5 0 0 1 8 -6 Z" fill="#fff" stroke="#2b2233" stroke-width="4" stroke-linejoin="round"/></svg>`;
const STERPUNTEN = Array.from({ length: 10 }, (_, i) => {
  const a = (-90 + i * 36) * Math.PI / 180, r = i % 2 ? 5 : 11;
  return `${(44 + Math.cos(a) * r).toFixed(1)},${(34 + Math.sin(a) * r).toFixed(1)}`;
}).join(' ');
/** Milestone flag: grey until Milan passes it, then colourful (class milan-aan). */
const VLAG_SVG = `<svg viewBox="0 0 80 160" aria-hidden="true"><g stroke="#2b2233" stroke-width="5" stroke-linejoin="round">
  <rect x="14" y="12" width="9" height="144" rx="4" fill="#fff"/><circle cx="18.5" cy="10" r="8" fill="#ffd23f"/>
  <path class="milan-doek" d="M24 20 Q50 14 74 28 Q52 40 24 52 Z" fill="#c9c4d6"/>
  <polygon class="milan-doek-ster" points="${STERPUNTEN}" fill="#fff" stroke-width="3"/>
  <ellipse cx="18" cy="156" rx="16" ry="5" fill="#8fd46b" stroke-width="4"/></g></svg>`;
const KNOP_SVG = `<svg viewBox="0 0 120 70" aria-hidden="true"><g stroke="#2b2233" stroke-width="5" stroke-linejoin="round">
  <g class="milan-knop-kop"><path d="M22 40 Q22 6 60 6 Q98 6 98 40 Z" fill="#ff5a8a"/><path d="M40 22 Q48 14 60 13" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/></g>
  <path d="M6 66 Q6 40 20 38 H100 Q114 40 114 66 Z" fill="#a66bff"/><path d="M30 52 H90" stroke="#c9a8ff" stroke-width="5" stroke-linecap="round"/></g></svg>`;

interface Ding { el: HTMLElement; x: number; w: number; h: number; y: number }
interface Hinder extends Ding { soort: Soort; hit: number; klaar: boolean; gebotst: boolean; geroepen: boolean }
interface Ster extends Ding { cy: number; weg: boolean }

export function start(v: Veld) {
  /* ---------- DOM ---------- */
  const wereld = h('div', { class: 'milan-wereld' });
  const laag = (cls: string, src: string) => { const el = h('div', { class: 'milan-laag ' + cls }); el.style.backgroundImage = `url(${IMG}${src})`; return el; };
  const wolken = laag('milan-wolken', 'wolken.svg');
  const heuvels = laag('milan-heuvels', 'heuvels.svg');
  const grond = laag('milan-grond', 'grond.svg');
  const dingen = h('div', { class: 'milan-dingen' });
  const img = (src: string, cls = '') => h('img', { class: cls, src: IMG + src, alt: '', draggable: 'false' });

  const decor: Ding[] = DECOR.map(([s, x, w, hh]) => {
    const el = h('div', { class: 'milan-ding milan-decor' }, img(s + '.svg'));
    return { el, x: x - w / 2, w, h: hh, y: -1 };
  });
  const hinders: Hinder[] = HINDER.map(([soort, x]) => {
    const m = MATEN[soort];
    const el = h('div', { class: 'milan-ding milan-hinder milan-' + soort }, img(soort + '.svg'));
    return { el, x, w: m.w, h: m.h, y: m.y, soort, hit: m.hit, klaar: false, gebotst: false, geroepen: false };
  });
  const sterren: Ster[] = sterPlekken().map(([x, y]) => {
    const el = h('div', { class: 'milan-ding milan-ster' }, img('ster.svg'));
    return { el, x: x - 4.5, w: 9, h: 9, y: y - 4.5, cy: y, weg: false };
  });
  const vlaggen: Ding[] = VLAG_X.map(x => {
    const el = h('div', { class: 'milan-ding milan-vlag', html: VLAG_SVG });
    return { el, x: x - 3, w: 13, h: 26, y: -1 };
  });
  const knopEl = h('div', { class: 'milan-ding milan-knop', html: KNOP_SVG });
  const knop: Ding = { el: knopEl, x: KNOP_X - 9, w: 18, h: 10.5, y: -1 };
  // castle with Mila on the balcony and a gate that opens
  const milaToren = img('mila-zwaai.svg', 'milan-mila-toren');
  const torenRaam = h('div', { class: 'milan-raam' }, milaToren);
  const deur = img('poort.svg', 'milan-deur');
  const poortGat = h('div', { class: 'milan-poort' }, deur);
  const hulp = h('div', { class: 'milan-hulp' }, 'Help!');
  const kasteelEl = h('div', { class: 'milan-ding milan-kasteel' }, img('kasteel.svg', 'milan-vol'), torenRaam, img('balkon.svg', 'milan-vol milan-balkon'), poortGat, hulp);
  const kasteel: Ding = { el: kasteelEl, x: KASTEEL_X, w: KASTEEL_W, h: KASTEEL_H, y: -1 };
  // Mila on the ground (after the rescue)
  const milaGrond = h('div', { class: 'milan-ding milan-mila' }, img('mila-juich.svg'));
  const mila: Ding = { el: milaGrond, x: -999, w: MILAN_H * 1.04 * 700 / 770, h: MILAN_H * 1.04, y: -MILAN_H * 1.04 * 0.094 };

  const milanEl = h('div', { class: 'milan-milan', 'data-pose': 'ren2' }, ...POSES.map(p => img(`milan-${p}.svg`, 'milan-pose milan-' + p)));
  const schaduw = h('div', { class: 'milan-schaduw' });
  const hand = h('div', { class: 'milan-hand' }, h('div', { class: 'milan-hand-img', html: HAND }), h('span', {}, 'tik!'));
  const teller = h('div', { class: 'milan-teller' }, img('ster.svg'), h('b', {}, '0'));
  const roep = h('div', { class: 'milan-roep' }, img('mila-zwaai.svg'), h('span', {}, 'Help!'));

  dingen.append(...decor.map(d => d.el), kasteelEl, ...vlaggen.map(d => d.el), knopEl, ...hinders.map(d => d.el), ...sterren.map(d => d.el), milaGrond);
  wereld.append(wolken, heuvels, grond, dingen, schaduw, milanEl, hand, teller, roep);
  v.veld.replaceChildren(wereld);

  /* ---------- geometry ---------- */
  let W = 0, H = 0, u = 1, grondY = 0, Wu = 0, wx = 0, wy = 0;
  const alles: Ding[] = [...decor, kasteel, ...vlaggen, knop, ...hinders, ...sterren, mila];
  function maat() {
    const r = wereld.getBoundingClientRect();
    if (!r.width || !r.height) return;
    W = r.width; H = r.height; wx = r.left; wy = r.top;
    u = Math.min(H / 100, W / 125);
    grondY = H - 14 * u;
    Wu = W / u;
    for (const d of alles) Object.assign(d.el.style, { width: d.w * u + 'px', height: d.h * u + 'px' });
    Object.assign(milanEl.style, { width: MILAN_W * u + 'px', height: MILAN_H * u + 'px' });
    wereld.style.setProperty('--u', u + 'px');
    const gt = 60 * u, ht = Math.max(200 * u, W * 0.9), hh = Math.max(40 * u, grondY * 0.3), wt = Math.max(220 * u, W * 0.8);
    Object.assign(grond.style, { top: grondY - 2 * u + 'px', height: H - grondY + 2 * u + 'px', width: W + gt + 'px', backgroundSize: `${gt}px 100%` });
    Object.assign(heuvels.style, { top: grondY - hh + 'px', height: hh + 'px', width: W + ht + 'px', backgroundSize: `${ht}px 100%` });
    Object.assign(wolken.style, { top: Math.max(4 * u, grondY * 0.06) + 'px', height: Math.max(26 * u, grondY * 0.3) + 'px', width: W + wt + 'px', backgroundSize: `${wt}px 100%` });
    layers.length = 0;
    layers.push([grond, gt, 1], [heuvels, ht, 0.35], [wolken, wt, 0.12]);
  }
  const layers: [HTMLElement, number, number][] = [];
  /** World (u) → position in the field (px). */
  const sx = (x: number) => (x - camX) * u;
  const scherm = (x: number, y: number): [number, number] => [wx + sx(x), wy + grondY - y * u];

  /* ---------- state ---------- */
  let fase: 'intro' | 'ren' | 'wacht' | 'naarKnop' | 'knop' | 'feest' = 'intro';
  let mx = 0, my = 0, vy = 0, g = 0, lucht = false, luchtVx = SNEL, extraSprong = 0, doel: Hinder | null = null;
  let camX = 0, pose: Pose = 'ren2', poseT = 0, gesprongen = false, sprongen = 0, lofNr = 0, sterTeller = 0;
  let wachtOp: Hinder | null = null, wachtSoort: 'les' | 'bots' = 'les', wachtSinds = 0, laatstGezegd = 0, lesGezegd = 0;
  let vlagNr = 0, sterrenGezegd = false, plasNat: Hinder | null = null, knopSinds = 0, klaar = false, gepauzeerd = false, naBots = false, milaBuiten = false;
  const camMax = KASTEEL_X + KASTEEL_W + 3; // right edge of what the camera may show

  const praat = (z: string) => { laatstGezegd = performance.now(); return v.zeg(z); };
  const stil = () => performance.now() - laatstGezegd > 1800;

  /** Jump from height y0: rise `op` u, and land after `T` s. */
  function lanceer(op: number, T: number) {
    const y0 = my;
    g = ((Math.sqrt(2 * op) + Math.sqrt(2 * (y0 + op))) / T) ** 2;
    vy = Math.sqrt(2 * g * op);
    lucht = true;
  }
  /** The next obstacle that still has to be cleared (blocking or a puddle). */
  const volgende = () => hinders.find(o => !o.klaar && o.x + o.w > mx - HALF);

  function spring(auto = false) {
    if (fase === 'intro' || fase === 'feest' || klaar) return;
    if (fase === 'knop' || fase === 'naarKnop') { if (!lucht) springOpKnop(); return; }
    if (lucht && extraSprong >= 1) return;
    if (lucht) extraSprong++;
    gesprongen = true;
    if (!auto) hand.classList.remove('aan');
    const o = volgende();
    const d = o ? o.x - (mx + HALF) : Infinity;
    luchtVx = SNEL;
    let T = 0.8, op = 30;
    if (o && d < 100 && d > -o.w) {
      // aim: land just behind the obstacle
      const L = o.x + o.w + 3 - (mx - HALF);
      luchtVx = Math.max(SNEL, L / 1.5);
      T = Math.max(0.75, L / luchtVx);
      op = Math.max(o.hit + 16, 28) - (lucht ? my * 0.5 : 0);
      doel = o;
    } else doel = null;
    if (lucht) op = Math.max(14, op);
    lanceer(op, T);
    if (fase === 'wacht') { fase = 'ren'; wachtOp = null; }
    sound.play('pop');
    milanEl.classList.remove('milan-oeps');
  }

  function springOpKnop() {
    if (fase !== 'knop') return;
    hand.classList.remove('aan');
    fase = 'naarKnop';
    luchtVx = (KNOP_X - mx) / 0.75;
    doel = null;
    lanceer(24, 0.75);
    sound.play('pop');
  }

  /* ---------- input ---------- */
  const tik = (e: PointerEvent) => { e.preventDefault(); sound.unlock(); spring(); };
  const toets = (e: KeyboardEvent) => { if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'Enter') { e.preventDefault(); sound.unlock(); spring(); } };
  wereld.addEventListener('pointerdown', tik);
  addEventListener('keydown', toets);
  const zicht = () => { gepauzeerd = document.hidden; };
  document.addEventListener('visibilitychange', zicht);
  const onResize = () => maat();
  addEventListener('resize', onResize);
  const opruimen = () => {
    removeEventListener('keydown', toets); removeEventListener('resize', onResize);
    document.removeEventListener('visibilitychange', zicht);
  };

  v.opdracht = () => { void praat(fase === 'knop' ? KNOP : TIK); };

  /* ---------- per frame ---------- */
  function stap(dt: number, t: number) {
    // --- move Milan ---
    let vx = 0;
    if (fase === 'ren' || lucht) vx = lucht ? luchtVx : (plasNat ? SNEL * 0.7 : SNEL);
    if (fase === 'naarKnop' && !lucht) vx = 0;
    // walking to the button at the end
    if (fase === 'ren' && !lucht && mx >= KNOP_X - 20) { fase = 'knop'; knopSinds = t; vx = 0; mx = KNOP_X - 20; void praat(KNOP); }
    mx += vx * dt;
    if (lucht) {
      vy -= g * dt;
      my += vy * dt;
      const vloer = fase === 'naarKnop' ? 7 : 0;
      if (my <= vloer && vy < 0) {
        my = vloer; lucht = false; extraSprong = 0; doel = null;
        if (fase === 'naarKnop') { mx = KNOP_X; void opKnop(); }
      }
    }
    // --- obstacles ---
    if (fase === 'ren') for (const o of hinders) {
      if (o.klaar) continue;
      const voor = mx + HALF, achter = mx - HALF;
      if (achter > o.x + o.w) {
        o.klaar = true;
        if (!o.gebotst) { sprongen++; naBots = false; if (sprongen % 2 === 0 && stil()) void praat(LOF[lofNr++ % LOF.length]); }
        if (plasNat === o) plasNat = null;
        continue;
      }
      // "Spring!" when an obstacle comes close (the first ones, and after a bump)
      if (!o.geroepen && !lucht && o.x - voor < 40 && o.x - voor > 0 && (hinders.indexOf(o) < 3 || naBots) && stil()) {
        o.geroepen = true;
        o.el.classList.add('milan-let');
        if (gesprongen) void praat(SPRING);
      }
      // the very first obstacle: if the child hasn't jumped yet, wait in front of it and show the hand
      if (!gesprongen && !lucht && o.soort !== 'plas' && o.x - voor < 12 && o === hinders[0]) {
        fase = 'wacht'; wachtOp = o; wachtSoort = 'les'; wachtSinds = t; lesGezegd = t; mx = o.x - 12 - HALF;
        hand.classList.add('aan');
        void praat(TIK);
        break;
      }
      if (lucht && my > o.hit - 2) continue;
      if (o.soort === 'plas') {
        if (!lucht && voor > o.x + 6 && !o.gebotst) {
          o.gebotst = true; plasNat = o;
          sound.play('bubbels');
          const [px, py] = scherm(mx + 4, 1);
          fx.spawn('druppels', px, py, 14, 0.7);
          void praat(OEPS_NAT);
        }
        continue;
      }
      if (!lucht && voor >= o.x - 0.5 && !(doel === o)) {
        // gentle bump: wobble, "Oeps!", then wait a moment (tap = jump; otherwise he climbs over by himself)
        o.gebotst = true; naBots = true;
        fase = 'wacht'; wachtOp = o; wachtSoort = 'bots'; wachtSinds = t; mx = o.x - 0.6 - HALF;
        sound.play('tik');
        milanEl.classList.remove('milan-oeps'); void milanEl.offsetWidth; milanEl.classList.add('milan-oeps');
        void praat(OEPS);
        break;
      }
    }
    if (fase === 'wacht' && wachtOp) {
      const s = (t - wachtSinds) / 1000;
      if (wachtSoort === 'les') {
        if (t - lesGezegd > 6500) { lesGezegd = t; void praat(TIK); }
        if (s > 12) { hand.classList.remove('aan'); spring(true); }
      } else {
        if (s > 1.1) hand.classList.add('aan');
        if (s > 2.8) { hand.classList.remove('aan'); gesprongen = true; spring(true); }
      }
    }
    if (fase === 'knop') {
      const s = (t - knopSinds) / 1000;
      if (s > 2.5) hand.classList.add('aan');
      if (s > 7) springOpKnop();
    }
    // --- stars ---
    for (const s of sterren) {
      if (s.weg) continue;
      if (Math.abs(s.x + 4.5 - mx) < HALF + 4 && s.cy > my - 3 && s.cy < my + MILAN_H - 2) {
        s.weg = true;
        s.el.classList.add('milan-gepakt');
        sterTeller++;
        (teller.lastChild as HTMLElement).textContent = String(sterTeller);
        teller.classList.remove('milan-plop'); void teller.offsetWidth; teller.classList.add('milan-plop');
        sound.play('glitter');
        const [px, py] = scherm(s.x + 4.5, s.cy);
        fx.spawn('sterren', px, py, 6, 0.5);
        if (!sterrenGezegd && stil()) { sterrenGezegd = true; void praat(STERREN); }
      }
    }
    // --- flags = progress ---
    if (vlagNr < VLAG_X.length && mx > VLAG_X[vlagNr]) {
      const f = vlaggen[vlagNr];
      f.el.classList.add('milan-aan');
      sound.play('vinkje');
      const [px, py] = scherm(VLAG_X[vlagNr], 22);
      fx.spawn('sterren', px, py, 12, 0.8);
      v.ronde(vlagNr + 1);
      void praat(VLAGGEN[vlagNr]);
      if (vlagNr === VLAG_X.length - 1) { kasteelEl.classList.add('milan-roept'); setTimeout(() => kasteelEl.classList.remove('milan-roept'), 3500); }
      vlagNr++;
    }
    // --- camera ---
    // follows Milan (a quarter from the left); at the end it shows the whole castle (and keeps Milan in view)
    const camDoel = Math.min(mx - (fase === 'ren' || fase === 'wacht' ? Wu * 0.25 : 8), camMax - Wu);
    camX += (camDoel - camX) * Math.min(1, dt * 4);
    // --- pose ---
    let p: Pose;
    if (fase === 'feest') p = 'juich';
    else if (lucht) p = 'spring';
    else if (fase === 'ren') { poseT += dt * (plasNat ? 0.7 : 1); p = Math.floor(poseT / 0.13) % 2 ? 'ren1' : 'ren2'; }
    else p = 'ren2';
    if (p !== pose) { pose = p; milanEl.dataset.pose = p; }
  }

  function teken(t: number) {
    for (const [el, tw, f] of layers) el.style.transform = `translate3d(${-((((camX * u * f) % tw) + tw) % tw)}px,0,0)`;
    for (const d of alles) {
      const x = sx(d.x);
      const zicht = x < W + 20 && x + d.w * u > -20 && (d !== mila || milaBuiten);
      if (zicht !== (d.el.style.display !== 'none')) d.el.style.display = zicht ? '' : 'none';
      if (zicht) d.el.style.transform = `translate3d(${x}px,${grondY - (d.y + d.h) * u}px,0)`;
    }
    const bob = fase === 'ren' && !lucht && pose === 'ren2' ? -0.8 * u : 0;
    const mxP = sx(mx), myP = grondY - my * u;
    milanEl.style.transform = `translate3d(${mxP - MILAN_W * u / 2}px,${myP - VOET * MILAN_H * u + bob}px,0)`;
    const k = Math.max(0.35, 1 - my / 60);
    schaduw.style.transform = `translate3d(${mxP - 8 * u}px,${grondY - 2 * u}px,0) scale(${k})`;
    if (hand.classList.contains('aan')) hand.style.transform = `translate3d(${mxP + 9 * u}px,${myP - 42 * u}px,0)`;
    void t;
  }

  /* ---------- the end: button, gate, Mila ---------- */
  async function opKnop() {
    fase = 'feest';
    hand.classList.remove('aan');
    knopEl.classList.add('milan-ingedrukt');
    sound.play('knop');
    const [kx, ky] = scherm(KNOP_X, 8);
    fx.spawn('sterren', kx, ky, 10, 0.7);
    await wait(350);
    if (v.weg) return;
    sound.play('tover');
    kasteelEl.classList.add('milan-open');
    void praat(POORT);
    await wait(1300);
    if (v.weg) return;
    // Mila comes out of the gate and runs to Milan
    const poortX = KASTEEL_X + KASTEEL_W * 0.5;
    mila.x = poortX - mila.w / 2;
    milaBuiten = true;
    milaGrond.classList.add('milan-komt');
    const doelX = KNOP_X + 30;
    const t0 = performance.now();
    await new Promise<void>(res => {
      const loop = () => {
        if (v.weg) return res();
        const k = Math.min(1, (performance.now() - t0) / 1300);
        mila.x = poortX - mila.w / 2 + (doelX - poortX) * k;
        if (k >= 1) return res();
        requestAnimationFrame(loop);
      };
      requestAnimationFrame(loop);
    });
    if (v.weg) return;
    // Milan hops off the button towards her: they cheer together
    luchtVx = (KNOP_X + 13 - mx) / 0.55;
    lanceer(10, 0.55);
    sound.play('pop');
    await wait(560);
    if (v.weg) return;
    milanEl.classList.add('milan-feest');
    milaGrond.classList.add('milan-feest');
    sound.play('goed');
    const [hx, hy] = scherm((mx + doelX) / 2, 30);
    fx.spawn('hartjes', hx, hy, 16, 0.9);
    fx.spawn('confetti', hx, hy - 20, 30, 0.9);
    await praat(DANK);
    if (v.weg) return;
    fx.spawn('hartjes', hx, hy, 10, 0.8);
    await wait(700);
    if (v.weg) return;
    klaar = true;
    opruimen();
    void v.einde('milan', () => start(v));
  }

  /* ---------- loop ---------- */
  let vorige = performance.now();
  const loop = (t: number) => {
    if (v.weg || klaar || !wereld.isConnected) { opruimen(); return; }
    const dt = Math.min(0.05, (t - vorige) / 1000);
    vorige = t;
    if (!gepauzeerd) {
      if (!W) maat();
      if (W) { stap(dt, t); teken(t); }
    }
    requestAnimationFrame(loop);
  };

  /* ---------- intro ---------- */
  maat();
  mx = 0; camX = -Wu * 0.25;
  v.ronde(0);
  teken(0);
  requestAnimationFrame(loop);
  (async () => {
    roep.classList.add('aan');
    kasteelEl.classList.add('milan-roept');
    await praat(HELP);
    if (v.weg) return;
    roep.classList.remove('aan');
    kasteelEl.classList.remove('milan-roept');
    fase = 'ren';
    await praat(TIK);
  })();
}
