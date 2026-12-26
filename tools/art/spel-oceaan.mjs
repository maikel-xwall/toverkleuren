// Art for the living colouring page "De oceaan": public/spel/oceaan/*.svg
// Usage: node tools/art/spel-oceaan.mjs
// Sea animals come from the colouring pages (zee), the rest is drawn here (world units: 1000 = world height).
import { INK, S, L, P, C, E, oogje, wang, lach, deel, svgDoc, ster, rnd, zaai, uitvoer, paginaDier } from './spel-levend-kit.mjs';
import vis from './pages/zee/vis.mjs';
import octopus from './pages/zee/octopus.mjs';
import walvis from './pages/zee/walvis.mjs';
import dolfijn from './pages/zee/dolfijn.mjs';
import schildpad from './pages/zee/zeeschildpad.mjs';
import krab from './pages/zee/krab.mjs';
import kwal from './pages/zee/kwal.mjs';
import zeepaardje from './pages/zee/zeepaardje.mjs';
import zeester from './pages/zee/zeester.mjs';

const { schrijf, stuk } = uitvoer('oceaan');

/* ---------- animals from the colouring pages ---------- */
schrijf('vis.svg', paginaDier(vis, ['figuur']));
schrijf('vis-blauw.svg', paginaDier(vis, ['figuur'], { kleur: { '#ffc93c': '#7fc8ff', '#ff8a3d': '#3f7fe0', '#ffb03c': '#5fa0f0', '#4fb0ff': '#ffd23f', '#fff1b8': '#dff1ff' } }));
schrijf('vis-roze.svg', paginaDier(vis, ['figuur'], { kleur: { '#ffc93c': '#ff9ccf', '#ff8a3d': '#e8559a', '#ffb03c': '#ff7ab8', '#4fb0ff': '#ffffff', '#fff1b8': '#ffe0ef' } }));
schrijf('octopus.svg', paginaDier(octopus));
schrijf('walvis.svg', paginaDier(walvis, ['fontein', 'figuur']));
schrijf('dolfijn.svg', paginaDier(dolfijn));
schrijf('schildpad.svg', paginaDier(schildpad));
schrijf('krab.svg', paginaDier(krab));
schrijf('kwal.svg', paginaDier(kwal));
schrijf('zeepaardje.svg', paginaDier(zeepaardje));
schrijf('zeester.svg', paginaDier(zeester, ['zeester']));

/* ---------- drawn characters & things ---------- */
const r = {};
/* friendly shark (looks right): tail wags, mouth opens in a big smile */
r.haai = svgDoc(400, 230, `
  ${deel('staart', 70, 120, P('M80 120 Q40 70 14 30 Q60 40 96 96 Q70 150 18 206 Q66 190 96 140 Z', '#7f9bb8'))}
  ${P('M150 70 Q190 0 236 6 Q214 40 214 74 Z', '#7f9bb8')}
  ${P('M70 122 Q110 54 230 56 Q340 58 388 120 Q350 178 236 182 Q120 186 70 122 Z', '#9fb9d4')}
  ${P('M120 150 Q220 196 352 146 Q330 176 236 182 Q160 184 120 150 Z', '#f4f7fb', 5)}
  ${deel('vin', 200, 150, P('M196 150 Q190 200 150 214 Q210 210 236 156 Z', '#7f9bb8'))}
  ${L('M300 92 q-8 14 0 28 M286 96 q-8 12 0 24', 5)}
  ${oogje(334, 100, 11)}${wang(330, 128, 11)}
  <g class="mond-dicht">${L('M340 142 Q360 150 378 136', 6)}</g>
  <g class="mond-open">${P('M330 138 Q356 138 380 130 Q372 166 348 164 Q332 160 330 138 Z', '#ff6f8a', 5)}${P('M338 140 l6 8 l6 -8 l6 8 l6 -8 l6 8 l6 -9', '#fff', 3)}</g>`);

/* yellow submarine (looks right): propeller turns, lamp shines */
r.duikboot = svgDoc(380, 250, `
  ${deel('schroef', 40, 150, `${E(40, 150, 14, 46, '#ff9a3c', 6)}${E(40, 150, 46, 14, '#ff9a3c', 6)}${C(40, 150, 10, '#ffd23f', 5)}`)}
  ${P('M44 150 H72', 'none', 10)}
  ${P('M170 90 V40 H230 V90 Z', '#ffc928')}${L('M210 40 V8 H244', 9)}${P('M236 0 h22 v18 h-22 Z', '#5fc6ff', 5)}
  ${P('M70 150 Q70 86 150 86 H290 Q370 86 370 150 Q370 214 290 214 H150 Q70 214 70 150 Z', '#ffd23f')}
  ${L('M80 176 H360', 6, '#ffb020')}
  ${[140, 210, 280].map((x, i) => `${C(x, 140, 26, '#bfe9ff', 6)}${i === 1 ? `${oogje(202, 136, 6)}${oogje(220, 136, 6)}${lach(211, 148, 8, 4)}` : `<path d="M${x - 14} ${132} q6 -10 16 -8" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round"/>`}`).join('')}
  <g class="lamp">${C(366, 150, 12, '#fff27a', 5)}<path class="straal" d="M372 140 L400 120 L400 180 L372 160 Z" fill="#fff6a8" opacity=".85"/></g>`);

/* treasure chest: the lid opens, gold glitters */
r.schatkist = svgDoc(240, 220, `
  <g class="goud">${C(80, 112, 20, '#ffd23f', 5)}${C(120, 100, 22, '#ffe45c', 5)}${C(160, 112, 20, '#ffd23f', 5)}
    ${P(ster(120, 76, 20), '#fff27a', 4)}${C(96, 90, 12, '#ff6fae', 4)}${C(150, 88, 12, '#6fd3ff', 4)}</g>
  ${P('M20 120 H220 V210 H20 Z', '#b0703c')}
  ${L('M20 150 H220', 5)}${P('M44 120 h22 v90 h-22 Z M174 120 h22 v90 h-22 Z', '#ffc928', 5)}
  ${P('M104 136 h32 v34 h-32 Z', '#ffc928', 5)}${C(120, 150, 5, INK, 0)}
  ${deel('deksel', 20, 120, `${P('M20 120 Q20 52 120 52 Q220 52 220 120 Z', '#c98048')}${P('M44 120 V60 h22 V120 Z M174 120 V60 h22 V120 Z', '#ffc928', 5)}`)}`);

/* little scallop shell */
r.schelp = svgDoc(140, 124, `
  ${P('M70 118 L50 110 Q8 96 10 58 Q14 14 70 8 Q126 14 130 58 Q132 96 90 110 Z', '#ffb3c8')}
  ${L('M70 112 L70 14 M70 112 L36 26 M70 112 L104 26 M70 112 L16 64 M70 112 L124 64', 5, '#e88aa6')}
  ${P('M50 110 h40 l-6 12 h-28 Z', '#ffc9d8', 5)}`);

/* ---------- scenery ---------- */
/* shipwreck: a fish swims out of the porthole */
r.wrak = svgDoc(760, 440, `
  ${L('M300 210 L250 30', 16)}${L('M300 210 L250 30', 8, '#a8734a')}${P('M256 52 L170 92 L262 120 Z', '#e8e0cf', 6)}${L('M262 60 L246 2 l26 -4', 6)}
  ${P('M30 250 Q40 220 80 214 L640 190 Q690 188 730 140 Q744 210 700 300 Q660 400 520 430 H150 Q60 420 40 340 Z', '#a8734a')}
  ${L('M50 300 Q370 280 716 230 M66 360 Q370 350 690 300', 6, '#7a4f2e')}
  ${P('M30 250 Q300 226 640 200 L644 222 Q300 252 34 276 Z', '#c98a55', 6)}
  ${P('M430 330 L470 300 L520 336 L480 380 L440 372 Z', '#2e5b7a', 6)}
  ${[180, 300].map(x => `${C(x, 300, 30, '#2e5b7a')}${C(x, 300, 18, 'none', 5)}`).join('')}
  <g class="visje">${P('M290 300 Q310 282 330 296 L344 286 L342 304 L346 320 L330 310 Q310 322 290 300 Z', '#ffd23f', 4)}${oogje(304, 298, 4)}</g>
  ${C(600, 260, 20, '#2e5b7a', 6)}
  ${L('M120 236 q20 -60 0 -110 M600 202 q24 -50 4 -100', 9, '#3fae6a')}`);

/* coral reef: little fish peek out */
const tak = (x, y, k, h, l) => P(`M${x - 16} ${y} Q${x - 18} ${y - h * 0.5} ${x - l} ${y - h * 0.7} Q${x - l - 18} ${y - h} ${x - l + 10} ${y - h - 6} Q${x - l + 26} ${y - h} ${x - l + 22} ${y - h * 0.72} Q${x - 4} ${y - h * 0.58} ${x - 2} ${y - h * 0.9} Q${x} ${y - h - 20} ${x + 16} ${y - h - 20} Q${x + 30} ${y - h - 10} ${x + 22} ${y - h * 0.78} Q${x + 30} ${y - h * 0.5} ${x + l} ${y - h * 0.62} Q${x + l + 6} ${y - h * 0.82} ${x + l + 22} ${y - h * 0.8} Q${x + l + 34} ${y - h * 0.6} ${x + l + 14} ${y - h * 0.44} Q${x + 24} ${y - h * 0.3} ${x + 16} ${y} Z`, k);
r.koraal = svgDoc(460, 320, `
  <g class="kiek kiek-1">${P('M120 150 Q140 128 164 144 L180 132 L178 152 L182 172 L164 160 Q140 176 120 150 Z', '#ff9a3c', 4)}${oogje(136, 148, 5)}</g>
  <g class="kiek kiek-2">${P('M330 120 Q310 98 286 114 L270 102 L272 122 L268 142 L286 130 Q310 146 330 120 Z', '#7fc8ff', 4)}${oogje(314, 118, 5)}</g>
  ${tak(110, 316, '#ff7aa8', 230, 60)}${tak(250, 316, '#ff9a5c', 290, 70)}${tak(380, 316, '#c79bff', 210, 50)}
  ${E(180, 296, 70, 34, '#ffb3c8')}${E(320, 300, 60, 26, '#ffd23f')}
  ${[[150, 292], [180, 282], [210, 296], [300, 296], [330, 290]].map(([x, y]) => C(x, y, 6, '#fff', 3)).join('')}`);

/* sea weed: three strands that sway */
const wier = (i, x, h, k) => deel('wier-' + i, x, 400, P(`M${x - 12} 400 Q${x - 40} ${400 - h * 0.35} ${x - 8} ${400 - h * 0.6} Q${x + 24} ${400 - h * 0.85} ${x} ${400 - h} Q${x + 30} ${400 - h * 0.86} ${x + 18} ${400 - h * 0.6} Q${x - 10} ${400 - h * 0.35} ${x + 14} 400 Z`, k));
r.zeewier = svgDoc(180, 404, `${wier(1, 50, 300, '#4fc27a')}${wier(2, 92, 390, '#3fae6a')}${wier(3, 134, 260, '#6fd08c')}`);

/* big clam: opens and shows a pearl */
r.oester = svgDoc(240, 200, `
  ${P('M20 150 Q20 196 120 196 Q220 196 220 150 Z', '#a98bd6')}
  ${C(120, 150, 26, '#fff')}<circle cx="110" cy="140" r="8" fill="#fff" opacity=".9"/><circle cx="112" cy="142" r="7" fill="#e8f4ff"/>
  ${deel('klep', 26, 150, `${P('M20 150 Q20 40 120 40 Q220 40 220 150 Z', '#c3a8ef')}${L('M120 148 V52 M120 148 L70 62 M120 148 L170 62 M120 148 L36 100 M120 148 L204 100', 5, '#9a7ccc')}`)}`);

/* rock with a bubble hole */
r.bellensteen = svgDoc(260, 150, `
  ${P('M10 146 Q4 90 50 70 Q80 20 140 30 Q200 20 230 70 Q262 100 250 146 Z', '#8f9fb8')}
  ${E(130, 64, 20, 12, '#4a5670', 5)}${E(80, 110, 14, 9, '#6f7f98', 4)}${E(190, 104, 16, 10, '#6f7f98', 4)}
  ${L('M40 120 q20 -10 30 4 M170 50 q14 -8 26 2', 5, '#6f7f98')}`);

/* light rays from the surface (sky layer) */
r.licht = svgDoc(900, 760, `<g class="stralen">${[[60, 160], [250, 330], [450, 520], [640, 700], [800, 860]].map(([a, b], i) =>
  `<path class="straal straal-${i}" d="M${a} 0 L${b} 0 L${b + 140 + i * 20} 760 L${a + 40 + i * 20} 760 Z" fill="#fffbe0" opacity=".22"/>`).join('')}</g>`);

/* ---------- landscape ---------- */
function land() {
  const W = 6000;
  zaai(21);
  let bodem = 'M0 1000 L0 880';
  for (let x = 0; x < W; x += 300) bodem += ` Q${x + 150} ${850 + rnd(-24, 10)} ${x + 300} ${878 + rnd(-12, 12)}`;
  bodem += ` L${W} 1000 Z`;
  let dingen = '';
  for (let i = 0; i < 60; i++) { const x = rnd(30, W - 30), y = rnd(905, 985); dingen += `<ellipse cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" rx="${rnd(8, 16).toFixed(0)}" ry="${rnd(5, 8).toFixed(0)}" fill="#e6c98a"/>`; }
  for (let i = 0; i < 18; i++) { const x = rnd(60, W - 60), y = rnd(915, 975); dingen += `<path d="${ster(x, y, 16, 8)}" fill="${['#ff9a5c', '#ff7aa8', '#ffd23f'][i % 3]}" ${S(4)}/>`; }
  for (let i = 0; i < 14; i++) { const x = rnd(60, W - 60), y = rnd(900, 960), k = rnd(0.7, 1.2); dingen += `<path d="M${x - 20 * k} ${y} Q${x - 22 * k} ${y - 30 * k} ${x - 6 * k} ${y - 40 * k} M${x} ${y} Q${x + 4 * k} ${y - 40 * k} ${x + 14 * k} ${y - 54 * k} M${x + 18 * k} ${y} Q${x + 26 * k} ${y - 24 * k} ${x + 34 * k} ${y - 30 * k}" fill="none" stroke="#3fae6a" stroke-width="8" stroke-linecap="round"/>`; }
  let golf = 'M0 0 H6000 V90';
  for (let x = W; x > 0; x -= 200) golf += ` Q${x - 50} 118 ${x - 100} 96 Q${x - 150} 74 ${x - 200} 96`;
  golf += ' Z';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} 1000">
  <path d="${golf}" fill="#bff0ff" opacity=".55"/>${L(golf.replace(/^M0 0 H6000 V90/, 'M6000 90').replace(/ Z$/, ''), 6, '#e6fbff')}
  <path d="${bodem}" fill="#f6dc9c" ${S()}/>
  <path d="M0 960 Q1500 940 3000 965 T6000 960 V1000 H0 Z" fill="#ecca82"/>
  ${dingen}
</svg>
`;
}
/** Far layer: blue rocks, kelp and fish silhouettes. */
function verte() {
  const W = 4200;
  zaai(5);
  let d = 'M0 1000 L0 820';
  for (let x = 0; x < W; x += 350) d += ` Q${x + 90} ${700 - rnd(0, 120)} ${x + 175} ${760 + rnd(-30, 30)} Q${x + 260} ${700 - rnd(0, 80)} ${x + 350} ${820 + rnd(-20, 20)}`;
  let kelp = '';
  for (let i = 0; i < 26; i++) { const x = rnd(40, W - 40), h = rnd(160, 340); kelp += `<path d="M${x} 860 Q${x - 30} ${860 - h * 0.4} ${x + 6} ${860 - h * 0.6} Q${x + 34} ${860 - h * 0.85} ${x + 4} ${860 - h}" fill="none" stroke="#3f8fb8" stroke-width="${rnd(14, 22).toFixed(0)}" stroke-linecap="round"/>`; }
  let visjes = '';
  for (let i = 0; i < 16; i++) { const x = rnd(80, W - 80), y = rnd(250, 620), k = rnd(0.6, 1.1); visjes += `<path d="M${x} ${y} q${20 * k} ${-16 * k} ${40 * k} 0 l${12 * k} ${-10 * k} v${20 * k} l${-12 * k} ${-10 * k} q${-20 * k} ${16 * k} ${-40 * k} 0 z" fill="#6fb6dc"/>`; }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} 1000">
  ${visjes}${kelp}<path d="${d} L${W} 1000 Z" fill="#4f9fcc"/>
</svg>
`;
}

for (const [naam, { svg }] of Object.entries(r)) schrijf(naam + '.svg', svg);
schrijf('landschap.svg', land());
schrijf('verte.svg', verte());

/* ---------- menu tile: octopus with a fish and a whale, bubbles ---------- */
schrijf('tegel.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">
  <ellipse cx="100" cy="178" rx="94" ry="16" fill="#f6dc9c" stroke="${INK}" stroke-width="4"/>
  ${stuk('walvis', 70, 2, 128, 90)}
  ${stuk('octopus', 8, 60, 120, 124)}
  ${stuk('vis', 116, 112, 80, 62)}
  <circle cx="30" cy="36" r="9" fill="#dff6ff" stroke="${INK}" stroke-width="3"/><circle cx="48" cy="16" r="6" fill="#dff6ff" stroke="${INK}" stroke-width="3"/>
</svg>
`);
