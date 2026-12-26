// Living colouring page "Het bos": free play (no rounds, no end). A wide forest with animals you can drag
// and tap; the trees, the stream, the beehive, the tent and the campfire react too. Birds (owl, woodpecker)
// stay where you let go. The shared engine (scrolling, dragging, balloons, idle life) is in wereld.ts.
import './bos.css';
import type { Veld } from '../spellen';
import { sound } from '../../audio/sound';
import { h } from '../dom';
import { maakWereld, rnd, kies, type Obj, type Wereld } from './wereld';
import { WELKOM, TIK, SLEEP, GELUID, Z } from './bos-zinnen';
export { zinnen } from './bos-zinnen';

const BREED = 6000;
const GROND_MIN = 660, GROND_MAX = 945;
const BEEK = { x: 3560, y: 830, rx: 300, ry: 70 };
const DIEREN = ['hert', 'vos', 'konijn', 'eekhoorn', 'uil', 'egel', 'beer', 'das', 'specht', 'mila'];
const HOOGTE: Record<string, number> = {
  hert: 330, vos: 220, konijn: 230, eekhoorn: 210, uil: 200, egel: 140, beer: 300, das: 180, specht: 220, mila: 380, dennenappel: 72
};
const START: [string, number, number][] = [
  ['konijn', 360, 780], ['egel', 640, 925], ['mila', 1080, 700], ['hert', 1420, 760], ['eekhoorn', 2240, 800], ['uil', 2010, 330],
  ['vos', 2700, 880], ['specht', 3050, 700], ['beer', 4300, 760], ['das', 4750, 910], ['dennenappel', 5000, 880]
];
const BOMEN = ['den', 'eik', 'den-2', 'eik-2'];
const DECOR = [
  { id: 'den', svg: 'den', x: 60, y: 672, h: 600 },
  { id: 'stam', x: 700, y: 905, h: 170, z: 2 },
  { id: 'eik', svg: 'eik', x: 1760, y: 672, h: 700 },
  { id: 'paddenstoelen', x: 2560, y: 935, h: 140, z: 2 },
  { id: 'tent', x: 3960, y: 700, h: 300 },
  { id: 'kampvuur', x: 4420, y: 850, h: 160, z: 2 },
  { id: 'den-2', svg: 'den', x: 4900, y: 672, h: 520 },
  { id: 'eik-2', svg: 'eik', x: 5320, y: 672, h: 640 },
  { id: 'bijenkorf', x: 5400, y: 560, h: 170, z: 3 }
];
const IDLE: Record<string, string> = {
  hert: 'bos-graas', vos: 'wereld-kwispel', konijn: 'wereld-hop1', eekhoorn: 'wereld-kwispel', uil: 'wereld-knipper', egel: 'wereld-knipper',
  beer: 'wereld-knipper', das: 'wereld-kop', specht: 'bos-pik', mila: 'wereld-knipper'
};

export function start(v: Veld) {
  let beekEl: HTMLElement | null = null, visEl: HTMLElement | null = null;
  let tentOpen = false;

  const W: Wereld = maakWereld(v, {
    id: 'bos', breed: BREED, grond: [GROND_MIN, GROND_MAX], zweeft: ['uil', 'specht'], onderKop: true,
    hoogte: HOOGTE, dieren: DIEREN, geluid: GELUID, echt: {},
    start: START, flip: id => (id === 'beer' || id === 'das' ? true : Math.random() < 0.3),
    decor: DECOR, land: 'landschap', verte: 'verte', verteBreed: 4200,
    zinnen: { welkom: WELKOM, tik: TIK, sleep: SLEEP },
    idle: IDLE, idleAnim: ['wereld-hop1'],
    bouw, layout, tik, tikDecor, landen
  });
  const { doe, spawn, ballon, geluid, zeg, spetters, maak, weg, val, ruim, loop, haal } = W;

  async function bouw(w: Wereld) {
    beekEl = h('div', { class: 'wereld-decor bos-beek', 'data-ding': 'beek' });
    visEl = h('div', { class: 'bos-vis', html: await haal('vis') });
    if (v.weg) return;
    beekEl.append(visEl);
    w.laag.append(beekEl);
  }
  function layout(w: Wereld) {
    if (beekEl) w.plaats(beekEl, BEEK.x - BEEK.rx, BEEK.y + BEEK.ry, BEEK.rx * 2, BEEK.ry * 2);
  }

  /** Dropped in the stream: splash and climb out at the front. */
  function checkBeek(o: Obj) {
    const nx = (o.x - BEEK.x) / BEEK.rx, ny = (o.y - BEEK.y) / BEEK.ry;
    if (nx * nx + ny * ny >= 0.95) return false;
    spetters(o.x, o.y - 10, '#7fd3ff', 10);
    spawn('druppels', o.x, o.y - 40, 8);
    sound.play('bubbels'); zeg(Z.plons);
    const van = o.y;
    o.y = BEEK.y + BEEK.ry * Math.sqrt(Math.max(0, 1 - nx * nx)) + 30;
    val(o, van - 120);
    return true;
  }

  /** The squirrel runs to the nearest tree and climbs up and down it. */
  function klim(o: Obj) {
    let boom = null as null | { x: number; d: number };
    for (const id of BOMEN) {
      const d = W.decor.get(id); if (!d) continue;
      const x = d.x + d.w / 2, afstand = Math.abs(x - o.x);
      if (!boom || afstand < boom.d) boom = { x, d: afstand };
    }
    const dx = boom && boom.d < 900 ? boom.x - o.x : 0;
    if (Math.abs(dx) > 30) { o.flip = dx < 0; loop(o, dx, Math.min(1400, 300 + Math.abs(dx))); }
    setTimeout(() => { if (v.weg) return; o.bezig = true; doe(o.anim, 'bos-klim', 2400); setTimeout(() => { o.bezig = false; }, 2400); }, Math.abs(dx) > 30 ? Math.min(1400, 300 + Math.abs(dx)) + 50 : 0);
  }

  /* ---------- tap actions ---------- */
  function tik(o: Obj) {
    const r = o.flip ? -1 : 1;
    switch (o.id) {
      case 'hert': geluid(o); doe(o.anim, 'wereld-sprong', 800); setTimeout(() => !v.weg && loop(o, 200 * r, 700), 500); break;
      case 'vos': geluid(o); doe(o.svg, 'wereld-kwispel', 1300); doe(o.anim, 'wereld-hop2', 1000); break;
      case 'konijn': geluid(o); doe(o.anim, 'wereld-hop2', 1000); setTimeout(() => !v.weg && loop(o, 140 * r, 600), 950); break;
      case 'eekhoorn': geluid(o); klim(o); break;
      case 'uil': geluid(o); doe(o.svg, 'wereld-fladder', 1500); doe(o.svg, 'wereld-knipper', 700); spawn('noten', o.x, W.kop(o) + 20, 4, 0.6); break;
      case 'egel': geluid(o); doe(o.anim, 'bos-bol', 1300); setTimeout(() => !v.weg && loop(o, 180 * r, 700), 300); break;
      case 'beer': geluid(o); doe(o.anim, 'bos-staan', 1200); doe(o.svg, 'wereld-zwaai', 1600); spawn('hartjes', o.x, W.kop(o) + 40, 4, 0.6); break;
      case 'das': geluid(o); doe(o.anim, 'bos-graaf', 1200); for (let i = 0; i < 3; i++) setTimeout(() => !v.weg && spetters(o.x + r * o.w * 0.4, o.y - 10, '#a8734a', 4), i * 300); break;
      case 'specht': geluid(o); doe(o.svg, 'bos-pik', 1400); sound.play('tik'); break;
      case 'mila': geluid(o); doe(o.svg, 'wereld-zwaai', 1600); doe(o.anim, 'wereld-hop1', 700); spawn('sterren', o.x, W.kop(o) + 40, 6, 0.6); break;
      case 'dennenappel': sound.play('pop'); doe(o.anim, 'wereld-hop1', 700); break;
    }
  }

  /* ---------- scenery ---------- */
  async function tikDecor(id: string) {
    const d = W.decor.get(id);
    switch (id) {
      case 'eik': case 'eik-2':
        doe(d!.svg, 'bos-schud', 700); sound.play('tik'); zeg(Z.ritsel);
        spawn('blaadjes', d!.x + d!.w / 2, d!.y - d!.h * 0.7, 12);
        break;
      case 'den': case 'den-2': {
        doe(d!.svg, 'bos-schud', 700); sound.play('tik');
        const hangend = [...d!.svg.querySelectorAll<SVGGElement>('.kegel:not(.bos-weg)')];
        if (!hangend.length) break;
        const k = kies(hangend);
        k.classList.add('bos-weg');
        const el = k.querySelector('ellipse')!, sc = d!.h / 640;
        const kx = d!.x + Number(el.getAttribute('cx')) * sc, ky = d!.y - d!.h + Number(el.getAttribute('cy')) * sc;
        ruim('dennenappel', 4);
        const n = await maak('dennenappel', kx, rnd(GROND_MIN + 120, GROND_MAX - 40), { val: ky + 30 });
        if (n) { setTimeout(() => sound.play('plop'), 400); zeg(Z.kegel); }
        if (hangend.length === 1) setTimeout(() => d!.svg.querySelectorAll('.kegel').forEach(e => e.classList.remove('bos-weg')), 2500);
        break;
      }
      case 'stam':
        if (d!.svg.classList.contains('bos-kiek')) break;
        d!.svg.classList.add('bos-kiek'); sound.play('pop'); doe(d!.el, 'wereld-wiebel', 600);
        ballon(null, Z.kiekeboe, d!.x + 60 * d!.h / 220, d!.y - d!.h); zeg(Z.kiekeboe);
        setTimeout(() => d!.svg.classList.remove('bos-kiek'), 2000);
        break;
      case 'paddenstoelen': doe(d!.svg, 'bos-boing', 1300); sound.play('plop'); zeg(Z.boing); break;
      case 'tent':
        tentOpen = !tentOpen; d!.svg.classList.toggle('bos-open', tentOpen);
        sound.play(tentOpen ? 'cadeau' : 'tik');
        if (tentOpen) { zeg(Z.tent); spawn('hartjes', d!.x + d!.w / 2, d!.y - d!.h * 0.35, 5, 0.6); }
        break;
      case 'kampvuur':
        doe(d!.svg, 'bos-fel', 1600); sound.play('tover'); zeg(Z.warm);
        for (let i = 0; i < 3; i++) setTimeout(() => !v.weg && spawn('sterren', d!.x + d!.w / 2, d!.y - d!.h * 0.8, 4, 0.5), i * 300);
        break;
      case 'bijenkorf': {
        doe(d!.el, 'wereld-wiebel', 600); sound.play('bubbels'); zeg(Z.zoem);
        const bij = await haal('bij');
        if (v.weg) return;
        for (let i = 0; i < 4; i++) {
          const b = h('div', { class: 'bos-bij', html: bij });
          W.plaats(b, d!.x + d!.w / 2 - 25, d!.y - d!.h * 0.2, 50, 42);
          b.style.setProperty('--a', `${(i % 2 ? 1 : -1) * (120 + i * 60)}%`);
          b.style.setProperty('--b', `${(i % 2 ? -1 : 1) * (80 + i * 50)}%`);
          b.style.animationDelay = `${i * 0.15}s`;
          W.laag.append(b);
          setTimeout(() => b.remove(), 3200);
        }
        break;
      }
      case 'beek':
        sound.play('bubbels'); zeg(Z.plons);
        spetters(BEEK.x + rnd(-150, 150), BEEK.y, '#7fd3ff', 8);
        if (visEl) doe(visEl, 'bos-springt', 1200);
        break;
    }
  }

  /** Pine cone for the squirrel, honey for the bear, splash in the stream. */
  function landen(o: Obj) {
    if (o.id === 'dennenappel') {
      const eter = W.objs.find(d => (d.id === 'eekhoorn' || d.id === 'beer' || d.id === 'egel') && Math.abs(d.x - o.x) < d.w * 0.6 && o.y > d.y - d.h * W.diepte(d.y) - 40 && o.y < d.y + 60);
      if (eter) {
        weg(o);
        doe(eter.anim, 'wereld-hop1', 700);
        spawn('hartjes', eter.x, eter.y - eter.h * 0.8, 6);
        sound.play('goed'); ballon(eter, Z.mjam); zeg(Z.mjam);
        return;
      }
    }
    if (o.id === 'beer') {
      const korf = W.decor.get('bijenkorf');
      if (korf && Math.abs(o.x - (korf.x + korf.w / 2)) < 160) {
        doe(o.anim, 'bos-staan', 1200); spawn('hartjes', o.x, W.kop(o) + 40, 6);
        sound.play('goed'); ballon(o, Z.honing); zeg(Z.honing);
        return;
      }
    }
    if (!['uil', 'specht'].includes(o.id)) checkBeek(o);
  }
}
