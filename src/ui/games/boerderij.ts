// Game "De boerderij": free play (no rounds, no end). A wide farm landscape that you slide left/right
// (drag the background, the arrow buttons or a trackpad). Animals and things can be dragged around and do
// something funny when tapped: a real animal sound (if there is one) or the recorded voice saying the sound.
// The shared engine (scrolling, dragging, balloons, idle life) is in wereld.ts; this file is the farm's data + extras.
import './boerderij.css';
import type { Veld } from '../spellen';
import { sound } from '../../audio/sound';
import { fx } from '../../engine/fx';
import { h } from '../dom';
import { maakWereld, rnd, kies, type Obj, type Wereld } from './wereld';
import { WELKOM, TIK, SLEEP, GELUID, Z } from './boerderij-zinnen';
export { zinnen } from './boerderij-zinnen';

/* ---------- world (units: the world is 6000 wide and 1000 high) ---------- */
const BREED = 6000;
const GROND_MIN = 650, GROND_MAX = 945;          // where feet can stand
const VIJVER = { x: 4880, y: 805, rx: 330, ry: 82 };
const TUIN = { x: 740, y: 770, w: 624, h: 240 };  // vegetable garden (x,y = left/bottom)

type Id = 'koe' | 'varken' | 'schaap' | 'kip' | 'haan' | 'eend' | 'pony' | 'ezel' | 'geit' | 'hond' | 'kat' | 'kuiken' | 'mila'
  | 'trekker' | 'kruiwagen' | 'hooibaal' | 'gieter' | 'emmer' | 'eiermand' | 'ei' | 'appel';
const DIEREN: Id[] = ['koe', 'varken', 'schaap', 'kip', 'haan', 'eend', 'pony', 'ezel', 'geit', 'hond', 'kat', 'kuiken', 'mila'];
/** Height in world units at "depth 1" (feet at y = 800). */
const HOOGTE: Record<Id, number> = {
  koe: 300, varken: 230, schaap: 240, kip: 190, haan: 230, eend: 170, pony: 340, ezel: 320, geit: 260, hond: 220, kat: 210,
  kuiken: 100, mila: 380, trekker: 360, kruiwagen: 190, hooibaal: 150, gieter: 160, emmer: 140, eiermand: 140, ei: 72, appel: 74
};
/** Real recorded sounds (if present): dier-<naam>. */
const ECHT: Partial<Record<Id, string>> = { koe: 'dier-koe', varken: 'dier-varken', schaap: 'dier-schaap', kip: 'dier-kip', haan: 'dier-haan', eend: 'dier-eend', pony: 'dier-paard', ezel: 'dier-ezel', geit: 'dier-geit', hond: 'dier-hond', kat: 'dier-kat', kuiken: '-', mila: '-', trekker: '-', kruiwagen: '-' };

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

const IDLE: Partial<Record<Id, string>> = { koe: 'boerderij-graas', schaap: 'boerderij-graas', geit: 'boerderij-graas', pony: 'boerderij-graas', ezel: 'boerderij-oren', kip: 'boerderij-pik', haan: 'boerderij-pik', hond: 'boerderij-kwispel', kat: 'boerderij-knipper', varken: 'boerderij-krul', eend: 'boerderij-waggel', kuiken: 'boerderij-hop1', mila: 'boerderij-knipper' };

export function start(v: Veld) {
  let zonEl: HTMLElement | null = null;
  const wolken: { el: HTMLElement; x: number; y: number }[] = [];
  let wiekenEl: HTMLElement | null = null, wiekAnim: Animation | null = null;
  let vijverEl: HTMLElement | null = null, visEl: HTMLElement | null = null;
  let mandEieren = 0, tuin = 0, hooiTik = 0, deurOpen = false;

  const W: Wereld = maakWereld(v, {
    id: 'boerderij', breed: BREED, grond: [GROND_MIN, GROND_MAX],
    hoogte: HOOGTE, dieren: DIEREN, draait: ['trekker'], altijd: ['ei'], echt: ECHT as Record<string, string>, geluid: GELUID,
    start: START, flip: id => (id === 'kat' || id === 'ezel' ? true : Math.random() < 0.3),
    decor: DECOR, land: 'landschap', verte: 'verte', verteBreed: 4200,
    zinnen: { welkom: WELKOM, tik: TIK, sleep: SLEEP },
    idle: IDLE as Record<string, string>, idleAnim: ['boerderij-pik', 'boerderij-waggel', 'boerderij-hop1'],
    bouw, layout, tik, tikDecor, landen,
    nieuw(o, _w, valt) {
      if (o.id === 'eiermand') eierTonen(o);
      if (!valt && o.id === 'eend') checkWater(o, true);
    }
  });
  const { doe, spawn, ballon, geluid, zeg, spetters, maak, weg, val, aantal, ruim, loop, haal } = W;

  function layout(w: Wereld) {
    const plaats = w.plaats;
    if (wiekenEl) { const m = w.decor.get('molen')!, k = m.h / 760; plaats(wiekenEl, m.x + (210 - 290) * k, m.y - m.h + (200 + 290) * k, 580 * k, 580 * k); }
    if (zonEl) plaats(zonEl, 860, 380, 240, 240);
    for (const wk of wolken) plaats(wk.el, wk.x, wk.y, 260, 150);
    if (vijverEl) plaats(vijverEl, VIJVER.x - VIJVER.rx, VIJVER.y + VIJVER.ry, VIJVER.rx * 2, VIJVER.ry * 2);
  }

  async function bouw(w: Wereld) {
    // sky: sun + clouds
    const [zon, wolk] = await Promise.all([haal('zon'), haal('wolk')]);
    if (v.weg) return;
    zonEl = h('div', { class: 'wereld-decor boerderij-zon', 'data-ding': 'zon', html: zon });
    w.lucht.append(zonEl);
    [[180, 330], [1500, 300], [2300, 360], [3100, 310]].forEach(([x, y], i) => {
      const el = h('div', { class: 'wereld-decor boerderij-wolk', 'data-ding': 'wolk-' + i, html: wolk });
      el.style.animationDelay = `${-i * 3.3}s`;
      w.lucht.append(el);
      wolken.push({ el, x, y });
    });
    wiekenEl = h('div', { class: 'wereld-decor boerderij-wieken', 'data-ding': 'molen', html: await haal('wieken') });
    if (v.weg) return;
    w.laag.append(wiekenEl);
    wiekAnim = wiekenEl.animate([{ transform: 'rotate(0deg)' }, { transform: 'rotate(360deg)' }], { duration: 9000, iterations: Infinity });
    vijverEl = h('div', { class: 'wereld-decor boerderij-vijver', 'data-ding': 'vijver' });
    visEl = h('div', { class: 'boerderij-vis', html: await haal('vis') });
    if (v.weg) return;
    vijverEl.append(visEl);
    w.laag.append(vijverEl);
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
  const eierTonen = (m: Obj) => { for (let i = 1; i <= 6; i++) m.svg.querySelector<SVGElement>(`.ei-${i}`)?.style.setProperty('display', i <= mandEieren ? '' : 'none'); };

  /* ---------- tap actions ---------- */
  async function tik(o: Obj) {
    const kop = () => W.kop(o);
    const r = o.flip ? -1 : 1;
    switch (o.id as Id) {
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
  function groei() {
    const d = W.decor.get('moestuin'); if (!d || v.weg) return;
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
  async function tikDecor(id: string) {
    const wk = wolken.find(w => w.el.dataset.ding === id);
    if (wk) { regen(wk); return; }
    const d = W.decor.get(id);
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
  function regen(wk: { el: HTMLElement }) {
    if (wk.el.classList.contains('boerderij-regent')) return;
    wk.el.classList.add('boerderij-regent');
    sound.play('bubbels'); zeg(Z.regen);
    const r = wk.el.getBoundingClientRect();
    for (let i = 0; i < 4; i++) setTimeout(() => !v.weg && fx.spawn('druppels', r.left + r.width * rnd(0.2, 0.8), r.bottom, 4, 0.6), i * 300);
    setTimeout(() => wk.el.classList.remove('boerderij-regent'), 2600);
    // rain makes the garden grow when it is in view
    if (W.inBeeld(TUIN.x + TUIN.w / 2)) setTimeout(groei, 1800);
  }

  /** Special drops (after the engine has put the object down). Also called after a gallop/drive. */
  function landen(o: Obj) {
    if (o.id === 'ei') {
      const mand = W.objs.find(m => m.id === 'eiermand' && Math.abs(m.x - o.x) < 150 && Math.abs(m.y - o.y) < 120);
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
      const eter = W.objs.find(d => DIEREN.includes(d.id as Id) && d.id !== 'mila' && Math.abs(d.x - o.x) < d.w * 0.5 && o.y > d.y - d.h * W.diepte(d.y) - 40 && o.y < d.y + 60);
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
}
