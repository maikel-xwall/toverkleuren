// Living colouring page "De ruimte": free play in space (no rounds, no end). Weightless: everything floats
// where you let go; only the rocket, the moon rover and the little alien stand on the moon ground.
// The shared engine (scrolling, dragging, balloons, idle life) is in wereld.ts.
import './ruimte.css';
import type { Veld } from '../spellen';
import { sound } from '../../audio/sound';
import { fx } from '../../engine/fx';
import { h } from '../dom';
import { maakWereld, rnd, type Obj, type Wereld } from './wereld';
import { WELKOM, TIK, SLEEP, GELUID, Z } from './ruimte-zinnen';
export { zinnen } from './ruimte-zinnen';

const BREED = 6000;
const GROND: [number, number] = [885, 950];
const HOOGTE: Record<string, number> = {
  raket: 380, astronaut: 290, ufo: 210, alien: 200, satelliet: 190, rover: 190, meteoriet: 150, 'meteoriet-2': 125, planeetje: 190, ster: 145
};
const START: [string, number, number][] = [
  ['astronaut', 640, 560], ['ster', 980, 420], ['raket', 1500, 905], ['meteoriet', 1880, 470], ['alien', 2320, 915],
  ['ufo', 2760, 430], ['planeetje', 3260, 620], ['satelliet', 3820, 420], ['rover', 4300, 925], ['meteoriet-2', 4720, 640],
  ['ster', 5160, 470], ['astronaut', 5700, 600]
];
const DECOR = [
  { id: 'zon', x: 40, y: 470, h: 260 },
  { id: 'aarde', x: 1080, y: 560, h: 270 },
  { id: 'krater', x: 2000, y: 945, h: 120, z: 2 },
  { id: 'maan', x: 2420, y: 560, h: 330 },
  { id: 'vlag', x: 3120, y: 925, h: 260, z: 2 },
  { id: 'saturnus', x: 3460, y: 560, h: 220 },
  { id: 'sterren', x: 4620, y: 470, h: 200 },
  { id: 'basis', x: 5300, y: 935, h: 250, z: 2 }
];
const STAAN = ['raket', 'rover', 'alien'];

export function start(v: Veld) {
  let komeetEl: HTMLElement | null = null;
  let maanWakker = false, lichtAan = false;

  const W: Wereld = maakWereld(v, {
    id: 'ruimte', breed: BREED, grond: GROND, ymin: 150, zwaartekracht: false, diepte: false, onderKop: true,
    zinkt: STAAN,
    dobber: ['astronaut', 'ufo', 'satelliet', 'meteoriet', 'meteoriet-2', 'planeetje', 'ster'],
    draait: ['rover', 'ufo', 'raket'],
    hoogte: HOOGTE, dieren: ['astronaut', 'alien', 'ufo', 'raket'], geluid: GELUID, echt: {},
    start: START, decor: DECOR, land: 'landschap', verte: 'verte', verteBreed: 4200, parallax: [0.3, 0.1],
    zinnen: { welkom: WELKOM, tik: TIK, sleep: SLEEP },
    idle: { ster: 'ruimte-twinkel', alien: 'wereld-knipper', astronaut: 'wereld-zwaai', satelliet: 'wereld-tol', planeetje: 'wereld-tol' },
    idleAnim: ['ruimte-twinkel', 'wereld-tol'],
    bouw, layout, tik, tikDecor, landen
  });
  const { doe, spawn, ballon, geluid, zeg, maak, weg, loop, haal } = W;

  async function bouw(w: Wereld) {
    komeetEl = h('div', { class: 'wereld-decor ruimte-komeet', 'data-ding': 'komeet', html: await haal('komeet') });
    if (v.weg) return;
    w.lucht.append(komeetEl);
    // the moon snores now and then
    const snurk = () => {
      if (v.weg) return;
      const m = W.decor.get('maan');
      if (m && !maanWakker && !document.hidden && W.inBeeld(m.x + m.w / 2)) spawn('zzz', m.x + m.w * 0.75, m.y - m.h * 0.75, 2, 0.7);
      setTimeout(snurk, rnd(3500, 5500));
    };
    setTimeout(snurk, 2500);
  }
  function layout(w: Wereld) {
    if (komeetEl) w.plaats(komeetEl, 520, 430, 260, 101);
  }

  /** Rocket flies up out of the picture and comes back down. */
  function lanceer(o: Obj, metAstronaut = false) {
    if (o.bezig) return;
    o.bezig = true;
    const s = W.s;
    const basis = o.el.style.transform;
    const hoog = basis.replace(/translate3d\(([^,]+), ([-\d.]+)px/, (_, x, y) => `translate3d(${x}, ${+y - 1300 * s}px`);
    const trillen = basis.replace(/translate3d\(([-\d.]+)px/, (_, x) => `translate3d(${+x + 3 * s}px`);
    o.svg.classList.add('ruimte-vlam');
    sound.play('tover');
    for (let i = 0; i < 5; i++) setTimeout(() => !v.weg && spawn('wolkjes', o.x, o.y - 10, 3, 0.8), i * 160);
    const a = o.el.animate([
      { transform: basis }, { transform: trillen, offset: 0.08 }, { transform: basis, offset: 0.16 }, { transform: trillen, offset: 0.22 },
      { transform: basis, offset: 0.28, easing: 'cubic-bezier(.5,0,1,1)' }, { transform: hoog, offset: 0.55 },
      { transform: hoog, offset: 0.62, easing: 'cubic-bezier(0,0,.3,1)' }, { transform: basis }
    ], { duration: 4200 });
    setTimeout(() => !v.weg && fx.spawn('sterren', ...W.scherm(o.x, 200), 10, 0.7), 2300);
    a.onfinish = async () => {
      o.bezig = false;
      o.svg.classList.remove('ruimte-vlam');
      doe(o.anim, 'wereld-plof', 420); sound.play('plop');
      if (metAstronaut && !v.weg) {
        const n = await maak('astronaut', Math.min(BREED - 150, o.x + 190), o.y - 40, { flip: true });
        if (n) { doe(n.anim, 'wereld-pop', 500); doe(n.svg, 'wereld-zwaai', 1600); geluid(n); }
      }
    };
  }

  /* ---------- tap actions ---------- */
  function tik(o: Obj) {
    const r = o.flip ? -1 : 1;
    switch (o.id) {
      case 'raket': geluid(o); lanceer(o); break;
      case 'astronaut': geluid(o); doe(o.svg, 'wereld-zwaai', 1600); doe(o.anim, 'ruimte-zweef', 2400); spawn('sterren', o.x, W.kop(o) + 30, 5, 0.6); break;
      case 'ufo':
        geluid(o); doe(o.svg, 'ruimte-beam', 1800); doe(o.anim, 'wereld-tril', 1700);
        setTimeout(() => !v.weg && loop(o, 280 * r, 1100, rnd(-60, 60)), 700);
        break;
      case 'alien': geluid(o); doe(o.svg, 'wereld-zwaai', 1600); doe(o.svg, 'ruimte-blij', 1200); doe(o.anim, 'wereld-hop2', 1000); spawn('hartjes', o.x, W.kop(o) + 30, 4, 0.6); break;
      case 'satelliet': geluid(o); doe(o.anim, 'wereld-tol', 1250); spawn('noten', o.x, W.kop(o) + 20, 4, 0.6); break;
      case 'rover': geluid(o); doe(o.svg, 'ruimte-rijdt', 1700); doe(o.anim, 'wereld-tril', 1700); loop(o, 340 * r, 1600); break;
      case 'meteoriet': case 'meteoriet-2':
        geluid(o); doe(o.anim, 'wereld-tol', 1250); spawn('wolkjes', o.x, o.y - o.h * 0.5, 4, 0.6);
        loop(o, rnd(-200, 200), 1300, rnd(-100, 100));
        break;
      case 'planeetje': geluid(o); doe(o.anim, 'wereld-tol', 1250); sound.play('glitter'); break;
      case 'ster': geluid(o); doe(o.anim, 'ruimte-twinkel', 950); spawn('sterren', o.x, o.y - o.h * 0.5, 8, 0.6); sound.play('glitter'); break;
    }
  }

  /* ---------- scenery ---------- */
  function tikDecor(id: string) {
    const d = W.decor.get(id);
    switch (id) {
      case 'zon':
        d!.svg.classList.add('ruimte-lacht'); doe(d!.el, 'wereld-hop1', 700); sound.play('glitter'); zeg(Z.zon);
        spawn('sterren', d!.x + d!.w / 2, d!.y - d!.h / 2, 10, 0.7);
        setTimeout(() => d!.svg.classList.remove('ruimte-lacht'), 2500);
        break;
      case 'aarde': doe(d!.svg, 'ruimte-draai', 1500); sound.play('tover'); zeg(Z.aarde); spawn('hartjes', d!.x + d!.w / 2, d!.y - d!.h, 5, 0.7); break;
      case 'maan':
        if (maanWakker) { sound.play('tik'); doe(d!.el, 'wereld-wiebel', 600); break; }
        maanWakker = true;
        d!.svg.classList.add('ruimte-wakker'); doe(d!.el, 'wereld-hop1', 700); sound.play('glitter'); zeg(Z.maan);
        setTimeout(() => {
          if (v.weg) return;
          maanWakker = false; d!.svg.classList.remove('ruimte-wakker');
          spawn('zzz', d!.x + d!.w * 0.75, d!.y - d!.h * 0.75, 3, 0.7); zeg(Z.slaap);
        }, 3200);
        break;
      case 'saturnus': doe(d!.svg, 'ruimte-kantel', 1600); sound.play('tover'); zeg(Z.ring); break;
      case 'sterren': doe(d!.svg, 'ruimte-fonkel', 1700); sound.play('glitter'); zeg(Z.sterren); spawn('sterren', d!.x + d!.w / 2, d!.y - d!.h / 2, 12, 0.7); break;
      case 'krater':
        if (d!.svg.classList.contains('ruimte-kiek')) break;
        d!.svg.classList.add('ruimte-kiek'); sound.play('pop'); ballon(null, Z.kiekeboe, d!.x + d!.w / 2, d!.y - d!.h); zeg(Z.kiekeboe);
        setTimeout(() => d!.svg.classList.remove('ruimte-kiek'), 2200);
        break;
      case 'vlag': doe(d!.svg, 'ruimte-wapper', 1500); sound.play('wauw'); zeg(Z.vlag); spawn('confetti', d!.x + d!.w * 0.5, d!.y - d!.h * 0.8, 14, 0.7); break;
      case 'basis':
        lichtAan = !lichtAan; d!.svg.classList.toggle('ruimte-licht', lichtAan);
        sound.play(lichtAan ? 'tover' : 'tik'); if (lichtAan) zeg(Z.lichtjes);
        doe(d!.el, 'wereld-wiebel', 600);
        break;
      case 'komeet':
        if (!komeetEl || komeetEl.classList.contains('ruimte-vliegt')) break;
        doe(komeetEl, 'ruimte-vliegt', 2200); sound.play('tover'); zeg(Z.komeet);
        break;
    }
  }

  /** Astronaut dropped onto the rocket: in it goes, and off they fly. */
  function landen(o: Obj) {
    if (o.id !== 'astronaut') return;
    const raket = W.objs.find(k => k.id === 'raket' && !k.bezig && Math.abs(k.x - o.x) < k.w * 0.6 && o.y > k.y - k.h - 40 && o.y < k.y + 40);
    if (!raket) return;
    weg(o);
    ballon(raket, Z.instappen); zeg(Z.instappen); sound.play('cadeau');
    setTimeout(() => !v.weg && lanceer(raket, true), 1400);
  }
}
