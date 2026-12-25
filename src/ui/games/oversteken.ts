// Game "Mila steekt over": help Mila cross the road safely, one hop per tap.
// Seen from above. Landscape: Mila walks left → right and the cars drive up/down.
// Portrait: Mila walks bottom → top and the cars drive left/right.
// Never an accident: a car that comes too close stops just in time ("toet toet!") and Mila hops back.
import './oversteken.css';
import type { Veld } from '../spellen';
import { RONDES, schud } from '../spellen';
import { h, wait } from '../dom';
import { sound } from '../../audio/sound';
import { fx } from '../../engine/fx';
import { DOELEN, DRUK, GROEN, KIJK, LICHT, OEI, ROOD, START, TIK, VERDER, WACHT_AUTO, ZEBRA } from './oversteken-zinnen';
export { zinnen } from './oversteken-zinnen';

/** Round set-up: number of lanes, cars per lane, time (s) a car needs to cross the screen. */
const RONDE_OPZET = [
  { banen: 1, autos: 1, tijd: 5.2, zebra: false, licht: false },
  { banen: 2, autos: 1, tijd: 5.0, zebra: false, licht: false },
  { banen: 2, autos: 2, tijd: 4.8, zebra: true, licht: false },
  { banen: 3, autos: 1, tijd: 4.6, zebra: true, licht: true },
  { banen: 4, autos: 1, tijd: 4.6, zebra: false, licht: false }
];
const KLEUREN = ['#ff5a5a', '#4aa8ff', '#ffd23f', '#2fbf62', '#a66bff', '#ff8a3d'];
const HOP = 380; // ms

function autoSvg(kleur: string) {
  // top view, front (headlights) at the top
  return `<svg viewBox="0 0 100 156" aria-hidden="true"><g stroke="#2b2233" stroke-width="5" stroke-linejoin="round">
    <rect x="1" y="24" width="16" height="30" rx="6" fill="#2b2233"/><rect x="83" y="24" width="16" height="30" rx="6" fill="#2b2233"/>
    <rect x="1" y="104" width="16" height="30" rx="6" fill="#2b2233"/><rect x="83" y="104" width="16" height="30" rx="6" fill="#2b2233"/>
    <rect x="10" y="5" width="80" height="146" rx="30" fill="${kleur}"/>
    <path d="M22 54 Q50 42 78 54 L73 72 Q50 66 27 72 Z" fill="#bfe6ff"/>
    <rect x="25" y="74" width="50" height="38" rx="10" fill="${kleur}"/>
    <path d="M27 116 Q50 120 73 116 L76 130 Q50 136 24 130 Z" fill="#bfe6ff"/>
    <circle cx="27" cy="16" r="7" fill="#ffe27a" stroke-width="4"/><circle cx="73" cy="16" r="7" fill="#ffe27a" stroke-width="4"/>
    </g><rect x="31" y="80" width="14" height="6" rx="3" fill="#fff" opacity=".55"/></svg>`;
}
const VOETJES = `<svg viewBox="0 0 100 100" aria-hidden="true"><g fill="#fff" stroke="#2b2233" stroke-width="4">
  <ellipse cx="34" cy="62" rx="13" ry="20"/><circle cx="25" cy="34" r="4.5"/><circle cx="33" cy="31" r="4.5"/><circle cx="41" cy="33" r="4.5"/>
  <ellipse cx="66" cy="44" rx="13" ry="20"/><circle cx="57" cy="16" r="4.5"/><circle cx="65" cy="13" r="4.5"/><circle cx="73" cy="15" r="4.5"/></g></svg>`;

/** A short friendly double horn ("toet toet"). */
let ac: AudioContext | null = null;
function toeter() {
  try {
    ac ??= new AudioContext();
    if (ac.state === 'suspended') void ac.resume();
    const t0 = ac.currentTime + 0.02;
    for (const t of [t0, t0 + 0.26]) {
      const g = ac.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.12, t + 0.02);
      g.gain.setValueAtTime(0.12, t + 0.16);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.2);
      g.connect(ac.destination);
      for (const f of [392, 494]) {
        const o = ac.createOscillator();
        o.type = 'square'; o.frequency.value = f;
        const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1400;
        o.connect(lp).connect(g); o.start(t); o.stop(t + 0.22);
      }
    }
  } catch { /* no audio: fine */ }
}

interface Auto { el: HTMLElement; baan: number; dir: 1 | -1; u: number; wacht: number; toet: HTMLElement }

export function start(v: Veld) {
  const doelen = schud(DOELEN);
  let ronde = 0;

  const volgende = () => {
    if (v.weg) return;
    if (ronde >= RONDES) { v.einde('oversteken', () => start(v)); return; }
    v.ronde(ronde);
    speelRonde(v, ronde, doelen[ronde], () => { ronde++; volgende(); });
  };
  volgende();
}

function speelRonde(v: Veld, nr: number, doel: typeof DOELEN[number], klaar: () => void) {
  const opzet = RONDE_OPZET[nr];
  const N = opzet.banen + 2; // cell 0 = pavement, 1..banen = lanes, last = goal side
  const wereld = h('div', { class: 'oversteken-wereld' });
  const stoep = h('div', { class: 'oversteken-stoep' });
  const overkant = h('div', { class: 'oversteken-overkant' });
  const weg = h('div', { class: 'oversteken-weg' });
  const strepen: HTMLElement[] = [];
  for (let i = 1; i < opzet.banen; i++) { const s = h('div', { class: 'oversteken-streep' }); strepen.push(s); weg.append(s); }
  const zebra = h('div', { class: 'oversteken-zebra' });
  if (opzet.zebra) weg.append(zebra);
  const doelEl = h('img', { class: 'oversteken-doel', src: doel.src, alt: '', draggable: 'false' });
  const voetjes = h('div', { class: 'oversteken-voetjes', html: VOETJES });
  const milaImg = h('img', { class: 'oversteken-mila-img', src: 'spel/oversteken/mila.svg', alt: 'Mila', draggable: 'false' });
  const mila = h('div', { class: 'oversteken-mila' }, milaImg);
  const licht = h('div', { class: 'oversteken-licht rood' }, h('i', { class: 'oversteken-lamp-rood' }), h('i', { class: 'oversteken-lamp-groen' }));
  const autoLaag = h('div', { class: 'oversteken-autos' });
  wereld.append(stoep, weg, overkant, doelEl, voetjes, autoLaag, mila);
  if (opzet.licht) wereld.append(licht);
  v.veld.replaceChildren(wereld);

  // ---- state ----
  let cel = 0;            // Mila's cell
  let hopt = false;       // hop animation running
  let bezig = false;      // a little scene is running (horn, praise): no input
  let groen = !opzet.licht;
  let roodTijd = 0;       // seconds the light has been red while Mila waits
  let stilSinds = performance.now();
  let stopBaan = -1;      // lane where the cars wait for Mila after a "toet"
  let klaarGezegd = false;
  let af = false;          // Mila has arrived: this round is over
  let intro = true;        // the round is being introduced (taps already work)

  // ---- geometry (recomputed on resize) ----
  let W = 0, H = 0, liggend = true, lang = 0, dwars = 0, celG = 0, off = 0, milaH = 0, milaW = 0, milaHalf = 0, autoB = 0, autoL = 0, snelheid = 0;
  const midden = () => dwars / 2;
  /** Screen position (centre) for progress p (px from the pavement side) and cross c. */
  const plek = (p: number, c: number): [number, number] => liggend ? [p, c] : [c, H - p];
  const celP = (k: number) => off + (k + 0.5) * celG;

  const autos: Auto[] = [];
  for (let b = 1; b <= opzet.banen; b++) {
    const dir: 1 | -1 = (b % 2 ? 1 : -1) * (nr % 2 ? -1 : 1) as 1 | -1;
    for (let k = 0; k < opzet.autos; k++) {
      const toet = h('div', { class: 'oversteken-toet' }, 'toet toet!');
      const el = h('div', { class: 'oversteken-auto', html: autoSvg(KLEUREN[(b * 2 + k + nr) % KLEUREN.length]) });
      el.append(toet);
      autoLaag.append(el);
      autos.push({ el, baan: b, dir, u: 0, wacht: 0, toet });
    }
  }

  function maat() {
    const r = wereld.getBoundingClientRect();
    if (!r.width || !r.height) return;
    const oudDwars = dwars;
    W = r.width; H = r.height;
    liggend = W >= H;
    lang = liggend ? W : H; dwars = liggend ? H : W;
    celG = Math.min(lang / N, 210, dwars * 0.62);
    off = (lang - N * celG) / 2;
    milaH = Math.min(celG * 1.0, dwars * 0.5);
    milaW = milaH * 520 / 770;
    milaHalf = (liggend ? milaH : milaW) / 2 * 0.85;
    autoB = Math.min(celG * 0.5, dwars * 0.25);
    autoL = autoB * 1.56;
    snelheid = (dwars + autoL) / opzet.tijd;
    wereld.classList.toggle('staand', !liggend);
    wereld.style.setProperty('--cel', celG + 'px');
    // strips along the progress axis
    const band = (el: HTMLElement, p0: number, p1: number) => {
      if (liggend) Object.assign(el.style, { left: p0 + 'px', width: (p1 - p0) + 'px', top: '0', height: '100%' });
      else Object.assign(el.style, { left: '0', width: '100%', top: (H - p1) + 'px', height: (p1 - p0) + 'px' });
    };
    band(stoep, 0, off + celG);
    band(weg, off + celG, off + (N - 1) * celG);
    band(overkant, off + (N - 1) * celG, lang);
    strepen.forEach((s, i) => {
      const p = celG * (i + 1); // inside the road element
      if (liggend) Object.assign(s.style, { left: p - 3 + 'px', top: '0', width: '6px', height: '100%' });
      else Object.assign(s.style, { left: '0', top: (celG * opzet.banen - p) - 3 + 'px', width: '100%', height: '6px' });
    });
    const zb = milaHalf * 2.3;
    if (liggend) Object.assign(zebra.style, { left: '0', width: '100%', top: midden() - zb / 2 + 'px', height: zb + 'px' });
    else Object.assign(zebra.style, { top: '0', height: '100%', left: midden() - zb / 2 + 'px', width: zb + 'px' });
    // goal next to the spot where Mila arrives
    const g = Math.min(celG * 0.9, dwars * 0.36);
    const [gx, gy] = plek(celP(N - 1), Math.min(midden() + milaHalf + g * 0.55, dwars - g / 2 - 4));
    Object.assign(doelEl.style, { width: g + 'px', height: g + 'px', left: gx - g / 2 + 'px', top: gy - g / 2 + 'px' });
    // traffic light on the pavement, on the other side of Mila
    if (opzet.licht) {
      let lb = Math.min(celG * 0.32, 56), lh = lb * 2;
      const langs = liggend ? lb : lh, dw = liggend ? lh : lb;           // size along the progress / cross axis
      const vrij = midden() - (liggend ? milaH * 0.55 : milaW / 2) - 8;  // room next to Mila (cross axis)
      let p = celP(0), c = midden() - (liggend ? milaH * 0.55 : milaW / 2) - 6 - dw / 2;
      if (vrij < dw) {
        if (off >= langs + 10) { p = off / 2; c = midden(); }           // behind Mila
        else { const k = Math.max(0.5, vrij / dw); lb *= k; lh *= k; c = midden() - (liggend ? milaH * 0.55 : milaW / 2) - 6 - (liggend ? lh : lb) / 2; }
      }
      const [lx, ly] = plek(p, c);
      Object.assign(licht.style, { width: lb + 'px', height: lh + 'px', left: lx - lb / 2 + 'px', top: ly - lh / 2 + 'px' });
    }
    Object.assign(mila.style, { width: milaW + 'px', height: milaH + 'px' });
    const vs = Math.min(celG * 0.7, dwars * 0.34);
    Object.assign(voetjes.style, { width: vs + 'px', height: vs + 'px' });
    for (const a of autos) {
      Object.assign(a.el.style, { width: autoB + 'px', height: autoL + 'px' });
      if (oudDwars) a.u *= dwars / oudDwars;
    }
    zetMila(false);
    zetVoetjes();
  }

  function zetMila(anim: boolean) {
    const [x, y] = plek(celP(cel), midden());
    mila.classList.toggle('glijd', anim);
    mila.style.transform = `translate(${x - milaW / 2}px, ${y - milaH * 0.55}px)`;
  }
  function zetVoetjes() {
    const tonen = cel < N - 1 && !bezig;
    voetjes.classList.toggle('weg', !tonen);
    if (cel >= N - 1) return;
    const vs = parseFloat(voetjes.style.width) || 0;
    const [x, y] = plek(celP(cel + 1), midden());
    voetjes.style.transform = `translate(${x - vs / 2}px, ${y - vs / 2}px) rotate(${liggend ? 90 : 0}deg)`;
  }

  /** Mila hops to cell `naar` (animated). */
  async function hop(naar: number) {
    hopt = true;
    cel = naar;
    wereld.dataset.cel = String(cel);
    zetMila(true);
    milaImg.classList.remove('hop'); void milaImg.offsetWidth; milaImg.classList.add('hop');
    sound.play('plop');
    zetVoetjes();
    await wait(HOP);
    hopt = false;
  }

  // ---- car helpers ----
  const muReis = (a: Auto) => a.dir > 0 ? midden() : dwars - midden(); // Mila's cross position in the car's travel coordinates
  /** Free space between the car's front and the zone where Mila crosses (negative: car is in or past the zone). */
  const gat = (a: Auto) => (muReis(a) - milaHalf) - (a.u + autoL / 2);
  const opPad = (a: Auto) => a.wacht <= 0 && Math.abs(a.u - muReis(a)) < autoL / 2 + milaHalf;

  function plaatsAutos() {
    for (const a of autos) {
      const lane = autos.filter(b => b.baan === a.baan);
      const i = lane.indexOf(a);
      // spread the cars of a lane; some start off-screen with a little wait
      const span = dwars + autoL;
      a.u = -autoL / 2 + ((i / lane.length) * span + Math.random() * span * 0.3) % span;
      if (Math.abs(a.u - muReis(a)) < autoL) a.u = -autoL / 2;
      a.wacht = a.u <= -autoL / 2 + 1 ? 0.6 + Math.random() * 1.5 : 0;
    }
  }

  function tekenAutos() {
    for (const a of autos) {
      const c = a.dir > 0 ? a.u : dwars - a.u;
      const [x, y] = plek(celP(a.baan), c);
      const rot = liggend ? (a.dir > 0 ? 180 : 0) : (a.dir > 0 ? 90 : -90);
      a.el.style.transform = `translate(${x - autoB / 2}px, ${y - autoL / 2}px) rotate(${rot}deg)`;
      a.el.style.visibility = a.wacht > 0 ? 'hidden' : 'visible';
      a.toet.style.transform = `translate(-50%, -50%) rotate(${-rot}deg)`;
    }
  }

  /** Zebra crossing or green light: the cars wait for Mila. */
  const wachten = () => groen && (opzet.zebra || opzet.licht) && cel < N - 1;

  function stapAutos(dt: number) {
    const hold = wachten();
    for (const a of autos) {
      if (a.wacht > 0) {
        a.wacht -= dt;
        if (a.wacht <= 0) {
          // only drive in when the entrance is free
          const vrij = autos.every(b => b === a || b.baan !== a.baan || b.wacht > 0 || b.u > autoL * 0.5 + autoL * 0.4);
          if (vrij) a.u = -autoL / 2; else a.wacht = 0.4;
        }
        continue;
      }
      let nu = a.u + snelheid * dt;
      // keep a distance to the car in front
      for (const b of autos) if (b !== a && b.baan === a.baan && b.wacht <= 0 && b.u > a.u) nu = Math.min(nu, b.u - autoL * 1.25);
      // wait before the crossing (zebra / green light / after a "toet")
      if ((hold || stopBaan === a.baan) && gat(a) > -2) nu = Math.min(nu, muReis(a) - milaHalf - autoL / 2 - celG * 0.12);
      a.u = Math.max(a.u, nu);
      if (a.u > dwars + autoL / 2) a.wacht = 1.2 + Math.random() * 2.2 - nr * 0.15;
    }
  }

  // ---- the "toet toet" scene ----
  async function toet(a: Auto, botsing: boolean) {
    bezig = true;
    stopBaan = a.baan;
    a.toet.classList.add('aan');
    toeter();
    zetVoetjes();
    if (botsing) {
      // Mila wanted to step in front of a passing car: little hop forward and right back
      milaImg.classList.remove('schrik'); void milaImg.offsetWidth; milaImg.classList.add('schrik');
      await wait(450);
      stopBaan = -1;
      a.toet.classList.remove('aan');
      await v.zeg(WACHT_AUTO);
    } else {
      await wait(300);
      if (v.weg) return;
      await hop(Math.max(0, cel - 1));
      await wait(250);
      a.toet.classList.remove('aan');
      await v.zeg(OEI);
      stopBaan = -1;
    }
    if (v.weg) return;
    bezig = false;
    stilSinds = performance.now();
    zetVoetjes();
  }

  // ---- input ----
  async function stap() {
    if (bezig || hopt || cel >= N - 1 || v.weg) return;
    stilSinds = performance.now();
    wereld.classList.remove('wenk');
    if (!groen && cel === 0) {
      milaImg.classList.remove('schud'); void milaImg.offsetWidth; milaImg.classList.add('schud');
      sound.play('tik');
      bezig = true;
      await v.zeg(ROOD);
      bezig = false;
      return;
    }
    const naar = cel + 1;
    if (naar <= opzet.banen) {
      const passerend = autos.find(a => a.baan === naar && opPad(a));
      if (passerend) { void toet(passerend, true); return; }
    }
    await hop(naar);
    if (v.weg) return;
    if (cel === N - 1) aangekomen();
  }

  async function aangekomen() {
    af = true;
    bezig = true;
    zetVoetjes();
    milaImg.src = 'spel/oversteken/mila-juich.svg';
    mila.classList.add('juich');
    sound.play('goed');
    const r = mila.getBoundingClientRect();
    fx.spawn('confetti', r.left + r.width / 2, r.top + r.height / 3, 26, 0.8);
    fx.spawn('sterren', r.left + r.width / 2, r.top + r.height / 2, 10, 0.8);
    v.ronde(nr + 1);
    await v.zeg(doel.lof);
    if (v.weg) return;
    await wait(400);
    if (v.weg) return;
    klaarGezegd = true;
    klaar();
  }

  wereld.addEventListener('pointerdown', e => { e.preventDefault(); sound.unlock(); void stap(); });

  // ---- spoken instruction ----
  v.opdracht = () => {
    if (!groen && cel === 0) void v.zeg(LICHT);
    else if (cel === 0) void v.zeg(doel.wil).then(() => { if (!v.weg && cel < N - 1) void v.zeg(TIK); });
    else void v.zeg(VERDER);
  };

  // ---- loop ----
  const onResize = () => maat();
  addEventListener('resize', onResize);
  let vorige = performance.now();
  const loop = (t: number) => {
    if (v.weg || klaarGezegd || !wereld.isConnected) { removeEventListener('resize', onResize); return; }
    const dt = Math.min(0.05, (t - vorige) / 1000);
    vorige = t;
    if (!W) maat();
    stapAutos(dt);
    // a car comes towards Mila while she stands in its lane: it stops just in time
    if (!bezig && !hopt && !wachten() && cel >= 1 && cel <= opzet.banen) {
      const dreig = autos.find(a => a.baan === cel && a.wacht <= 0 && gat(a) > -2 && gat(a) < celG * 0.55);
      if (dreig) void toet(dreig, false);
    }
    // traffic light: turns green after a short wait (and stays green)
    if (!groen && !bezig && !intro) {
      roodTijd += dt;
      if (roodTijd > 4.5) {
        groen = true;
        licht.classList.replace('rood', 'groen');
        sound.play('vinkje');
        stilSinds = t;
        void v.zeg(GROEN);
      }
    }
    // nothing happens for a while: repeat the instruction and let the footprints wiggle
    if (!bezig && !intro && !hopt && cel < N - 1 && t - stilSinds > 7000 && (groen || cel > 0)) {
      stilSinds = t;
      wereld.classList.add('wenk');
      v.opdracht();
    }
    tekenAutos();
    requestAnimationFrame(loop);
  };

  // ---- intro ----
  maat();
  plaatsAutos();
  tekenAutos();
  requestAnimationFrame(loop);
  (async () => {
    if (nr === 0) { await v.zeg(START); if (v.weg || af) return; }
    await v.zeg(doel.wil);
    if (v.weg || af) return;
    if (opzet.licht) await v.zeg(LICHT);
    else if (opzet.zebra) await v.zeg(ZEBRA);
    else if (nr === RONDES - 1) await v.zeg(DRUK);
    if (v.weg || af) return;
    if (nr === 0) { await v.zeg(KIJK); if (v.weg || af) return; await v.zeg(TIK); if (v.weg || af) return; }
    else if (!opzet.licht) { await v.zeg(KIJK); if (v.weg || af) return; }
    intro = false;
    stilSinds = performance.now();
  })();
}
