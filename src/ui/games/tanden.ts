// Game "Mila's tandenpoetsen": brush the dirt and the little germs off Mila's teeth.
// Steps (one star each): 1) toothpaste on the brush, 2) brush the top teeth, 3) brush the bottom teeth,
// 4) rinse with the cup, 5) give Mila the mirror: sparkling teeth.
import './tanden.css';
import type { Veld } from '../spellen';
import { sound } from '../../audio/sound';
import { fx } from '../../engine/fx';
import { button, bounce, h, wait } from '../dom';
import * as Z from './tanden-zinnen';
export { zinnen } from './tanden-zinnen';

const NS = 'http://www.w3.org/2000/svg';
const INK = '#2b2233', HUID = '#ffdcc2';

/* ---- geometry (same as tools/art/spel-tanden.mjs) ---- */
const cx = 500, cy = 420, r = 300;
const MW = 0.58 * r, MD = 0.54 * r;
const topY = (u: number) => cy + 0.46 * r - 0.07 * r * u * u;
const botY = (u: number) => topY(u) + MD * Math.sqrt(Math.max(0, 1 - u * u));
const EY = cy - 0.14 * r, OGEN = [cx - 0.45 * r, cx + 0.45 * r];
const BOVEN_X = Array.from({ length: 6 }, (_, i) => cx + (i - 2.5) * 0.1667 * r);
const ONDER_X = Array.from({ length: 6 }, (_, i) => cx + (i - 2.5) * 0.14 * r);

type Box = [number, number, number, number];
const GEZICHT: Box = [60, 40, 880, 800];
const MOND: Box = [250, 462, 500, 308];

type Rij = 'boven' | 'onder';
interface Vlek { el: SVGGElement; x: number; y: number; vuil: number; rij: Rij; beest: boolean }

const rnd = (a: number, b: number) => a + Math.random() * (b - a);
const schud = <T>(a: T[]) => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };

function mondPad() {
  const pts: string[] = [];
  for (let i = 0; i <= 24; i++) { const u = -1 + i / 12; pts.push(`${(cx + u * MW).toFixed(1)} ${topY(u).toFixed(1)}`); }
  for (let i = 24; i >= 0; i--) { const u = -1 + i / 12; pts.push(`${(cx + u * MW).toFixed(1)} ${botY(u).toFixed(1)}`); }
  return 'M' + pts.join('L') + 'Z';
}

/** Curved band along a row of teeth (for the glowing hint). */
function band(umax: number, boven: (u: number) => number, onder: (u: number) => number) {
  const pts: string[] = [];
  for (let i = 0; i <= 16; i++) { const u = -umax + (2 * umax * i) / 16; pts.push(`${(cx + u * MW).toFixed(1)} ${boven(u).toFixed(1)}`); }
  for (let i = 16; i >= 0; i--) { const u = -umax + (2 * umax * i) / 16; pts.push(`${(cx + u * MW).toFixed(1)} ${onder(u).toFixed(1)}`); }
  return 'M' + pts.join('L') + 'Z';
}

/** A soft, irregular blob around (0,0). */
function klodder(R: number, n = 7) {
  const p = Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2, rr = R * rnd(0.75, 1.15); return [Math.cos(a) * rr, Math.sin(a) * rr]; });
  const mid = (a: number[], b: number[]) => `${((a[0] + b[0]) / 2).toFixed(1)} ${((a[1] + b[1]) / 2).toFixed(1)}`;
  let d = `M${mid(p[n - 1], p[0])}`;
  for (let i = 0; i < n; i++) d += `Q${p[i][0].toFixed(1)} ${p[i][1].toFixed(1)} ${mid(p[i], p[(i + 1) % n])}`;
  return d + 'Z';
}

function vlekSvg() {
  const soort = Math.floor(Math.random() * 3);
  if (soort === 0) return `<path d="${klodder(rnd(15, 19))}" fill="#8b5a2b" stroke="#5e3a1a" stroke-width="2.5"/><circle cx="-4" cy="-5" r="3.5" fill="#b07a46"/>`;
  if (soort === 1) return `<path d="${klodder(rnd(17, 21))}" fill="#f2cf4a" fill-opacity=".9" stroke="#d6a92a" stroke-width="2.5"/><path d="${klodder(7)}" transform="translate(5 4)" fill="#a8792e"/>`;
  return [0, 1, 2, 3].map(() => `<path d="${klodder(rnd(5, 8), 5)}" transform="translate(${rnd(-12, 12).toFixed(1)} ${rnd(-10, 10).toFixed(1)})" fill="#7a4a22" stroke="#4d2e14" stroke-width="2"/>`).join('');
}

function beestSvg(kleur: string) {
  const n = 12, pts: string[] = [];
  for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, rr = i % 2 ? 20 : 24; pts.push(`${(Math.cos(a) * rr).toFixed(1)} ${(Math.sin(a) * rr).toFixed(1)}`); }
  return `<g class="tanden-beest-in">
    <path d="M-8 -18 L-13 -33 M8 -18 L13 -33" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/>
    <circle cx="-13" cy="-34" r="4.5" fill="${kleur}" stroke="${INK}" stroke-width="3"/><circle cx="13" cy="-34" r="4.5" fill="${kleur}" stroke="${INK}" stroke-width="3"/>
    <path d="M${pts.join('L')}Z" fill="${kleur}" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>
    <circle cx="-8" cy="-4" r="7" fill="#fff" stroke="${INK}" stroke-width="2.5"/><circle cx="8" cy="-4" r="7" fill="#fff" stroke="${INK}" stroke-width="2.5"/>
    <circle cx="-7" cy="-3" r="3.5" fill="${INK}"/><circle cx="9" cy="-3" r="3.5" fill="${INK}"/>
    <path d="M-7 8 Q0 14 7 8" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>
  </g>`;
}

const ster = (x: number, y: number, s: number) =>
  `<path class="tanden-glim" style="animation-delay:${rnd(0, 1.2).toFixed(2)}s" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s})" d="M0 -20 Q4 -4 20 0 Q4 4 0 20 Q-4 4 -20 0 Q-4 -4 0 -20Z" fill="#fff7c2" stroke="${INK}" stroke-width="${(3 / s).toFixed(1)}"/>`;

const BORSTEL = `<g class="tanden-borstel-in"><g transform="rotate(32)">
  <rect x="60" y="16" width="290" height="50" rx="25" fill="#4cc9f0" stroke="${INK}" stroke-width="10"/>
  <rect x="-74" y="10" width="160" height="40" rx="14" fill="#4cc9f0" stroke="${INK}" stroke-width="10"/>
  <rect x="-66" y="-36" width="128" height="50" rx="6" fill="#ffffff" stroke="${INK}" stroke-width="10"/>
  <path d="M-34 -30V8M-2 -30V8M30 -30V8" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>
  <circle cx="300" cy="41" r="9" fill="#fff" fill-opacity=".7"/>
  <g class="tanden-pasta"><path d="M-72 -38Q-82 -84 -40 -80Q-18 -110 14 -84Q56 -92 62 -52Q66 -38 52 -38Z" fill="#a8e6cf" stroke="${INK}" stroke-width="9"/>
  <path d="M-44 -56Q-8 -78 32 -58" fill="none" stroke="#ff7a8a" stroke-width="7" stroke-linecap="round"/></g>
</g></g>`;

const TUBE = `<svg viewBox="0 0 120 120"><g stroke="${INK}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round" transform="rotate(-25 60 60)">
  <rect x="6" y="38" width="16" height="44" rx="3" fill="#4cc9f0"/>
  <path d="M20 36 L84 46 Q91 60 84 74 L20 84 Z" fill="#ffffff"/>
  <rect x="84" y="51" width="11" height="18" fill="#e6f7ff"/><rect x="95" y="46" width="18" height="28" rx="5" fill="#4cc9f0"/>
  <path d="M30 60 Q46 50 62 54 Q72 60 62 66 Q46 70 30 60Z" fill="#a8e6cf" stroke-width="3"/>
  <path d="M40 60 Q50 55 58 60" fill="none" stroke="#ff7a8a" stroke-width="3"/>
</g></svg>`;

const BEKER = `<svg viewBox="0 0 120 120"><g stroke="${INK}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round">
  <path d="M90 48 Q112 50 108 72 Q104 88 86 86" fill="none" stroke-width="15"/><path d="M90 48 Q112 50 108 72 Q104 88 86 86" fill="none" stroke="#ff8cc6" stroke-width="6"/>
  <path d="M22 26 H94 L86 106 Q85 113 77 113 H39 Q31 113 30 106 Z" fill="#e8f7ff"/>
  <path d="M26 52 Q42 46 58 52 Q74 58 91 52 L86 106 Q85 110 77 110 H39 Q31 110 30 106 Z" fill="#6ec1ff" stroke-width="3"/>
  <circle cx="46" cy="80" r="6" fill="#fff" stroke-width="2.5"/><circle cx="64" cy="94" r="4" fill="#fff" stroke-width="2.5"/><circle cx="70" cy="70" r="5" fill="#fff" stroke-width="2.5"/>
  <path d="M22 26 H94 L86 106 Q85 113 77 113 H39 Q31 113 30 106 Z" fill="none"/>
</g></svg>`;

const SPIEGEL = `<svg viewBox="0 0 120 120"><g stroke="${INK}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round">
  <rect x="52" y="80" width="16" height="36" rx="8" fill="#ff8cc6"/>
  <circle cx="60" cy="46" r="40" fill="#ff8cc6"/><circle cx="60" cy="46" r="29" fill="#cdeeff"/>
  <path d="M44 36 Q50 26 60 24 M42 50 Q42 46 44 42" fill="none" stroke="#fff" stroke-width="6"/>
  <path d="M100 14 l3 7 7 3 -7 3 -3 7 -3 -7 -7 -3 7 -3Z" fill="#ffd23f" stroke-width="3"/>
</g></svg>`;

export function start(v: Veld) {
  v.veld.replaceChildren();
  v.veld.classList.add('tanden-veld');
  const podium = h('div', { class: 'tanden-podium' });
  const svg = document.createElementNS(NS, 'svg') as SVGSVGElement;
  svg.setAttribute('class', 'tanden-svg');
  svg.setAttribute('preserveAspectRatio', 'xMidYMid meet');
  const mond = mondPad();
  const boven = BOVEN_X.map(x => `<rect x="${(x - 0.08 * r).toFixed(1)}" y="${(topY((x - cx) / MW) - 40).toFixed(1)}" width="${(0.16 * r).toFixed(1)}" height="${(0.17 * r + 40).toFixed(1)}" rx="16" fill="#fff" stroke="${INK}" stroke-width="6"/>`).join('');
  const onder = ONDER_X.map(x => { const y = botY((x - cx) / MW); return `<rect x="${(x - 0.067 * r).toFixed(1)}" y="${(y - 0.15 * r).toFixed(1)}" width="${(0.134 * r).toFixed(1)}" height="${(0.15 * r + 40).toFixed(1)}" rx="14" fill="#fff" stroke="${INK}" stroke-width="6"/>`; }).join('');
  const oog = (x: number, blij: boolean) => `<ellipse cx="${x}" cy="${EY + 2}" rx="54" ry="62" fill="${HUID}"/>` +
    (blij ? `<path d="M${x - 34} ${EY + 14} Q${x} ${EY - 34} ${x + 34} ${EY + 14}" fill="none" stroke="${INK}" stroke-width="11" stroke-linecap="round"/>`
      : `<path d="M${x - 34} ${EY + 4} Q${x} ${EY + 30} ${x + 34} ${EY + 4}" fill="none" stroke="${INK}" stroke-width="10" stroke-linecap="round"/>`);
  svg.innerHTML = `<defs><clipPath id="tanden-mondclip"><path d="${mond}"/></clipPath></defs>
    <image href="spel/tanden/hoofd.svg" x="0" y="0" width="1000" height="1200"/>
    <g class="tanden-knipper">${OGEN.map(x => oog(x, false)).join('')}</g>
    <g class="tanden-blij">${OGEN.map(x => oog(x, true)).join('')}</g>
    <path d="${mond}" fill="#7a1f3d"/>
    <g clip-path="url(#tanden-mondclip)">
      <ellipse cx="${cx}" cy="${cy + 0.88 * r}" rx="${0.3 * r}" ry="${0.13 * r}" fill="#ff8fa3"/>
      ${boven}${onder}
      <g class="tanden-vuil"></g>
      <g class="tanden-schuimlaag"></g>
      <g class="tanden-sterren"></g>
    </g>
    <path d="${mond}" fill="none" stroke="${INK}" stroke-width="12" stroke-linejoin="round"/>
    <path class="tanden-gloed" data-rij="boven" d="${band(0.92, u => topY(u) - 16, u => topY(u) + 0.17 * r + 14)}"/>
    <path class="tanden-gloed" data-rij="onder" d="${band(0.76, u => botY(u) - 0.15 * r - 14, u => botY(u) + 6)}"/>
    <g class="tanden-beesten"></g>
    <g class="tanden-borstel">${BORSTEL}</g>`;
  podium.append(svg);
  const q = <T extends Element>(s: string) => svg.querySelector(s) as T;
  const vuilLaag = q<SVGGElement>('.tanden-vuil'), schuimLaag = q<SVGGElement>('.tanden-schuimlaag');
  const beestLaag = q<SVGGElement>('.tanden-beesten'), sterLaag = q<SVGGElement>('.tanden-sterren');
  const borstel = q<SVGGElement>('.tanden-borstel'), knipper = q<SVGGElement>('.tanden-knipper'), blij = q<SVGGElement>('.tanden-blij');
  const gloed = (rij: Rij | null) => svg.querySelectorAll('.tanden-gloed').forEach(g => g.classList.toggle('aan', g.getAttribute('data-rij') === rij));

  /* ---- dirt and germs ---- */
  const vlekken: Vlek[] = [];
  const maakEl = (laag: SVGGElement, x: number, y: number, html: string, cls: string) => {
    const g = document.createElementNS(NS, 'g') as SVGGElement;
    g.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
    g.setAttribute('class', cls);
    g.innerHTML = html;
    laag.append(g);
    return g;
  };
  const kleuren = schud(['#7ed957', '#b98cff', '#5fd3c6', '#ffb347']);
  for (const rij of ['boven', 'onder'] as Rij[]) {
    const xs = rij === 'boven' ? BOVEN_X : ONDER_X, hw = rij === 'boven' ? 0.05 * r : 0.04 * r;
    const plek = (i: number) => {
      const x = xs[i] + rnd(-hw, hw), u = (x - cx) / MW;
      const y = rij === 'boven' ? topY(u) + rnd(0.06, 0.12) * r : botY(u) - rnd(0.05, 0.1) * r;
      return [x, y];
    };
    const tanden = schud([0, 1, 2, 3, 4, 5]);
    for (const i of tanden.slice(0, 5)) {
      const [x, y] = plek(i);
      vlekken.push({ el: maakEl(vuilLaag, x, y, vlekSvg(), 'tanden-vlek'), x, y, vuil: 1, rij, beest: false });
    }
    for (const i of [tanden[5], tanden[Math.floor(Math.random() * 5)]]) {
      const [x, y] = plek(i);
      const g = maakEl(beestLaag, x, y, beestSvg(kleuren.pop()!), 'tanden-beest');
      (g.firstElementChild as SVGGElement).style.animationDelay = `-${rnd(0, 1.2).toFixed(2)}s`;
      vlekken.push({ el: g, x, y, vuil: 1, rij, beest: true });
    }
  }

  /* ---- the tool slot (tube, cup, mirror) ---- */
  let gereedschapKlik: (() => void) | null = null;
  const ding = button('tanden-ding', '', () => { laatste = Date.now(); gereedschapKlik?.(); }, { label: '', sound: null });
  ding.hidden = true;
  podium.append(ding);
  const toonDing = (html: string, label: string) => {
    ding.innerHTML = html;
    ding.setAttribute('aria-label', label);
    ding.className = 'btn tanden-ding tanden-wenkt';
    ding.hidden = false;
  };
  v.veld.append(podium);

  /* ---- view box (zoom between face and mouth) ---- */
  let box: Box = GEZICHT.slice() as Box;
  const zetBox = () => svg.setAttribute('viewBox', box.map(n => n.toFixed(1)).join(' '));
  zetBox();
  const zoom = (doel: Box, ms = 800) => new Promise<void>(klaar => {
    const van = box.slice(), t0 = performance.now();
    const stap = (t: number) => {
      if (v.weg) return klaar();
      const k = Math.min(1, (t - t0) / ms), e = k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2;
      box = van.map((a, i) => a + (doel[i] - a) * e) as Box;
      zetBox();
      if (!vast) rust();
      if (k < 1) requestAnimationFrame(stap); else klaar();
    };
    requestAnimationFrame(stap);
  });

  const naarSvg = (x: number, y: number) => { const m = svg.getScreenCTM(); return m ? new DOMPoint(x, y).matrixTransform(m.inverse()) : new DOMPoint(cx, cy); };
  const naarScherm = (x: number, y: number) => { const m = svg.getScreenCTM(); return m ? new DOMPoint(x, y).matrixTransform(m) : new DOMPoint(innerWidth / 2, innerHeight / 2); };
  const schermSchaal = () => svg.getScreenCTM()?.a ?? 0.5;

  /* ---- toothbrush ---- */
  let bx = 0, by = 0, vast = false;
  const zetBorstel = (x: number, y: number) => { bx = x; by = y; borstel.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})`); };
  /** Brush back to its resting place (right side in landscape, bottom in portrait). */
  function rust() {
    const pr = svg.getBoundingClientRect();
    if (!pr.width) return;
    const s = schermSchaal(), liggend = pr.width > pr.height * 1.1;
    const x = liggend ? pr.right - Math.min(pr.width * 0.12, 60 + 90 * s) : pr.left + pr.width * 0.58;
    const y = liggend ? pr.top + pr.height * 0.62 : pr.bottom - Math.max(140 * s, 70);
    const p = naarSvg(x, y);
    zetBorstel(p.x, p.y);
  }

  /* ---- state ---- */
  type Fase = 'start' | 'pasta' | 'boven' | 'onder' | 'spoel' | 'spiegel' | 'klaar';
  let fase: Fase = 'start';
  let laatste = Date.now(), praat = 0, stapKlaar: (() => void) | null = null;
  const gezegd = new Set<string>();
  const zeg = async (t: string) => { praat++; try { await v.zeg(t); } finally { praat--; } };
  const misschien = (t: string, eenmaal = true) => { if (praat || (eenmaal && gezegd.has(t))) return; gezegd.add(t); zeg(t); };
  const wachtStap = () => new Promise<void>(res => { stapKlaar = res; });
  const klaarStap = () => { const f = stapKlaar; stapKlaar = null; f?.(); };

  let hint: () => void = () => {};
  const tikker = setInterval(() => {
    if (v.weg) { clearInterval(tikker); removeEventListener('resize', opnieuw); return; }
    if (Math.random() < 0.22 && fase !== 'klaar') { knipper.classList.add('aan'); setTimeout(() => knipper.classList.remove('aan'), 170); }
    if (!praat && !vast && Date.now() - laatste > 7000) { laatste = Date.now(); hint(); }
  }, 1000);
  const opnieuw = () => { if (!vast) rust(); };
  addEventListener('resize', opnieuw);

  /* ---- brushing ---- */
  let gepoetst = 0, schuimTot = 0, foutTot = 0, geluidTot = 0, foutGezegd = 0, wegBeest = 0;
  const actieveRij = (): Rij | null => fase === 'boven' ? 'boven' : fase === 'onder' ? 'onder' : null;
  const inMond = (x: number, y: number) => { const u = (x - cx) / MW; return Math.abs(u) < 1.05 && y > topY(Math.min(1, Math.abs(u))) - 30 && y < botY(Math.min(1, Math.abs(u))) + 30; };

  function schuim(x: number, y: number) {
    const c = document.createElementNS(NS, 'circle');
    c.setAttribute('cx', (x + rnd(-40, 40)).toFixed(1));
    c.setAttribute('cy', (y + rnd(-26, 26)).toFixed(1));
    c.setAttribute('r', rnd(7, 15).toFixed(1));
    c.setAttribute('class', 'tanden-schuim');
    schuimLaag.append(c);
    if (schuimLaag.childElementCount > 46) schuimLaag.firstElementChild?.remove();
  }

  function weg(vl: Vlek) {
    vl.vuil = 0;
    const p = naarScherm(vl.x, vl.y);
    if (vl.beest) {
      vl.el.classList.add('weg');
      vl.el.insertAdjacentHTML('beforeend', `<text class="tanden-hihi" x="0" y="-30" text-anchor="middle">hihi!</text>`);
      sound.play('pop');
      fx.spawn('belletjes', p.x, p.y, 4, 0.5);
      setTimeout(() => vl.el.remove(), 1300);
      if (++wegBeest === 1) misschien(Z.BEESTJE);
    } else {
      vl.el.remove();
      fx.spawn('sterren', p.x, p.y, 3, 0.45);
      sound.play('glitter');
    }
    const rij = actieveRij();
    const over = vlekken.filter(x => x.rij === rij && x.vuil > 0).length, totaal = vlekken.filter(x => x.rij === rij).length;
    if (over === 0) klaarStap();
    else if (over <= totaal / 2) misschien(Z.NOG);
  }

  function poets(x: number, y: number, d: number) {
    const rij = actieveRij();
    if (!rij) return;
    gepoetst += d;
    if (gepoetst > 90) misschien(Z.HEEN);
    const nu = Date.now();
    if (nu - geluidTot > 650) { geluidTot = nu; sound.play(Math.random() < 0.5 ? 'bubbels' : 'penseel'); }
    if (inMond(x, y) && gepoetst - schuimTot > 26) { schuimTot = gepoetst; schuim(x, y); }
    for (const vl of vlekken) {
      if (vl.vuil <= 0) continue;
      const afst = Math.hypot(vl.x - x, vl.y - y);
      if (afst > 66) continue;
      if (vl.rij !== rij) { foutTot += d; continue; }
      vl.vuil -= d / (vl.beest ? 150 : 190);
      if (vl.vuil <= 0) weg(vl);
      else if (vl.beest) vl.el.classList.add('kriebel');
      else vl.el.style.opacity = String(0.2 + 0.8 * vl.vuil);
    }
    if (foutTot > 500 && nu - foutGezegd > 9000 && !praat) {
      foutTot = 0; foutGezegd = nu;
      zeg(rij === 'boven' ? Z.FOUT_BOVEN : Z.FOUT_ONDER);
      gloed(rij);
    }
  }

  let vorige: DOMPoint | null = null;
  podium.addEventListener('pointerdown', e => {
    if (!actieveRij() || (e.target as Element).closest('.tanden-ding')) return;
    e.preventDefault();
    podium.setPointerCapture(e.pointerId);
    vast = true;
    laatste = Date.now();
    borstel.classList.add('vast');
    borstel.classList.remove('tanden-wenkt');
    vorige = naarSvg(e.clientX, e.clientY);
    zetBorstel(vorige.x, vorige.y);
  });
  podium.addEventListener('pointermove', e => {
    if (!vast || !vorige) return;
    const p = naarSvg(e.clientX, e.clientY);
    const d = Math.min(60, Math.hypot(p.x - vorige.x, p.y - vorige.y));
    vorige = p;
    zetBorstel(p.x, p.y);
    laatste = Date.now();
    poets(p.x, p.y, d);
  });
  const los = () => { vast = false; vorige = null; borstel.classList.remove('vast'); };
  podium.addEventListener('pointerup', los);
  podium.addEventListener('pointercancel', los);

  /* ---- the steps ---- */
  const nogDaar = () => !v.weg;
  const mondScherm = () => naarScherm(cx, cy + 0.7 * r);

  (async () => {
    await wait(60);
    rust();
    v.ronde(0);
    v.opdracht = () => { zeg(Z.HELP); };
    await zeg(Z.START);
    if (!nogDaar()) return;

    // 1. toothpaste
    fase = 'pasta';
    toonDing(TUBE, 'tube');
    v.opdracht = () => { zeg(Z.PASTA); };
    hint = () => { zeg(Z.PASTA_HINT); bounce(ding); };
    gereedschapKlik = () => {
      if (fase !== 'pasta') return;
      fase = 'start';
      gereedschapKlik = null;
      ding.classList.remove('tanden-wenkt');
      ding.classList.add('tanden-knijp');
      sound.play('plop');
      borstel.classList.add('pasta');
      const p = naarScherm(bx, by - 50);
      fx.spawn('belletjes', p.x, p.y, 5, 0.5);
      klaarStap();
    };
    zeg(Z.HELP).then(() => { if (fase === 'pasta' && nogDaar()) zeg(Z.PASTA); });
    await wachtStap();
    if (!nogDaar()) return;
    await zeg(Z.PASTA_GOED);
    if (!nogDaar()) return;
    ding.hidden = true;

    // 2 + 3. brush the top teeth, then the bottom teeth
    for (const [i, rij] of [[1, 'boven'], [2, 'onder']] as [number, Rij][]) {
      v.ronde(i);
      gepoetst = 0; schuimTot = 0; foutTot = 0; gezegd.delete(Z.HEEN);
      if (i === 1) await zoom(MOND);
      if (!nogDaar()) return;
      fase = rij;
      gloed(rij);
      borstel.classList.add('tanden-wenkt');
      const opdracht = rij === 'boven' ? Z.BOVEN : Z.ONDER;
      v.opdracht = () => { zeg(opdracht); gloed(rij); };
      hint = () => { zeg(opdracht); if (!vast) borstel.classList.add('tanden-wenkt'); };
      laatste = Date.now();
      zeg(opdracht);
      await wachtStap();
      if (!nogDaar()) return;
      fase = 'start';
      gloed(null);
      los();
      sound.play('goed');
      const p = mondScherm();
      fx.spawn('sterren', p.x, p.y - 20, 10, 0.8);
      await zeg(rij === 'boven' ? Z.BOVEN_KLAAR : Z.ONDER_KLAAR);
      if (!nogDaar()) return;
      rust();
    }

    // 4. rinse
    v.ronde(3);
    fase = 'spoel';
    toonDing(BEKER, 'beker');
    v.opdracht = () => { zeg(Z.SPOEL); };
    hint = () => { zeg(Z.SPOEL_HINT); bounce(ding); };
    gereedschapKlik = () => {
      if (fase !== 'spoel') return;
      fase = 'start';
      gereedschapKlik = null;
      ding.classList.remove('tanden-wenkt');
      ding.classList.add('tanden-giet');
      sound.play('bubbels');
      const p = mondScherm();
      fx.spawn('druppels', p.x, p.y, 14, 0.7);
      fx.spawn('belletjes', p.x, p.y, 12, 0.7);
      schuimLaag.classList.add('weg');
      klaarStap();
    };
    laatste = Date.now();
    zeg(Z.SPOEL);
    await wachtStap();
    if (!nogDaar()) return;
    await zeg(Z.BLUB);
    if (!nogDaar()) return;
    schuimLaag.replaceChildren();
    schuimLaag.classList.remove('weg');
    ding.hidden = true;

    // 5. mirror: sparkling teeth
    v.ronde(4);
    await zoom(GEZICHT, 700);
    if (!nogDaar()) return;
    fase = 'spiegel';
    toonDing(SPIEGEL, 'spiegel');
    v.opdracht = () => { zeg(Z.SPIEGEL); };
    hint = () => { zeg(Z.SPIEGEL_HINT); bounce(ding); };
    gereedschapKlik = () => {
      if (fase !== 'spiegel') return;
      fase = 'klaar';
      gereedschapKlik = null;
      ding.classList.remove('tanden-wenkt');
      ding.classList.add('tanden-spiegel-op');
      klaarStap();
    };
    laatste = Date.now();
    zeg(Z.SPIEGEL);
    await wachtStap();
    if (!nogDaar()) return;
    hint = () => {};
    borstel.classList.add('weg');
    blij.classList.add('aan');
    sterLaag.innerHTML = [...BOVEN_X.map(x => ster(x + rnd(-10, 10), topY((x - cx) / MW) + 0.08 * r, rnd(0.7, 1.1))),
      ...ONDER_X.filter((_, i) => i % 2).map(x => ster(x, botY((x - cx) / MW) - 0.08 * r, rnd(0.6, 0.9)))].join('');
    sound.play('tover');
    const p = mondScherm();
    fx.spawn('toverstof', p.x, p.y, 24, 0.9);
    fx.spawn('sterren', p.x, p.y, 12, 0.9);
    await zeg(Z.KLAAR);
    if (!nogDaar()) return;
    await zeg(Z.DANK);
    if (!nogDaar()) return;
    await wait(300);
    if (!nogDaar()) return;
    clearInterval(tikker);
    removeEventListener('resize', opnieuw);
    v.einde('tanden', () => start(v));
  })();
}
