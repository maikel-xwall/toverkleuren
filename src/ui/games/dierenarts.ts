// Game "Dierenarts Mila": Mila is dierenarts en verzorgt vijf dieren (één ster per dier).
// Elk dier heeft een eigen probleem en 2-3 verzorg-stappen. Je sleept het juiste gereedschap
// (dat wiebelt) naar het dier, of wrijft ermee over het dier. Fout gereedschap = een lieve hint.
import './dierenarts.css';
import type { Veld } from '../spellen';
import { sound } from '../../audio/sound';
import { fx } from '../../engine/fx';
import type { ParticleType } from '../../engine/types';
import { h, wait } from '../dom';
import { Z, WELKOM, DANK, GOED, WRIJF, oeiPak, GEREEDSCHAP, type Gereedschap } from './dierenarts-zinnen';
export { zinnen } from './dierenarts-zinnen';

const INK = '#2b2233';
const SW = (w = 4.5) => `stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const S = SW();
const schud = <T>(a: T[]) => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const kies = <T>(a: readonly T[]) => a[Math.floor(Math.random() * a.length)];

/* ---------- gereedschap (viewBox 0 0 100 100) ---------- */
const ICOON: Record<Gereedschap, string> = {
  spons: `<rect x="12" y="32" width="76" height="50" rx="14" fill="#ffe14d" ${S}/><path d="M12 48 V44 Q12 32 26 32 H74 Q88 32 88 44 V48 Z" fill="#6fd08c" ${S}/>
    <g fill="#f2b81f"><ellipse cx="30" cy="62" rx="6" ry="4"/><ellipse cx="54" cy="70" rx="5" ry="3.5"/><ellipse cx="70" cy="60" rx="6" ry="4"/><ellipse cx="44" cy="58" rx="3" ry="2.5"/></g>
    <g fill="#fff" stroke="#8fcff5" stroke-width="3"><circle cx="76" cy="20" r="9"/><circle cx="58" cy="16" r="5"/><circle cx="90" cy="30" r="4"/></g>`,
  douche: `<path d="M20 92 L44 58" stroke="${INK}" stroke-width="19" stroke-linecap="round"/><path d="M20 92 L44 58" stroke="#c4cedc" stroke-width="10" stroke-linecap="round"/>
    <circle cx="58" cy="38" r="25" fill="#8fd0ff" ${S}/><circle cx="58" cy="38" r="16" fill="#e2f4ff"/>
    <g fill="${INK}"><circle cx="58" cy="38" r="2.6"/><circle cx="50" cy="33" r="2.6"/><circle cx="66" cy="33" r="2.6"/><circle cx="50" cy="44" r="2.6"/><circle cx="66" cy="44" r="2.6"/></g>
    <g fill="#5fb8ff" ${SW(3)}><path d="M84 62 q5 7 0 10 q-5 -3 0 -10Z"/><path d="M74 74 q5 7 0 10 q-5 -3 0 -10Z"/><path d="M92 78 q5 7 0 10 q-5 -3 0 -10Z"/></g>`,
  handdoek: `<rect x="14" y="20" width="72" height="64" rx="12" fill="#ff9fcf" ${S}/><path d="M14 36 H86" ${S} fill="none"/>
    <rect x="14" y="60" width="72" height="12" fill="#fff" ${S}/><path d="M24 84 v7 M36 84 v7 M48 84 v7 M60 84 v7 M72 84 v7" ${S} fill="none"/>`,
  pincet: `<path d="M50 10 L28 86 M50 10 L72 86" stroke="${INK}" stroke-width="15" stroke-linecap="round" fill="none"/>
    <path d="M50 10 L28 86 M50 10 L72 86" stroke="#d6dde8" stroke-width="7" stroke-linecap="round" fill="none"/><circle cx="50" cy="12" r="9" fill="#ff6fae" ${S}/>`,
  zalf: `<path d="M22 18 H78 L68 68 H32 Z" fill="#fff" ${S}/><path d="M22 18 H78" stroke="${INK}" stroke-width="8" stroke-linecap="round"/>
    <rect x="31" y="32" width="38" height="20" rx="5" fill="#7fd3ff"/><path d="M50 36 V48 M44 42 H56" stroke="#fff" stroke-width="5" stroke-linecap="round"/>
    <rect x="38" y="68" width="24" height="20" rx="5" fill="#ff6fae" ${S}/>`,
  verband: `<path d="M40 76 H88 V60 H58" fill="#fff" ${S}/><circle cx="40" cy="48" r="29" fill="#fff" ${S}/><circle cx="40" cy="48" r="10" fill="#efe2d2" ${S}/>
    <path d="M74 63 V73 M69 68 H79" stroke="#ff5d73" stroke-width="4" stroke-linecap="round"/>`,
  wortel: `<g ${S} fill="#6fd08c"><ellipse cx="56" cy="18" rx="7" ry="15" transform="rotate(-30 56 18)"/><ellipse cx="68" cy="16" rx="7" ry="15"/><ellipse cx="80" cy="20" rx="7" ry="15" transform="rotate(30 80 20)"/></g>
    <path d="M48 30 Q70 22 88 34 L34 92 Q28 94 28 88 Z" fill="#ff9a3c" ${S}/><path d="M56 46 l10 5 M46 60 l9 5 M38 74 l7 4" ${S} fill="none"/>`,
  gieter: `<path d="M30 42 Q30 16 50 16 Q68 16 66 42" fill="none" stroke="${INK}" stroke-width="7"/><path d="M64 64 L88 36 L94 42 L70 74 Z" fill="#7fb8ff" ${S}/>
    <rect x="16" y="40" width="54" height="50" rx="10" fill="#7fb8ff" ${S}/><circle cx="91" cy="38" r="7" fill="#bfe1ff" ${S}/><path d="M24 56 H62" stroke="#bfe1ff" stroke-width="6" stroke-linecap="round"/>`,
  hand: `<g fill="#ffdcc2" ${S}><rect x="27" y="14" width="12" height="44" rx="6"/><rect x="40" y="8" width="12" height="48" rx="6"/><rect x="53" y="10" width="12" height="46" rx="6"/><rect x="66" y="18" width="11" height="40" rx="5.5"/>
    <ellipse cx="24" cy="62" rx="9" ry="16" transform="rotate(-40 24 62)"/><rect x="26" y="44" width="52" height="46" rx="22"/></g><path d="M52 66 c-4-6-14-4-14 3 c0 6 8 10 14 15 c6-5 14-9 14-15 c0-7-10-9-14-3Z" fill="#ff6f9a"/>`,
  thermometer: `<g transform="rotate(-40 50 50)"><rect x="40" y="6" width="20" height="70" rx="10" fill="#fff" ${S}/><rect x="46" y="34" width="8" height="44" rx="4" fill="#ff5d73"/>
    <circle cx="50" cy="82" r="13" fill="#ff5d73" ${S}/><path d="M60 20 h-6 M60 30 h-6 M60 40 h-6 M60 50 h-6" ${SW(3)} fill="none"/></g>`,
  lepel: `<path d="M50 52 L88 90" stroke="${INK}" stroke-width="15" stroke-linecap="round"/><path d="M50 52 L88 90" stroke="#d6dde8" stroke-width="7" stroke-linecap="round"/>
    <ellipse cx="36" cy="36" rx="27" ry="20" transform="rotate(45 36 36)" fill="#d6dde8" ${S}/><ellipse cx="34" cy="34" rx="18" ry="12" transform="rotate(45 34 34)" fill="#ff7ab8"/><circle cx="28" cy="30" r="4" fill="#fff"/>`,
  deken: `<rect x="10" y="26" width="80" height="54" rx="12" fill="#8fd0ff" ${S}/><path d="M10 52 H90" ${S} fill="none"/>
    <path d="M10 68 H90" stroke="#fff" stroke-width="7"/><g fill="#fff"><circle cx="28" cy="40" r="4"/><circle cx="50" cy="38" r="4"/><circle cx="72" cy="40" r="4"/></g>
    <path d="M50 62 c-3-4-9-2-9 2 c0 3 5 6 9 9 c4-3 9-6 9-9 c0-4-6-6-9-2Z" fill="#ff8cc6" stroke="${INK}" stroke-width="2.5"/>`,
  borstel: `<path d="M64 56 L90 86" stroke="${INK}" stroke-width="17" stroke-linecap="round"/><path d="M64 56 L90 86" stroke="#d99a5b" stroke-width="9" stroke-linecap="round"/>
    <path d="M14 52 H74" stroke="${INK}" stroke-width="5"/><path d="M20 54 v14 M28 54 v16 M36 54 v16 M44 54 v16 M52 54 v16 M60 54 v16 M68 54 v14" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
    <path d="M12 52 Q12 22 44 22 Q76 22 76 52 Z" fill="#ff8cc6" ${S}/><circle cx="32" cy="36" r="4" fill="#fff"/>`,
  strik: `<path d="M50 50 L84 30 Q96 50 84 70 Z M50 50 L16 30 Q4 50 16 70 Z" fill="#ff6fae" ${S}/><path d="M46 54 L36 90 L46 84 L50 92 M54 54 L64 90 L54 84" fill="#ff6fae" ${S}/>
    <circle cx="50" cy="50" r="11" fill="#ffd23f" ${S}/>`,
  appel: `<path d="M50 28 Q50 16 56 8" ${SW(6)} fill="none"/><path d="M54 20 Q66 6 82 12 Q72 28 54 20Z" fill="#6fd08c" ${S}/>
    <path d="M50 30 C30 18 10 34 14 58 C18 82 38 94 50 86 C62 94 82 82 86 58 C90 34 70 18 50 30 Z" fill="#ff4d5e" ${S}/><ellipse cx="30" cy="48" rx="6" ry="10" fill="#fff" opacity=".7"/>`
};

/* ---------- kleine svg-bouwstenen voor op het dier (in de coördinaten van de kleurplaat) ---------- */
const lijn = (d: string, w = 12, kleur = INK) => `<path d="${d}" stroke="${kleur}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`;
const brauwen = (x1: number, x2: number, y: number, r: number) =>
  lijn(`M${x1 - 0.85 * r} ${y - 1.2 * r} L${x1 + 0.55 * r} ${y - 1.65 * r} M${x2 + 0.85 * r} ${y - 1.2 * r} L${x2 - 0.55 * r} ${y - 1.65 * r}`, 13);
const traan = (x: number, y: number) =>
  `<path class="dierenarts-traan" d="M${x} ${y - 28} Q${x + 20} ${y} ${x + 17} ${y + 10} A17 17 0 1 1 ${x - 17} ${y + 10} Q${x - 20} ${y} ${x} ${y - 28}Z" fill="#7fd3ff" stroke="${INK}" stroke-width="6"/>`;
const pruillip = (cx: number, cy: number, rx: number, ry: number, kleur: string, d: string) =>
  `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${kleur}"/>${lijn(d, 10)}`;
const verdriet = (inhoud: string) => `<g class="dierenarts-verdriet">${inhoud}</g>`;
const klodder = (x: number, y: number, r: number) =>
  `<g class="dierenarts-v" fill="#6b4423"><circle cx="${x}" cy="${y}" r="${r}"/><circle cx="${x + 0.6 * r}" cy="${y - 0.45 * r}" r="${0.55 * r}"/><circle cx="${x - 0.6 * r}" cy="${y + 0.35 * r}" r="${0.5 * r}"/><circle cx="${x + 1.05 * r}" cy="${y + 0.55 * r}" r="${0.2 * r}"/><circle cx="${x - 1.1 * r}" cy="${y - 0.4 * r}" r="${0.16 * r}"/></g>`;
const schuim = (x: number, y: number, r: number) =>
  `<g class="dierenarts-v" fill="#fff" stroke="#8fcff5" stroke-width="5" style="opacity:0"><circle cx="${x - 0.4 * r}" cy="${y + 0.1 * r}" r="${0.55 * r}"/><circle cx="${x + 0.35 * r}" cy="${y - 0.25 * r}" r="${0.6 * r}"/><circle cx="${x + 0.3 * r}" cy="${y + 0.45 * r}" r="${0.42 * r}"/><circle cx="${x - 0.75 * r}" cy="${y - 0.55 * r}" r="${0.25 * r}"/></g>`;
const druppels = (x: number, y: number, r: number) => {
  const k = r / 40;
  const d = (dx: number, dy: number) => `<path d="M${x + dx} ${y + dy - 26 * k} q${20 * k} ${26 * k} 0 ${40 * k} q${-20 * k} ${-14 * k} 0 ${-40 * k}Z"/>`;
  return `<g class="dierenarts-v" fill="#8fd0ff" stroke="${INK}" stroke-width="5" style="opacity:0">${d(-0.5 * r, 0)}${d(0.4 * r, -0.4 * r)}${d(0.2 * r, 0.6 * r)}</g>`;
};
const klit = (x: number, y: number, r: number) => {
  const pts: string[] = [];
  for (let i = 0; i <= 26; i++) {
    const a = i * 2.35, rr = r * (0.45 + 0.55 * ((i * 7) % 5) / 4);
    pts.push(`${(x + Math.cos(a) * rr).toFixed(1)} ${(y + Math.sin(a) * rr).toFixed(1)}`);
  }
  return `<g class="dierenarts-v"><circle cx="${x}" cy="${y}" r="${r * 0.95}" fill="#8b45b8"/>${lijn('M' + pts.join(' L'), 7)}</g>`;
};
const hartje = (x: number, y: number, s: number, kleur = '#ff6f9a') =>
  `<path d="M${x} ${y - 0.3 * s} c${-0.4 * s} ${-0.6 * s} ${-1.4 * s} ${-0.4 * s} ${-1.4 * s} ${0.3 * s} c0 ${0.6 * s} ${0.8 * s} ${s} ${1.4 * s} ${1.5 * s} c${0.6 * s} ${-0.5 * s} ${1.4 * s} ${-0.9 * s} ${1.4 * s} ${-1.5 * s} c0 ${-0.7 * s} ${-1 * s} ${-0.9 * s} ${-1.4 * s} ${-0.3 * s}Z" fill="${kleur}" stroke="${INK}" stroke-width="5"/>`;
/** Opleg-plaatje (verborgen tot het gereedschap gebruikt is). */
const op = (naam: string, inhoud: string, aan = false) => `<g class="dierenarts-o${aan ? ' dierenarts-aan' : ''}" data-o="${naam}">${inhoud}</g>`;

/* ---------- dieren en hun stappen ---------- */
type Dier = keyof typeof Z;
type Zone = [number, number, number];
interface Vlek { x: number; y: number; r: number; weg?: SVGElement | null; erbij?: SVGElement | null; hp: number }
interface Stap {
  tool: Gereedschap;
  zone: Zone;
  /** Wrijven: vlekken die weg (of erbij) moeten, of gewoon een afstand wrijven in de zone. */
  wrijf?: { vlekken?: (d: Ctx) => Vlek[]; afstand?: number; fx: ParticleType; geluid: string };
  /** Wat er gebeurt als de stap gelukt is. */
  na?: (d: Ctx) => Promise<void>;
}
interface DierDef { vb: string; extra: string; begin?: (d: Ctx) => void; stappen: Stap[]; eind?: (d: Ctx) => Promise<void> }
interface Ctx {
  svg: SVGSVGElement;
  o(naam: string): SVGElement;
  aan(naam: string, ja?: boolean): void;
  scherm(x: number, y: number): [number, number];
  fx(type: ParticleType, x: number, y: number, n: number, s?: number): void;
  weg(): boolean;
}

/** Vlekken op vaste plekken: elk plekje heeft een 'weg'-laag en (optioneel) een 'erbij'-laag. */
const vlekkenUit = (plekken: number[][], weg: string | null, erbij: string | null) => (d: Ctx): Vlek[] =>
  plekken.map(([x, y, r], i) => ({ x, y, r, hp: 1, weg: weg ? d.o(`${weg}-${i}`) : null, erbij: erbij ? d.o(`${erbij}-${i}`) : null }));
const laag = (naam: string, plekken: number[][], f: (x: number, y: number, r: number) => string) =>
  plekken.map(([x, y, r], i) => f(x, y, r).replace('<g class="dierenarts-v"', `<g class="dierenarts-v" data-o="${naam}-${i}"`)).join('');

const MODDER = [[330, 660, 52], [620, 700, 46], [470, 830, 42], [650, 850, 34], [650, 270, 40], [345, 300, 36], [500, 590, 40]];
const KLITTEN = [[668, 218, 40], [618, 262, 40], [580, 330, 40], [556, 410, 38], [205, 505, 38], [163, 595, 38], [158, 690, 36]];

const DIEREN: Record<Dier, DierDef> = {
  hond: {
    vb: '190 160 640 790',
    extra: verdriet(brauwen(420, 580, 360, 52) + traan(372, 440) + pruillip(500, 508, 74, 26, '#fff1dc', 'M500 470 L500 492 M455 532 Q500 494 545 532'))
      + laag('modder', MODDER, klodder) + laag('schuim', MODDER, schuim) + laag('nat', MODDER, druppels),
    stappen: [
      { tool: 'spons', zone: [500, 600, 330], wrijf: { vlekken: vlekkenUit(MODDER, 'modder', 'schuim'), fx: 'belletjes', geluid: 'bubbels' } },
      { tool: 'douche', zone: [500, 600, 330], wrijf: { vlekken: vlekkenUit(MODDER, 'schuim', 'nat'), fx: 'druppels', geluid: 'bubbels' } },
      { tool: 'handdoek', zone: [500, 600, 330], wrijf: { vlekken: vlekkenUit(MODDER, 'nat', null), fx: 'wolkjes', geluid: 'penseel' } }
    ],
    async eind(d) {
      // het hondje schudt zich uit
      d.svg.classList.add('dierenarts-schudt');
      sound.play('pop');
      for (let i = 0; i < 3; i++) { d.fx('druppels', 500 + (i - 1) * 260, 520, 8, 0.8); await wait(220); }
      await wait(500);
      d.svg.classList.remove('dierenarts-schudt');
    }
  },
  kat: {
    vb: '170 120 680 830',
    extra: verdriet(brauwen(410, 590, 375, 56) + traan(360, 455) + pruillip(500, 490, 46, 18, '#fff3e0', 'M500 458 L500 476 M466 502 Q500 476 534 502'))
      + op('doorn', `<ellipse cx="598" cy="872" rx="40" ry="20" fill="#ff8a8a" opacity=".75"/><path d="M574 876 L700 762 L620 892 Z" fill="#7a4b2a" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/>
        <g class="dierenarts-au">${lijn('M712 818 l40 -16 M714 866 l44 4 M540 806 l-20 -32 M512 846 l-38 -10', 11, '#ff4d5e')}</g>`, true)
      + `<g class="dierenarts-v" data-o="zalf" style="opacity:0"><ellipse cx="596" cy="866" rx="50" ry="22" fill="#fff" stroke="#b9e6ff" stroke-width="6"/><ellipse cx="580" cy="860" rx="14" ry="6" fill="#e7f6ff"/></g>`
      + op('verband', `<rect x="520" y="838" width="142" height="80" rx="36" fill="#fff" stroke="${INK}" stroke-width="7"/>${lijn('M556 842 V914 M626 842 V914', 5, '#e2d3c2')}${hartje(591, 874, 22)}`),
    stappen: [
      {
        tool: 'pincet', zone: [610, 850, 140],
        async na(d) {
          d.o('doorn').classList.add('dierenarts-eruit');
          sound.play('pop');
          d.fx('sterren', 620, 840, 8, 0.6);
          await wait(500);
        }
      },
      { tool: 'zalf', zone: [595, 868, 150], wrijf: { vlekken: d => [{ x: 595, y: 868, r: 60, hp: 1, erbij: d.o('zalf') }], fx: 'sterren', geluid: 'glitter' } },
      { tool: 'verband', zone: [595, 868, 150], async na(d) { d.aan('verband'); sound.play('plop'); await wait(400); } }
    ]
  },
  konijn: {
    vb: '120 50 800 900',
    extra: verdriet(brauwen(430, 570, 400, 50) + traan(378, 468))
      + `<path d="M135 838 H295 L276 900 Q215 918 154 900 Z" fill="#ff8cc6" stroke="${INK}" stroke-width="8" stroke-linejoin="round"/>`
      + op('water', `<ellipse cx="215" cy="840" rx="72" ry="14" fill="#5fb8ff" stroke="${INK}" stroke-width="6"/><ellipse cx="190" cy="837" rx="18" ry="4" fill="#d6efff"/>`)
      + op('denk', `<g transform="translate(760 230) scale(1.5) translate(-760 -230)"><g fill="#fff" stroke="${INK}" stroke-width="7"><circle cx="652" cy="300" r="12"/><circle cx="682" cy="258" r="18"/>
        <path d="M700 200 a40 40 0 0 1 50 -60 a45 45 0 0 1 80 10 a38 38 0 0 1 10 70 a40 40 0 0 1 -60 20 a42 42 0 0 1 -80 -40Z"/></g>
        <g transform="translate(728 116) scale(1.1)">${ICOON.wortel.replace(/stroke-width="4.5"/g, 'stroke-width="5"')}</g></g>`, true),
    stappen: [
      {
        tool: 'wortel', zone: [500, 480, 170],
        async na(d) {
          d.aan('denk', false);
          d.svg.classList.add('dierenarts-eet');
          for (let i = 0; i < 3; i++) { sound.play('pop'); d.fx('blaadjes', 600, 600, 3, 0.4); d.svg.classList.toggle('dierenarts-knabbel'); await wait(330); }
          d.svg.classList.remove('dierenarts-knabbel');
        }
      },
      {
        tool: 'gieter', zone: [215, 830, 150],
        async na(d) { d.fx('druppels', 215, 800, 10, 0.7); sound.play('bubbels'); await wait(350); d.aan('water'); await wait(400); }
      },
      { tool: 'hand', zone: [500, 520, 330], wrijf: { afstand: 1500, fx: 'hartjes', geluid: 'glitter' } }
    ]
  },
  varken: {
    vb: '120 170 780 700',
    extra: `<defs><filter id="dierenarts-ziek"><feColorMatrix type="hueRotate" values="105"/><feColorMatrix type="saturate" values=".55"/></filter>
        <filter id="dierenarts-beter"><feColorMatrix type="hueRotate" values="45"/><feColorMatrix type="saturate" values=".8"/></filter></defs>`
      + verdriet(brauwen(650, 770, 355, 40) + traan(612, 415) + pruillip(710, 528, 48, 17, '#ffc2d6', 'M680 540 Q710 516 740 540'))
      + op('thermo', `<g transform="rotate(24 712 532)"><rect x="704" y="518" width="176" height="30" rx="15" fill="#fff" stroke="${INK}" stroke-width="7"/>
        <rect class="dierenarts-kwik" x="716" y="528" width="146" height="10" rx="5" fill="#ff5d73"/>${lijn('M760 520 v10 M790 520 v10 M820 520 v10 M850 520 v10', 4)}
        <circle cx="712" cy="533" r="19" fill="#ff5d73" stroke="${INK}" stroke-width="7"/></g>`)
      + op('lepel', `<g>${lijn('M752 552 L870 640', 26)}${lijn('M752 552 L870 640', 12, '#d6dde8')}
        <ellipse cx="724" cy="534" rx="44" ry="28" transform="rotate(36 724 534)" fill="#d6dde8" stroke="${INK}" stroke-width="7"/>
        <ellipse class="dierenarts-medicijn" cx="722" cy="532" rx="30" ry="17" transform="rotate(36 722 532)" fill="#ff7ab8"/></g>`)
      + op('deken', `<path d="M196 486 Q410 404 604 476 L650 742 Q420 806 186 744 Z" fill="#8fd0ff" stroke="${INK}" stroke-width="9" stroke-linejoin="round"/>
        ${lijn('M200 700 Q420 760 642 700', 20, '#fff')}<g fill="#fff"><circle cx="300" cy="540" r="12"/><circle cx="420" cy="510" r="12"/><circle cx="530" cy="530" r="12"/><circle cx="360" cy="620" r="12"/><circle cx="480" cy="620" r="12"/><circle cx="580" cy="620" r="12"/></g>
        ${hartje(420, 570, 30, '#ff8cc6')}`)
      + op('dicht', lijn('M622 352 Q650 380 678 352 M742 352 Q770 380 798 352', 10)),
    begin(d) { d.svg.querySelector('.dierenarts-lijf')!.setAttribute('filter', 'url(#dierenarts-ziek)'); },
    stappen: [
      {
        tool: 'thermometer', zone: [712, 520, 150],
        async na(d) {
          d.aan('thermo');
          await wait(250);
          d.svg.classList.add('dierenarts-meet');
          sound.play('hou');
          await wait(2000);
          if (d.weg()) return;
          sound.play('tik');
          d.fx('sterren', 860, 560, 5, 0.5);
          await wait(300);
        }
      },
      {
        tool: 'lepel', zone: [712, 520, 150],
        async na(d) {
          d.aan('thermo', false);
          d.aan('lepel');
          await wait(650);
          d.svg.classList.add('dierenarts-geslikt');
          sound.play('plop');
          await wait(450);
          d.aan('lepel', false);
          d.svg.querySelector('.dierenarts-lijf')!.setAttribute('filter', 'url(#dierenarts-beter)');
          d.fx('sterren', 710, 470, 8, 0.6);
          await wait(300);
        }
      },
      {
        tool: 'deken', zone: [440, 580, 260],
        async na(d) {
          d.aan('deken');
          sound.play('tover');
          d.svg.querySelector('.dierenarts-lijf')!.removeAttribute('filter');
          d.fx('toverstof', 440, 600, 14, 0.8);
          await wait(500);
        }
      }
    ],
    async eind(d) {
      d.svg.classList.add('dierenarts-slaapt');
      d.aan('dicht');
      for (let i = 0; i < 3; i++) { d.fx('zzz', 790, 300, 2, 0.8); await wait(450); }
    }
  },
  pony: {
    vb: '100 120 790 730',
    extra: verdriet(lijn('M712 254 L770 236', 13) + traan(716, 340) + pruillip(815, 405, 34, 14, '#ffe9d1', 'M792 416 Q815 398 842 410'))
      + laag('klit', KLITTEN, klit)
      + op('strik', `<g transform="translate(632 262) rotate(-20) scale(1.5)"><path d="M0 0 L34 -20 Q46 0 34 20 Z M0 0 L-34 -20 Q-46 0 -34 20 Z" fill="#ff6fae" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><circle r="11" fill="#ffd23f" stroke="${INK}" stroke-width="5"/></g>`)
      + op('appel', `<g transform="translate(818 402) scale(1.1)"><g transform="translate(-50 -50)">${ICOON.appel}</g></g>`),
    stappen: [
      { tool: 'borstel', zone: [420, 420, 330], wrijf: { vlekken: vlekkenUit(KLITTEN, 'klit', null), fx: 'toverstof', geluid: 'penseel' } },
      { tool: 'strik', zone: [610, 290, 160], async na(d) { d.aan('strik'); sound.play('tover'); d.fx('sterren', 632, 262, 8, 0.6); await wait(450); } },
      {
        tool: 'appel', zone: [815, 390, 150],
        async na(d) {
          d.aan('appel');
          await wait(450);
          const a = d.o('appel');
          for (const s of [0.7, 0.4, 0]) { sound.play('pop'); a.style.transform = `scale(${s})`; await wait(330); }
        }
      }
    ]
  }
};

/* ---------- het spel ---------- */
export function start(v: Veld) {
  const root = h('div', { class: 'dierenarts-spel' });
  const mila = h('img', { class: 'dierenarts-mila', src: 'spel/dierenarts/mila.svg', alt: '', draggable: 'false' });
  const podium = h('div', { class: 'dierenarts-podium' });
  const dock = h('div', { class: 'dierenarts-dock' });
  root.append(mila, podium, dock);
  v.veld.replaceChildren(root);

  const bron = new Map<Dier, Promise<string>>();
  const laad = (n: Dier) => {
    if (!bron.has(n)) bron.set(n, fetch(`spel/dierenarts/${n}.svg`).then(r => r.text()).catch(() => '<svg></svg>'));
    return bron.get(n)!;
  };
  const volgorde = schud(Object.keys(DIEREN) as Dier[]);
  volgorde.forEach(laad);

  let ctx: Ctx | null = null;
  let stap: Stap | null = null, stapKlaar: (() => void) | null = null, vlekken: Vlek[] = [], gewreven = 0;
  let laatste = performance.now(), geluidT = 0, fxT = 0, hintT = 0, vliegt = false;
  let sleep: { tool: Gereedschap; el: HTMLElement; id: number; sx: number; sy: number; bewogen: boolean; vanDock: boolean; px?: number; py?: number; dx: number; dy: number } | null = null;
  const tools = new Map<Gereedschap, HTMLElement>();
  let ring: SVGCircleElement | null = null;

  const klok = setInterval(() => {
    if (v.weg) { clearInterval(klok); return; }
    if (!stap || sleep || performance.now() - laatste < 6500) return;
    laatste = performance.now();
    v.opdracht();
    wenk();
  }, 500);

  function wenk() {
    if (!stap) return;
    const t = tools.get(stap.tool);
    if (t) { t.classList.remove('dierenarts-wenk'); void t.offsetWidth; t.classList.add('dierenarts-wenk'); }
    toonRing(true);
    setTimeout(() => { if (!sleep) toonRing(false); }, 2400);
  }
  function toonRing(ja: boolean) { ring?.classList.toggle('dierenarts-aan', ja && !!stap); }

  /** Schermpunt → punt in de tekening. */
  function inTekening(x: number, y: number) {
    const m = ctx!.svg.getScreenCTM();
    if (!m) return [0, 0];
    const p = new DOMPoint(x, y).matrixTransform(m.inverse());
    return [p.x, p.y];
  }
  const rootPos = () => root.getBoundingClientRect();
  function zetZweef(el: HTMLElement, x: number, y: number) {
    const r = rootPos();
    el.style.transform = `translate(${x - r.left}px, ${y - r.top}px)`;
  }

  /* --- slepen en wrijven --- */
  function begin(tool: Gereedschap, e: PointerEvent, vanDock: boolean, vangEl: HTMLElement) {
    if (!stap || !ctx) return;
    const el = h('div', { class: 'dierenarts-zweef', html: `<svg viewBox="0 0 100 100">${ICOON[tool]}</svg>` });
    root.append(el);
    const touch = e.pointerType !== 'mouse';
    sleep = { tool, el, id: e.pointerId, sx: e.clientX, sy: e.clientY, bewogen: !vanDock, vanDock, dx: touch ? -14 : 0, dy: touch ? -46 : 0 };
    zetZweef(el, e.clientX + sleep.dx, e.clientY + sleep.dy);
    try { vangEl.setPointerCapture(e.pointerId); } catch { /* */ }
    tools.get(tool)?.classList.add('dierenarts-weg');
    toonRing(true);
    laatste = performance.now();
    if (!vanDock) beweeg(e);
  }
  function beweeg(e: PointerEvent) {
    if (!sleep || e.pointerId !== sleep.id || !stap || !ctx) return;
    const x = e.clientX + sleep.dx, y = e.clientY + sleep.dy;
    zetZweef(sleep.el, x, y);
    if (Math.hypot(e.clientX - sleep.sx, e.clientY - sleep.sy) > 14) sleep.bewogen = true;
    if (!sleep.bewogen) return;
    const [px, py] = inTekening(x, y);
    const stuk = sleep.px === undefined ? 0 : Math.min(140, Math.hypot(px - sleep.px, py - (sleep.py ?? py)));
    sleep.px = px; sleep.py = py;
    const [zx, zy, zr] = stap.zone;
    const inZone = Math.hypot(px - zx, py - zy) < zr;
    if (!stap.wrijf) {
      if (inZone) gelukt(true);
      return;
    }
    if (!stuk) return;
    let raak = false;
    if (stap.wrijf.vlekken) {
      for (const vl of vlekken) {
        if (vl.hp <= 0 || Math.hypot(px - vl.x, py - vl.y) > vl.r + 100) continue;
        vl.hp = Math.max(0, vl.hp - stuk / 220);
        if (vl.weg) vl.weg.style.opacity = String(vl.hp);
        if (vl.erbij) vl.erbij.style.opacity = String(1 - vl.hp);
        raak = true;
      }
    } else if (inZone) { gewreven += stuk; raak = true; }
    sleep.el.classList.toggle('dierenarts-poets', raak);
    if (!raak) return;
    laatste = performance.now();
    if (laatste - geluidT > 380) { geluidT = laatste; sound.play(stap.wrijf.geluid); }
    if (laatste - fxT > 160) { fxT = laatste; fx.spawn(stap.wrijf.fx, x, y, 1, 0.55); }
    // vergevingsgezind: als bijna alles schoon is, gaat de rest vanzelf
    const klaar = stap.wrijf.vlekken ? vlekken.reduce((t, vl) => t + vl.hp, 0) <= Math.max(0.3, vlekken.length * 0.2) : gewreven >= (stap.wrijf.afstand ?? 1000);
    if (klaar) gelukt(true);
  }
  async function los(e: PointerEvent) {
    if (!sleep || e.pointerId !== sleep.id) return;
    const s = sleep;
    sleep = null;
    if (!stap || !ctx) return terug(s.el, s.tool);
    if (!s.bewogen && s.vanDock) {
      // alleen getikt: het gereedschap vliegt zelf naar het dier
      const [zx, zy] = stap.zone;
      const doel = stap.wrijf?.vlekken ? vlekken.find(vl => vl.hp > 0) ?? { x: zx, y: zy } : { x: zx, y: zy };
      const [sx, sy] = ctx.scherm(doel.x, doel.y);
      s.el.classList.add('dierenarts-vlieg');
      zetZweef(s.el, sx, sy);
      vliegt = true;
      await wait(480);
      vliegt = false;
      if (v.weg || !stap) return;
      if (!stap.wrijf) { sleep = s; gelukt(true); sleep = null; return; }
      s.el.classList.add('dierenarts-demo');
      if (performance.now() - hintT > 4000) { hintT = performance.now(); void v.zeg(WRIJF); }
      await wait(1300);
      laatste = performance.now();
      return terug(s.el, s.tool);
    }
    toonRing(false);
    terug(s.el, s.tool);
  }
  async function terug(el: HTMLElement, tool: Gereedschap) {
    const t = tools.get(tool);
    el.classList.remove('dierenarts-demo', 'dierenarts-poets');
    el.classList.add('dierenarts-vlieg');
    if (t) { const r = t.getBoundingClientRect(); zetZweef(el, r.left + r.width / 2, r.top + r.height / 2); }
    await wait(380);
    el.remove();
    if (!sleep || sleep.tool !== tool) t?.classList.remove('dierenarts-weg');
  }
  function gelukt(viaSleep: boolean) {
    if (!stap) return;
    const s = stap, klaar = stapKlaar;
    stap = null; stapKlaar = null;
    toonRing(false);
    const t = tools.get(s.tool);
    if (viaSleep && sleep) {
      const el = sleep.el;
      sleep = null;
      el.classList.add('dierenarts-klaar');
      setTimeout(() => el.remove(), 400);
    }
    t?.classList.remove('dierenarts-weg', 'dierenarts-juist', 'dierenarts-wenk');
    t?.classList.add('dierenarts-gebruikt');
    for (const vl of vlekken) { if (vl.weg) vl.weg.style.opacity = '0'; if (vl.erbij) vl.erbij.style.opacity = '1'; }
    klaar?.();
  }

  root.addEventListener('pointermove', beweeg);
  root.addEventListener('pointerup', los);
  root.addEventListener('pointercancel', los);
  podium.addEventListener('pointerdown', e => {
    if (!stap || sleep || vliegt) return;
    e.preventDefault();
    sound.unlock();
    if (stap.wrijf) begin(stap.tool, e, false, podium);
    else if (performance.now() - hintT > 2500) { hintT = performance.now(); v.opdracht(); wenk(); }
  });

  function maakDock(lijst: Gereedschap[]) {
    tools.clear();
    dock.replaceChildren();
    for (const g of lijst) {
      const b = h('div', { class: 'dierenarts-tool plop-in', role: 'button', 'aria-label': GEREEDSCHAP[g], html: `<svg viewBox="0 0 100 100">${ICOON[g]}</svg>` });
      b.addEventListener('pointerdown', e => {
        e.preventDefault();
        sound.unlock();
        if (!stap || sleep || vliegt || b.classList.contains('dierenarts-gebruikt')) return;
        if (g !== stap.tool) {
          sound.play('fout');
          b.classList.remove('schud'); void b.offsetWidth; b.classList.add('schud');
          laatste = performance.now();
          void v.zeg(oeiPak(stap.tool));
          wenk();
          return;
        }
        sound.play('kies');
        begin(g, e, true, b);
      });
      tools.set(g, b);
      dock.append(b);
    }
    dock.dataset.n = String(lijst.length);
  }

  function doeStap(dier: Dier, s: Stap, k: number) {
    return new Promise<void>(res => {
      stap = s; stapKlaar = res; gewreven = 0;
      vlekken = s.wrijf?.vlekken ? s.wrijf.vlekken(ctx!) : [];
      for (const vl of vlekken) { if (vl.erbij) vl.erbij.style.opacity = '0'; }
      laatste = performance.now();
      const [zx, zy, zr] = s.zone;
      ring?.setAttribute('cx', String(zx)); ring?.setAttribute('cy', String(zy)); ring?.setAttribute('r', String(zr * 0.8));
      tools.forEach((t, g) => t.classList.toggle('dierenarts-juist', g === s.tool));
      const zin = Z[dier].stap[k];
      v.opdracht = () => { void v.zeg(zin); };
      v.opdracht();
    });
  }

  async function speelDier(dier: Dier, i: number) {
    v.ronde(i);
    const def = DIEREN[dier];
    const tekst = await laad(dier);
    if (v.weg) return;
    const binnen = tekst.replace(/^[\s\S]*?<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '');
    const wrap = h('div', { class: 'dierenarts-dier dierenarts-komt' });
    wrap.innerHTML = `<svg class="dierenarts-svg dierenarts-sip" viewBox="${def.vb}" xmlns="http://www.w3.org/2000/svg"><g class="dierenarts-lijf">${binnen}</g>${def.extra}<circle class="dierenarts-ring" cx="0" cy="0" r="10"/></svg>`;
    podium.replaceChildren(wrap);
    const svg = wrap.querySelector('svg')!;
    ring = svg.querySelector('.dierenarts-ring');
    ctx = {
      svg,
      o: n => svg.querySelector(`[data-o="${n}"]`) as SVGElement,
      aan(n, ja = true) { svg.querySelector(`[data-o="${n}"]`)?.classList.toggle('dierenarts-aan', ja); },
      scherm(x, y) {
        const m = svg.getScreenCTM();
        if (!m) return [innerWidth / 2, innerHeight / 2];
        const p = new DOMPoint(x, y).matrixTransform(m);
        return [p.x, p.y];
      },
      fx(type, x, y, n, s = 0.6) { const [a, b] = this.scherm(x, y); fx.spawn(type, a, b, n, s); },
      weg: () => v.weg
    };
    def.begin?.(ctx);
    maakDock(schud(def.stappen.map(s => s.tool)));
    sound.play('plop');
    await wait(900);
    if (v.weg) return;
    wrap.classList.remove('dierenarts-komt');
    await v.zeg(Z[dier].komt);
    for (let k = 0; k < def.stappen.length; k++) {
      if (v.weg) return;
      const s = def.stappen[k];
      await doeStap(dier, s, k);
      if (v.weg) return;
      sound.play('goed');
      ctx.fx('sterren', s.zone[0], s.zone[1], 6, 0.6);
      await s.na?.(ctx);
      if (v.weg) return;
      if (k < def.stappen.length - 1) {
        if (dier === 'varken' && k === 0) await v.zeg(Z.varken.warm);
        else await v.zeg(kies(GOED));
      }
    }
    if (v.weg) return;
    await def.eind?.(ctx);
    if (v.weg) return;
    svg.classList.remove('dierenarts-sip');
    if (dier !== 'varken') wrap.classList.add('dierenarts-blij');
    else wrap.classList.add('dierenarts-adem');
    sound.play('wauw');
    const r = wrap.getBoundingClientRect();
    fx.spawn('hartjes', r.left + r.width / 2, r.top + r.height * 0.4, 12, 0.9);
    mila.classList.remove('dierenarts-juich'); void mila.offsetWidth; mila.classList.add('dierenarts-juich');
    await v.zeg(Z[dier].blij);
    if (v.weg) return;
    await v.zeg(DANK);
    if (v.weg) return;
    wrap.classList.add('dierenarts-gaat');
    dock.replaceChildren();
    await wait(700);
  }

  (async () => {
    v.opdracht = () => { void v.zeg(WELKOM); };
    mila.classList.add('dierenarts-juich');
    await v.zeg(WELKOM);
    for (let i = 0; i < volgorde.length; i++) {
      if (v.weg) return;
      await speelDier(volgorde[i], i);
    }
    clearInterval(klok);
    if (v.weg) return;
    v.einde('dierenarts', () => start(v));
  })();
}
