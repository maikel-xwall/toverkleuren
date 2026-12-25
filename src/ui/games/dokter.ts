// Game "dokter": Dokter Mila treats 5 patients (5 stars). Each patient has 2–3 steps (disinfect, ointment, plaster, …).
// Pick the right tool from the tray, then rub / tap / drag it onto the boo-boo. A wrong tool gets a gentle "Oei!".
import type { Veld } from '../spellen';
import { fx } from '../../engine/fx';
import { sound } from '../../audio/sound';
import { h, bounce, wait } from '../dom';
import { DANK, DRUK, EERSTE, GEDAAN, HOE, LAATSTE, OEI, OPDRACHT, PIJN, VOLGENDE, type Stap } from './dokter-zinnen';
import './dokter.css';
export { zinnen } from './dokter-zinnen';

const INK = '#2b2233';
const S = `stroke="${INK}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"`;
const S3 = `stroke="${INK}" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"`;

/* ---------- tools (viewBox 0 0 100 100) ---------- */
const TOOL: Record<Stap, string> = {
  spray: `<rect x="40" y="6" width="20" height="16" rx="4" fill="#fff" ${S}/><path d="M60 12 H76" ${S}/><path d="M44 22 H56 L58 32 H42 Z" fill="#dfe8f2" ${S}/>
    <rect x="26" y="32" width="48" height="62" rx="14" fill="#7fd3ff" ${S}/><rect x="36" y="50" width="28" height="28" rx="6" fill="#fff" ${S3}/>
    <path d="M50 55 V73 M41 64 H59" stroke="#ff4d6d" stroke-width="6" stroke-linecap="round"/><circle cx="84" cy="8" r="3" fill="#7fd3ff"/><circle cx="90" cy="16" r="3" fill="#7fd3ff"/>`,
  zalf: `<g transform="rotate(-35 50 50)"><path d="M30 20 H70 L66 76 H34 Z" fill="#fff" ${S}/><path d="M30 20 H70 V28 H30 Z" fill="#ffd23f" ${S3}/>
    <rect x="40" y="76" width="20" height="16" rx="4" fill="#ff8cc6" ${S}/><path d="M38 44 H62 M40 56 H60" stroke="#ff8cc6" stroke-width="6" stroke-linecap="round"/></g>`,
  pleister: `<g transform="rotate(-30 50 50)"><rect x="6" y="34" width="88" height="32" rx="16" fill="#ffc98f" ${S}/><rect x="36" y="38" width="28" height="24" rx="5" fill="#fff1de" ${S3}/>
    <circle cx="18" cy="45" r="2.4" fill="#d9925a"/><circle cx="24" cy="55" r="2.4" fill="#d9925a"/><circle cx="76" cy="45" r="2.4" fill="#d9925a"/><circle cx="82" cy="55" r="2.4" fill="#d9925a"/></g>`,
  verband: `<path d="M58 64 Q80 70 92 86 L80 94 Q70 80 54 78 Z" fill="#fff" ${S}/><ellipse cx="44" cy="50" rx="34" ry="36" fill="#fff" ${S}/>
    <ellipse cx="44" cy="50" rx="12" ry="13" fill="#e6f1ff" ${S3}/><path d="M18 32 Q30 22 44 20" fill="none" stroke="#dfe8f2" stroke-width="5" stroke-linecap="round"/>`,
  ijs: `<rect x="12" y="20" width="76" height="62" rx="20" fill="#9fdcff" ${S}/><path d="M50 32 V70 M34 41 L66 61 M34 61 L66 41" stroke="#fff" stroke-width="6" stroke-linecap="round"/>
    <rect x="40" y="10" width="20" height="14" rx="5" fill="#4aa8ff" ${S3}/>`,
  luister: `<path d="M24 10 V38 Q24 60 46 60 Q68 60 68 38 V10" fill="none" stroke="#4a7bd9" stroke-width="8" stroke-linecap="round"/>
    <path d="M24 10 V38 Q24 60 46 60 Q68 60 68 38 V10" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round" opacity=".4"/>
    <circle cx="24" cy="10" r="6" fill="#b7c3d1" ${S3}/><circle cx="68" cy="10" r="6" fill="#b7c3d1" ${S3}/>
    <path d="M46 60 Q46 74 62 76" fill="none" stroke="#4a7bd9" stroke-width="8" stroke-linecap="round"/><circle cx="72" cy="78" r="16" fill="#d6dee8" ${S}/><circle cx="72" cy="78" r="7" fill="#a9b6c6"/>`,
  sticker: `<circle cx="50" cy="50" r="42" fill="#fff" ${S}/><path d="M50 18 L59 39 L82 40 L64 54 L70 77 L50 64 L30 77 L36 54 L18 40 L41 39 Z" fill="#ffd23f" ${S3}/>
    <circle cx="44" cy="50" r="3" fill="${INK}"/><circle cx="56" cy="50" r="3" fill="${INK}"/><path d="M44 58 Q50 63 56 58" fill="none" ${S3}/>`,
  lolly: `<path d="M50 56 L64 96" stroke="#fff" stroke-width="10" stroke-linecap="round"/><path d="M50 56 L64 96" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round" opacity=".5"/>
    <circle cx="44" cy="36" r="30" fill="#ff8cc6" ${S}/><path d="M44 36 m0 -6 a6 6 0 1 1 -6 6 a12 12 0 1 1 12 12 a18 18 0 1 1 -18 -18" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/>`
};
const toolSvg = (t: Stap) => `<svg viewBox="0 0 100 100">${TOOL[t]}</svg>`;

/* ---------- patients (viewBox 0 0 360 360) ---------- */
interface Patient {
  naam: string;
  wond: { x: number; y: number; hoek: number; soort: 'schaaf' | 'bult' | 'scheur' };
  hart: [number, number];
  hand: [number, number];
  stappen: Stap[];
  bak: Stap[];
  teken: () => string;
}

function gezicht(cx: number, cy: number, r: number, beer = false) {
  const ey = cy + r * 0.05, ex = r * 0.36;
  const oog = (x: number) => `<ellipse cx="${x}" cy="${ey}" rx="${r * 0.1}" ry="${r * 0.13}" fill="${INK}"/><circle cx="${x + r * 0.035}" cy="${ey - r * 0.045}" r="${r * 0.04}" fill="#fff"/>`;
  const my = cy + r * (beer ? 0.5 : 0.45);
  return `${oog(cx - ex)}${oog(cx + ex)}
    <g class="dk-m0"><path d="M${cx - ex - r * 0.14} ${ey - r * 0.2} L${cx - ex + r * 0.12} ${ey - r * 0.3} M${cx + ex + r * 0.14} ${ey - r * 0.2} L${cx + ex - r * 0.12} ${ey - r * 0.3}" ${S}/>
      <path d="M${cx - r * 0.2} ${my + r * 0.1} Q${cx} ${my - r * 0.1} ${cx + r * 0.2} ${my + r * 0.1}" fill="none" ${S}/>
      <path class="dk-traan" d="M${cx + ex + r * 0.05} ${ey + r * 0.16} q${-r * 0.09} ${r * 0.14} 0 ${r * 0.2} q${r * 0.09} ${-r * 0.06} 0 ${-r * 0.2} Z" fill="#7fd3ff" stroke="${INK}" stroke-width="2.5"/></g>
    <g class="dk-m1"><path d="M${cx - r * 0.2} ${my} Q${cx} ${my + r * 0.16} ${cx + r * 0.2} ${my}" fill="none" ${S}/></g>
    <g class="dk-m2"><path d="M${cx - r * 0.27} ${my - r * 0.04} Q${cx} ${my + r * 0.42} ${cx + r * 0.27} ${my - r * 0.04} Z" fill="#d9566e" ${S}/>
      <circle cx="${cx - r * 0.55}" cy="${cy + r * 0.32}" r="${r * 0.11}" fill="#ff9fb5" opacity=".8"/><circle cx="${cx + r * 0.55}" cy="${cy + r * 0.32}" r="${r * 0.11}" fill="#ff9fb5" opacity=".8"/></g>`;
}

const bank = `<rect x="14" y="272" width="332" height="40" rx="16" fill="#bfe6ff" ${S}/><path d="M30 312 V350 M330 312 V350" ${S}/>`;

function kind(o: { huid: string; haar: string; shirt: string; broek: string; schoen: string; stijl: 'kort' | 'staart' | 'opa'; armR?: 'uit' | 'omhoog' }) {
  const { huid } = o;
  const armR = o.armR === 'omhoog'
    ? `<path d="M232 196 Q276 196 290 168" fill="none" stroke="${INK}" stroke-width="40" stroke-linecap="round"/><path d="M232 196 Q276 196 290 168" fill="none" stroke="${huid}" stroke-width="30" stroke-linecap="round"/>
       <rect x="290" y="96" width="20" height="56" rx="10" fill="${huid}" ${S}/><circle cx="294" cy="160" r="20" fill="${huid}" ${S}/><path d="M282 150 Q290 146 296 150" fill="none" ${S3}/>`
    : `<path d="M232 196 L298 222" fill="none" stroke="${INK}" stroke-width="40" stroke-linecap="round"/><path d="M232 196 L298 222" fill="none" stroke="${huid}" stroke-width="30" stroke-linecap="round"/>
       <circle cx="312" cy="226" r="19" fill="${huid}" ${S}/>`;
  let haar = '', haarAchter = '';
  if (o.stijl === 'kort') haar = `<path d="M112 104 Q108 34 180 32 Q252 34 248 104 Q236 70 212 66 Q196 82 176 70 Q156 82 140 68 Q120 78 112 104 Z" fill="${o.haar}" ${S}/>`;
  if (o.stijl === 'staart') {
    haarAchter = `<circle cx="98" cy="92" r="26" fill="${o.haar}" ${S}/><circle cx="262" cy="92" r="26" fill="${o.haar}" ${S}/>
      <circle cx="116" cy="80" r="9" fill="#ff6fae" ${S3}/><circle cx="244" cy="80" r="9" fill="#ff6fae" ${S3}/>`;
    haar = `<path d="M112 108 Q106 34 180 32 Q254 34 248 108 Q240 74 220 62 Q186 84 140 62 Q118 76 112 108 Z" fill="${o.haar}" ${S}/>`;
  }
  if (o.stijl === 'opa') haar = `<path d="M114 120 Q106 84 124 70 Q132 92 132 116 Z M246 120 Q254 84 236 70 Q228 92 228 116 Z" fill="${o.haar}" ${S}/>
      <path d="M148 150 Q164 136 180 146 Q196 136 212 150 Q196 160 180 152 Q164 160 148 150 Z" fill="${o.haar}" ${S}/>
      <circle cx="156" cy="110" r="19" fill="none" ${S3}/><circle cx="204" cy="110" r="19" fill="none" ${S3}/><path d="M175 108 H185" ${S3}/>`;
  return `${bank}${haarAchter}
    <rect x="138" y="246" width="38" height="92" rx="18" fill="${huid}" ${S}/><rect x="186" y="246" width="38" height="92" rx="18" fill="${huid}" ${S}/>
    <ellipse cx="154" cy="340" rx="27" ry="14" fill="${o.schoen}" ${S}/><ellipse cx="208" cy="340" rx="27" ry="14" fill="${o.schoen}" ${S}/>
    <path d="M126 236 H236 L240 272 Q206 280 186 270 L180 262 L174 270 Q154 280 120 272 Z" fill="${o.broek}" ${S}/>
    <path d="M130 196 L108 258" fill="none" stroke="${INK}" stroke-width="40" stroke-linecap="round"/><path d="M130 196 L108 258" fill="none" stroke="${huid}" stroke-width="30" stroke-linecap="round"/>
    <circle cx="106" cy="266" r="19" fill="${huid}" ${S}/>
    ${armR}
    <rect x="166" y="158" width="28" height="30" fill="${huid}" ${S}/>
    <path d="M126 186 Q140 172 166 172 H194 Q220 172 234 186 L240 246 Q180 256 120 246 Z" fill="${o.shirt}" ${S}/>
    <path d="M118 196 Q124 182 140 180 L146 210 Q130 214 118 210 Z M242 196 Q236 182 220 180 L214 210 Q230 214 242 210 Z" fill="${o.shirt}" ${S}/>
    <circle cx="114" cy="112" r="14" fill="${huid}" ${S}/><circle cx="246" cy="112" r="14" fill="${huid}" ${S}/>
    <circle cx="180" cy="106" r="68" fill="${huid}" ${S}/>
    ${haar}
    <path d="M174 128 Q180 133 186 128" fill="none" ${S3}/>
    ${gezicht(180, 106, 68)}`;
}

function beer() {
  const b = '#c98a52', l = '#f0cfa4';
  return `${bank}
    <circle cx="124" cy="52" r="26" fill="${b}" ${S}/><circle cx="124" cy="52" r="13" fill="${l}"/><circle cx="236" cy="52" r="26" fill="${b}" ${S}/><circle cx="236" cy="52" r="13" fill="${l}"/>
    <ellipse cx="146" cy="300" rx="34" ry="40" fill="${b}" ${S}/><ellipse cx="214" cy="300" rx="34" ry="40" fill="${b}" ${S}/>
    <ellipse cx="146" cy="316" rx="20" ry="18" fill="${l}" ${S3}/><ellipse cx="214" cy="316" rx="20" ry="18" fill="${l}" ${S3}/>
    <path d="M126 196 L104 262" fill="none" stroke="${INK}" stroke-width="50" stroke-linecap="round"/><path d="M126 196 L104 262" fill="none" stroke="${b}" stroke-width="40" stroke-linecap="round"/>
    <path d="M234 196 L302 222" fill="none" stroke="${INK}" stroke-width="50" stroke-linecap="round"/><path d="M234 196 L302 222" fill="none" stroke="${b}" stroke-width="40" stroke-linecap="round"/>
    <ellipse cx="180" cy="228" rx="70" ry="66" fill="${b}" ${S}/><ellipse cx="180" cy="236" rx="42" ry="40" fill="${l}" ${S3}/>
    <path d="M140 176 Q180 192 220 176 L214 190 L196 184 L180 198 L164 184 L146 190 Z" fill="#ff4d6d" ${S3}/>
    <circle cx="180" cy="110" r="72" fill="${b}" ${S}/>
    <ellipse cx="180" cy="136" rx="32" ry="24" fill="${l}" ${S3}/><ellipse cx="180" cy="126" rx="11" ry="8" fill="${INK}"/>
    ${gezicht(180, 102, 62, true)}`;
}

const PATIENTEN: Patient[] = [
  {
    naam: 'Daan', wond: { x: 205, y: 286, hoek: 90, soort: 'schaaf' }, hart: [165, 214], hand: [106, 266],
    stappen: ['spray', 'pleister', 'sticker'], bak: ['spray', 'pleister', 'sticker', 'zalf'],
    teken: () => kind({ huid: '#ffd2b3', haar: '#8a5a3c', shirt: '#7fd3ff', broek: '#4a7bd9', schoen: '#ff8a3d', stijl: 'kort' })
  },
  {
    naam: 'Lotte', wond: { x: 206, y: 60, hoek: 0, soort: 'bult' }, hart: [160, 216], hand: [106, 266],
    stappen: ['luister', 'ijs'], bak: ['luister', 'ijs', 'pleister', 'spray'],
    teken: () => kind({ huid: '#c98e6a', haar: '#3d2a22', shirt: '#ffd23f', broek: '#ff8cc6', schoen: '#a66bff', stijl: 'staart' })
  },
  {
    naam: 'Beer', wond: { x: 276, y: 212, hoek: 21, soort: 'scheur' }, hart: [170, 232], hand: [104, 262],
    stappen: ['zalf', 'verband'], bak: ['zalf', 'verband', 'ijs', 'luister'],
    teken: beer
  },
  {
    naam: 'Opa', wond: { x: 300, y: 112, hoek: 90, soort: 'schaaf' }, hart: [165, 214], hand: [106, 266],
    stappen: ['spray', 'zalf', 'pleister'], bak: ['spray', 'zalf', 'pleister', 'verband'],
    teken: () => kind({ huid: '#ffdcc2', haar: '#e4e4ea', shirt: '#9fe0b0', broek: '#7a6a5a', schoen: '#6b4a3a', stijl: 'opa', armR: 'omhoog' })
  },
  {
    naam: 'Sam', wond: { x: 274, y: 210, hoek: 21, soort: 'schaaf' }, hart: [165, 214], hand: [106, 266],
    stappen: ['spray', 'verband', 'lolly'], bak: ['spray', 'verband', 'lolly', 'ijs'],
    teken: () => kind({ huid: '#f2c29b', haar: '#e8a04a', shirt: '#c79bff', broek: '#2fb36b', schoen: '#4aa8ff', stijl: 'kort' })
  }
];

/** The boo-boo and all treatment layers, drawn at (0,0) and rotated along the limb. */
function wondLagen(p: Patient) {
  const { soort } = p.wond;
  const klein = p.naam === 'Opa';
  const sc = klein ? 0.8 : 1.25;
  let wond = '';
  if (soort === 'schaaf') wond = `<path d="M-22 -8 Q-12 -20 4 -16 Q20 -18 22 -4 Q26 10 10 14 Q-6 20 -18 12 Q-28 4 -22 -8 Z" fill="#ff8f8f" stroke="#e0566a" stroke-width="3"/>
    <path d="M-12 -6 L6 -9 M-14 3 L10 0 M-6 10 L12 7" stroke="#e0566a" stroke-width="3" stroke-linecap="round"/>`;
  if (soort === 'scheur') wond = `<path d="M-20 -4 Q0 6 20 -4" fill="#fff" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
    <circle cx="-6" cy="0" r="7" fill="#fff" stroke="${INK}" stroke-width="2.5"/><circle cx="6" cy="1" r="6" fill="#fff" stroke="${INK}" stroke-width="2.5"/>
    <path d="M-14 -12 V4 M-4 -12 V8 M6 -12 V8 M16 -12 V4" stroke="${INK}" stroke-width="2.5" stroke-linecap="round" opacity=".5"/>`;
  const kiemen = [[-16, -14], [14, -16], [18, 12], [-14, 14]].map(([x, y], i) =>
    `<g class="dk-kiem" style="--d:${i * 0.3}s"><g transform="translate(${x} ${y})"><path d="M-9 -2 Q-8 -10 0 -9 Q9 -10 9 -1 Q10 8 0 9 Q-10 9 -9 -2 Z" fill="#9bd65a" stroke="${INK}" stroke-width="2.5"/>
      <circle cx="-3" cy="-1" r="1.8" fill="${INK}"/><circle cx="3" cy="-1" r="1.8" fill="${INK}"/><path d="M-3 4 Q0 6 3 4" fill="none" stroke="${INK}" stroke-width="1.6" stroke-linecap="round"/></g></g>`).join('');
  const bult = soort === 'bult' ? `<g class="dk-bult"><ellipse cx="0" cy="0" rx="24" ry="18" fill="#ff8f8f" stroke="#e0566a" stroke-width="3"/><ellipse cx="-7" cy="-6" rx="7" ry="4" fill="#ffd0d0"/></g>` : '';
  const verband = [-22, 0, 22].map((x, i) => `<rect class="dk-verband dk-v${i}" x="${x - 12}" y="-20" width="24" height="40" rx="6" fill="#fff" stroke="${INK}" stroke-width="3.5"/>
    <path class="dk-verband dk-v${i}" d="M${x - 5} -13 V13" stroke="#dfe8f2" stroke-width="3"/>`).join('');
  return `<g transform="translate(${p.wond.x} ${p.wond.y}) rotate(${p.wond.hoek}) scale(${sc})">
    <g class="dk-wond">${wond}</g>${bult}
    <g class="dk-kiemen">${soort === 'schaaf' ? kiemen : ''}</g>
    <ellipse class="dk-zalf" cx="0" cy="0" rx="28" ry="22" fill="#fff"/><path class="dk-zalf" d="M-14 -8 Q-4 -14 8 -10" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>
    <g class="dk-pleister-plek"><g class="dk-pleister"><g transform="rotate(-90) translate(-50 -50)">${TOOL.pleister.replace('rotate(-30 50 50)', 'rotate(0)')}</g></g></g>
    <g class="dk-verbanden">${verband}</g>
    <g class="dk-ijs-plek"><g transform="translate(-40 -46) scale(.8)">${TOOL.ijs}</g></g>
  </g>`;
}

/* ---------- game ---------- */
type Zone = { x: number; y: number; r: number };

export function start(v: Veld) {
  v.veld.replaceChildren();
  v.veld.classList.add('dokter-veld');
  const mila = h('div', { class: 'dokter-mila', html: '<img src="spel/dokter/mila-dokter.svg" alt="" draggable="false">' });
  const stage = h('div', { class: 'dokter-stage' });
  const bak = h('div', { class: 'dokter-bak' });
  const hand = h('div', { class: 'dokter-hand' });
  const root = h('div', { class: 'dokter-spel' }, mila, stage, bak, hand);
  v.veld.append(root);

  let patient = 0;
  let stap: Stap | null = null;     // the step we are waiting for (null = busy / talking)
  let actief = false;                // right tool picked up
  let fase: 'gebruik' | 'druk' = 'gebruik';
  let sleept = false, pid = -1;
  let voortgang = 0, drukken = 0, uitgelegd = false, voortgangDezeDruk = false;
  let laatste: [number, number] | null = null;
  let stilSinds = performance.now();
  let klaar: (() => void) | null = null;
  let svg: SVGSVGElement | null = null;
  let p = PATIENTEN[0];
  let raf = 0, vorigeT = 0, beat = 0;

  const knoppen = new Map<Stap, HTMLElement>();

  const naarSvg = (x: number, y: number): [number, number] => {
    const m = svg?.getScreenCTM();
    if (!m) return [0, 0];
    const q = new DOMPoint(x, y).matrixTransform(m.inverse());
    return [q.x, q.y];
  };
  const naarScherm = (x: number, y: number): [number, number] => {
    const m = svg?.getScreenCTM();
    if (!m) return [innerWidth / 2, innerHeight / 2];
    const q = new DOMPoint(x, y).matrixTransform(m);
    return [q.x, q.y];
  };
  const zone = (): Zone => {
    if (!stap) return { x: 0, y: 0, r: 0 };
    if (stap === 'luister') return { x: p.hart[0], y: p.hart[1], r: 70 };
    if (stap === 'sticker' || stap === 'lolly') return { x: 180, y: 190, r: 175 };
    return { x: p.wond.x, y: p.wond.y, r: p.naam === 'Opa' ? 62 : 72 };
  };
  const inZone = (x: number, y: number) => { const z = zone(), [sx, sy] = naarSvg(x, y); return Math.hypot(sx - z.x, sy - z.y) <= z.r; };

  const zetHand = (x: number, y: number) => { const r = root.getBoundingClientRect(); hand.style.transform = `translate(${x - r.left}px, ${y - r.top}px)`; };
  const toonHand = (aan: boolean) => {
    hand.classList.toggle('aan', aan);
    if (aan && stap) hand.innerHTML = `<div class="dokter-hand-in dokter-hand-${stap}">${toolSvg(stap)}</div>`;
  };

  const wenk = () => {
    if (!stap) return;
    if (fase === 'druk' || actief) {
      const z = stage.querySelector('.dokter-doel');
      z?.classList.remove('aan'); void (z as HTMLElement | null)?.getBoundingClientRect(); z?.classList.add('aan');
    } else {
      const b = knoppen.get(stap);
      b?.classList.add('dokter-wenkt');
    }
  };

  const zegOpdracht = () => { if (!stap) return; v.zeg(fase === 'druk' ? DRUK : OPDRACHT[stap]); };
  v.opdracht = () => { zegOpdracht(); wenk(); stilSinds = performance.now(); };

  const stemming = (m: number) => { svg?.setAttribute('class', `dokter-patient-svg dk-mood-${m}`); };
  const fxBij = (sx: number, sy: number, soort: Parameters<typeof fx.spawn>[0], n: number, sc = 0.7) => {
    const [x, y] = naarScherm(sx, sy);
    fx.spawn(soort, x, y, n, sc);
  };

  /* --- progress per kind of step --- */
  const klaarStap = () => {
    if (!stap || !klaar) return;
    const k = klaar; klaar = null;
    k();
  };
  const sprayTik = () => {
    if (!svg) return;
    sound.play('bubbels');
    fxBij(p.wond.x, p.wond.y, 'druppels', 6, 0.5);
    const kiemen = svg.querySelectorAll<SVGGElement>('.dk-kiem:not(.weg)');
    kiemen[0]?.classList.add('weg');
    if (kiemen.length <= 1) klaarStap();
  };
  const verbandLagen = () => {
    svg?.querySelectorAll('.dk-verband').forEach(el => {
      const i = +(el.getAttribute('class')!.match(/dk-v(\d)/)![1]);
      el.classList.toggle('aan', voortgang > (i + 0.5) / 3.3);
    });
  };
  const wrijf = (d: number) => {
    if (!stap || !svg) return;
    if (stap === 'spray') {
      voortgang += d;
      if (voortgang > 70) { voortgang = 0; sprayTik(); }
    } else if (stap === 'zalf') {
      voortgang = Math.min(1, voortgang + d / 520);
      svg.style.setProperty('--zalf', String(0.25 + voortgang * 0.55));
      if (Math.random() < d / 120) { sound.play('penseel'); fxBij(p.wond.x, p.wond.y, 'belletjes', 2, 0.4); }
      if (voortgang >= 1) klaarStap();
    } else if (stap === 'verband') {
      const voor = Math.floor(voortgang * 3.3 + 0.5);
      voortgang = Math.min(1, voortgang + d / 560);
      verbandLagen();
      if (Math.floor(voortgang * 3.3 + 0.5) !== voor) sound.play('plop');
      if (voortgang >= 1) klaarStap();
    }
  };
  const tijd = (dt: number) => {
    if (!stap || !svg) return;
    if (stap === 'ijs') {
      voortgang = Math.min(1, voortgang + dt / 1700);
      svg.style.setProperty('--bult', String(1 - voortgang * 0.85));
      beat += dt;
      if (beat > 450) { beat = 0; fxBij(p.wond.x, p.wond.y - 10, 'wolkjes', 2, 0.4); }
      if (voortgang >= 1) klaarStap();
    } else if (stap === 'luister') {
      voortgang = Math.min(1, voortgang + dt / 1800);
      beat += dt;
      if (beat > 600) { beat = 0; sound.play('pop'); fxBij(p.hart[0], p.hart[1] - 30, 'hartjes', 1, 0.5); svg.querySelector('.dk-hartslag')?.classList.add('klop'); setTimeout(() => svg?.querySelector('.dk-hartslag')?.classList.remove('klop'), 250); }
      if (voortgang >= 1) klaarStap();
    }
  };
  const loop = (t: number) => {
    raf = 0;
    if (v.weg) return;
    const dt = Math.min(60, t - vorigeT); vorigeT = t;
    if (sleept && actief && laatste && (stap === 'ijs' || stap === 'luister')) {
      const binnen = inZone(laatste[0], laatste[1]);
      svg?.classList.toggle('dk-plek-' + stap, binnen);
      if (binnen) tijd(dt);
    }
    if (sleept && actief) raf = requestAnimationFrame(loop);
  };
  const startLoop = () => { if (!raf) { vorigeT = performance.now(); raf = requestAnimationFrame(loop); } };

  const plaats = () => {
    // plaster / sticker / lolly reached the patient
    if (!svg || !stap) return;
    if (stap === 'pleister') {
      svg.classList.add('dk-pleister-op');
      sound.play('plop');
      actief = false; sleept = false; toonHand(false);
      fase = 'druk'; drukken = 0; markeer();
      zetDoel();
      v.zeg(DRUK);
      stilSinds = performance.now();
    } else {
      const g = svg.querySelector<SVGGElement>('.dk-beloning')!;
      g.innerHTML = `<g transform="translate(${stap === 'lolly' ? p.hand[0] - 40 : p.hart[0] - 30} ${stap === 'lolly' ? p.hand[1] - 78 : p.hart[1] - 30}) scale(${stap === 'lolly' ? 0.8 : 0.6})">${TOOL[stap]}</g>`;
      g.classList.add('aan');
      sound.play('stempel');
      actief = false; sleept = false; toonHand(false); markeer();
      klaarStap();
    }
  };
  const druk = () => {
    if (!svg) return;
    const pl = svg.querySelector('.dk-pleister-plek');
    pl?.classList.remove('dk-druk'); void (pl as SVGGElement | null)?.getBoundingClientRect(); pl?.classList.add('dk-druk');
    sound.play('hou');
    fxBij(p.wond.x, p.wond.y, 'sterren', 3, 0.4);
    if (++drukken >= 2) { fase = 'gebruik'; markeer(); klaarStap(); }
  };

  const markeer = () => {
    knoppen.forEach((b, t) => b.classList.toggle('dokter-gekozen', actief && t === stap));
    root.classList.toggle('dokter-actief', !!stap && (actief || fase === 'druk'));
  };
  const zetDoel = () => {
    const d = stage.querySelector<HTMLElement>('.dokter-doel');
    if (!d || !svg || !stap) return;
    const z = zone();
    if (stap === 'sticker' || stap === 'lolly') { d.style.display = 'none'; return; }
    const [x, y] = naarScherm(z.x, z.y), [x2] = naarScherm(z.x + z.r * 0.75, z.y);
    const sr = stage.getBoundingClientRect(), r = x2 - x;
    d.style.display = '';
    d.style.left = `${x - sr.left - r}px`; d.style.top = `${y - sr.top - r}px`; d.style.width = d.style.height = `${2 * r}px`;
  };

  /* --- pointer handling --- */
  root.addEventListener('pointerdown', e => {
    sound.unlock();
    stilSinds = performance.now();
    const knop = (e.target as Element).closest<HTMLElement>('.dokter-tool');
    if (knop) {
      const t = knop.dataset.tool as Stap;
      if (!stap) { bounce(knop); return; }
      if (fase === 'druk') { bounce(knop); v.zeg(DRUK); wenk(); return; }
      if (t !== stap) {
        sound.play('tik');
        knop.classList.remove('schud'); void knop.offsetWidth; knop.classList.add('schud');
        knoppen.get(stap)?.classList.add('dokter-wenkt');
        v.zeg(OEI[stap]);
        return;
      }
      sound.play('kies');
      knop.classList.remove('dokter-wenkt');
      actief = true; markeer();
      voortgangDezeDruk = false;
    } else if (!actief) {
      if (stap && fase === 'druk' && inZone(e.clientX, e.clientY)) druk();
      else if (stap && fase === 'gebruik' && (e.target as Element).closest('.dokter-stage')) knoppen.get(stap)?.classList.add('dokter-wenkt');
      return;
    }
    e.preventDefault();
    sleept = true; pid = e.pointerId;
    try { root.setPointerCapture(e.pointerId); } catch { /* ignore */ }
    laatste = [e.clientX, e.clientY];
    zetHand(e.clientX, e.clientY); toonHand(true);
    if (!knop && stap && inZone(e.clientX, e.clientY)) {
      voortgangDezeDruk = true;
      if (stap === 'spray') sprayTik();
      else if (stap === 'zalf' || stap === 'verband') wrijf(110);
      else if (stap === 'pleister' || stap === 'sticker' || stap === 'lolly') plaats();
    }
    startLoop();
  });
  root.addEventListener('pointermove', e => {
    if (!sleept || e.pointerId !== pid) return;
    stilSinds = performance.now();
    zetHand(e.clientX, e.clientY);
    const vorig = laatste; laatste = [e.clientX, e.clientY];
    if (!actief || !stap || !vorig) return;
    if (!inZone(e.clientX, e.clientY)) return;
    voortgangDezeDruk = true;
    if (stap === 'pleister' || stap === 'sticker' || stap === 'lolly') return plaats();
    const [ax, ay] = naarSvg(vorig[0], vorig[1]), [bx, by] = naarSvg(e.clientX, e.clientY);
    wrijf(Math.hypot(bx - ax, by - ay));
  });
  const los = (e: PointerEvent) => {
    if (e.pointerId !== pid) return;
    sleept = false; pid = -1; laatste = null;
    toonHand(false);
    svg?.classList.remove('dk-plek-ijs', 'dk-plek-luister');
    if (actief && stap && !voortgangDezeDruk && !uitgelegd) { uitgelegd = true; v.zeg(HOE[stap]); }
  };
  root.addEventListener('pointerup', los);
  root.addEventListener('pointercancel', los);

  /* --- idle hint --- */
  const opResize = () => { if (v.weg) removeEventListener('resize', opResize); else zetDoel(); };
  addEventListener('resize', opResize, { passive: true });
  const stil = setInterval(() => {
    if (v.weg) { clearInterval(stil); removeEventListener('resize', opResize); return; }
    if (stap && !sleept && performance.now() - stilSinds > 6500) v.opdracht();
  }, 500);

  /* --- flow --- */
  const doeStap = (s: Stap) => new Promise<void>(res => {
    stap = s; fase = 'gebruik'; actief = false; voortgang = 0; uitgelegd = false; beat = 0;
    markeer(); zetDoel();
    klaar = res;
    stilSinds = performance.now();
    zegOpdracht();
  });

  const toonPatient = (i: number) => {
    p = PATIENTEN[i];
    stage.innerHTML = `<svg class="dokter-patient-svg dk-mood-0" viewBox="0 0 360 360">${p.teken()}${wondLagen(p)}
      <g class="dk-hartslag" transform="translate(${p.hart[0]} ${p.hart[1]})"><path d="M0 10 C-22 -6 -14 -24 0 -14 C14 -24 22 -6 0 10 Z" fill="#ff4d6d" stroke="${INK}" stroke-width="3"/></g>
      <g class="dk-beloning"></g></svg><div class="dokter-doel"></div>`;
    svg = stage.querySelector('svg');
    stage.classList.remove('dokter-in', 'dokter-uit'); void stage.offsetWidth; stage.classList.add('dokter-in');
    bak.replaceChildren(); knoppen.clear();
    const volgorde = [...p.bak].sort(() => Math.random() - 0.5);
    for (const t of volgorde) {
      const b = h('div', { class: `dokter-tool dokter-tool-${t}`, 'data-tool': t, role: 'button', 'aria-label': OPDRACHT[t], html: toolSvg(t) });
      knoppen.set(t, b);
      bak.append(b);
    }
  };

  const speel = async () => {
    for (patient = 0; patient < PATIENTEN.length; patient++) {
      if (v.weg) return;
      v.ronde(patient);
      stap = null;
      toonPatient(patient);
      sound.play('pop');
      await v.zeg(patient === 0 ? EERSTE : patient === PATIENTEN.length - 1 ? LAATSTE : VOLGENDE);
      if (v.weg) return;
      await v.zeg(PIJN[patient]);
      if (v.weg) return;
      for (let k = 0; k < p.stappen.length; k++) {
        const s = p.stappen[k];
        await doeStap(s);
        if (v.weg) return;
        stap = null; actief = false; markeer();
        knoppen.forEach(b => b.classList.remove('dokter-wenkt'));
        sound.play('goed');
        const z = s === 'luister' ? p.hart : s === 'sticker' || s === 'lolly' ? [180, 200] : [p.wond.x, p.wond.y];
        fxBij(z[0], z[1], 'sterren', 10, 0.7);
        if (s === 'spray') svg?.classList.add('dk-schoon');
        if (s === 'ijs') svg?.classList.add('dk-ijs-klaar');
        if (s === 'zalf') svg?.classList.add('dk-zalf-klaar');
        if (s === 'luister') svg?.querySelector('.dk-hartslag')?.classList.add('klaar');
        stemming(k === p.stappen.length - 1 ? 2 : 1);
        await v.zeg(GEDAAN[s]);
        if (v.weg) return;
      }
      stemming(2);
      bounce(stage);
      sound.play('cadeau');
      fxBij(180, 110, 'hartjes', 14, 0.9);
      await v.zeg(DANK);
      if (v.weg) return;
      await wait(400);
      if (v.weg) return;
      stage.classList.add('dokter-uit');
      await wait(450);
    }
    if (v.weg) return;
    clearInterval(stil);
    removeEventListener('resize', opResize);
    v.veld.classList.remove('dokter-veld');
    v.einde('dokter', () => start(v));
  };
  speel();
}
