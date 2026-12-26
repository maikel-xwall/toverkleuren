// Art for the living colouring page "De ruimte": public/spel/ruimte/*.svg
// Usage: node tools/art/spel-ruimte.mjs
// The rocket comes from the colouring pages (voertuigen), the rest is drawn here (world units: 1000 = world height).
import { INK, S, L, P, C, E, oogje, wang, lach, deel, svgDoc, ster, rnd, zaai, uitvoer, paginaDier } from './spel-levend-kit.mjs';
import raket from './pages/voertuigen/raket.mjs';

const { schrijf, stuk } = uitvoer('ruimte');
schrijf('raket.svg', paginaDier(raket));

const r = {};
/* astronaut (looks right): waves, a happy face in the helmet */
r.astronaut = svgDoc(240, 320, `
  ${P('M56 120 h40 v120 h-40 Z', '#b8c4d8')}
  ${deel('been-l', 100, 240, P('M84 236 h40 v56 q0 18 -20 18 h-24 Z', '#f4f6fb'))}${P('M66 300 h58 q6 0 6 8 v8 h-70 v-8 q0 -8 6 -8 Z', '#ff8a3d', 6)}
  ${deel('been-r', 150, 240, P('M132 236 h40 v56 q0 18 -20 18 h-24 Z', '#f4f6fb'))}${P('M126 300 h58 q6 0 6 8 v8 h-70 v-8 q0 -8 6 -8 Z', '#ff8a3d', 6)}
  ${deel('arm-l', 76, 150, P('M80 146 Q40 170 40 210 Q40 226 56 226 Q68 226 70 210 Q72 186 96 172 Z', '#f4f6fb'))}${C(54, 226, 14, '#ff8a3d', 6)}
  ${P('M70 140 Q70 120 100 120 H156 Q186 120 186 140 V236 Q186 252 168 252 H88 Q70 252 70 236 Z', '#f4f6fb')}
  ${P('M104 166 h48 v34 h-48 Z', '#5b8def', 6)}${C(116, 183, 6, '#ff5d73', 4)}${C(140, 183, 6, '#ffd23f', 4)}
  ${L('M74 222 H182', 6, '#ff8a3d')}
  ${deel('arm-zwaai', 176, 150, `${P('M174 146 Q210 128 214 88 Q216 72 202 70 Q188 70 186 86 Q182 114 162 128 Z', '#f4f6fb')}${C(202, 66, 14, '#ff8a3d', 6)}`)}
  ${deel('kop', 128, 120, `${C(128, 72, 66, '#f4f6fb')}${E(128, 76, 50, 44, '#2b3f73', 6)}
    ${E(128, 80, 36, 32, '#ffd9bd', 0)}${P('M92 66 Q100 34 128 36 Q158 34 166 66 Q150 52 128 56 Q104 52 92 66 Z', '#ffcf4d', 4)}
    ${oogje(116, 80, 6)}${oogje(142, 80, 6)}${wang(108, 94, 6)}${wang(150, 94, 6)}${lach(129, 96, 8, 4)}
    <path d="M96 52 q10 -16 26 -18" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round" opacity=".8"/>`)}`);

/* flying saucer with a friendly alien in the dome; lights blink, a beam shines down */
r.ufo = svgDoc(340, 250, `
  <path class="straal" d="M120 150 L220 150 L300 250 L40 250 Z" fill="#fff6a8" opacity="0"/>
  ${E(170, 92, 74, 70, '#c9f3ff', 6)}
  <g data-part="alien" data-pivot="170 140">${L('M150 52 L140 26 M190 52 L200 26', 6)}${C(140, 24, 9, '#ff6fae', 5)}${C(200, 24, 9, '#ffd23f', 5)}
    ${E(170, 86, 44, 40, '#8fe07a', 6)}${oogje(154, 84, 9)}${oogje(186, 84, 9)}${lach(170, 104, 10, 5)}${wang(146, 100, 7)}${wang(194, 100, 7)}</g>
  <path d="M110 60 q14 -20 34 -24" stroke="#fff" stroke-width="8" fill="none" stroke-linecap="round" opacity=".8"/>
  ${E(170, 140, 160, 46, '#b28bf0')}${E(170, 128, 110, 22, '#d6c2ff', 5)}
  <g class="lampjes">${[40, 100, 170, 240, 300].map((x, i) => C(x, 146 + (i === 0 || i === 4 ? -6 : 6), 11, ['#ffd23f', '#ff6fae', '#6fe3ff', '#ff6fae', '#ffd23f'][i], 5)).join('')}</g>
  ${P('M120 180 l-14 26 M220 180 l14 26', 'none', 8)}${C(104, 210, 8, '#ffd23f', 5)}${C(236, 210, 8, '#ffd23f', 5)}`);

/* little green alien: waves with its arm, antennae bob */
r.alien = svgDoc(200, 260, `
  ${deel('antennes', 100, 80, `${L('M80 70 Q66 40 56 22 M120 70 Q134 40 144 22', 7)}${C(56, 20, 12, '#ff6fae', 6)}${C(144, 20, 12, '#ffd23f', 6)}`)}
  ${P('M64 170 Q60 236 72 248 H92 V214 H108 V248 H128 Q140 236 136 170 Z', '#7fd36a')}
  ${deel('arm-l', 66, 176, P('M68 176 Q36 186 30 214 Q28 228 40 228 Q52 228 54 214 Q58 200 72 196 Z', '#7fd36a'))}
  ${deel('arm-zwaai', 132, 176, P('M132 176 Q164 164 172 136 Q176 122 164 120 Q152 120 150 134 Q146 152 128 156 Z', '#7fd36a'))}
  ${E(100, 200, 26, 30, '#c2f3a8', 5)}
  ${E(100, 110, 66, 58, '#8fe07a')}
  ${deel('ogen', 100, 106, `${E(76, 104, 16, 20, '#fff', 5)}${E(124, 104, 16, 20, '#fff', 5)}${oogje(78, 108, 9)}${oogje(126, 108, 9)}`)}
  ${wang(62, 130, 9)}${wang(138, 130, 9)}${P('M82 136 Q100 156 118 136 Z', '#ff6f8a', 5)}`);

/* satellite with solar panels */
const paneel = (x) => `${P(`M${x} 70 h100 v60 h-100 Z`, '#3f7fe0')}${L(`M${x + 33} 70 V130 M${x + 66} 70 V130 M${x} 100 H${x + 100}`, 4, '#9fc4ff')}`;
r.satelliet = svgDoc(320, 210, `
  ${L('M110 100 H130 M190 100 H210', 8)}${paneel(10)}${paneel(210)}
  ${P('M128 64 h64 v76 h-64 Z', '#ffc928')}${L('M128 88 H192 M128 116 H192', 4, '#e0a000')}
  ${L('M160 64 V36', 6)}${P('M134 36 Q160 0 186 36 Z', '#e8ecf4', 6)}${C(160, 22, 6, '#ff5d73', 4)}
  ${oogje(148, 100, 6)}${oogje(172, 100, 6)}${lach(160, 112, 8, 4)}
  ${L('M160 140 V170', 6)}${C(160, 176, 8, '#ff5d73', 5)}`);

/* moon rover: wheels turn, the camera head looks around */
const wiel = (i, x) => deel('wiel-' + i, x, 168, `${C(x, 168, 26, '#4a4458')}${C(x, 168, 10, '#ffd04a', 5)}${L(`M${x - 16} 168 H${x + 16} M${x} 152 V184`, 4, '#7a7488')}`);
r.rover = svgDoc(320, 210, `
  ${L('M60 150 L60 120 M160 150 L160 120 M260 150 L260 120', 10)}
  ${P('M30 90 h260 q10 0 10 10 v30 q0 10 -10 10 h-260 q-10 0 -10 -10 v-30 q0 -10 10 -10 Z', '#ffffff')}
  ${P('M60 60 h170 l20 30 h-210 Z', '#ff8a3d')}${L('M30 112 H290', 5, '#b8c4d8')}
  ${C(80, 74, 10, '#ffd23f', 4)}
  ${L('M240 60 V24', 7)}${deel('kop', 240, 24, `${P('M212 -2 h56 q8 0 8 8 v26 q0 8 -8 8 h-56 q-8 0 -8 -8 v-26 q0 -8 8 -8 Z', '#e8ecf4')}${C(228, 18, 9, '#2b3f73', 4)}${C(254, 18, 9, '#2b3f73', 4)}<circle cx="231" cy="15" r="3" fill="#fff"/><circle cx="257" cy="15" r="3" fill="#fff"/>`)}
  ${L('M110 60 L96 20', 5)}${C(96, 18, 7, '#ff5d73', 4)}
  ${wiel(1, 60)}${wiel(2, 160)}${wiel(3, 260)}`);

/* friendly space rocks */
const steen = (k1, k2) => `${P('M20 90 Q10 40 60 24 Q110 0 140 40 Q170 80 140 118 Q110 150 60 136 Q24 126 20 90 Z', k1)}
  ${E(52, 56, 14, 10, k2, 5)}${E(130, 96, 12, 9, k2, 5)}${E(70, 116, 9, 6, k2, 4)}
  ${oogje(78, 80, 7)}${oogje(108, 80, 7)}${lach(93, 96, 9, 5)}`;
r.meteoriet = svgDoc(170, 150, steen('#a98a72', '#8a6c56'));
r['meteoriet-2'] = svgDoc(170, 150, steen('#9aa2bf', '#7a82a0'));

/* small purple planet with a ring */
r.planeetje = svgDoc(220, 200, `
  ${L('M18 120 Q20 90 110 84 Q200 80 204 108', 18)}${L('M18 120 Q20 90 110 84 Q200 80 204 108', 8, '#ffc928')}
  ${C(110, 104, 70, '#c08bff')}${E(84, 80, 16, 10, '#d9b8ff', 0)}${E(140, 140, 20, 10, '#a56ef0', 0)}
  ${oogje(92, 106, 8)}${oogje(128, 106, 8)}${wang(80, 122, 9)}${wang(140, 122, 9)}${lach(110, 124, 10, 5)}
  ${L('M204 108 Q200 140 110 150 Q30 156 18 120', 18)}${L('M204 108 Q200 140 110 150 Q30 156 18 120', 8, '#ffc928')}`);

/* a star with a face */
r.ster = svgDoc(170, 170, `<g class="glans">${P(ster(85, 90, 80, 38), '#fff6b0', 0)}</g>${P(ster(85, 90, 70, 34), '#ffd23f')}
  ${oogje(72, 90, 7)}${oogje(98, 90, 7)}${wang(62, 104, 7)}${wang(108, 104, 7)}${lach(85, 104, 9, 5)}`);

/* ---------- scenery ---------- */
r.zon = svgDoc(240, 240, `<g class="stralen">${Array.from({ length: 10 }, (_, i) => `<ellipse cx="120" cy="22" rx="14" ry="22" fill="#ffb830" ${S(5)} transform="rotate(${i * 36} 120 120)"/>`).join('')}</g>
  ${C(120, 120, 74, '#ffe45c')}${oogje(96, 108, 10)}${oogje(144, 108, 10)}${wang(80, 136, 12)}${wang(160, 136, 12)}
  <path class="mond-dicht" d="M98 140 Q120 160 142 140" fill="none" ${S(6)}/>
  <path class="mond-open" d="M94 136 Q120 136 146 136 Q144 172 120 172 Q96 172 94 136 Z" fill="#ff5d73" ${S(6)}/>`);
r.aarde = svgDoc(260, 260, `<g class="bol">${C(130, 130, 116, '#4fa8ef')}
  ${P('M60 70 Q90 40 120 60 Q140 80 120 100 Q100 120 110 150 Q100 180 70 170 Q40 140 50 110 Q40 90 60 70 Z', '#6fcf6a', 6)}
  ${P('M160 50 Q200 60 214 100 Q220 140 196 150 Q170 140 176 110 Q150 90 160 50 Z', '#6fcf6a', 6)}
  ${P('M150 180 Q180 170 196 196 Q170 226 140 216 Q130 196 150 180 Z', '#6fcf6a', 6)}
  ${E(90, 36, 30, 10, '#fff', 0)}${E(190, 222, 26, 8, '#fff', 0)}</g>
  ${oogje(108, 128, 9)}${oogje(152, 128, 9)}${wang(94, 148, 10)}${wang(166, 148, 10)}${lach(130, 150, 12, 6)}`);
r.maan = svgDoc(260, 300, `<g transform="translate(0 40)">
  ${C(130, 130, 116, '#f3eedb')}${C(80, 80, 18, '#e0d8bd', 5)}${C(180, 190, 24, '#e0d8bd', 5)}${C(70, 180, 12, '#e0d8bd', 5)}${C(196, 84, 10, '#e0d8bd', 4)}
  <g class="dicht">${L('M88 124 q14 12 28 0 M144 124 q14 12 28 0', 7)}${L('M118 160 q12 8 24 0', 6)}</g>
  <g class="open">${oogje(102, 124, 11)}${oogje(158, 124, 11)}<path d="M108 152 Q130 152 152 152 Q150 182 130 182 Q110 182 108 152 Z" fill="#ff6f8a" ${S(6)}/></g>
  ${wang(84, 152, 13)}${wang(176, 152, 13)}
  ${P('M60 40 Q100 -40 190 10 L210 50 Q150 30 80 60 Z', '#5b8def', 6)}${C(204, 54, 16, '#fff', 5)}</g>`);
r.saturnus = svgDoc(420, 260, `
  <g class="ring-achter">${L('M30 160 Q60 90 210 92 Q370 94 392 130', 26)}${L('M30 160 Q60 90 210 92 Q370 94 392 130', 14, '#ffd98a')}</g>
  ${C(210, 140, 100, '#ffb35c')}${L('M120 110 Q210 90 300 110 M112 150 Q210 130 308 150', 10, '#ff9a3c')}
  ${oogje(184, 138, 10)}${oogje(236, 138, 10)}${wang(166, 160, 12)}${wang(254, 160, 12)}${lach(210, 160, 12, 6)}
  <g class="ring-voor">${L('M392 130 Q400 190 210 200 Q40 206 30 160', 26)}${L('M392 130 Q400 190 210 200 Q40 206 30 160', 14, '#ffd98a')}</g>`);
const sterrenbeeld = [[40, 160, 30], [120, 60, 38], [220, 130, 28], [300, 40, 34], [370, 150, 26]];
r.sterren = svgDoc(420, 220, `${L('M40 160 L120 60 L220 130 L300 40 L370 150', 4, '#ffffff88')}
  ${sterrenbeeld.map(([x, y, R], i) => `<g class="st st-${i}">${P(ster(x, y, R, R * 0.48), '#ffe45c', 5)}</g>`).join('')}`);
r.krater = svgDoc(320, 140, `
  ${E(160, 90, 150, 46, '#a7a3b8')}${E(160, 84, 120, 30, '#6f6b82', 5)}
  <g class="kiek">${L('M138 40 l-10 -26 M182 40 l10 -26', 6)}${C(128, 12, 8, '#ff6fae', 5)}${C(192, 12, 8, '#ffd23f', 5)}${E(160, 70, 40, 34, '#8fe07a', 6)}${oogje(146, 66, 7)}${oogje(174, 66, 7)}</g>
  ${P('M40 92 Q160 140 280 92 Q280 134 160 136 Q40 134 40 92 Z', '#a7a3b8', 0)}${L('M40 92 Q160 140 280 92', 7)}`);
r.vlag = svgDoc(200, 300, `${E(40, 292, 34, 8, '#8a8698', 0)}${L('M40 292 V20', 9)}${C(40, 18, 9, '#ffd23f', 5)}
  ${deel('doek', 44, 30, `${P('M44 28 Q90 14 120 30 Q150 46 190 30 V120 Q150 136 120 120 Q90 104 44 118 Z', '#ff6fae')}${P(ster(114, 74, 26, 12), '#fff', 4)}`)}`);
r.basis = svgDoc(380, 240, `
  ${P('M20 236 Q20 70 190 70 Q360 70 360 236 Z', '#e8ecf4')}${L('M60 236 Q70 120 190 110 Q310 120 320 236', 5, '#b8c4d8')}
  ${P('M150 236 V170 Q150 140 190 140 Q230 140 230 170 V236 Z', '#5b8def')}
  ${[[90, 170], [290, 170], [190, 100]].map(([x, y]) => `<g class="raam">${C(x, y, 20, '#2b3f73', 6)}<circle class="licht" cx="${x}" cy="${y}" r="15" fill="#fff27a" opacity="0"/></g>`).join('')}
  ${L('M190 70 V20', 6)}${C(190, 16, 9, '#ff5d73', 5)}
  <g class="lampjes">${[60, 120, 260, 320].map((x, i) => C(x, 226, 8, ['#ffd23f', '#6fe3ff', '#ff6fae', '#ffd23f'][i], 4)).join('')}</g>`);
r.komeet = svgDoc(360, 140, `<path d="M300 70 L20 20 Q120 70 20 120 Z" fill="#9fe6ff" opacity=".7"/><path d="M300 70 L80 46 Q150 70 80 94 Z" fill="#fff" opacity=".8"/>
  ${C(300, 70, 40, '#bff0ff')}${oogje(292, 64, 7)}${oogje(316, 64, 7)}${lach(306, 80, 8, 4)}`);

/* ---------- landscape: grey moon ground at the front ---------- */
function land() {
  const W = 6000;
  zaai(31);
  let grond = 'M0 1000 L0 880';
  for (let x = 0; x < W; x += 400) grond += ` Q${x + 200} ${850 + rnd(-30, 10)} ${x + 400} ${880 + rnd(-14, 14)}`;
  grond += ` L${W} 1000 Z`;
  let kraters = '';
  for (let i = 0; i < 36; i++) { const x = rnd(40, W - 40), y = rnd(915, 985), rx = rnd(18, 46); kraters += `<ellipse cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" rx="${rx.toFixed(0)}" ry="${(rx * 0.32).toFixed(0)}" fill="#8f8aa3" stroke="${INK}" stroke-width="4"/>`; }
  let stenen = '';
  for (let i = 0; i < 30; i++) { const x = rnd(40, W - 40), y = rnd(900, 990); stenen += `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${rnd(4, 9).toFixed(0)}" fill="#c9c5d6"/>`; }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} 1000">
  <path d="${grond}" fill="#bdb8cc" ${S()}/>
  <path d="M0 965 Q1500 945 3000 968 T6000 962 V1000 H0 Z" fill="#a9a4bb"/>
  ${kraters}${stenen}
</svg>
`;
}
/** Far layer: a field of little stars and far planets. */
function verte() {
  const W = 4200;
  zaai(9);
  let s = '';
  for (let i = 0; i < 160; i++) { const x = rnd(0, W), y = rnd(80, 860), r2 = rnd(2, 5); s += `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${r2.toFixed(1)}" fill="#fff" opacity="${rnd(0.4, 1).toFixed(2)}"/>`; }
  for (let i = 0; i < 26; i++) { const x = rnd(0, W), y = rnd(100, 800); s += `<path d="${ster(x, y, rnd(8, 14), 4, 4, 0)}" fill="#fff6b0"/>`; }
  const pl = [[600, 300, 40, '#ff8fb0'], [1700, 200, 28, '#7fd3ff'], [2600, 380, 50, '#a8e07a'], [3600, 240, 34, '#ffb35c']];
  s += pl.map(([x, y, r2, k]) => `<circle cx="${x}" cy="${y}" r="${r2}" fill="${k}" opacity=".55"/>`).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} 1000">${s}</svg>\n`;
}

for (const [naam, { svg }] of Object.entries(r)) schrijf(naam + '.svg', svg);
schrijf('landschap.svg', land());
schrijf('verte.svg', verte());

/* ---------- menu tile: rocket with a planet and stars ---------- */
schrijf('tegel.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">
  <circle cx="100" cy="100" r="92" fill="#2b2f6b" stroke="${INK}" stroke-width="4"/>
  <path d="${ster(40, 50, 10, 4)}" fill="#ffe45c" ${S(3)}/><path d="${ster(160, 150, 8, 3.5)}" fill="#ffe45c" ${S(3)}/><circle cx="60" cy="150" r="3" fill="#fff"/><circle cx="150" cy="40" r="3" fill="#fff"/>
  ${stuk('planeetje', 100, 18, 96, 88)}
  ${stuk('raket', 22, 8, 110, 186)}
</svg>
`);
