// Game "Mila's restaurant": Mila works in a restaurant. A guest comes to the counter and orders a dish
// (pizza, hamburger, ice cream or pancake) with 1-3 ingredients, shown as pictures in a speech bubble.
// Tap an ingredient = it plops onto the dish; tap it on the dish = it comes off again. The green button
// finishes the dish (oven, top bun, flip...), Mila brings it to the guest, who eats it and says thank you.
// Missing or extra ingredients get a gentle remark. 5 guests = 5 stars.
import './restaurant.css';
import type { Veld } from '../spellen';
import { sound } from '../../audio/sound';
import { fx } from '../../engine/fx';
import { h, wait } from '../dom';
import {
  MENU, WIL, MAKEN, DANK, WELKOM, UITLEG, DAAR, HALLO, GROEN, AF, VOL, LEKKER, DAG, DINGEN,
  met, en, nogOp, geen, type Ding, type Gerecht
} from './restaurant-zinnen';
export { zinnen } from './restaurant-zinnen';

const INK = '#2b2233';
const S = (w = 3) => `stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const schud = <T>(a: readonly T[]) => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const kies = <T>(a: readonly T[]) => a[Math.floor(Math.random() * a.length)];

/* ---------- icons (tiles + speech bubble) ---------- */
const IJS_KLEUR: Partial<Record<Ding, string>> = { aardbei: '#ff8fb8', vanille: '#fff0a6', chocola: '#9a6240', pistache: '#a8d672', bosbes: '#8f86ff' };
const SCOOPS: Ding[] = ['aardbei', 'vanille', 'chocola', 'pistache', 'bosbes'];
const WOORD: Partial<Record<Ding, string>> = { ui: 'ui', paprika: 'paprika', tomaat: 'tomaat', champignon: 'champignon', ananas: 'ananas', mais: 'mais', kaas: 'kaas', aardbeien: 'aardbei', banaan: 'banaan', kers: 'kers', chocola: 'chocola' };
const GERECHT_WOORD: Record<Gerecht, string> = { pizza: 'pizza', burger: 'hamburger', ijs: 'ijsje', pannenkoek: 'pannenkoek' };

const bolPad = 'M-30 6 A30 28 0 0 1 30 6 Q24 15 18 9 Q12 18 6 10 Q0 16 -6 10 Q-12 18 -18 9 Q-24 15 -30 6Z';
const EIGEN: Partial<Record<Ding, string>> = {
  olijf: `<path d="M64 20 Q82 10 90 22 Q76 30 64 20Z" fill="#6fd08c" ${S()}/><path d="M60 24 Q58 34 50 40" fill="none" ${S()}/>
    <ellipse cx="36" cy="62" rx="22" ry="26" fill="#3d3a4a" ${S()}/><ellipse cx="36" cy="60" rx="8" ry="10" fill="#e8463a"/>
    <ellipse cx="66" cy="62" rx="20" ry="24" fill="#8bb34a" ${S()}/><ellipse cx="66" cy="60" rx="7" ry="9" fill="#e8463a"/><ellipse cx="58" cy="50" rx="3" ry="6" fill="#fff" opacity=".6"/>`,
  salami: `<circle cx="38" cy="58" r="28" fill="#c8323f" ${S()}/><circle cx="62" cy="42" r="28" fill="#d9434b" ${S()}/>
    <g fill="#ffc2c2"><circle cx="54" cy="34" r="4"/><circle cx="70" cy="40" r="3.5"/><circle cx="60" cy="54" r="4"/><circle cx="74" cy="56" r="3"/><circle cx="50" cy="48" r="3"/><circle cx="28" cy="66" r="3.5"/><circle cx="40" cy="76" r="3"/></g>`,
  sla: `<path d="M50 88 C20 86 8 60 14 40 C18 26 30 30 32 22 C36 10 52 12 56 18 C64 10 80 16 80 30 C92 34 94 54 86 66 C80 80 68 88 50 88Z" fill="#7ad66f" ${S()}/>
    <path d="M50 86 Q48 56 40 30 M48 62 L30 50 M50 56 L68 42 M49 74 L70 64" fill="none" stroke="#4fae55" stroke-width="3.5" stroke-linecap="round"/>`,
  augurk: `<g transform="rotate(-35 50 50)"><rect x="16" y="34" width="68" height="32" rx="16" fill="#8bc34a" ${S()}/>
    <g fill="#5d8f2e"><circle cx="30" cy="44" r="2.6"/><circle cx="44" cy="54" r="2.6"/><circle cx="58" cy="44" r="2.6"/><circle cx="70" cy="56" r="2.6"/><circle cx="38" cy="60" r="2"/></g>
    <ellipse cx="40" cy="40" rx="12" ry="3" fill="#fff" opacity=".5"/></g>`,
  ketchup: `<path d="M38 8 H62 L60 24 H40 Z" fill="#fff" ${S()}/><path d="M40 24 H60 Q72 30 72 46 V84 Q72 92 64 92 H36 Q28 92 28 84 V46 Q28 30 40 24Z" fill="#e8343a" ${S()}/>
    <rect x="34" y="50" width="32" height="24" rx="6" fill="#fff" ${S(2.5)}/><path d="M44 66 Q44 56 50 54 Q56 56 56 66 Z" fill="#ff5d5d"/><path d="M50 54 l0 -4" stroke="#4fae55" stroke-width="3"/>
    <rect x="34" y="30" width="6" height="16" rx="3" fill="#fff" opacity=".5"/>`,
  spikkels: `<path d="M18 40 Q50 22 82 40 L76 86 Q50 96 24 86 Z" fill="#e7f6ff" ${S()}/><path d="M18 40 Q50 58 82 40" fill="none" ${S()}/>
    ${[['#ff5d8f', 30, 56, 20], ['#ffd23f', 44, 64, -30], ['#6fd08c', 58, 56, 50], ['#7fb8ff', 68, 68, -10], ['#c79bff', 36, 74, 70], ['#ff9a3c', 52, 80, 10], ['#ff5d8f', 64, 82, -50], ['#7fb8ff', 46, 48, 80], ['#ffd23f', 28, 30, 30], ['#6fd08c', 50, 20, -40], ['#c79bff', 72, 26, 20]]
      .map(([c, x, y, r]) => `<rect x="${+x - 6}" y="${+y - 2.5}" width="12" height="5" rx="2.5" fill="${c}" transform="rotate(${r} ${x} ${y})"/>`).join('')}`,
  slagroom: `<path d="M20 70 Q16 58 30 56 Q24 42 40 40 Q38 26 50 18 Q62 26 60 40 Q76 42 70 56 Q84 58 80 70 Q50 80 20 70Z" fill="#fff" ${S()}/>
    <path d="M30 56 Q50 64 70 56 M40 40 Q50 46 60 40" fill="none" stroke="#bfe1ff" stroke-width="3.5" stroke-linecap="round"/>
    <path d="M12 70 H88 L80 86 Q50 94 20 86 Z" fill="#7fd3ff" ${S()}/>`,
  stroop: `<path d="M40 8 H60 V20 H40Z" fill="#ffd23f" ${S()}/><path d="M40 20 H60 L66 34 Q74 40 74 52 V84 Q74 92 66 92 H34 Q26 92 26 84 V52 Q26 40 34 34 Z" fill="#b5651d" ${S()}/>
    <rect x="32" y="52" width="36" height="24" rx="6" fill="#fff1c9" ${S(2.5)}/><path d="M42 62 q8 -8 16 0 q-8 10 -16 0" fill="#b5651d"/><rect x="32" y="38" width="6" height="40" rx="3" fill="#fff" opacity=".35"/>`,
  suiker: `<path d="M30 28 H70 L74 86 Q50 94 26 86 Z" fill="#fff" ${S()}/><path d="M28 18 Q50 8 72 18 L70 30 H30Z" fill="#c4cedc" ${S()}/>
    <g fill="${INK}"><circle cx="40" cy="20" r="2"/><circle cx="50" cy="17" r="2"/><circle cx="60" cy="20" r="2"/></g>
    <rect x="36" y="48" width="28" height="22" rx="6" fill="#ffd1e6"/><g fill="#fff" ${S(1.5)}><circle cx="18" cy="10" r="3"/><circle cx="86" cy="12" r="3"/><circle cx="12" cy="30" r="2.5"/><circle cx="90" cy="32" r="2.5"/></g>`
};
function scoopIcoon(kleur: string) {
  return `<path d="M32 50 H68 L52 94 Q50 97 48 94 Z" fill="#f2b45c" ${S()}/><path d="M38 60 L58 82 M48 52 L64 66 M62 58 L44 80 M52 52 L37 66" stroke="#c98a4e" stroke-width="3"/>
    <g transform="translate(50 40) scale(1.25)"><path d="${bolPad}" fill="${kleur}" ${S(2.6)}/><ellipse cx="-12" cy="-10" rx="7" ry="4" fill="#fff" opacity=".55" transform="rotate(-30 -12 -10)"/></g>`;
}
function icoon(d: Ding, g: Gerecht) {
  if (g === 'ijs' && IJS_KLEUR[d]) return `<svg viewBox="0 0 100 100">${scoopIcoon(IJS_KLEUR[d]!)}</svg>`;
  if (WOORD[d]) return `<img src="woorden/${WOORD[d]}.svg" alt="" draggable="false">`;
  return `<svg viewBox="0 0 100 100">${EIGEN[d] ?? ''}</svg>`;
}

/* ---------- pieces on the dish (dish svg: viewBox 0 0 200 210) ---------- */
const PX = 100, PY = 110;
/** 36 spread points on the pizza/pancake (sunflower), ordered from the inside out. */
const PLEKKEN = Array.from({ length: 36 }, (_, i) => {
  const r = 58 * Math.sqrt((i + 0.6) / 36), a = i * 2.39996;
  return [PX + Math.cos(a) * r, PY + Math.sin(a) * r * 0.98];
});
function stukje(d: Ding, x: number, y: number, rot: number) {
  const t = `transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot})"`;
  switch (d) {
    case 'ui': return `<g ${t}><ellipse rx="10" ry="8" fill="none" stroke="${INK}" stroke-width="7"/><ellipse rx="10" ry="8" fill="none" stroke="#f6e2ff" stroke-width="3"/></g>`;
    case 'paprika': return `<g ${t}><path d="M-11 2 Q0 -8 11 2" fill="none" stroke="${INK}" stroke-width="9" stroke-linecap="round"/><path d="M-11 2 Q0 -8 11 2" fill="none" stroke="#e8463a" stroke-width="5" stroke-linecap="round"/></g>`;
    case 'tomaat': return `<g ${t}><circle r="10" fill="#ff4d4d" ${S(2.5)}/><circle r="6" fill="#ff8a8a"/><g fill="#ffe07a"><circle cx="-2.5" cy="-2" r="1.4"/><circle cx="2.5" cy="-1" r="1.4"/><circle cx="0" cy="3" r="1.4"/></g></g>`;
    case 'champignon': return `<g ${t}><path d="M-11 1 A11 10 0 0 1 11 1 L4 1 L4 9 L-4 9 L-4 1 Z" fill="#f0e2cf" ${S(2.5)}/><path d="M-6 -3 Q0 -7 6 -3" fill="none" stroke="#c9a98a" stroke-width="2"/></g>`;
    case 'ananas': return `<g ${t}><path d="M-9 7 L0 -9 L9 7 Z" fill="#ffd23f" ${S(2.5)}/><path d="M-3 3 L3 3" stroke="#f2a81f" stroke-width="2"/></g>`;
    case 'mais': return `<g ${t} fill="#ffd23f" ${S(1.8)}><circle cx="-5" cy="0" r="4"/><circle cx="4" cy="-3" r="4"/><circle cx="2" cy="6" r="4"/></g>`;
    case 'olijf': return `<g ${t}><circle r="6.5" fill="none" stroke="${INK}" stroke-width="6"/><circle r="6.5" fill="none" stroke="#4a4458" stroke-width="2.5"/></g>`;
    case 'salami': return `<g ${t}><circle r="11" fill="#c8323f" ${S(2.5)}/><g fill="#ffc2c2"><circle cx="-4" cy="-3" r="1.8"/><circle cx="4" cy="-4" r="1.5"/><circle cx="3" cy="4" r="1.8"/><circle cx="-4" cy="4" r="1.3"/></g></g>`;
    case 'aardbeien': return `<g ${t}><path d="M0 11 C-12 4 -11 -8 -6 -9 Q0 -11 6 -9 C11 -8 12 4 0 11Z" fill="#ff4d5e" ${S(2.5)}/><path d="M-5 -9 L0 -14 L5 -9 Z" fill="#6fd08c" ${S(2)}/><g fill="#ffe07a"><circle cx="-3" cy="-2" r="1.2"/><circle cx="3" cy="0" r="1.2"/><circle cx="0" cy="5" r="1.2"/></g></g>`;
    case 'banaan': return `<g ${t}><circle r="8.5" fill="#fff3b0" ${S(2.5)}/><g fill="#d9c27a"><circle cx="0" cy="-2.5" r="1.2"/><circle cx="-2.2" cy="1.5" r="1.2"/><circle cx="2.2" cy="1.5" r="1.2"/></g></g>`;
    case 'slagroom': return `<g ${t}><path d="M-11 5 Q-13 -3 -5 -3 Q-6 -10 0 -12 Q6 -10 5 -3 Q13 -3 11 5 Q0 9 -11 5Z" fill="#fff" ${S(2.5)}/><path d="M-5 -2 Q0 1 5 -2" fill="none" stroke="#bfe1ff" stroke-width="2"/></g>`;
    case 'chocola': return `<g ${t}><path d="M-6 6 Q-8 -2 0 -8 Q8 -2 6 6 Q0 9 -6 6Z" fill="#6b3f22" ${S(2.2)}/><ellipse cx="-2" cy="0" rx="1.5" ry="3" fill="#fff" opacity=".4"/></g>`;
    default: return '';
  }
}
function overlay(d: Ding) {
  if (d === 'stroop') return `<g><path d="M48 78 Q70 66 92 80 T136 78 T154 98 Q130 92 112 104 T70 108 T50 126 Q72 120 96 132 T150 128" fill="none" stroke="${INK}" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M48 78 Q70 66 92 80 T136 78 T154 98 Q130 92 112 104 T70 108 T50 126 Q72 120 96 132 T150 128" fill="none" stroke="#c27324" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></g>`;
  if (d === 'suiker') {
    let s = '<g fill="#fff">';
    for (let i = 0; i < 70; i++) { const r = 60 * Math.sqrt((i + 0.5) / 70), a = i * 2.39996; s += `<circle cx="${(PX + Math.cos(a) * r).toFixed(1)}" cy="${(PY + Math.sin(a) * r).toFixed(1)}" r="${(1.6 + (i % 3) * 0.6).toFixed(1)}"/>`; }
    return s + `<circle cx="${PX}" cy="${PY}" r="62" fill="#fff" opacity=".25" pointer-events="none"/></g>`;
  }
  return '';
}

/* burger layers: drawn with their bottom at y = 0 */
const LAAG_H: Partial<Record<Ding, number>> = { kaas: 9, sla: 12, tomaat: 10, ui: 8, augurk: 9, ketchup: 7 };
function laag(d: Ding) {
  switch (d) {
    case 'kaas': return `<path d="M26 -9 H174 V0 H164 L156 9 L148 0 H96 L88 10 L80 0 H48 L40 8 L32 0 H26 Z" fill="#ffd23f" ${S()}/>`;
    case 'sla': return `<path d="M20 -4 Q28 -14 38 -8 Q48 -16 58 -8 Q70 -16 80 -8 Q92 -16 102 -8 Q114 -16 124 -8 Q136 -16 146 -8 Q158 -16 168 -8 Q180 -12 182 -2 Q176 6 166 2 Q154 8 142 2 Q128 8 116 2 Q102 8 88 2 Q74 8 60 2 Q46 8 34 2 Q22 6 20 -4Z" fill="#7ad66f" ${S()}/>`;
    case 'tomaat': return [52, 100, 148].map(x => `<ellipse cx="${x}" cy="-5" rx="25" ry="6" fill="#ff4d4d" ${S()}/><ellipse cx="${x}" cy="-5.5" rx="15" ry="3" fill="#ff8a8a"/>`).join('');
    case 'ui': return [44, 80, 116, 152].map(x => `<ellipse cx="${x}" cy="-4" rx="19" ry="4.5" fill="none" stroke="${INK}" stroke-width="7"/><ellipse cx="${x}" cy="-4" rx="19" ry="4.5" fill="none" stroke="#f6e2ff" stroke-width="3"/>`).join('');
    case 'augurk': return [46, 82, 118, 154].map(x => `<ellipse cx="${x}" cy="-4.5" rx="17" ry="5" fill="#8bc34a" ${S()}/><circle cx="${x - 5}" cy="-5" r="1.4" fill="#5d8f2e"/><circle cx="${x + 5}" cy="-4" r="1.4" fill="#5d8f2e"/>`).join('');
    case 'ketchup': return `<path d="M30 -5 Q50 -9 70 -5 T110 -5 T150 -5 T172 -4 Q170 2 160 1 L156 8 L152 1 Q110 3 80 1 L76 7 L72 1 Q40 3 30 -5Z" fill="#e8343a" ${S()}/>`;
    default: return '';
  }
}
const BOVENBROOD = `<g class="restaurant-boven"><path d="M24 0 Q22 -40 100 -40 Q178 -40 176 0 Z" fill="#f0a14a" ${S()}/>
  <g fill="#fff6dc" ${S(1.8)}><ellipse cx="70" cy="-26" rx="4" ry="2.4" transform="rotate(-20 70 -26)"/><ellipse cx="100" cy="-31" rx="4" ry="2.4"/><ellipse cx="128" cy="-26" rx="4" ry="2.4" transform="rotate(20 128 -26)"/><ellipse cx="86" cy="-16" rx="4" ry="2.4" transform="rotate(10 86 -16)"/><ellipse cx="116" cy="-15" rx="4" ry="2.4" transform="rotate(-10 116 -15)"/><ellipse cx="52" cy="-12" rx="4" ry="2.4" transform="rotate(-30 52 -12)"/><ellipse cx="148" cy="-12" rx="4" ry="2.4" transform="rotate(30 148 -12)"/></g>
  <path d="M44 -20 Q52 -32 72 -34" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".55"/></g>`;

/* ice cream: scoops stacked on a cone */
const BOL_Y0 = 136, BOL_DY = 27;
function bol(d: Ding) {
  return `<g><path d="${bolPad}" fill="${IJS_KLEUR[d]}" ${S(3)}/><ellipse cx="-13" cy="-10" rx="8" ry="4.5" fill="#fff" opacity=".55" transform="rotate(-30 -13 -10)"/>
    ${d === 'bosbes' ? `<g fill="#5b4fd6" ${S(1.5)}><circle cx="8" cy="-8" r="3.2"/><circle cx="-4" cy="2" r="3"/></g>` : d === 'aardbei' ? `<g fill="#e8435e"><circle cx="9" cy="-6" r="2"/><circle cx="-3" cy="1" r="2"/><circle cx="14" cy="2" r="1.6"/></g>` : d === 'pistache' ? `<g fill="#6fa83a"><circle cx="9" cy="-6" r="2"/><circle cx="-3" cy="2" r="1.6"/></g>` : ''}</g>`;
}
function ijsTop(d: Ding) {
  switch (d) {
    case 'spikkels': return `<g>${[['#ff5d8f', -16, -16, 20], ['#ffd23f', -4, -24, -30], ['#6fd08c', 10, -18, 50], ['#7fb8ff', 18, -8, -10], ['#c79bff', -20, -4, 70], ['#ff9a3c', 2, -10, 10], ['#ff5d8f', 12, -26, -50], ['#7fb8ff', -10, -12, 80]]
      .map(([c, x, y, r]) => `<rect x="${+x - 4.5}" y="${+y - 2}" width="9" height="4" rx="2" fill="${c}" stroke="${INK}" stroke-width="1" transform="rotate(${r} ${x} ${y})"/>`).join('')}</g>`;
    case 'slagroom': return `<g><path d="M-20 -14 Q-24 -24 -12 -26 Q-14 -36 -2 -38 Q2 -48 8 -40 Q18 -38 14 -28 Q26 -26 20 -14 Q0 -8 -20 -14Z" fill="#fff" ${S(2.8)}/><path d="M-12 -24 Q0 -20 12 -26" fill="none" stroke="#bfe1ff" stroke-width="2.5"/></g>`;
    case 'kers': return `<g><path d="M2 -14 Q4 -30 16 -36" fill="none" ${S(3)}/><circle cx="0" cy="-8" r="9" fill="#e8343a" ${S(2.8)}/><circle cx="-3" cy="-11" r="2.5" fill="#fff" opacity=".7"/></g>`;
    default: return '';
  }
}

/* ---------- the dishes ---------- */
const BASIS: Record<Gerecht, string> = {
  pizza: `<ellipse cx="100" cy="122" rx="96" ry="76" fill="#c98a4e" ${S()}/><rect x="186" y="110" width="20" height="14" rx="6" fill="#c98a4e" ${S()}/>
    <circle cx="${PX}" cy="${PY}" r="80" fill="#f3b562" ${S(3.5)}/><circle cx="${PX}" cy="${PY}" r="68" fill="#e8463a" ${S(2.5)}/>
    <path d="M42 98 Q46 62 80 50 Q100 42 122 50 Q156 60 160 96 Q166 128 146 150 Q124 172 96 170 Q62 168 46 144 Q36 124 42 98Z" fill="#ffe07a"/>
    <g fill="#f3c94a"><ellipse cx="76" cy="78" rx="10" ry="5"/><ellipse cx="130" cy="130" rx="12" ry="5"/><ellipse cx="68" cy="140" rx="8" ry="4"/></g>
    <path d="M44 70 Q56 46 84 38" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".5"/>`,
  burger: `<ellipse cx="100" cy="188" rx="94" ry="16" fill="#fff" ${S()}/><ellipse cx="100" cy="186" rx="70" ry="9" fill="#e7f6ff"/>
    <path d="M26 166 H174 Q178 186 160 188 H40 Q22 186 26 166Z" fill="#f0a14a" ${S()}/>
    <path d="M22 148 Q20 142 30 140 H170 Q180 142 178 148 L176 160 Q174 168 164 168 H36 Q26 168 24 160Z" fill="#7a4a2e" ${S()}/>
    <path d="M40 150 H70 M90 156 H130 M146 150 H162" stroke="#a36a45" stroke-width="3" stroke-linecap="round"/>`,
  ijs: `<ellipse cx="100" cy="202" rx="44" ry="7" fill="#2b2233" opacity=".12"/>
    <path d="M70 148 H130 L104 204 Q100 208 96 204 Z" fill="#f2b45c" ${S(3)}/>
    <path d="M76 160 L110 196 M88 150 L118 178 M102 150 L124 162 M124 160 L90 196 M112 150 L82 178 M98 150 L76 162" stroke="#c98a4e" stroke-width="2.5"/>
    <rect x="66" y="142" width="68" height="12" rx="6" fill="#f7c97a" ${S(3)}/>`,
  pannenkoek: `<ellipse cx="100" cy="116" rx="96" ry="88" fill="#fff" ${S()}/><ellipse cx="100" cy="116" rx="80" ry="72" fill="#e7f6ff"/>
    <circle cx="${PX}" cy="${PY}" r="70" fill="#f6c76c" ${S(3.5)}/>
    <g fill="#e0a24a"><ellipse cx="70" cy="86" rx="9" ry="6"/><ellipse cx="128" cy="96" rx="11" ry="7"/><ellipse cx="92" cy="146" rx="10" ry="6"/><ellipse cx="140" cy="140" rx="7" ry="5"/><ellipse cx="62" cy="128" rx="6" ry="4"/><ellipse cx="110" cy="70" rx="6" ry="4"/></g>`
};

/** A dish on the counter: keeps track of what's on it and draws it. */
class Bord {
  svg: SVGSVGElement;
  laag: SVGGElement;
  op: Ding[] = [];
  private slot = new Map<Ding, number>();
  constructor(public g: Gerecht) {
    const wrap = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    wrap.setAttribute('viewBox', g === 'ijs' ? '15 24 170 178.5' : g === 'burger' ? '10 26 180 189' : '0 0 200 210');
    wrap.setAttribute('class', 'restaurant-bord-svg');
    wrap.innerHTML = `${BASIS[g]}<g class="restaurant-op"></g>`;
    this.svg = wrap;
    this.laag = wrap.querySelector('.restaurant-op')!;
  }
  heeft(d: Ding) { return this.op.includes(d); }
  aantalBollen() { return this.op.filter(d => SCOOPS.includes(d)).length; }
  voegToe(d: Ding) {
    this.op.push(d);
    const el = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    el.setAttribute('class', 'restaurant-stuk');
    el.dataset.d = d;
    const g = this.g;
    if (g === 'pizza' || g === 'pannenkoek') {
      if (d === 'stroop' || d === 'suiker') el.innerHTML = `<g class="restaurant-val">${overlay(d)}</g>`;
      else {
        let s = 0; const bezet = new Set(this.slot.values());
        while (bezet.has(s)) s++;
        this.slot.set(d, s);
        let inner = '';
        for (let k = 0; k < 6; k++) {
          const [x, y] = PLEKKEN[(s + k * 6) % 36];
          inner += `<g class="restaurant-val" style="animation-delay:${k * 45}ms">${stukje(d, x, y, Math.round(Math.random() * 360))}</g>`;
        }
        el.innerHTML = inner;
      }
      // syrup and sugar go on top of everything; other pieces underneath
      if (d === 'stroop' || d === 'suiker') this.laag.append(el); else this.laag.prepend(el);
    } else if (g === 'burger') {
      el.innerHTML = `<g class="restaurant-val">${laag(d)}</g>`;
      this.laag.append(el);
    } else {
      el.innerHTML = `<g class="restaurant-val">${SCOOPS.includes(d) ? bol(d) : ijsTop(d)}</g>`;
      // scoops below the toppings, sprinkles right on the scoop (under cream and cherry)
      if (SCOOPS.includes(d)) this.laag.prepend(el);
      else if (d === 'spikkels') this.laag.insertBefore(el, [...this.laag.children].find(c => !SCOOPS.includes((c as SVGGElement).dataset.d as Ding)) ?? null);
      else this.laag.append(el);
    }
    this.schik();
    return el;
  }
  haalWeg(d: Ding) {
    this.op = this.op.filter(x => x !== d);
    this.slot.delete(d);
    const el = this.stuk(d);
    if (el) {
      el.dataset.d = '';
      el.querySelectorAll('.restaurant-val').forEach(p => p.classList.add('restaurant-eraf'));
      setTimeout(() => el.remove(), 450);
    }
    this.schik();
  }
  stuk(d: Ding) { return this.laag.querySelector<SVGGElement>(`[data-d="${d}"]`); }
  /** Stack burger layers and ice cream scoops in the order they were added. */
  schik() {
    if (this.g === 'burger') {
      let y = 140;
      for (const d of this.op) { const el = this.stuk(d); if (el) el.style.transform = `translateY(${y}px)`; y -= LAAG_H[d] ?? 8; }
      return y;
    }
    if (this.g === 'ijs') {
      const bollen = this.op.filter(d => SCOOPS.includes(d));
      bollen.forEach((d, i) => { const el = this.stuk(d); if (el) el.style.transform = `translate(100px, ${BOL_Y0 - i * BOL_DY}px)`; });
      const top = bollen.length ? BOL_Y0 - (bollen.length - 1) * BOL_DY - 16 : 148;
      const room = this.heeft('slagroom');
      for (const d of this.op) {
        if (SCOOPS.includes(d)) continue;
        const el = this.stuk(d);
        const y = d === 'kers' && room ? top - 30 : d === 'slagroom' ? top + 4 : top;
        if (el) el.style.transform = `translate(100px, ${y}px)`;
      }
    }
    return 0;
  }
  bovenbrood() {
    const y = this.schik();
    const el = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    el.setAttribute('class', 'restaurant-stuk');
    el.style.transform = `translateY(${y}px)`;
    el.innerHTML = `<g class="restaurant-val">${BOVENBROOD}</g>`;
    this.laag.append(el);
  }
}

/* ---------- oven (pizza) ---------- */
const OVEN = `<svg viewBox="0 0 200 210" class="restaurant-oven-svg">
  <rect x="14" y="20" width="172" height="176" rx="22" fill="#ff7a59" ${S(4)}/>
  <rect x="14" y="20" width="172" height="34" rx="16" fill="#ff9f80" ${S(4)}/>
  <g fill="#fff1c9" ${S(3)}><circle cx="44" cy="37" r="9"/><circle cx="72" cy="37" r="9"/></g><path d="M44 37 L44 31 M72 37 L77 33" ${S(3)}/>
  <rect x="120" y="29" width="50" height="16" rx="8" fill="#2b2233"/><g class="restaurant-tijd" fill="#ffd23f"><circle cx="132" cy="37" r="4"/><circle cx="145" cy="37" r="4"/><circle cx="158" cy="37" r="4"/></g>
  <rect x="32" y="70" width="136" height="104" rx="16" fill="#3d3a4a" ${S(4)}/>
  <rect class="restaurant-gloed" x="40" y="78" width="120" height="88" rx="12" fill="#ffb347"/>
  <path d="M52 150 Q76 130 100 150 T148 150" fill="none" stroke="#ff5d3c" stroke-width="5" stroke-linecap="round" class="restaurant-vlam"/>
  <rect x="58" y="58" width="84" height="8" rx="4" fill="#d6dde8" ${S(3)}/>
  <rect x="30" y="196" width="22" height="10" rx="4" fill="${INK}"/><rect x="148" y="196" width="22" height="10" rx="4" fill="${INK}"/>
</svg>`;

/* ---------- guests ---------- */
const GASTEN = ['jongen', 'oma', 'opa', 'beer', 'konijn', 'dino'] as const;
/** Number of ingredients per guest: gets a little harder. */
const AANTAL = [1, 2, 2, 3, 3];

function maakBestelling(g: Gerecht, n: number): Ding[] {
  if (g === 'ijs') {
    const toppings: Ding[] = ['spikkels', 'kers', 'slagroom'];
    const bollen = n === 1 ? 1 : n === 2 ? kies([1, 2]) : kies([2, 2, 3]);
    return [...schud(SCOOPS).slice(0, bollen), ...schud(toppings).slice(0, n - bollen)];
  }
  return schud(MENU[g]).slice(0, n);
}

export function start(v: Veld) {
  const root = h('div', { class: 'restaurant-spel' });
  const bakken = h('div', { class: 'restaurant-bakken' });
  const mila = h('img', { class: 'restaurant-mila', src: 'spel/restaurant/mila.svg', alt: '', draggable: 'false' });
  const bordVak = h('div', { class: 'restaurant-bord' });
  const knop = h('button', { class: 'restaurant-knop restaurant-uit', type: 'button', 'aria-label': 'Klaar',
    html: `<svg viewBox="0 0 100 100"><path d="M26 52 L43 69 L76 33" fill="none" stroke="#fff" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/></svg>` });
  const werk = h('div', { class: 'restaurant-werk' }, bordVak, knop);
  const gastImg = h('img', { class: 'restaurant-gast-img', alt: '', draggable: 'false' });
  const gast = h('div', { class: 'restaurant-gast' }, gastImg);
  const ballon = h('div', { class: 'restaurant-ballon' });
  const gastVak = h('div', { class: 'restaurant-gastvak' }, ballon, gast);
  const toonbank = h('div', { class: 'restaurant-toonbank' });
  root.append(toonbank, h('div', { class: 'restaurant-mila-vak' }, mila), werk, gastVak, bakken);
  v.veld.replaceChildren(root);

  const volgorde = schud(GASTEN).slice(0, 5);
  const gerechten: Gerecht[] = ['pizza', ...schud<Gerecht>(['burger', 'ijs', 'pannenkoek']), kies<Gerecht>(['pizza', 'burger', 'ijs', 'pannenkoek'])];
  for (const n of GASTEN) { const i = new Image(); i.src = `spel/restaurant/gast-${n}.svg`; }

  let fase: 'wacht' | 'maken' | 'klaar' = 'wacht';
  let bord: Bord | null = null;
  let bestelling: Ding[] = [];
  let gerecht: Gerecht = 'pizza';
  let laatste = performance.now();
  let praatId = 0, praat = false, groenGezegd = false;
  const tegels = new Map<Ding, HTMLElement>();
  const ballonIc = new Map<Ding, HTMLElement>();
  let klaarRes: (() => void) | null = null;

  const stil = () => { laatste = performance.now(); };
  const zeg = async (t: string) => { const id = ++praatId; praat = true; await v.zeg(t); if (id === praatId) praat = false; };
  const her = (el: Element | null | undefined, cls: string) => { if (!el) return; el.classList.remove(cls); void (el as HTMLElement).getBoundingClientRect(); el.classList.add(cls); };

  async function zegBestelling() {
    const id = ++praatId; praat = true;
    stil();
    her(gast, 'restaurant-praat');
    await v.zeg(WIL[gerecht]);
    for (let i = 0; i < bestelling.length; i++) {
      if (v.weg || id !== praatId) return;
      const ic = ballonIc.get(bestelling[i]);
      ic?.classList.add('restaurant-zie');
      her(ic, 'boing');
      await v.zeg(i === 0 ? met(bestelling[i]) : en(bestelling[i]));
    }
    if (id === praatId) praat = false;
    stil();
  }

  function wenk(d: Ding) {
    const t = tegels.get(d);
    her(t, 'restaurant-wenk');
    her(ballonIc.get(d), 'restaurant-wiebel');
  }
  function wiebelStuk(d: Ding) { bord?.stuk(d)?.querySelectorAll('.restaurant-val').forEach(p => her(p, 'restaurant-wiebel')); }

  function goed() { return !!bord && bestelling.every(d => bord!.heeft(d)) && bord.op.every(d => bestelling.includes(d)); }
  function update() {
    for (const [d, ic] of ballonIc) ic.classList.toggle('restaurant-ok', !!bord?.heeft(d));
    for (const [d, t] of tegels) t.classList.toggle('restaurant-gebruikt', !!bord?.heeft(d));
    const ok = goed();
    knop.classList.toggle('restaurant-klaar', ok);
    if (ok && !groenGezegd) { groenGezegd = true; void zeg(GROEN); }
  }

  function tik(d: Ding) {
    if (fase !== 'maken' || !bord) return;
    stil();
    const t = tegels.get(d);
    if (bord.heeft(d)) { her(t, 'schud'); wiebelStuk(d); sound.play('tik'); return; }
    if (!bestelling.includes(d)) {
      // wrong ingredient: it is not added; red cross + the guest says they don't want it
      her(t, 'restaurant-nee'); sound.play('fout'); setTimeout(() => t?.classList.remove('restaurant-nee'), 1000);
      void zeg(geen(d)).then(() => { const volgende = bestelling.find(x => !bord?.heeft(x)); if (volgende && !v.weg && fase === 'maken') wenk(volgende); });
      return;
    }
    if (gerecht === 'ijs' && SCOOPS.includes(d) && bord.aantalBollen() >= 3) { her(t, 'schud'); sound.play('fout'); void zeg(VOL); return; }
    if (bord.op.length >= 6) { her(t, 'schud'); sound.play('fout'); return; }
    sound.play('plop');
    her(t, 'boing');
    const el = bord.voegToe(d);
    setTimeout(() => sound.play('pop'), 260);
    const r = el.getBoundingClientRect();
    if (r.width) setTimeout(() => fx.spawn('sterren', r.left + r.width / 2, r.top + r.height / 2, 3, 0.4), 300);
    update();
  }

  // tap on the dish = take the nearest ingredient off again
  bordVak.addEventListener('pointerdown', e => {
    e.preventDefault();
    sound.unlock();
    if (fase !== 'maken' || !bord || !bord.op.length) return;
    stil();
    let best: Ding | null = null, bestA = Infinity;
    const doel = (e.target as Element).closest?.('[data-d]') as SVGGElement | null;
    if (doel?.dataset.d) best = doel.dataset.d as Ding;
    else {
      for (const el of bord.laag.querySelectorAll<SVGGElement>('[data-d]')) {
        if (!el.dataset.d || el.dataset.d === 'stroop' || el.dataset.d === 'suiker') continue;
        for (const p of el.querySelectorAll('.restaurant-val')) {
          const r = p.getBoundingClientRect();
          const a = Math.hypot(e.clientX - (r.left + r.width / 2), e.clientY - (r.top + r.height / 2)) - Math.min(r.width, r.height) / 2;
          if (a < bestA) { bestA = a; best = el.dataset.d as Ding; }
        }
      }
      if (bestA > 34) best = null;
      // syrup and icing sugar cover the whole pancake: a tap on the pancake takes the last one off
      if (!best) best = [...bord.op].reverse().find(d => d === 'stroop' || d === 'suiker') ?? null;
    }
    if (!best) return;
    sound.play('ongedaan');
    bord.haalWeg(best);
    fx.spawn('wolkjes', e.clientX, e.clientY, 3, 0.4);
    update();
  });

  knop.addEventListener('pointerdown', e => { e.preventDefault(); sound.unlock(); void groen(); });
  knop.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') void groen(); });

  async function groen() {
    if (fase !== 'maken' || !bord) return;
    stil();
    her(knop, 'boing');
    const mist = bestelling.filter(d => !bord!.heeft(d));
    const teveel = bord.op.filter(d => !bestelling.includes(d));
    if (mist.length) {
      sound.play('fout');
      wenk(mist[0]);
      her(gast, 'restaurant-hmm');
      await zeg(nogOp(mist[0]));
      return;
    }
    if (teveel.length) {
      sound.play('fout');
      wiebelStuk(teveel[0]);
      her(gast, 'restaurant-hmm');
      await zeg(geen(teveel[0]));
      if (v.weg || fase !== 'maken') return;
      wiebelStuk(teveel[0]);
      await zeg(AF);
      return;
    }
    fase = 'klaar';
    sound.play('knop');
    klaarRes?.();
  }

  function maakTegels(lijst: Ding[]) {
    tegels.clear();
    bakken.replaceChildren();
    lijst.forEach((d, i) => {
      const b = h('button', { class: 'restaurant-tegel plop-in', type: 'button', 'aria-label': DINGEN[d].naam, 'data-d': d, html: icoon(d, gerecht) });
      b.style.animationDelay = (i * 0.06) + 's';
      b.addEventListener('pointerdown', e => { e.preventDefault(); sound.unlock(); tik(d); });
      b.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') tik(d); });
      tegels.set(d, b);
      bakken.append(b);
    });
  }

  function maakBallon() {
    ballonIc.clear();
    const items = [h('div', { class: 'restaurant-ballon-gerecht', html: `<img src="woorden/${GERECHT_WOORD[gerecht]}.svg" alt="" draggable="false">` })];
    for (const d of bestelling) {
      const ic = h('div', { class: 'restaurant-ballon-ding', 'data-d': d, html: icoon(d, gerecht) });
      ballonIc.set(d, ic);
      items.push(ic);
    }
    ballon.replaceChildren(...items);
    ballon.dataset.n = String(bestelling.length);
  }

  // patience: repeat the order and wiggle what's needed next
  const klok = setInterval(() => {
    if (v.weg) { clearInterval(klok); return; }
    if (fase !== 'maken' || praat || !bord) return;
    if (performance.now() - laatste < 7000) return;
    stil();
    const mist = bestelling.find(d => !bord!.heeft(d));
    const teveel = bord.op.find(d => !bestelling.includes(d));
    if (mist) { wenk(mist); void zegBestelling(); }
    else if (teveel) { wiebelStuk(teveel); void zeg(geen(teveel)).then(() => { if (!v.weg && fase === 'maken') return zeg(AF); }); }
    else { her(knop, 'restaurant-wenk'); void zeg(GROEN); }
  }, 1000);

  async function afmaken() {
    if (!bord) return;
    const r = bordVak.getBoundingClientRect();
    void zeg(MAKEN[gerecht]);
    if (gerecht === 'pizza') {
      const oven = h('div', { class: 'restaurant-oven', html: OVEN });
      bordVak.append(oven);
      sound.play('plop');
      await wait(500);
      oven.classList.add('restaurant-heet');
      for (let i = 0; i < 3; i++) { await wait(550); if (v.weg) return; sound.play('tik'); }
      await wait(300);
      sound.play('kies');
      oven.classList.add('restaurant-open');
      fx.spawn('wolkjes', r.left + r.width / 2, r.top + r.height * 0.3, 6, 0.8);
      await wait(450);
      oven.remove();
      bord.svg.classList.add('restaurant-gebakken');
      fx.spawn('sterren', r.left + r.width / 2, r.top + r.height / 2, 8, 0.7);
    } else if (gerecht === 'burger') {
      bord.bovenbrood();
      sound.play('plop');
      await wait(700);
      fx.spawn('sterren', r.left + r.width / 2, r.top + r.height * 0.3, 8, 0.7);
      sound.play('goed');
    } else if (gerecht === 'pannenkoek') {
      await wait(200);
      her(bord.svg, 'restaurant-flip');
      sound.play('tover');
      await wait(1100);
      fx.spawn('sterren', r.left + r.width / 2, r.top + r.height / 2, 8, 0.7);
    } else {
      sound.play('glitter');
      fx.spawn('sterren', r.left + r.width / 2, r.top + r.height * 0.35, 10, 0.7);
      await wait(700);
    }
    await wait(500);
  }

  async function serveer() {
    if (!bord) return;
    const rb = bordVak.getBoundingClientRect(), rg = gast.getBoundingClientRect(), rm = mila.getBoundingClientRect();
    // Mila walks over with the dish; the dish lands in front of the guest
    const dx = rg.left + rg.width / 2 - (rb.left + rb.width / 2);
    const dy = rg.top + rg.height * 0.78 - (rb.top + rb.height / 2);
    const s = Math.min(1, (rg.width * 0.75) / rb.width);
    mila.style.transform = `translateX(${Math.max(0, rg.left - rm.right + rm.width * 0.35)}px)`;
    mila.classList.add('restaurant-loopt');
    bordVak.style.transform = `translate(${dx}px, ${dy}px) scale(${s})`;
    bordVak.classList.add('restaurant-weg');
    sound.play('kies');
    await wait(900);
    mila.classList.remove('restaurant-loopt');
  }

  async function eet() {
    if (!bord) return;
    gast.classList.add('restaurant-eet');
    const r = bordVak.getBoundingClientRect();
    for (let i = 0; i < 3; i++) {
      await wait(380);
      if (v.weg) return;
      sound.play('pop');
      bord.svg.style.setProperty('--hap', String(1 - (i + 1) * 0.28));
      bord.svg.classList.add('restaurant-hap');
      fx.spawn('sterren', r.left + r.width / 2, r.top + r.height / 3, 3, 0.35);
    }
    await wait(300);
    gast.classList.remove('restaurant-eet');
  }

  async function speelGast(i: number) {
    v.ronde(i);
    fase = 'wacht';
    gerecht = gerechten[i];
    bestelling = maakBestelling(gerecht, AANTAL[i]);
    groenGezegd = false;
    // reset Mila and the counter
    mila.style.transform = '';
    bordVak.classList.add('restaurant-reset');
    bordVak.style.transform = '';
    bordVak.classList.remove('restaurant-weg', 'restaurant-opgeruimd');
    void bordVak.offsetWidth;
    bordVak.classList.remove('restaurant-reset');
    bord = new Bord(gerecht);
    bordVak.replaceChildren(bord.svg);
    bordVak.dataset.g = gerecht;
    knop.classList.remove('restaurant-klaar', 'restaurant-wenk');
    ballon.classList.remove('restaurant-aan');
    ballon.replaceChildren();
    bakken.replaceChildren();
    // the guest walks in
    gastImg.src = `spel/restaurant/gast-${volgorde[i]}.svg`;
    gast.className = 'restaurant-gast restaurant-komt';
    if (i > 0) void zeg(DAAR);
    sound.play('plop');
    await wait(1000);
    if (v.weg) return;
    gast.classList.remove('restaurant-komt');
    her(gast, 'restaurant-praat');
    await zeg(HALLO);
    if (v.weg) return;
    maakBallon();
    ballon.classList.add('restaurant-aan');
    sound.play('pop');
    // the pictures in the bubble appear one by one (also if the spoken order gets interrupted)
    [...ballonIc.values()].forEach((ic, k) => setTimeout(() => ic.classList.add('restaurant-zie'), 1300 + k * 900));
    const keuze = MENU[gerecht].filter(d => !bestelling.includes(d));
    const tegelLijst = schud([...bestelling, ...schud(keuze).slice(0, Math.max(0, 6 - bestelling.length))]);
    maakTegels(tegelLijst);
    v.opdracht = () => { void zegBestelling(); };
    const klaar = new Promise<void>(res => { klaarRes = res; });
    fase = 'maken';
    knop.classList.remove('restaurant-uit');
    await zegBestelling();
    if (v.weg) return;
    if (i === 0 && fase === 'maken' && !bord.op.length) await zeg(UITLEG);
    stil();
    await klaar;
    klaarRes = null;
    if (v.weg) return;
    v.opdracht = () => {};
    for (const t of tegels.values()) t.classList.add('restaurant-uit');
    knop.classList.add('restaurant-uit');
    await afmaken();
    if (v.weg) return;
    await serveer();
    if (v.weg) return;
    ballon.classList.remove('restaurant-aan');
    await eet();
    if (v.weg) return;
    void zeg(LEKKER);
    sound.play('wauw');
    gast.classList.add('restaurant-blij');
    const rg = gast.getBoundingClientRect();
    fx.spawn('hartjes', rg.left + rg.width / 2, rg.top + rg.height * 0.3, 12, 0.9);
    await wait(1200);
    if (v.weg) return;
    await zeg(DANK[gerecht]);
    if (v.weg) return;
    gast.classList.remove('restaurant-blij');
    gast.classList.add('restaurant-zwaai');
    await zeg(DAG);
    if (v.weg) return;
    v.ronde(i + 1);
    gast.classList.add('restaurant-gaat');
    bordVak.classList.add('restaurant-opgeruimd');
    mila.style.transform = '';
    await wait(800);
  }

  (async () => {
    v.opdracht = () => { void v.zeg(WELKOM); };
    mila.classList.add('restaurant-juich');
    gast.className = 'restaurant-gast restaurant-leeg';
    await zeg(WELKOM);
    mila.classList.remove('restaurant-juich');
    for (let i = 0; i < 5; i++) {
      if (v.weg) return;
      await speelGast(i);
    }
    clearInterval(klok);
    if (v.weg) return;
    v.einde('restaurant', () => start(v));
  })();
}
