// Living colouring page "De oceaan": free play under water (no rounds, no end). Nothing falls here: animals
// stay where you let go and drift a little; crabs, starfish, shells and the treasure chest sink to the sea floor.
// The shared engine (scrolling, dragging, balloons, idle life) is in wereld.ts.
import './oceaan.css';
import type { Veld } from '../spellen';
import { sound } from '../../audio/sound';
import { fx } from '../../engine/fx';
import { h } from '../dom';
import { maakWereld, rnd, kies, type Obj, type Wereld } from './wereld';
import { WELKOM, TIK, SLEEP, GELUID, Z } from './oceaan-zinnen';
export { zinnen } from './oceaan-zinnen';

const BREED = 6000;
const BODEM: [number, number] = [865, 945];
const VISSEN = ['vis', 'vis-blauw', 'vis-roze'];
const DIEREN = [...VISSEN, 'octopus', 'walvis', 'dolfijn', 'schildpad', 'krab', 'kwal', 'zeepaardje', 'zeester', 'haai'];
const HOOGTE: Record<string, number> = {
  vis: 150, 'vis-blauw': 140, 'vis-roze': 140, octopus: 260, walvis: 290, dolfijn: 190, schildpad: 180, krab: 160, kwal: 250,
  zeepaardje: 230, zeester: 140, haai: 210, duikboot: 220, schatkist: 160, schelp: 100
};
const START: [string, number, number][] = [
  ['duikboot', 560, 520], ['vis', 980, 420], ['zeepaardje', 1180, 760], ['krab', 1640, 930], ['schildpad', 1950, 470],
  ['vis-roze', 2250, 650], ['kwal', 2620, 450], ['schatkist', 2980, 945], ['octopus', 3330, 800], ['dolfijn', 3660, 380],
  ['vis-blauw', 3960, 640], ['zeester', 4180, 950], ['walvis', 4620, 470], ['vis', 4900, 760], ['haai', 5260, 620], ['schelp', 5560, 955]
];
const DECOR = [
  { id: 'zeewier', x: 230, y: 930, h: 420, z: 2 },
  { id: 'wrak', x: 1100, y: 950, h: 380 },
  { id: 'zeewier-2', svg: 'zeewier', x: 2080, y: 925, h: 360, z: 2 },
  { id: 'koraal', x: 2360, y: 935, h: 300 },
  { id: 'oester', x: 3550, y: 955, h: 150, z: 2 },
  { id: 'zeewier-3', svg: 'zeewier', x: 4330, y: 930, h: 450, z: 2 },
  { id: 'bellensteen', x: 4960, y: 955, h: 150, z: 2 },
  { id: 'koraal-2', svg: 'koraal', x: 5640, y: 935, h: 260 }
];

export function start(v: Veld) {
  let lichtEl: HTMLElement | null = null, bellenEl: HTMLElement | null = null;
  let kistOpen = false;
  const inKist: string[] = [];

  const W: Wereld = maakWereld(v, {
    id: 'oceaan', breed: BREED, grond: BODEM, ymin: 230, zwaartekracht: false, diepte: false, onderKop: true,
    zinkt: ['krab', 'zeester', 'schatkist', 'schelp'],
    dobber: [...VISSEN, 'octopus', 'walvis', 'dolfijn', 'schildpad', 'kwal', 'zeepaardje', 'haai', 'duikboot'],
    links: ['walvis'], draait: ['duikboot'],
    hoogte: HOOGTE, dieren: DIEREN, geluid: GELUID, echt: { 'vis-blauw': 'dier-vis', 'vis-roze': 'dier-vis' },
    start: START, decor: DECOR, land: 'landschap', verte: 'verte', verteBreed: 4200,
    zinnen: { welkom: WELKOM, tik: TIK, sleep: SLEEP },
    idle: {
      vis: zwemRond, 'vis-blauw': zwemRond, 'vis-roze': zwemRond, dolfijn: zwemRond, haai: zwemRond, schildpad: zwemRond,
      kwal: 'oceaan-pomp', octopus: 'oceaan-armen', krab: 'oceaan-knip', zeepaardje: 'wereld-hop1', zeester: 'wereld-knipper', walvis: 'wereld-knipper'
    },
    idleAnim: ['oceaan-pomp', 'wereld-hop1'],
    bouw, layout, tik, tikDecor, landen
  });
  const { doe, spawn, ballon, geluid, zeg, maak, weg, aantal, ruim, loop, haal } = W;

  async function bouw(w: Wereld) {
    lichtEl = h('div', { class: 'wereld-decor oceaan-licht', 'data-ding': 'licht', html: await haal('licht') });
    if (v.weg) return;
    w.lucht.append(lichtEl);
    bellenEl = h('div', { class: 'oceaan-bellen' }, h('i'), h('i'), h('i'), h('i'));
    w.laag.append(bellenEl);
  }
  function layout(w: Wereld) {
    if (lichtEl) w.plaats(lichtEl, 500, 860, 900 * 1.3, 760 * 1.3 * 0.75);
    const st = w.decor.get('bellensteen');
    if (bellenEl && st) w.plaats(bellenEl, st.x + st.w * 0.5 - 60, st.y - st.h * 0.62, 120, 120);
  }

  /** Swim a little way in a random direction (idle life) or forward (tap). */
  function zwem(o: Obj, dx: number, ms: number, dy = 0) {
    if (dx) o.flip = dx < 0;
    doe(o.svg, 'oceaan-zwem', ms);
    loop(o, dx, ms, dy);
  }
  function zwemRond(o: Obj) {
    const dx = (Math.random() < 0.5 ? -1 : 1) * rnd(80, 200);
    const dy = o.y < 400 ? rnd(0, 60) : o.y > 800 ? rnd(-60, 0) : rnd(-50, 50);
    zwem(o, dx, 2200, dy);
  }
  const bubbels = (o: Obj, n = 6) => spawn('belletjes', o.x + (o.flip ? -1 : 1) * o.w * 0.3, W.kop(o) + o.h * 0.3, n, 0.6);

  /* ---------- tap actions ---------- */
  function tik(o: Obj) {
    const r = o.flip ? -1 : 1;
    switch (o.id) {
      case 'vis': case 'vis-blauw': case 'vis-roze':
        geluid(o); bubbels(o); zwem(o, 260 * r, 900, rnd(-70, 70));
        break;
      case 'octopus': geluid(o); doe(o.svg, 'oceaan-armen', 1300); doe(o.anim, 'wereld-hop1', 700); spawn('hartjes', o.x, W.kop(o) + 40, 4, 0.6); break;
      case 'walvis':
        geluid(o); doe(o.svg, 'oceaan-spuit', 1500); sound.play('bubbels');
        setTimeout(() => !v.weg && spawn('druppels', o.x + r * o.w * 0.23, W.kop(o) + 10, 10, 0.8), 300);
        break;
      case 'dolfijn':
        geluid(o); doe(o.anim, 'wereld-salto', 1150); bubbels(o, 8);
        setTimeout(() => !v.weg && zwem(o, 180 * r, 700), 1100);
        break;
      case 'schildpad': geluid(o); doe(o.anim, 'wereld-waggel', 900); zwem(o, 220 * r, 2000, rnd(-40, 40)); break;
      case 'krab': {
        geluid(o); doe(o.svg, 'oceaan-knip', 1500);
        const dx = (o.x > BREED - 400 ? -1 : o.x < 400 ? 1 : Math.random() < 0.5 ? -1 : 1) * 220;
        loop(o, dx, 1200);
        break;
      }
      case 'kwal':
        geluid(o); doe(o.anim, 'oceaan-pomp', 1500); doe(o.svg, 'oceaan-gloei', 1600);
        loop(o, rnd(-60, 60), 1500, o.y > 420 ? -180 : 120);
        break;
      case 'zeepaardje': geluid(o); doe(o.anim, 'wereld-hop2', 1000); bubbels(o, 4); break;
      case 'zeester': geluid(o); doe(o.anim, 'wereld-tol', 1250); spawn('sterren', o.x, o.y - o.h * 0.5, 8, 0.6); sound.play('glitter'); break;
      case 'haai':
        geluid(o); doe(o.svg, 'oceaan-lach', 1800); spawn('hartjes', o.x + r * o.w * 0.3, W.kop(o) + 30, 5, 0.6);
        setTimeout(() => !v.weg && zwem(o, 240 * r, 1000), 800);
        break;
      case 'duikboot': {
        geluid(o); doe(o.svg, 'oceaan-draai', 2000); doe(o.anim, 'wereld-tril', 1700);
        for (let i = 0; i < 4; i++) setTimeout(() => !v.weg && spawn('belletjes', o.x - r * o.w * 0.45, o.y - o.h * 0.4, 3, 0.6), i * 350);
        loop(o, 360 * r, 1700);
        break;
      }
      case 'schatkist':
        kistOpen = !kistOpen;
        o.svg.classList.toggle('oceaan-open', kistOpen);
        sound.play(kistOpen ? 'cadeau' : 'tik');
        if (kistOpen) {
          spawn('sterren', o.x, o.y - o.h, 10, 0.7); ballon(o, Z.schat); zeg(Z.schat);
          // what was put in comes out again
          inKist.splice(0).forEach((id, i) => setTimeout(async () => {
            if (v.weg) return;
            const n = await maak(id, Math.max(150, Math.min(BREED - 150, o.x + (i % 2 ? 1 : -1) * rnd(110, 180))), rnd(BODEM[0] + 20, BODEM[1]), { val: o.y - 220 });
            if (n) doe(n.anim, 'wereld-pop', 500);
          }, 300 + i * 250));
        }
        break;
      case 'schelp': sound.play('pop'); doe(o.anim, 'wereld-hop1', 700); ballon(o, Z.schelp); zeg(Z.schelp); break;
    }
  }

  /* ---------- scenery ---------- */
  function tikDecor(id: string) {
    const d = W.decor.get(id);
    switch (id) {
      case 'wrak':
        doe(d!.el, 'wereld-wiebel', 600); doe(d!.svg, 'oceaan-uit', 1600); sound.play('bubbels');
        setTimeout(async () => {
          if (v.weg) return;
          const soort = kies(VISSEN);
          if (aantal(soort) >= 3) ruim(soort, 3);
          const k = d!.h / 440;
          const n = await maak(soort, d!.x + 300 * k + 120, d!.y - d!.h + 300 * k + 50, { flip: false });
          if (n) { doe(n.anim, 'wereld-pop', 500); geluid(n); }
        }, 1100);
        zeg(Z.visje);
        break;
      case 'koraal': case 'koraal-2':
        d!.svg.classList.add('oceaan-kiek'); sound.play('pop'); ballon(null, Z.kiekeboe, d!.x + d!.w / 2, d!.y - d!.h + 20); zeg(Z.kiekeboe);
        setTimeout(() => d!.svg.classList.remove('oceaan-kiek'), 2000);
        break;
      case 'zeewier': case 'zeewier-2': case 'zeewier-3':
        doe(d!.svg, 'oceaan-snel', 1500); sound.play('tik'); zeg(Z.wiebel);
        spawn('belletjes', d!.x + d!.w / 2, d!.y - d!.h * 0.6, 5, 0.6);
        break;
      case 'oester':
        if (d!.svg.classList.contains('oceaan-open')) break;
        d!.svg.classList.add('oceaan-open'); sound.play('cadeau'); zeg(Z.parel);
        setTimeout(() => !v.weg && spawn('sterren', d!.x + d!.w / 2, d!.y - d!.h * 0.3, 8, 0.6), 300);
        setTimeout(() => d!.svg.classList.remove('oceaan-open'), 2600);
        break;
      case 'bellensteen': {
        sound.play('bubbels'); zeg(Z.bellen); doe(d!.el, 'wereld-wiebel', 600);
        bellenEl?.classList.add('oceaan-veel'); setTimeout(() => bellenEl?.classList.remove('oceaan-veel'), 2400);
        const mx = d!.x + d!.w / 2;
        for (let i = 0; i < 4; i++) setTimeout(() => !v.weg && spawn('belletjes', mx + rnd(-30, 30), d!.y - d!.h * 0.6, 4, 0.8), i * 250);
        // whoever floats above the rock is lifted up by the bubbles
        for (const o of W.objs) if (!o.bezig && Math.abs(o.x - mx) < 180 && o.y < d!.y - 40 && !['krab', 'zeester', 'schatkist', 'schelp'].includes(o.id)) loop(o, 0, 1400, -220);
        break;
      }
      case 'licht': {
        sound.play('glitter'); zeg(Z.licht);
        if (lichtEl) { doe(lichtEl, 'oceaan-glans', 1700); const rr = lichtEl.getBoundingClientRect(); fx.spawn('sterren', rr.left + rr.width * 0.5, rr.top + rr.height * 0.4, 10, 0.7); }
        break;
      }
    }
  }

  /** Shell or starfish dropped onto the open treasure chest: in it goes. */
  function landen(o: Obj) {
    if (o.id !== 'schelp' && o.id !== 'zeester') return;
    const kist = W.objs.find(k => k.id === 'schatkist' && Math.abs(k.x - o.x) < 130 && Math.abs(k.y - o.y) < 140);
    if (!kist || !kistOpen) return;
    weg(o);
    inKist.push(o.id);
    doe(kist.anim, 'wereld-hop1', 700);
    sound.play('glitter'); spawn('sterren', kist.x, kist.y - kist.h, 8, 0.6);
    ballon(kist, Z.kist); zeg(Z.kist);
  }
}
