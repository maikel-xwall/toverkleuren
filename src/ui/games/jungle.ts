// Living colouring page "De jungle": free play (no rounds, no end). Jungle animals to drag and tap; the
// waterfall, banana trees, vines, flower, bushes and river react too. Bananas fall from the trees and can be
// fed to the monkey, the elephant or the gorilla. The crocodile and the frog swim in the river; the birds
// stay where you let go. The shared engine (scrolling, dragging, balloons, idle life) is in wereld.ts.
import './jungle.css';
import type { Veld } from '../spellen';
import { sound } from '../../audio/sound';
import { h } from '../dom';
import { maakWereld, rnd, kies, type Obj, type Wereld } from './wereld';
import { WELKOM, TIK, SLEEP, GELUID, Z } from './jungle-zinnen';
export { zinnen } from './jungle-zinnen';

const BREED = 6000;
const GROND_MIN = 660, GROND_MAX = 945;
const RIVIER = { x: 2700, y: 830, rx: 430, ry: 85 };
const ZWEMMERS = ['krokodil', 'kikker'];
const DIEREN = ['aap', 'papegaai', 'olifant', 'leeuw', 'tijger', 'giraf', 'krokodil', 'slang', 'toekan', 'kikker', 'gorilla', 'mila'];
const ETERS = ['aap', 'olifant', 'gorilla'];
const HOOGTE: Record<string, number> = {
  aap: 320, papegaai: 220, olifant: 330, leeuw: 290, tijger: 290, giraf: 470, krokodil: 150, slang: 190, toekan: 210, kikker: 115,
  gorilla: 300, mila: 380, banaan: 70
};
const START: [string, number, number][] = [
  ['mila', 560, 720], ['kikker', 900, 915], ['olifant', 1180, 860], ['papegaai', 1520, 470], ['banaan', 1640, 900], ['aap', 2040, 700],
  ['krokodil', 2720, 845], ['slang', 3260, 905], ['leeuw', 3820, 760], ['toekan', 4480, 470], ['giraf', 4760, 730],
  ['tijger', 5260, 820], ['gorilla', 5720, 770]
];
const DECOR = [
  { id: 'waterval', x: 60, y: 700, h: 560 },
  { id: 'bosje', x: 740, y: 905, h: 150, z: 2 },
  { id: 'bananenboom', svg: 'bananenboom', x: 1260, y: 690, h: 600 },
  { id: 'lianen', svg: 'lianen', x: 1900, y: 430, h: 430 },
  { id: 'bloem', x: 3500, y: 915, h: 230, z: 2 },
  { id: 'bananenboom-2', svg: 'bananenboom', x: 4300, y: 690, h: 560 },
  { id: 'lianen-2', svg: 'lianen', x: 4960, y: 400, h: 400 },
  { id: 'bosje-2', svg: 'bosje', x: 5480, y: 915, h: 140, z: 2 }
];
const IDLE: Record<string, string> = {
  aap: 'jungle-schommel', olifant: 'jungle-oren', leeuw: 'wereld-knipper', tijger: 'wereld-kwispel', giraf: 'wereld-knipper', krokodil: 'jungle-hap',
  slang: 'jungle-sis', papegaai: 'wereld-fladder', toekan: 'jungle-snavel', kikker: 'wereld-knipper', gorilla: 'wereld-knipper', mila: 'wereld-knipper'
};

export function start(v: Veld) {
  let rivierEl: HTMLElement | null = null;
  let praat = 0;

  const W: Wereld = maakWereld(v, {
    id: 'jungle', breed: BREED, grond: [GROND_MIN, GROND_MAX], zweeft: ['papegaai', 'toekan'], onderKop: true,
    hoogte: HOOGTE, dieren: DIEREN, geluid: GELUID, echt: {},
    start: START, flip: id => (id === 'tijger' || id === 'gorilla' ? true : Math.random() < 0.3),
    decor: DECOR, land: 'landschap', verte: 'verte', verteBreed: 4200,
    zinnen: { welkom: WELKOM, tik: TIK, sleep: SLEEP },
    idle: IDLE, idleAnim: [],
    bouw, layout, tik, tikDecor, landen,
    nieuw(o, _w, valt) { if (!valt && ZWEMMERS.includes(o.id)) checkRivier(o, true); }
  });
  const { doe, spawn, ballon, geluid, zeg, spetters, maak, weg, val, aantal, ruim, loop } = W;

  async function bouw(w: Wereld) {
    rivierEl = h('div', { class: 'wereld-decor jungle-rivier', 'data-ding': 'rivier' });
    w.laag.append(rivierEl);
  }
  function layout(w: Wereld) {
    if (rivierEl) w.plaats(rivierEl, RIVIER.x - RIVIER.rx, RIVIER.y + RIVIER.ry, RIVIER.rx * 2, RIVIER.ry * 2);
  }

  /** Crocodile and frog swim in the river; anyone else splashes and climbs out. */
  function checkRivier(o: Obj, stil = false) {
    const nx = (o.x - RIVIER.x) / RIVIER.rx, ny = (o.y - RIVIER.y) / RIVIER.ry;
    const inWater = nx * nx + ny * ny < 0.95;
    if (ZWEMMERS.includes(o.id)) {
      o.zwemt = inWater;
      o.el.classList.toggle('jungle-zwemt', inWater);
      if (inWater && !stil) { spetters(o.x, o.y - 10, '#7fd3ff'); sound.play('bubbels'); }
      return;
    }
    if (!inWater || stil || ['papegaai', 'toekan'].includes(o.id)) return;
    spetters(o.x, o.y - 10, '#7fd3ff', 10);
    spawn('druppels', o.x, o.y - 40, 8);
    sound.play('bubbels'); zeg(Z.plons);
    const van = o.y;
    o.y = RIVIER.y + RIVIER.ry * Math.sqrt(Math.max(0, 1 - nx * nx)) + 30;
    val(o, van - 120);
  }

  /* ---------- tap actions ---------- */
  function tik(o: Obj) {
    const r = o.flip ? -1 : 1;
    switch (o.id) {
      case 'aap': geluid(o); doe(o.svg, 'jungle-slinger', 1800); spawn('hartjes', o.x, W.kop(o) + 80, 4, 0.6); break;
      case 'papegaai': {
        const zin = praat++ % 2 ? Z.praten : GELUID.papegaai;
        ballon(o, zin); void v.zeg(zin);
        doe(o.svg, 'wereld-fladder', 1500); doe(o.anim, 'wereld-hop1', 700);
        setTimeout(() => !v.weg && loop(o, 220 * r, 1000, rnd(-70, 30)), 500);
        break;
      }
      case 'olifant':
        geluid(o); doe(o.svg, 'jungle-spuit', 1500);
        setTimeout(() => { if (v.weg) return; spawn('druppels', o.x + r * o.w * 0.05, W.kop(o) + 20, 12, 0.8); spetters(o.x + r * o.w * 0.1, W.kop(o) + 40, '#7fd3ff', 6); sound.play('bubbels'); }, 450);
        break;
      case 'leeuw': geluid(o); doe(o.svg, 'jungle-brul', 1000); doe(o.anim, 'wereld-hop1', 700); break;
      case 'tijger': geluid(o); doe(o.anim, 'wereld-rek', 1400); doe(o.svg, 'wereld-kwispel', 1300); break;
      case 'giraf': geluid(o); doe(o.svg, 'jungle-nek', 1700); setTimeout(() => !v.weg && spawn('blaadjes', o.x + r * o.w * 0.3, W.kop(o) + 40, 8, 0.6), 500); break;
      case 'krokodil': geluid(o); doe(o.svg, 'jungle-hap', 1500); if (o.zwemt) spetters(o.x, o.y - 10, '#7fd3ff', 5); break;
      case 'slang': geluid(o); doe(o.svg, 'jungle-sis', 1300); doe(o.anim, 'jungle-kronkel', 1500); break;
      case 'toekan': geluid(o); doe(o.svg, 'wereld-fladder', 1500); doe(o.svg, 'jungle-snavel', 1300); spawn('noten', o.x, W.kop(o) + 20, 4, 0.6); break;
      case 'kikker':
        geluid(o); doe(o.anim, 'wereld-sprong', 800);
        setTimeout(() => !v.weg && loop(o, 160 * r, 600), 350);
        break;
      case 'gorilla': geluid(o); doe(o.svg, 'jungle-trommel', 1900); doe(o.anim, 'wereld-schud', 600); break;
      case 'mila': geluid(o); doe(o.svg, 'wereld-zwaai', 1600); doe(o.anim, 'wereld-hop1', 700); spawn('sterren', o.x, W.kop(o) + 40, 6, 0.6); break;
      case 'banaan': sound.play('pop'); doe(o.anim, 'wereld-hop1', 700); break;
    }
  }

  /* ---------- scenery ---------- */
  async function tikDecor(id: string) {
    const d = W.decor.get(id);
    switch (id) {
      case 'waterval':
        sound.play('bubbels'); spetters(d!.x + d!.w / 2 + rnd(-80, 80), d!.y - 20, '#7fd3ff', 9);
        if (!d!.svg.classList.contains('jungle-boog')) {
          d!.svg.classList.add('jungle-boog'); sound.play('wauw'); zeg(Z.regenboog);
          setTimeout(() => d!.svg.classList.remove('jungle-boog'), 4000);
        } else zeg(Z.plons);
        break;
      case 'bananenboom': case 'bananenboom-2': {
        doe(d!.svg, 'jungle-schud', 700); sound.play('tik');
        const hangend = [...d!.svg.querySelectorAll<SVGGElement>('.b:not(.jungle-weg)')];
        if (!hangend.length) break;
        const b = kies(hangend);
        b.classList.add('jungle-weg');
        const sc = d!.h / 640, bb = b.getBBox();
        const bx = d!.x + (bb.x + bb.width / 2) * sc, by = d!.y - d!.h + (bb.y + bb.height) * sc;
        ruim('banaan', 4);
        const n = await maak('banaan', bx, rnd(GROND_MIN + 120, GROND_MAX - 40), { val: by + 20 });
        if (n) { setTimeout(() => sound.play('plop'), 400); zeg(Z.banaan); }
        if (hangend.length === 1) setTimeout(() => d!.svg.querySelectorAll('.b').forEach(e => e.classList.remove('jungle-weg')), 2500);
        break;
      }
      case 'lianen': case 'lianen-2': doe(d!.svg, 'jungle-zwaai', 1800); sound.play('tik'); zeg(Z.slinger); spawn('blaadjes', d!.x + d!.w / 2, d!.y - 60, 6, 0.6); break;
      case 'bloem':
        if (d!.svg.classList.contains('jungle-open')) break;
        d!.svg.classList.add('jungle-open'); sound.play('tover'); zeg(Z.vlinder);
        setTimeout(() => d!.svg.classList.remove('jungle-open'), 2300);
        break;
      case 'bosje': case 'bosje-2': {
        doe(d!.svg, 'jungle-schud', 700); sound.play('tik'); zeg(Z.ritsel);
        spawn('blaadjes', d!.x + d!.w / 2, d!.y - d!.h * 0.7, 8, 0.6);
        if (aantal('kikker') < 3) {
          const k = await maak('kikker', d!.x + d!.w / 2 + rnd(-60, 60), Math.min(GROND_MAX, d!.y + 20), { val: d!.y - d!.h - 60, flip: Math.random() < 0.5 });
          if (k) setTimeout(() => !v.weg && geluid(k), 500);
        }
        break;
      }
      case 'rivier': {
        sound.play('bubbels'); zeg(Z.plons);
        spetters(RIVIER.x + rnd(-200, 200), RIVIER.y, '#7fd3ff', 8);
        const kroko = W.objs.find(o => o.id === 'krokodil' && o.zwemt);
        if (kroko) doe(kroko.svg, 'jungle-hap', 1500);
        break;
      }
    }
  }

  /** Bananas for the monkey, the elephant and the gorilla; splash in the river. */
  function landen(o: Obj) {
    if (o.id === 'banaan') {
      const eter = W.objs.find(d => ETERS.includes(d.id) && Math.abs(d.x - o.x) < d.w * 0.6 && o.y > d.y - d.h * W.diepte(d.y) - 40 && o.y < d.y + 60);
      if (eter) {
        weg(o);
        doe(eter.anim, 'wereld-hop1', 700);
        spawn('hartjes', eter.x, eter.y - eter.h * 0.8, 6);
        sound.play('goed'); ballon(eter, Z.mjam); zeg(Z.mjam);
        return;
      }
    }
    checkRivier(o);
  }
}
