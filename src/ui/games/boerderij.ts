// Game "De boerderij": free play (no rounds, no end). A wide farm landscape that you slide left/right
// (drag the background, the arrow buttons or a trackpad). Animals and things can be dragged around and do
// something funny when tapped: a real animal sound (if there is one) or the recorded voice saying the sound.
import './boerderij.css';
import type { Veld } from '../spellen';
import { sound } from '../../audio/sound';
import { fx } from '../../engine/fx';
import type { ParticleType } from '../../engine/types';
import { h, button } from '../dom';
import { icons } from '../icons';
import { WELKOM, TIK, SLEEP, GELUID, Z } from './boerderij-zinnen';
export { zinnen } from './boerderij-zinnen';

/* ---------- world (units: the world is 6000 wide and 1000 high) ---------- */
const BREED = 6000;
const GROND_MIN = 650, GROND_MAX = 945;          // where feet can stand
const VIJVER = { x: 4880, y: 805, rx: 330, ry: 82 };
const TUIN = { x: 740, y: 770, w: 624, h: 240 };  // vegetable garden (x,y = left/bottom)
const rnd = (a: number, b: number) => a + Math.random() * (b - a);
const kies = <T>(a: readonly T[]) => a[Math.floor(Math.random() * a.length)];

type Id = 'koe' | 'varken' | 'schaap' | 'kip' | 'haan' | 'eend' | 'pony' | 'ezel' | 'geit' | 'hond' | 'kat' | 'kuiken' | 'mila'
  | 'trekker' | 'kruiwagen' | 'hooibaal' | 'gieter' | 'emmer' | 'eiermand' | 'ei' | 'appel';
const DIEREN: Id[] = ['koe', 'varken', 'schaap', 'kip', 'haan', 'eend', 'pony', 'ezel', 'geit', 'hond', 'kat', 'kuiken', 'mila'];
/** Height in world units at "depth 1" (feet at y = 800). */
const HOOGTE: Record<Id, number> = {
  koe: 300, varken: 230, schaap: 240, kip: 190, haan: 230, eend: 170, pony: 340, ezel: 320, geit: 260, hond: 220, kat: 210,
  kuiken: 100, mila: 380, trekker: 360, kruiwagen: 190, hooibaal: 150, gieter: 160, emmer: 140, eiermand: 140, ei: 72, appel: 74
};
/** Real recorded sounds (if present): dier-<naam>. */
const ECHT: Partial<Record<Id, string>> = { koe: 'dier-koe', varken: 'dier-varken', schaap: 'dier-schaap', kip: 'dier-kip', haan: 'dier-haan', eend: 'dier-eend', pony: 'dier-paard', ezel: 'dier-ezel', geit: 'dier-geit', hond: 'dier-hond', kat: 'dier-kat' };

const START: [Id, number, number][] = [
  ['kat', 250, 740], ['hond', 460, 850], ['mila', 640, 700], ['gieter', 1240, 850],
  ['trekker', 1880, 860], ['kruiwagen', 2300, 800], ['hooibaal', 2560, 900], ['kip', 2840, 760], ['eiermand', 2980, 880], ['haan', 3160, 700],
  ['varken', 3330, 900], ['emmer', 4420, 910], ['koe', 3700, 780], ['schaap', 4020, 700], ['geit', 4200, 860],
  ['eend', 4800, 800], ['pony', 5420, 760], ['ezel', 5760, 880]
];

/** Scenery: fixed things that react to a tap. x = left, y = bottom (units), h = height. */
const DECOR: { id: string; x: number; y: number; h: number; z?: number }[] = [
  { id: 'huis', x: 120, y: 660, h: 520 },
  { id: 'moestuin', x: TUIN.x, y: TUIN.y, h: TUIN.h, z: 2 },
  { id: 'schuur', x: 1360, y: 655, h: 620 },
  { id: 'hooiberg', x: 2150, y: 668, h: 300 },
  { id: 'kippenhok', x: 2620, y: 660, h: 330 },
  { id: 'boom', x: 3440, y: 668, h: 640 },
  { id: 'vogelverschrikker', x: 4230, y: 664, h: 400 },
  { id: 'molen', x: 5500, y: 640, h: 620 }
];

interface Obj {
  id: Id; el: HTMLElement; anim: HTMLElement; svg: SVGSVGElement;
  x: number; y: number; w: number; h: number; flip: boolean; bezig: boolean; zwemt: boolean;
  tik: number;
}

const bron = new Map<string, Promise<string>>();
const haal = (n: string) => {
  if (!bron.has(n)) bron.set(n, fetch(`spel/boerderij/${n}.svg`).then(r => (r.ok ? r.text() : '<svg viewBox="0 0 10 10"></svg>')).catch(() => '<svg viewBox="0 0 10 10"></svg>'));
  return bron.get(n)!;
};
const svgVan = (tekst: string) => {
  const d = h('div', { html: tekst });
  const s = d.querySelector('svg') as SVGSVGElement;
  // part pivots become CSS transform-origins (user coordinates, transform-box: view-box)
  s.querySelectorAll<SVGGElement>('[data-pivot]').forEach(g => {
    const [px, py] = (g.dataset.pivot ?? '0 0').split(/\s+/);
    g.style.transformOrigin = `${px}px ${py}px`;
  });
  return s;
};
const verhouding = (s: SVGSVGElement) => { const vb = s.viewBox.baseVal; return vb && vb.height ? vb.width / vb.height : 1; };

export function start(v: Veld) {
  v.veld.textContent = '';
  const wereld = h('div', { class: 'boerderij-wereld' });
  const lucht = h('div', { class: 'boerderij-lucht boerderij-laag' });
  const verte = h('div', { class: 'boerderij-verte boerderij-laag' });
  const laag = h('div', { class: 'boerderij-hoofd boerderij-laag' });
  const pijlL = button('rond boerderij-pijl boerderij-pijl-l', icons.back, () => schuifNaar(scroll - vw * 0.7), { label: 'Naar links', sound: 'tik' });
  const pijlR = button('rond boerderij-pijl boerderij-pijl-r', icons.back, () => schuifNaar(scroll + vw * 0.7), { label: 'Naar rechts', sound: 'tik' });
  wereld.append(lucht, verte, laag, pijlL, pijlR);
  v.veld.append(wereld);

  /* ---------- layout ---------- */
  let s = 1, vw = 1, vhh = 1, top = 0, scroll = 0, maxScroll = 0;
  const objs: Obj[] = [];
  const decor = new Map<string, { el: HTMLElement; svg: SVGSVGElement; x: number; y: number; w: number; h: number }>();
  let zonEl: HTMLElement | null = null;
  const wolken: { el: HTMLElement; x: number; y: number }[] = [];
  let wiekenEl: HTMLElement | null = null, wiekAnim: Animation | null = null;
  let vijverEl: HTMLElement | null = null, visEl: HTMLElement | null = null;
  let landEl: HTMLElement | null = null, verteEl: HTMLElement | null = null;

  const diepte = (y: number) => 0.8 + 0.4 * (Math.min(GROND_MAX, Math.max(GROND_MIN, y)) - GROND_MIN) / (GROND_MAX - GROND_MIN);
  const zet = (o: Obj) => {
    const d = diepte(o.y);
    o.el.style.transform = `translate3d(${(o.x - o.w / 2) * s}px, ${(o.y - o.h) * s}px, 0) scale(${d})`;
    o.el.style.zIndex = String(10 + Math.round(o.y));
    o.svg.style.transform = o.flip ? 'scaleX(-1)' : '';
    o.el.style.setProperty('--r', o.flip ? '-1' : '1');
  };
  const maat = (o: Obj) => { o.el.style.width = `${o.w * s}px`; o.el.style.height = `${o.h * s}px`; };
  const plaats = (el: HTMLElement, x: number, yOnder: number, w: number, hh: number) => {
    el.style.left = `${x * s}px`; el.style.top = `${(yOnder - hh) * s}px`; el.style.width = `${w * s}px`; el.style.height = `${hh * s}px`;
  };

  function layout() {
    const r = wereld.getBoundingClientRect();
    vw = r.width || innerWidth; vhh = r.height || innerHeight;
    s = Math.min(vhh / (vhh > 600 ? 1000 : 900), vw / (vw < vhh ? 560 : 650));
    top = vhh - 1000 * s;
    maxScroll = Math.max(0, BREED * s - vw);
    for (const l of [lucht, verte, laag]) { l.style.top = `${top}px`; l.style.height = `${1000 * s}px`; }
    laag.style.width = `${BREED * s}px`;
    if (landEl) { landEl.style.width = `${BREED * s}px`; landEl.style.height = `${1000 * s}px`; }
    if (verteEl) { verteEl.style.width = `${4200 * s}px`; verteEl.style.height = `${1000 * s}px`; }
    for (const [, d] of decor) plaats(d.el, d.x, d.y, d.w, d.h);
    if (wiekenEl) { const m = decor.get('molen')!, k = m.h / 760; plaats(wiekenEl, m.x + (210 - 290) * k, m.y - m.h + (200 + 290) * k, 580 * k, 580 * k); }
    if (zonEl) plaats(zonEl, 860, 380, 240, 240);
    for (const w of wolken) plaats(w.el, w.x, w.y, 260, 150);
    if (vijverEl) plaats(vijverEl, VIJVER.x - VIJVER.rx, VIJVER.y + VIJVER.ry, VIJVER.rx * 2, VIJVER.ry * 2);
    for (const o of objs) { maat(o); zet(o); }
    zetScroll(scroll);
  }
  function zetScroll(x: number) {
    scroll = Math.max(0, Math.min(maxScroll, x));
    laag.style.transform = `translate3d(${-scroll}px,0,0)`;
    verte.style.transform = `translate3d(${-scroll * 0.4}px,0,0)`;
    lucht.style.transform = `translate3d(${-scroll * 0.15}px,0,0)`;
    pijlL.classList.toggle('boerderij-uit', scroll < 4);
    pijlR.classList.toggle('boerderij-uit', scroll > maxScroll - 4);
  }
  // world units -> screen coordinates (for fx)
  const scherm = (x: number, y: number): [number, number] => {
    const r = wereld.getBoundingClientRect();
    return [r.left + x * s - scroll, r.top + top + y * s];
  };
  const wereldPunt = (cx: number, cy: number): [number, number] => {
    const r = wereld.getBoundingClientRect();
    return [(cx - r.left + scroll) / s, (cy - r.top - top) / s];
  };
  const spawn = (t: ParticleType, x: number, y: number, n: number, sc = 0.7) => { const [a, b] = scherm(x, y); fx.spawn(t, a, b, n, sc); };
  const inBeeld = (x: number) => x * s > scroll - 100 && x * s < scroll + vw + 100;

  /* ---------- one animation loop (only runs while needed) ---------- */
  let vel = 0;                   // px per frame (inertia)
  let doel: number | null = null; // smooth arrow target
  let rand = 0;                  // auto-scroll while dragging near the edge
  let lusAan = false;
  const lus = () => {
    if (v.weg) { lusAan = false; return; }
    let bezig = false;
    if (sleep && rand) {
      zetScroll(scroll + rand);
      if (sleep.obj && sleep.laatste) volg(sleep.laatste[0], sleep.laatste[1]);
      bezig = true;
    } else if (doel !== null) {
      const d = doel - scroll;
      if (Math.abs(d) < 1) { zetScroll(doel); doel = null; } else { zetScroll(scroll + d * 0.14); bezig = true; }
    } else if (Math.abs(vel) > 0.3) {
      zetScroll(scroll + vel); vel *= 0.93;
      if (scroll <= 0 || scroll >= maxScroll) vel = 0;
      bezig = true;
    } else vel = 0;
    if (bezig) requestAnimationFrame(lus); else lusAan = false;
  };
  const startLus = () => { if (!lusAan) { lusAan = true; requestAnimationFrame(lus); } };
  function schuifNaar(x: number) { vel = 0; doel = Math.max(0, Math.min(maxScroll, x)); startLus(); actief(); }

  /* ---------- idle hint ---------- */
  let laatst = Date.now(), sleepGezegd = false;
  const actief = () => { laatst = Date.now(); };

  /* ---------- speech balloon + sounds ---------- */
  const ballon = (o: Obj | null, tekst: string, x?: number, y?: number) => {
    const bx = o ? o.x : x!, by = o ? o.y - o.h * diepte(o.y) - 10 : y!;
    const b = h('div', { class: 'boerderij-ballon' }, tekst);
    b.style.left = `${bx * s}px`; b.style.top = `${by * s}px`;
    laag.append(b);
    setTimeout(() => b.remove(), 1700);
  };
  /** Animal sound: the real recording if it exists, otherwise the voice says it. Always a small balloon. */
  const geluid = (o: Obj) => {
    const zin = (GELUID as Record<string, string>)[o.id];
    if (!zin) return;
    ballon(o, zin);
    const echt = ECHT[o.id];
    if (echt && sound.heeft(echt)) sound.play(echt); else void v.zeg(zin);
  };
  const zeg = (zin: string) => { void v.zeg(zin); };

  /** Short CSS animation class on an element (restarts if already running). */
  const doe = (el: Element, cls: string, ms: number) => {
    el.classList.remove(cls); void (el as HTMLElement).getBoundingClientRect(); el.classList.add(cls);
    setTimeout(() => el.classList.remove(cls), ms);
  };
  const spetters = (x: number, y: number, kleur: string, n = 7) => {
    for (let i = 0; i < n; i++) {
      const d = h('div', { class: 'boerderij-spat' });
      d.style.left = `${x * s}px`; d.style.top = `${y * s}px`; d.style.background = kleur;
      d.style.setProperty('--dx', `${rnd(-90, 90) * s}px`); d.style.setProperty('--dy', `${rnd(-140, -60) * s}px`);
      d.style.width = d.style.height = `${rnd(14, 26) * s}px`;
      laag.append(d);
      setTimeout(() => d.remove(), 750);
    }
  };

  /* ---------- objects ---------- */
  async function maak(id: Id, x: number, y: number, opts: { flip?: boolean; val?: number } = {}) {
    const tekst = await haal(id);
    if (v.weg) return null;
    const svg = svgVan(tekst);
    svg.classList.add('boerderij-svg');
    const hh = HOOGTE[id], w = hh * verhouding(svg);
    const anim = h('div', { class: 'boerderij-anim' });
    anim.append(svg);
    const el = h('div', { class: `boerderij-obj boerderij-${id}${DIEREN.includes(id) ? ' boerderij-dier' : ''}` }, anim);
    const o: Obj = { id, el, anim, svg, x, y, w, h: hh, flip: opts.flip ?? false, bezig: false, zwemt: false, tik: 0 };
    objs.push(o);
    laag.append(el);
    maat(o); zet(o);
    if (id === 'eiermand') eierTonen(o);
    if (opts.val !== undefined) val(o, opts.val);
    else if (id === 'eend') checkWater(o, true);
    return o;
  }
  const weg = (o: Obj) => { const i = objs.indexOf(o); if (i >= 0) objs.splice(i, 1); o.el.remove(); };
  /** Fall from height `van` (units) to o.y with a little bounce. */
  function val(o: Obj, van: number) {
    zet(o);
    const d = diepte(o.y);
    const eind = o.el.style.transform;
    const start = `translate3d(${(o.x - o.w / 2) * s}px, ${(van - o.h) * s}px, 0) scale(${d})`;
    const ms = Math.min(700, 220 + Math.abs(o.y - van) * 0.9);
    const a = o.el.animate([{ transform: start, easing: 'cubic-bezier(.45,0,1,1)' }, { transform: eind }], { duration: ms });
    a.onfinish = () => { doe(o.anim, 'boerderij-plof', 420); };
  }
  function checkWater(o: Obj, stil = false) {
    const nx = (o.x - VIJVER.x) / VIJVER.rx, ny = (o.y - VIJVER.y) / VIJVER.ry;
    const inWater = nx * nx + ny * ny < 0.95;
    if (o.id === 'eend') {
      o.zwemt = inWater;
      o.el.classList.toggle('boerderij-zwemt', inWater);
      if (inWater && !stil) { spetters(o.x, o.y - 10, '#7fd3ff'); sound.play('bubbels'); }
      return false;
    }
    if (inWater && !stil) {
      // not a duck: splash and climb out at the front of the pond
      spetters(o.x, o.y - 10, '#7fd3ff', 10);
      spawn('druppels', o.x, o.y - 40, 8);
      sound.play('bubbels');
      zeg(Z.plons);
      const van = o.y;
      o.y = VIJVER.y + VIJVER.ry * Math.sqrt(Math.max(0, 1 - nx * nx)) + 30;
      val(o, van - 120);
      return true;
    }
    return false;
  }

  /* ---------- eggs, basket, apples, chicks ---------- */
  let mandEieren = 0;
  const eierTonen = (m: Obj) => { for (let i = 1; i <= 6; i++) m.svg.querySelector<SVGElement>(`.ei-${i}`)?.style.setProperty('display', i <= mandEieren ? '' : 'none'); };
  const aantal = (id: Id) => objs.filter(o => o.id === id).length;
  const ruim = (id: Id, max: number) => { const lijst = objs.filter(o => o.id === id); while (lijst.length >= max) weg(lijst.shift()!); };

  /* ---------- tap actions ---------- */
  async function tik(o: Obj) {
    actief();
    if (o.bezig && o.id !== 'ei') return;
    const kop = () => o.y - o.h * diepte(o.y);
    const r = o.flip ? -1 : 1;
    switch (o.id) {
      case 'koe':
        geluid(o); doe(o.svg, 'boerderij-kauw', 1500);
        if (Math.random() < 0.5) spawn('hartjes', o.x, kop() + 40, 5);
        break;
      case 'varken':
        geluid(o); doe(o.anim, 'boerderij-rol', 900); spetters(o.x, o.y - 20, '#a8794f', 8); doe(o.svg, 'boerderij-krul', 900);
        break;
      case 'schaap': geluid(o); doe(o.anim, 'boerderij-hop2', 1000); break;
      case 'geit': geluid(o); doe(o.anim, 'boerderij-sprong', 800); break;
      case 'kip': {
        geluid(o); doe(o.anim, 'boerderij-pik', 900);
        if (aantal('ei') + aantal('kuiken') < 7 || Math.random() < 0.5) {
          ruim('ei', 5);
          setTimeout(async () => {
            if (v.weg) return;
            sound.play('pop');
            const e = await maak('ei', o.x - r * o.w * 0.3, Math.min(GROND_MAX, o.y + 12), { val: o.y - 60 });
            if (e) doe(e.anim, 'boerderij-pop', 500);
          }, 700);
        }
        break;
      }
      case 'haan': geluid(o); doe(o.svg, 'boerderij-kraai', 1500); spawn('noten', o.x + r * o.w * 0.25, kop() + 30, 6); break;
      case 'eend':
        geluid(o); doe(o.anim, 'boerderij-waggel', 900);
        if (o.zwemt) { spetters(o.x, o.y - 10, '#7fd3ff'); spawn('druppels', o.x, o.y - 30, 6); }
        break;
      case 'pony': {
        geluid(o); doe(o.anim, 'boerderij-steiger', 1100);
        setTimeout(() => !v.weg && loop(o, 160 * r, 700), 900);
        break;
      }
      case 'ezel': geluid(o); doe(o.svg, 'boerderij-oren', 1200); doe(o.anim, 'boerderij-trap', 900); break;
      case 'hond': geluid(o); doe(o.svg, 'boerderij-kwispel', 1300); doe(o.anim, 'boerderij-hop2', 1000); break;
      case 'kat': geluid(o); doe(o.anim, 'boerderij-rek', 1400); setTimeout(() => spawn('hartjes', o.x, kop() + 30, 4, 0.6), 700); break;
      case 'kuiken': geluid(o); doe(o.anim, 'boerderij-hop2', 1000); break;
      case 'mila': geluid(o); doe(o.svg, 'boerderij-zwaai', 1600); doe(o.anim, 'boerderij-hop1', 700); spawn('sterren', o.x, kop() + 40, 6, 0.6); break;
      case 'trekker': geluid(o); rijd(o); break;
      case 'kruiwagen': {
        geluid(o); o.bezig = true;
        doe(o.anim, 'boerderij-kiep', 1500); doe(o.svg, 'boerderij-leeg', 1900);
        setTimeout(() => { spawn('blaadjes', o.x + r * o.w * 0.4, o.y - o.h * 0.5, 12); sound.play('plop'); }, 350);
        setTimeout(() => { o.bezig = false; }, 1900);
        break;
      }
      case 'hooibaal': sound.play('plop'); doe(o.anim, 'boerderij-hop1', 700); spawn('blaadjes', o.x, o.y - o.h * 0.6, 8); break;
      case 'gieter': giet(o); break;
      case 'emmer': sound.play('bubbels'); doe(o.anim, 'boerderij-schud', 700); spetters(o.x, o.y - o.h, '#bfe9ff', 6); break;
      case 'eiermand': sound.play('glitter'); doe(o.anim, 'boerderij-hop1', 700); if (mandEieren) spawn('sterren', o.x, o.y - o.h, 5, 0.5); break;
      case 'appel': sound.play('pop'); doe(o.anim, 'boerderij-hop1', 700); break;
      case 'ei': {
        o.tik++;
        sound.play('tik');
        doe(o.anim, 'boerderij-schud', 500);
        if (o.tik === 2) o.svg.classList.add('boerderij-barst');
        if (o.tik >= 3 && !o.bezig) {
          o.bezig = true;
          setTimeout(async () => {
            if (v.weg) return;
            spawn('sterren', o.x, o.y - 40, 8, 0.6);
            sound.play('pop');
            weg(o);
            const k = await maak('kuiken', o.x, o.y, { flip: Math.random() < 0.5 });
            if (k) { doe(k.anim, 'boerderij-pop', 500); geluid(k); }
          }, 450);
        }
        break;
      }
    }
  }

  /** Move an object horizontally over `dx` units (gallop/drive), turning round at the edges. */
  function loop(o: Obj, dx: number, ms: number) {
    let nx = o.x + dx;
    if (nx < 120 || nx > BREED - 120) { o.flip = !o.flip; nx = o.x - dx; }
    const van = o.el.style.transform;
    o.x = nx; zet(o);
    o.bezig = true;
    const a = o.el.animate([{ transform: van }, { transform: o.el.style.transform }], { duration: ms, easing: 'ease-in-out' });
    a.onfinish = () => { o.bezig = false; checkWater(o); };
  }
  function rijd(o: Obj) {
    const r = o.flip ? -1 : 1;
    doe(o.svg, 'boerderij-rijdt', 1700);
    doe(o.anim, 'boerderij-tril', 1700);
    for (let i = 0; i < 4; i++) setTimeout(() => !v.weg && spawn('wolkjes', o.x - r * o.w * 0.05, o.y - o.h * 0.85, 2, 0.6), i * 380);
    loop(o, 380 * r, 1600);
  }
  function giet(o: Obj) {
    if (o.bezig) return;
    o.bezig = true;
    const r = o.flip ? -1 : 1;
    doe(o.anim, 'boerderij-giet', 1500);
    sound.play('bubbels');
    for (let i = 0; i < 4; i++) setTimeout(() => !v.weg && spawn('druppels', o.x + r * o.w * 0.55, o.y - o.h * 0.55, 4, 0.6), 300 + i * 250);
    const boven = o.x > TUIN.x - 60 && o.x < TUIN.x + TUIN.w + 60 && o.y > TUIN.y - TUIN.h - 40 && o.y < TUIN.y + 120;
    setTimeout(() => { o.bezig = false; if (boven) groei(); }, 1400);
  }

  /* ---------- scenery ---------- */
  let tuin = 0, hooiTik = 0;
  function groei() {
    const d = decor.get('moestuin'); if (!d || v.weg) return;
    if (tuin >= 3) { spawn('sterren', TUIN.x + TUIN.w / 2, TUIN.y - 100, 10); sound.play('glitter'); zeg(Z.bloemen); return; }
    tuin++;
    d.svg.classList.add(`boerderij-stap-${tuin}`);
    sound.play(tuin === 3 ? 'wauw' : 'tover');
    spawn(tuin === 3 ? 'sterren' : 'toverstof', TUIN.x + TUIN.w / 2, TUIN.y - 90, 12);
    zeg(tuin === 3 ? Z.bloemen : Z.groeit);
  }
  async function kuikenUit(x: number, y: number, van: number) {
    if (aantal('kuiken') >= 4) ruim('kuiken', 4);
    const k = await maak('kuiken', x, y, { val: van, flip: Math.random() < 0.5 });
    if (k) setTimeout(() => !v.weg && geluid(k), 300);
  }
  let deurOpen = false;
  async function tikDecor(id: string) {
    actief();
    const d = decor.get(id);
    switch (id) {
      case 'schuur': {
        deurOpen = !deurOpen;
        d!.svg.classList.toggle('boerderij-open', deurOpen);
        sound.play(deurOpen ? 'cadeau' : 'tik');
        if (deurOpen) setTimeout(() => { if (!v.weg && deurOpen) { ballon(null, Z.piep, d!.x + 380, d!.y - 110); zeg(Z.piep); } }, 650);
        break;
      }
      case 'huis': {
        const ramen = d!.svg.classList.toggle('boerderij-licht');
        sound.play(ramen ? 'tover' : 'tik');
        doe(d!.el, 'boerderij-wiebel', 600);
        for (let i = 0; i < 3; i++) setTimeout(() => !v.weg && spawn('wolkjes', d!.x + 400, d!.y - 520, 2, 0.8), i * 300);
        zeg(Z.klop);
        break;
      }
      case 'moestuin':
        doe(d!.el, 'boerderij-wiebel', 600); sound.play('tik');
        if (tuin < 3) zeg(Z.water); else { spawn('sterren', TUIN.x + TUIN.w / 2, TUIN.y - 100, 6); zeg(Z.bloemen); }
        break;
      case 'hooiberg':
        doe(d!.el, 'boerderij-wiebel', 600); sound.play('plop');
        spawn('blaadjes', d!.x + 165, d!.y - 200, 12);
        if (++hooiTik % 2 === 0) kuikenUit(d!.x + rnd(80, 250), d!.y + rnd(20, 60), d!.y - 120);
        break;
      case 'kippenhok':
        d!.svg.classList.add('boerderij-open'); sound.play('cadeau');
        setTimeout(() => !v.weg && kuikenUit(d!.x + 90, d!.y + 30, d!.y - 60), 350);
        setTimeout(() => d!.svg.classList.remove('boerderij-open'), 1600);
        break;
      case 'boom': {
        doe(d!.svg, 'boerderij-schud-kruin', 700); sound.play('tik');
        const hangend = [...d!.svg.querySelectorAll<SVGGElement>('.appel:not(.boerderij-weg)')];
        if (!hangend.length) break;
        const a = kies(hangend);
        a.classList.add('boerderij-weg');
        const ax = d!.x + Number(a.querySelector('circle')!.getAttribute('cx')), ay = d!.y - 640 + Number(a.querySelector('circle')!.getAttribute('cy'));
        ruim('appel', 4);
        const ap = await maak('appel', ax, rnd(770, 860), { val: ay + 30 });
        if (ap) setTimeout(() => sound.play('plop'), 400);
        if (hangend.length === 1) setTimeout(() => d!.svg.querySelectorAll('.appel').forEach(e => e.classList.remove('boerderij-weg')), 2500);
        break;
      }
      case 'vogelverschrikker':
        doe(d!.svg, 'boerderij-armen', 1200); doe(d!.el, 'boerderij-wiebel', 600);
        if (!d!.svg.classList.contains('boerderij-gevlogen')) {
          d!.svg.classList.add('boerderij-gevlogen'); sound.play('tover'); zeg(Z.vogel);
          setTimeout(() => d!.svg.classList.remove('boerderij-gevlogen'), 5000);
        } else sound.play('tik');
        break;
      case 'molen':
        sound.play('tover'); zeg(Z.molen);
        if (wiekAnim) { wiekAnim.updatePlaybackRate(7); setTimeout(() => wiekAnim?.updatePlaybackRate(1), 3200); }
        spawn('blaadjes', d!.x + 170, d!.y - d!.h + 160, 8);
        break;
      case 'zon':
        zonEl!.querySelector('svg')!.classList.add('boerderij-lacht'); doe(zonEl!, 'boerderij-hop1', 700);
        sound.play('glitter'); zeg(Z.zon);
        { const r = zonEl!.getBoundingClientRect(); fx.spawn('sterren', r.left + r.width / 2, r.top + r.height / 2, 10, 0.7); }
        setTimeout(() => zonEl?.querySelector('svg')!.classList.remove('boerderij-lacht'), 2500);
        break;
      case 'vijver': {
        sound.play('bubbels'); zeg(Z.plons);
        spetters(VIJVER.x + rnd(-150, 150), VIJVER.y, '#7fd3ff', 8);
        if (visEl) doe(visEl, 'boerderij-springt', 1200);
        break;
      }
    }
  }
  function regen(w: { el: HTMLElement }) {
    if (w.el.classList.contains('boerderij-regent')) return;
    w.el.classList.add('boerderij-regent');
    sound.play('bubbels'); zeg(Z.regen);
    const r = w.el.getBoundingClientRect();
    for (let i = 0; i < 4; i++) setTimeout(() => !v.weg && fx.spawn('druppels', r.left + r.width * rnd(0.2, 0.8), r.bottom, 4, 0.6), i * 300);
    setTimeout(() => w.el.classList.remove('boerderij-regent'), 2600);
    // rain makes the garden grow when it is in view
    if (inBeeld(TUIN.x + TUIN.w / 2)) setTimeout(groei, 1800);
  }

  /* ---------- dragging & sliding ---------- */
  type Sleep = { id: number; obj: Obj | null; decor: string | null; x0: number; y0: number; dx: number; dy: number; t0: number; gesleept: boolean; laatste: [number, number] | null; hist: [number, number][]; scroll0: number };
  let sleep: Sleep | null = null;
  function volg(cx: number, cy: number) {
    const o = sleep!.obj!;
    const [wx, wy] = wereldPunt(cx, cy);
    const nx = Math.max(60, Math.min(BREED - 60, wx - sleep!.dx));
    if (DIEREN.includes(o.id) || o.id === 'trekker') { if (nx - o.x > 3) o.flip = false; else if (o.x - nx > 3) o.flip = true; }
    o.x = nx;
    o.y = Math.max(160, Math.min(GROND_MAX, wy - sleep!.dy));
    zet(o);
    o.el.style.zIndex = '5000';
  }
  wereld.addEventListener('pointerdown', e => {
    if (sleep || (e.target as Element).closest('.boerderij-pijl')) return;
    sound.unlock();
    actief();
    vel = 0; doel = null;
    const t = e.target as Element;
    const oel = t.closest('.boerderij-obj');
    const obj = oel ? objs.find(o => o.el === oel) ?? null : null;
    const dec = (t.closest('[data-ding]') as HTMLElement | null)?.dataset.ding ?? null;
    const [wx, wy] = wereldPunt(e.clientX, e.clientY);
    sleep = { id: e.pointerId, obj, decor: dec, x0: e.clientX, y0: e.clientY, dx: obj ? wx - obj.x : 0, dy: obj ? wy - obj.y : 0, t0: Date.now(), gesleept: false, laatste: null, hist: [[e.clientX, performance.now()]], scroll0: scroll };
    try { wereld.setPointerCapture(e.pointerId); } catch { /* ok */ }
    e.preventDefault();
  });
  wereld.addEventListener('pointermove', e => {
    if (!sleep || e.pointerId !== sleep.id) return;
    const mx = e.clientX - sleep.x0, my = e.clientY - sleep.y0;
    if (!sleep.gesleept && Math.hypot(mx, my) > 10) {
      if (sleep.obj?.bezig && sleep.obj.id !== 'ei') sleep.obj = null;
      sleep.gesleept = true;
      if (sleep.obj) {
        sleep.obj.el.getAnimations().forEach(a => a.cancel());
        sleep.obj.el.classList.add('boerderij-til');
        sound.play('hou');
      }
    }
    if (!sleep.gesleept) return;
    actief();
    if (sleep.obj) {
      sleep.laatste = [e.clientX, e.clientY];
      volg(e.clientX, e.clientY);
      const r = wereld.getBoundingClientRect(), rnd2 = 80;
      const lx = e.clientX - r.left;
      rand = lx < rnd2 ? -Math.ceil((rnd2 - lx) / 6) : lx > r.width - rnd2 ? Math.ceil((lx - (r.width - rnd2)) / 6) : 0;
      if (rand) startLus();
    } else {
      zetScroll(sleep.scroll0 - mx);
      const nu = performance.now();
      sleep.hist.push([e.clientX, nu]);
      while (sleep.hist.length > 2 && nu - sleep.hist[0][1] > 100) sleep.hist.shift();
    }
  });
  const los = (e: PointerEvent) => {
    if (!sleep || e.pointerId !== sleep.id) return;
    const sl = sleep; sleep = null; rand = 0;
    if (!sl.gesleept) {
      if (sl.obj) void tik(sl.obj);
      else if (sl.decor) {
        const w = wolken.find(w => w.el.dataset.ding === sl.decor);
        if (w) regen(w); else void tikDecor(sl.decor);
      }
      return;
    }
    if (sl.obj) {
      const o = sl.obj;
      o.el.classList.remove('boerderij-til');
      landen(o);
    } else {
      const [a, b] = [sl.hist[0], sl.hist[sl.hist.length - 1]];
      const dt = b[1] - a[1];
      vel = dt > 0 && performance.now() - b[1] < 80 ? -(b[0] - a[0]) / dt * 16 : 0;
      vel = Math.max(-60, Math.min(60, vel));
      startLus();
    }
  };
  wereld.addEventListener('pointerup', los);
  wereld.addEventListener('pointercancel', los);
  wereld.addEventListener('wheel', e => {
    const d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    if (!d) return;
    e.preventDefault();
    vel = 0; doel = null;
    zetScroll(scroll + d);
    actief();
  }, { passive: false });

  function landen(o: Obj) {
    const van = o.y;
    if (o.y < GROND_MIN) o.y = rnd(GROND_MIN + 10, GROND_MIN + 60);
    zet(o);
    if (van < o.y - 4) val(o, van); else doe(o.anim, 'boerderij-plof', 420);
    sound.play('plop');
    // special drops
    if (o.id === 'ei') {
      const mand = objs.find(m => m.id === 'eiermand' && Math.abs(m.x - o.x) < 150 && Math.abs(m.y - o.y) < 120);
      if (mand) {
        weg(o);
        mandEieren = Math.min(6, mandEieren + 1);
        eierTonen(mand);
        doe(mand.anim, 'boerderij-hop1', 700);
        sound.play('glitter'); spawn('sterren', mand.x, mand.y - mand.h, 6, 0.6);
        ballon(mand, Z.mandje); zeg(Z.mandje);
        return;
      }
    }
    if (o.id === 'appel') {
      const eter = objs.find(d => DIEREN.includes(d.id) && d.id !== 'mila' && Math.abs(d.x - o.x) < d.w * 0.5 && o.y > d.y - d.h * diepte(d.y) - 40 && o.y < d.y + 60);
      if (eter) {
        weg(o);
        doe(eter.svg, 'boerderij-kauw', 1500); doe(eter.anim, 'boerderij-hop1', 700);
        spawn('hartjes', eter.x, eter.y - eter.h * 0.8, 6);
        sound.play('goed'); ballon(eter, Z.mjam); zeg(Z.mjam);
        return;
      }
    }
    if (o.id === 'gieter' && o.x > TUIN.x - 60 && o.x < TUIN.x + TUIN.w + 60 && o.y < TUIN.y + 120) { setTimeout(() => giet(o), 300); return; }
    checkWater(o);
  }

  /* ---------- build the world ---------- */
  async function bouw() {
    const [land, vert] = await Promise.all([haal('landschap'), haal('verte')]);
    if (v.weg) return;
    landEl = h('div', { class: 'boerderij-land', html: land });
    verteEl = h('div', { class: 'boerderij-verte-in', html: vert });
    laag.append(landEl); verte.append(verteEl);
    // sky: sun + clouds
    const [zon, wolk] = await Promise.all([haal('zon'), haal('wolk')]);
    if (v.weg) return;
    zonEl = h('div', { class: 'boerderij-decor boerderij-zon', 'data-ding': 'zon', html: zon });
    lucht.append(zonEl);
    [[180, 330], [1500, 300], [2300, 360], [3100, 310]].forEach(([x, y], i) => {
      const el = h('div', { class: 'boerderij-decor boerderij-wolk', 'data-ding': 'wolk-' + i, html: wolk });
      el.style.animationDelay = `${-i * 3.3}s`;
      lucht.append(el);
      wolken.push({ el, x, y });
    });
    // scenery
    const svgs = await Promise.all(DECOR.map(d => haal(d.id)));
    if (v.weg) return;
    DECOR.forEach((d, i) => {
      const svg = svgVan(svgs[i]);
      const el = h('div', { class: `boerderij-decor boerderij-d-${d.id}`, 'data-ding': d.id });
      el.style.zIndex = String(d.z ?? 1);
      el.append(svg);
      laag.append(el);
      decor.set(d.id, { el, svg, x: d.x, y: d.y, w: d.h * verhouding(svg), h: d.h });
    });
    wiekenEl = h('div', { class: 'boerderij-decor boerderij-wieken', 'data-ding': 'molen', html: await haal('wieken') });
    if (v.weg) return;
    laag.append(wiekenEl);
    wiekAnim = wiekenEl.animate([{ transform: 'rotate(0deg)' }, { transform: 'rotate(360deg)' }], { duration: 9000, iterations: Infinity });
    vijverEl = h('div', { class: 'boerderij-decor boerderij-vijver', 'data-ding': 'vijver' });
    visEl = h('div', { class: 'boerderij-vis', html: await haal('vis') });
    if (v.weg) return;
    vijverEl.append(visEl);
    laag.append(vijverEl);
    layout();
    await Promise.all(START.map(([id, x, y]) => maak(id, x, y, { flip: id === 'kat' || id === 'ezel' ? true : Math.random() < 0.3 })));
    if (v.weg) return;
    layout();
    wereld.classList.add('boerderij-klaar');
  }

  /* ---------- a little life: now and then an animal does something by itself ---------- */
  const IDLE: Partial<Record<Id, string>> = { koe: 'boerderij-graas', schaap: 'boerderij-graas', geit: 'boerderij-graas', pony: 'boerderij-graas', ezel: 'boerderij-oren', kip: 'boerderij-pik', haan: 'boerderij-pik', hond: 'boerderij-kwispel', kat: 'boerderij-knipper', varken: 'boerderij-krul', eend: 'boerderij-waggel', kuiken: 'boerderij-hop1', mila: 'boerderij-knipper' };
  const leven = () => {
    if (v.weg) return;
    if (!sleep && !document.hidden) {
      const kandidaten = objs.filter(o => IDLE[o.id] && !o.bezig && inBeeld(o.x));
      if (kandidaten.length) {
        const o = kies(kandidaten), c = IDLE[o.id]!;
        doe(['boerderij-pik', 'boerderij-waggel', 'boerderij-hop1'].includes(c) ? o.anim : o.svg, c, 1600);
      }
      if (!sleepGezegd && Date.now() - laatst > 20000) {
        sleepGezegd = true;
        const o = objs.find(o => DIEREN.includes(o.id) && inBeeld(o.x));
        if (o) doe(o.anim, 'boerderij-wenk', 2400);
        zeg(SLEEP);
      }
    }
    setTimeout(leven, rnd(2200, 3800));
  };

  const opResize = () => { if (v.weg) { removeEventListener('resize', opResize); return; } const c = (scroll + vw / 2) / s; layout(); zetScroll(c * s - vw / 2); };
  addEventListener('resize', opResize);
  v.opdracht = () => zeg(TIK);
  layout();
  void bouw().then(() => {
    if (v.weg) return;
    zeg(WELKOM);
    actief();
    setTimeout(leven, 3000);
  });
}
