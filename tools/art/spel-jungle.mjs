// Art for the living colouring page "De jungle": public/spel/jungle/*.svg
// Usage: node tools/art/spel-jungle.mjs
// Most animals come from the colouring pages (jungle), the rest is drawn here (world units: 1000 = world height).
import { INK, S, L, P, C, E, oogje, wang, lach, deel, svgDoc, bloemetje, glad, rnd, zaai, uitvoer, paginaDier, milaSvg } from './spel-levend-kit.mjs';
import aap from './pages/jungle/aap.mjs';
import papegaai from './pages/jungle/papegaai.mjs';
import olifant from './pages/jungle/olifant.mjs';
import leeuw from './pages/jungle/leeuw.mjs';
import tijger from './pages/jungle/tijger.mjs';
import giraf from './pages/jungle/giraf.mjs';
import krokodil from './pages/jungle/krokodil.mjs';
import slang from './pages/jungle/slang.mjs';

const { schrijf, stuk } = uitvoer('jungle');
for (const [n, m] of Object.entries({ aap, papegaai, olifant, leeuw, tijger, giraf, krokodil, slang })) schrijf(n + '.svg', paginaDier(m));
schrijf('mila.svg', milaSvg({ shirt: '#ff9a3c' }));

const r = {};
const neus = (x, y, rr = 8) => `<ellipse cx="${x}" cy="${y}" rx="${rr}" ry="${rr * 0.75}" fill="${INK}"/>`;

/* toucan on a branch (looks right): big colourful beak */
r.toekan = svgDoc(240, 250, `
  ${L('M6 236 H200', 16)}${L('M6 236 H200', 8, '#8a5a32')}
  ${P('M60 200 L40 250 L84 240 Z', INK)}
  ${deel('vleugel-l', 70, 120, P('M70 110 Q40 150 52 214 Q86 200 92 140 Z', '#1f1b2e'))}
  ${P('M50 150 Q46 70 100 64 Q150 70 150 150 Q146 226 98 228 Q54 224 50 150 Z', '#2b2440')}
  ${P('M84 92 Q120 80 140 110 Q146 160 120 170 Q88 160 84 92 Z', '#fff6d0', 0)}${P('M96 168 Q120 176 134 166 Q130 190 112 192 Z', '#ff4d5e', 0)}
  ${deel('snavel', 130, 96, `${P('M126 78 Q190 60 236 100 Q200 112 132 116 Z', '#ffb830')}${P('M132 116 Q200 112 236 100 Q214 130 150 126 Z', '#ff7a2f', 6)}${P('M200 70 Q226 80 236 100 Q222 94 206 92 Z', '#ff4d5e', 0)}`)}
  ${C(112, 96, 15, '#7fe0ff', 5)}${oogje(114, 96, 7)}
  ${P('M86 232 l-6 10 M100 232 v12 M112 232 l6 10', 'none', 5)}`);

/* frog (looks right): jumps */
r.kikker = svgDoc(190, 160, `
  ${P('M20 150 Q10 110 50 100 Q60 130 80 146 Z M170 150 Q180 110 140 100 Q130 130 110 146 Z', '#5fbf4a')}
  ${E(95, 110, 72, 46, '#6fd05a')}${E(95, 124, 44, 24, '#d8f5b0', 0)}
  ${C(58, 64, 26, '#6fd05a')}${C(132, 64, 26, '#6fd05a')}${C(58, 62, 14, '#fff', 5)}${C(132, 62, 14, '#fff', 5)}
  <g data-part="ogen" data-pivot="95 62">${oogje(60, 64, 8)}${oogje(134, 64, 8)}</g>
  ${wang(52, 106, 10)}${wang(138, 106, 10)}${L('M64 104 Q95 126 126 104', 6)}
  ${P('M40 150 h34 M116 150 h34', 'none', 8)}`);

/* gorilla, sitting, drums its chest */
r.gorilla = svgDoc(320, 320, `
  ${E(100, 296, 50, 22, '#3d3a4a')}${E(220, 296, 50, 22, '#3d3a4a')}
  ${P('M60 250 Q40 150 160 128 Q280 150 260 250 Q246 300 160 300 Q74 300 60 250 Z', '#4a4658')}
  ${E(160, 226, 64, 58, '#8a8599', 6)}
  ${deel('arm-l', 76, 160, `${P('M76 150 Q30 190 50 250 Q62 270 84 262 Q96 250 90 220 Q104 196 116 178 Z', '#4a4658')}${E(72, 262, 22, 16, '#8a8599', 5)}`)}
  ${deel('arm-zwaai', 244, 160, `${P('M244 150 Q290 190 270 250 Q258 270 236 262 Q224 250 230 220 Q216 196 204 178 Z', '#4a4658')}${E(248, 262, 22, 16, '#8a8599', 5)}`)}
  ${deel('kop', 160, 130, `${C(96, 78, 20, '#4a4658')}${C(224, 78, 20, '#4a4658')}
    ${P('M94 90 Q94 24 160 22 Q226 24 226 90 Q230 140 160 144 Q90 140 94 90 Z', '#4a4658')}
    ${P('M112 70 Q132 56 160 66 Q188 56 208 70 Q214 120 186 128 Q160 136 134 128 Q106 120 112 70 Z', '#a7a2b8', 6)}
    <g data-part="ogen" data-pivot="160 80">${oogje(140, 82, 8)}${oogje(180, 82, 8)}</g>${neus(150, 104, 5)}${neus(170, 104, 5)}${L('M144 118 Q160 126 176 118', 5)}
    ${wang(124, 108, 8)}${wang(196, 108, 8)}`)}`);

/* banana */
r.banaan = svgDoc(120, 90, `${P('M12 30 Q30 80 80 76 Q108 72 112 54 Q80 62 56 50 Q30 38 24 18 Z', '#ffd23f')}${L('M24 18 L18 8', 7)}${L('M36 50 Q60 66 96 64', 4, '#e0a800')}`);

/* ---------- scenery ---------- */
/* waterfall: rock cliff with falling water (stripes animated in css) and a pool */
r.waterval = svgDoc(420, 640, `
  ${P('M10 640 L20 120 Q30 40 110 30 L150 30 V560 L20 640 Z', '#8f8aa3')}${P('M410 640 L400 140 Q390 50 300 30 L270 30 V560 L400 640 Z', '#8f8aa3')}
  ${L('M40 200 q30 -10 50 10 M60 380 q30 -10 50 10 M330 260 q30 -10 50 10 M340 420 q24 -10 44 6', 5, '#6f6b82')}
  ${P('M150 30 H270 V580 H150 Z', '#7fd3ff')}
  <g class="water">${[170, 200, 230, 255].map((x, i) => `<path class="streep streep-${i}" d="M${x} 40 V570" stroke="#e6fbff" stroke-width="10" stroke-linecap="round" stroke-dasharray="60 70" fill="none"/>`).join('')}</g>
  ${E(210, 590, 170, 40, '#5fb8ef')}${E(210, 594, 140, 26, '#7fd3ff', 0)}
  ${[[90, 600], [330, 604], [150, 622], [280, 626]].map(([x, y]) => E(x, y, 26, 14, '#a7a3b8', 5)).join('')}
  ${P('M60 60 Q110 -20 210 6 Q310 -20 360 60 Q300 30 210 40 Q120 30 60 60 Z', '#5fbf4a')}
  <g class="regenboog">${['#ff5d73', '#ffb830', '#ffe45c', '#6fd05a', '#5fb8ff', '#b08bff'].map((k, i) => `<path d="M${-20 + i * 10} 520 Q210 ${200 + i * 10} ${440 - i * 10} 520" stroke="${k}" stroke-width="11" fill="none"/>`).join('')}</g>`);

/** Leaf from (bx,by) to (tx,ty), w = half width. */
const blaadje = (bx, by, tx, ty, w, k, sw = 6) => {
  const mx = (bx + tx) / 2, my = (by + ty) / 2, l = Math.hypot(tx - bx, ty - by), nx = -(ty - by) / l * w, ny = (tx - bx) / l * w;
  return `<path d="M${bx} ${by} Q${(mx + nx).toFixed(1)} ${(my + ny).toFixed(1)} ${tx} ${ty} Q${(mx - nx).toFixed(1)} ${(my - ny).toFixed(1)} ${bx} ${by} Z" fill="${k}" ${S(sw)}/>${L(`M${bx} ${by} Q${((mx + tx) / 2 + nx * 0.2).toFixed(1)} ${((my + ty) / 2 + ny * 0.2).toFixed(1)} ${tx} ${ty}`, 4, '#3f9f4a')}`;
};
/* banana tree (palm) with a bunch of bananas */
const tros = [[214, 330], [244, 316], [274, 330], [228, 366], [262, 368]];
r.bananenboom = svgDoc(420, 640, `
  ${P('M190 636 Q186 460 210 300 L238 300 Q226 460 236 636 Z', '#c9a06a')}
  ${L('M196 600 H232 M198 540 H230 M200 480 H232 M204 420 H234 M208 360 H236', 5, '#a07a48')}
  <g class="kruin">
  ${[[-200, 330], [200, 330], [-190, 180], [190, 170], [-90, 90], [100, 80]].map(([tx, ty], i) => blaadje(224, 290, 224 + tx, ty, 48, i % 2 ? '#4fbf5a' : '#5fca5a')).join('')}
  ${blaadje(224, 290, 214, 40, 44, '#6fd05a')}
  ${tros.map(([x, y], i) => `<g class="b" data-i="${i}">${P(`M${x - 12} ${y - 26} Q${x - 28} ${y + 14} ${x} ${y + 42} Q${x + 16} ${y + 14} ${x + 6} ${y - 26} Z`, '#ffd23f', 5)}</g>`).join('')}
  ${C(244, 300, 12, '#8a5a32', 5)}</g>`);

/* hanging vines */
r.lianen = svgDoc(260, 560, `<g data-part="liaan" data-pivot="130 0">
  ${[[40, 400], [130, 540], [220, 460]].map(([x, l]) => `${L(`M${x} 0 Q${x - 30} ${l * 0.3} ${x + 10} ${l * 0.6} Q${x + 30} ${l * 0.8} ${x} ${l}`, 16)}${L(`M${x} 0 Q${x - 30} ${l * 0.3} ${x + 10} ${l * 0.6} Q${x + 30} ${l * 0.8} ${x} ${l}`, 8, '#5fa84a')}
    ${[0.25, 0.5, 0.75].map(f => P(`M${x} ${l * f} q24 -16 40 -4 q-14 18 -40 4 Z`, '#6fd05a', 4)).join('')}`).join('')}</g>`);

/* big flower: opens, a butterfly flies up */
const blad = (a, k) => `<path d="M110 150 Q${110 + Math.cos(a) * 60 - Math.sin(a) * 40} ${150 + Math.sin(a) * 60 + Math.cos(a) * 40} ${110 + Math.cos(a) * 100} ${150 + Math.sin(a) * 100} Q${110 + Math.cos(a) * 60 + Math.sin(a) * 40} ${150 + Math.sin(a) * 60 - Math.cos(a) * 40} 110 150 Z" fill="${k}" ${S(6)}/>`;
r.bloem = svgDoc(220, 290, `
  ${L('M110 286 Q100 220 110 150', 12, '#3f9f4a')}${P('M106 240 Q60 210 40 230 Q70 262 106 250 Z', '#4fbf5a', 6)}${P('M112 220 Q160 190 182 212 Q150 244 112 232 Z', '#4fbf5a', 6)}
  <g class="kelk">${[0, 1, 2, 3, 4].map(i => blad(-Math.PI / 2 + i * Math.PI * 2 / 5, '#ff5d8a')).join('')}${C(110, 150, 26, '#ffd23f')}${[0, 1, 2, 3, 4, 5].map(i => `<circle cx="${(110 + Math.cos(i) * 12).toFixed(1)}" cy="${(150 + Math.sin(i) * 12).toFixed(1)}" r="4" fill="#e09000"/>`).join('')}</g>
  <g class="vlinder">${E(96, 120, 16, 20, '#b08bff', 4)}${E(124, 120, 16, 20, '#b08bff', 4)}${L('M110 108 V134', 6)}</g>`);
/* bush that rustles */
r.bosje = svgDoc(320, 190, `<g class="blad">${P(glad([[20, 186], [10, 120], [50, 80], [90, 90], [120, 40], [180, 40], [210, 80], [260, 70], [300, 110], [310, 186]]), '#4fbf5a')}
  ${P(glad([[60, 186], [70, 130], [120, 110], [160, 130], [200, 110], [250, 140], [260, 186]]), '#6fd05a', 0)}
  ${L('M80 120 q20 -14 40 0 M180 90 q20 -14 40 0 M220 150 q20 -14 40 0', 5, '#3f9f4a')}
  ${bloemetje(90, 100, '#ff8cc6', 12)}${bloemetje(230, 120, '#ffd23f', 12)}${bloemetje(160, 70, '#fff', 11)}</g>`);

/* ---------- landscape ---------- */
export const RIVIER = { x: 2700, y: 830, rx: 430, ry: 85 };
function land() {
  const W = 6000;
  zaai(51);
  let rand = 'M0 1000 L0 640';
  for (let x = 0; x <= W; x += 300) rand += ` Q${x + 150} ${614 + rnd(-14, 14)} ${x + 300} ${638 + rnd(-10, 10)}`;
  rand += ` L${W} 1000 Z`;
  const inRivier = (x, y) => ((x - RIVIER.x) / (RIVIER.rx + 80)) ** 2 + ((y - RIVIER.y) / (RIVIER.ry + 60)) ** 2 < 1;
  let deco = '';
  for (let i = 0; i < 50; i++) { const x = rnd(40, W - 40), y = rnd(660, 990); if (inRivier(x, y)) continue; const k = rnd(0.8, 1.3); deco += `<path d="M${x} ${y} Q${x - 30 * k} ${y - 30 * k} ${x - 50 * k} ${y - 24 * k} Q${x - 30 * k} ${y - 6 * k} ${x} ${y} Q${x + 30 * k} ${y - 36 * k} ${x + 50 * k} ${y - 30 * k} Q${x + 30 * k} ${y - 8 * k} ${x} ${y} Z" fill="#3fae4a" ${S(4)}/>`; }
  for (let i = 0; i < 26; i++) { const x = rnd(40, W - 40), y = rnd(670, 990); if (inRivier(x, y)) continue; deco += bloemetje(x, y, ['#ff5d8a', '#ffd23f', '#ff9a3c', '#c79bff'][i % 4], rnd(8, 11)); }
  const rivier = `<path d="M${RIVIER.x - RIVIER.rx - 40} ${RIVIER.y - 20} Q${RIVIER.x - RIVIER.rx - 20} ${RIVIER.y - RIVIER.ry - 30} ${RIVIER.x - 100} ${RIVIER.y - RIVIER.ry - 10} Q${RIVIER.x + 200} ${RIVIER.y - RIVIER.ry - 30} ${RIVIER.x + RIVIER.rx + 30} ${RIVIER.y - 30} Q${RIVIER.x + RIVIER.rx + 70} ${RIVIER.y + 40} ${RIVIER.x + 160} ${RIVIER.y + RIVIER.ry + 14} Q${RIVIER.x - 200} ${RIVIER.y + RIVIER.ry + 30} ${RIVIER.x - RIVIER.rx - 40} ${RIVIER.y - 20} Z" fill="#4fb0c8" ${S()}/>
    <ellipse cx="${RIVIER.x}" cy="${RIVIER.y + 6}" rx="${RIVIER.rx - 50}" ry="${RIVIER.ry - 25}" fill="#6fcbe0"/>
    ${L(`M${RIVIER.x - 260} ${RIVIER.y - 10} q20 -10 40 0 M${RIVIER.x + 80} ${RIVIER.y + 26} q20 -10 40 0 M${RIVIER.x - 60} ${RIVIER.y - 36} q20 -10 40 0 M${RIVIER.x + 240} ${RIVIER.y - 20} q20 -10 40 0`, 5, '#bff0ff')}
    ${[[-330, 50], [-230, -60], [320, 40], [380, -40]].map(([dx, dy]) => `<path d="M${RIVIER.x + dx} ${RIVIER.y + dy} a30 14 0 1 0 60 0 l-30 0 z" fill="#6fd05a" ${S(4)}/>`).join('')}`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} 1000">
  <path d="${rand}" fill="#8fd05a" ${S()}/>
  <path d="M0 960 Q1500 935 3000 962 T6000 960 V1000 H0 Z" fill="#7cc04a"/>
  ${rivier}${deco}
</svg>
`;
}
/** Far layer: jungle trees and big leaves (parallax). */
function verte() {
  const W = 4200;
  zaai(17);
  let s = '';
  for (let i = 0; i < 18; i++) {
    const x = i * (W / 18) + rnd(-40, 40), hh = rnd(260, 380), y = 660;
    s += `<path d="M${x - 12} ${y} Q${x - 6} ${y - hh * 0.6} ${x} ${y - hh} L${x + 14} ${y - hh} Q${x + 14} ${y - hh * 0.6} ${x + 18} ${y} Z" fill="#7a9a5a" ${S(5)}/>`;
    for (const [dx, dy] of [[-120, 40], [120, 40], [-110, -40], [110, -50], [0, -110]]) s += blaadje(x + 6, y - hh, x + 6 + dx, y - hh + dy, 32, ['#5fa84a', '#6fb85a'][i % 2], 5);
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} 1000">
  <path d="M0 1000 L0 600 Q700 520 1400 590 T2800 570 T4200 590 V1000 Z" fill="#a8dc80" ${S(6)}/>
  ${s}
</svg>
`;
}

for (const [naam, { svg }] of Object.entries(r)) schrijf(naam + '.svg', svg);
schrijf('landschap.svg', land());
schrijf('verte.svg', verte());

/* ---------- menu tile: the monkey on its vine with a toucan and leaves ---------- */
schrijf('tegel.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">
  <ellipse cx="100" cy="180" rx="94" ry="16" fill="#8fd05a" stroke="${INK}" stroke-width="4"/>
  ${stuk('bosje', 4, 120, 110, 66)}
  ${stuk('toekan', 104, 96, 92, 96)}
  ${stuk('aap', 18, 0, 130, 176)}
</svg>
`);
