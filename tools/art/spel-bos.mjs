// Art for the living colouring page "Het bos": public/spel/bos/*.svg
// Usage: node tools/art/spel-bos.mjs
// Rabbit and squirrel come from the colouring pages, the rest is drawn here (world units: 1000 = world height).
import { INK, S, L, P, C, E, oogje, wang, lach, deel, svgDoc, bloemetje, glad, rnd, zaai, uitvoer, paginaDier, milaSvg } from './spel-levend-kit.mjs';
import konijn from './pages/huisdieren/konijn.mjs';
import eekhoorn from './pages/mila/eekhoorn.mjs';

const { schrijf, stuk } = uitvoer('bos');
schrijf('konijn.svg', paginaDier(konijn));
schrijf('eekhoorn.svg', paginaDier(eekhoorn, ['eekhoorn']));
schrijf('mila.svg', milaSvg({ shirt: '#6fcf6a' }));

const r = {};
const neus = (x, y, rr = 9) => `<ellipse cx="${x}" cy="${y}" rx="${rr}" ry="${rr * 0.75}" fill="${INK}"/>`;

/* deer (looks right) */
r.hert = svgDoc(320, 340, `
  ${deel('staart', 70, 170, P('M74 168 Q50 150 56 132 Q74 136 86 160 Z', '#fff'))}
  ${P('M90 250 V322 h26 V250 Z M120 250 V326 h26 V250 Z M200 250 V326 h26 V250 Z M230 250 V322 h26 V250 Z', '#b9773f')}
  ${P('M90 318 h26 v12 h-26 Z M120 320 h26 v12 h-26 Z M200 320 h26 v12 h-26 Z M230 318 h26 v12 h-26 Z', INK, 4)}
  ${P('M70 200 Q70 150 130 150 H220 Q270 150 270 200 Q270 262 210 262 H130 Q70 262 70 200 Z', '#c9874c')}
  ${P('M120 236 Q170 258 222 236 Q214 258 170 260 Q130 258 120 236 Z', '#f6e2c4', 0)}
  ${[[120, 180], [150, 170], [180, 182], [210, 168], [140, 204], [196, 200]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="7" fill="#fff4e0"/>`).join('')}
  ${deel('kop', 250, 160, `${P('M232 170 Q226 120 240 96 L266 96 Q272 130 262 172 Z', '#c9874c')}
    ${L('M246 70 Q236 40 216 26 M238 52 L216 50 M270 70 Q282 38 302 24 M276 50 L298 48', 9, '#8a5a32')}
    ${P('M240 84 Q206 64 200 74 Q206 96 240 98 Z', '#c9874c', 6)}${P('M276 84 Q306 64 314 72 Q308 94 276 98 Z', '#c9874c', 6)}
    ${P('M230 92 Q232 60 258 60 Q290 62 292 96 Q312 108 310 126 Q306 146 282 146 Q250 148 238 128 Q226 112 230 92 Z', '#d9975c')}
    ${P('M276 120 Q300 112 308 124 Q304 144 282 144 Z', '#f6e2c4', 0)}${neus(302, 120, 9)}
    <g data-part="ogen" data-pivot="262 96">${oogje(256, 96, 9)}${oogje(284, 94, 8)}</g>${wang(262, 120, 9)}${L('M286 136 q8 4 14 -2', 5)}`)}`);

/* fox (looks right): big bushy tail */
r.vos = svgDoc(320, 240, `
  ${deel('staart', 80, 160, `${P('M88 168 Q20 170 10 110 Q4 70 40 72 Q60 110 96 136 Z', '#ff8a3d')}${P('M10 110 Q4 70 40 72 Q34 92 30 106 Q20 112 10 110 Z', '#fff', 6)}`)}
  ${P('M100 190 V230 h24 V190 Z M200 190 V230 h24 V190 Z', '#ff8a3d')}${P('M100 222 h24 v10 h-24 Z M200 222 h24 v10 h-24 Z', INK, 4)}
  ${P('M80 160 Q80 116 140 116 H210 Q250 116 250 160 Q250 200 210 200 H130 Q80 200 80 160 Z', '#ff8a3d')}
  ${P('M200 140 Q232 150 236 190 Q216 200 196 196 Z', '#fff', 0)}
  ${deel('kop', 230, 120, `${P('M206 60 L214 10 L244 46 Z', '#ff8a3d')}${P('M252 46 L284 12 L288 64 Z', '#ff8a3d')}${P('M214 28 L222 50 L234 42 Z M276 30 L270 50 L282 54 Z', INK, 0)}
    ${P('M200 96 Q196 50 246 46 Q290 48 292 88 L316 116 Q306 134 276 134 Q226 140 206 124 Q198 112 200 96 Z', '#ff8a3d')}
    ${P('M250 116 Q286 104 316 116 Q306 134 276 134 Q256 134 250 116 Z', '#fff', 0)}${neus(314, 116, 8)}
    <g data-part="ogen" data-pivot="250 86">${oogje(236, 86, 8)}${oogje(270, 84, 8)}</g>${wang(232, 106, 9)}${L('M280 126 q8 4 16 -2', 5)}`)}`);

/* owl on a little branch, big eyes, flaps its wings */
r.uil = svgDoc(220, 250, `
  ${L('M10 232 H210', 16, INK)}${L('M10 232 H210', 8, '#8a5a32')}${L('M170 232 l20 -18', 6, '#8a5a32')}
  ${deel('vleugel-l', 50, 110, P('M50 100 Q20 150 34 206 Q60 200 70 150 Z', '#8a5a32'))}
  ${deel('vleugel-r', 170, 110, P('M170 100 Q200 150 186 206 Q160 200 150 150 Z', '#8a5a32'))}
  ${P('M44 140 Q40 60 110 54 Q180 60 176 140 Q176 222 110 224 Q44 222 44 140 Z', '#a8734a')}
  ${P('M78 150 Q110 128 142 150 Q150 212 110 216 Q70 212 78 150 Z', '#f3dba8', 5)}
  ${L('M92 168 l6 6 l6 -6 M112 168 l6 6 l6 -6 M100 188 l6 6 l6 -6 M120 188 l6 6 l6 -6', 4, '#c49a6c')}
  ${P('M54 70 L44 30 L84 58 Z M166 70 L176 30 L136 58 Z', '#a8734a')}
  <g data-part="ogen" data-pivot="110 100">${C(80, 100, 28, '#fff', 6)}${C(140, 100, 28, '#fff', 6)}${oogje(82, 102, 13)}${oogje(142, 102, 13)}</g>
  ${P('M100 120 L120 120 L110 140 Z', '#ffb830', 5)}${P('M80 232 l-8 10 M90 232 v12 M140 232 v12 M150 232 l8 10', 'none', 6)}`);

/* hedgehog (looks right): rolls up into a ball */
const stekels = Array.from({ length: 11 }, (_, i) => { const a = Math.PI * (1.05 + i * 0.085), x = 120 + Math.cos(a) * 96, y = 120 + Math.sin(a) * 78; return `${(x).toFixed(0)} ${(y).toFixed(0)} ${(120 + Math.cos(a + 0.04) * 126).toFixed(0)} ${(120 + Math.sin(a + 0.04) * 108).toFixed(0)}`; });
r.egel = svgDoc(270, 180, `
  ${P('M70 150 v22 h20 v-22 Z M160 150 v22 h20 v-22 Z', '#8a6a52', 6)}
  ${P('M20 140 ' + stekels.map((s2, i) => (i % 2 ? 'L' : 'L') + s2.split(' ').slice(2).join(' ') + ' L' + s2.split(' ').slice(0, 2).join(' ')).join(' ') + ' L210 120 Q214 160 160 164 H70 Q22 164 20 140 Z', '#8a6a52')}
  ${deel('kop', 200, 130, `${P('M180 100 Q200 82 228 104 L262 130 Q262 146 244 150 Q210 160 186 150 Q172 128 180 100 Z', '#f0d3a8')}${neus(260, 130, 9)}
    <g data-part="ogen" data-pivot="214 118">${oogje(214, 118, 8)}</g>${wang(214, 138, 8)}`)}`);

/* bear (looks right), sitting */
r.beer = svgDoc(300, 320, `
  ${E(110, 296, 46, 24, '#8a5a32')}${E(200, 296, 46, 24, '#8a5a32')}${E(110, 300, 26, 14, '#f0c79a', 5)}${E(200, 300, 26, 14, '#f0c79a', 5)}
  ${P('M70 260 Q50 150 150 136 Q250 150 230 260 Q216 300 150 300 Q84 300 70 260 Z', '#9a6438')}
  ${E(150, 236, 54, 50, '#f0c79a', 6)}
  ${deel('arm-l', 84, 180, P('M84 172 Q50 210 70 246 Q90 254 100 236 Q96 210 110 192 Z', '#9a6438'))}
  ${deel('arm-zwaai', 216, 180, P('M216 172 Q250 210 230 246 Q210 254 200 236 Q204 210 190 192 Z', '#9a6438'))}
  ${deel('kop', 150, 140, `${C(84, 50, 26, '#9a6438')}${C(84, 50, 12, '#f0c79a', 5)}${C(216, 50, 26, '#9a6438')}${C(216, 50, 12, '#f0c79a', 5)}
    ${E(150, 96, 84, 74, '#a8703f')}${E(150, 124, 36, 26, '#f0c79a', 6)}${neus(150, 112, 12)}${L('M150 122 V132 M136 134 Q150 146 164 134', 5)}
    <g data-part="ogen" data-pivot="150 84">${oogje(118, 84, 10)}${oogje(182, 84, 10)}</g>${wang(104, 112, 11)}${wang(196, 112, 11)}`)}`);

/* badger (looks right): striped head */
r.das = svgDoc(320, 210, `
  ${P('M90 160 V200 h26 V160 Z M200 160 V200 h26 V160 Z', '#4a4458')}
  ${P('M50 140 Q50 90 120 88 H210 Q250 90 252 140 Q252 176 212 178 H100 Q50 178 50 140 Z', '#9a97a8')}
  ${deel('staart', 54, 130, P('M56 124 Q30 120 26 104 Q44 98 62 112 Z', '#9a97a8'))}
  ${deel('kop', 236, 120, `${P('M214 100 Q220 60 262 62 Q300 66 312 120 Q310 140 290 142 Q240 150 222 140 Q210 124 214 100 Z', '#fff')}
    ${P('M236 66 Q256 100 268 138 L250 142 Q236 106 226 76 Z M282 70 Q294 100 300 126 L288 130 Q280 102 270 70 Z', INK, 0)}
    ${C(232, 66, 12, '#4a4458', 6)}${neus(308, 122, 9)}${oogje(254, 104, 7)}${wang(262, 124, 7)}`)}`);

/* woodpecker on a bit of trunk: pecks */
r.specht = svgDoc(180, 260, `
  ${P('M120 0 H176 V260 H120 Z', '#a8734a', 6)}${L('M140 30 v40 M158 120 v50 M134 190 v40', 5, '#7a4f2e')}
  ${P('M64 170 L40 250 L76 236 Z', INK)}
  ${P('M60 120 Q50 70 90 60 Q130 66 124 130 Q120 200 80 210 Q50 200 60 120 Z', INK)}
  ${P('M86 130 Q110 140 112 186 Q96 206 80 200 Z', '#fff', 0)}${E(78, 140, 14, 30, '#fff', 0)}
  ${P('M118 200 l-6 20 l14 -4 M100 206 l-4 20 l12 -4', 'none', 5)}
  ${deel('kop', 96, 110, `${C(84, 74, 34, '#fff')}${P('M58 64 Q70 34 100 42 Q112 50 106 60 Q86 54 62 72 Z', '#ff4d5e', 6)}
    ${P('M110 74 L150 80 L110 88 Z', '#ffd23f', 5)}${oogje(92, 72, 7)}${wang(78, 88, 7)}`)}`);

/* pine cone */
r.dennenappel = svgDoc(90, 116, `${P('M45 112 Q10 96 12 60 Q14 20 45 6 Q76 20 78 60 Q80 96 45 112 Z', '#b9773f')}
  ${L('M20 46 Q45 60 70 46 M14 70 Q45 86 76 70 M22 94 Q45 106 68 94 M45 10 V108', 5, '#7a4f2e')}`);

/* ---------- scenery ---------- */
const kruin = (cx, cy, rx, ry) => { const pts = []; for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2, f = i % 2 ? 0.86 : 1; pts.push([+(cx + Math.cos(a) * rx * f).toFixed(1), +(cy + Math.sin(a) * ry * f).toFixed(1)]); } return glad(pts); };
r.eik = svgDoc(560, 700, `
  ${P('M230 696 Q244 560 236 420 Q190 380 150 330 L170 316 Q212 356 246 380 L250 300 H310 L314 380 Q350 356 390 316 L410 330 Q370 380 324 420 Q316 560 330 696 Z', '#9a6438')}
  ${E(280, 560, 26, 36, '#4a2a1a', 6)}${L('M256 640 q14 -20 8 -40 M300 480 q-10 -16 -4 -36', 5, '#6a4024')}
  <g class="kruin">${P(kruin(280, 200, 260, 190), '#5fbf5a')}${P(kruin(180, 170, 90, 70), '#79d46a', 0)}${P(kruin(370, 240, 80, 60), '#79d46a', 0)}
    ${L('M120 220 q30 -20 60 -4 M300 110 q30 -14 54 6 M380 300 q24 -10 44 6', 5, '#3f9f4a')}</g>`);
const dennekegels = [[110, 260], [190, 200], [80, 400], [220, 380], [150, 470]];
r.den = svgDoc(300, 640, `
  ${P('M130 636 V520 H170 V636 Z', '#8a5a32')}
  <g class="kruin">${P('M150 10 L230 150 L190 150 L260 280 L210 280 L290 430 L230 430 L296 540 H4 L70 430 L10 430 L90 280 L40 280 L110 150 L70 150 Z', '#3f9f6a')}
    ${L('M110 150 L190 150 M90 280 L210 280 M70 430 L230 430', 5, '#2f7f54')}
    ${dennekegels.map(([x, y], i) => `<g class="kegel" data-i="${i}">${E(x, y, 13, 18, '#b9773f', 5)}${L(`M${x - 10} ${y - 4} Q${x} ${y + 2} ${x + 10} ${y - 4}`, 3, '#7a4f2e')}</g>`).join('')}</g>`);
r.stam = svgDoc(460, 220, `
  ${P('M40 200 Q20 200 20 130 Q20 60 60 60 H400 Q440 60 440 130 Q440 200 400 200 Z', '#9a6438')}
  ${L('M80 90 H300 M120 160 H360 M200 120 H380', 5, '#7a4f2e')}${L('M180 60 q10 -30 40 -40 M190 34 q-20 -10 -30 0', 7, '#6fcf6a')}
  <g class="kiek">${C(60, 112, 26, '#b7b0c2', 6)}${C(60, 150, 30, '#d9d2e2', 6)}${oogje(50, 146, 6)}${oogje(70, 146, 6)}<circle cx="60" cy="160" r="5" fill="#ff8fb0"/></g>
  ${E(60, 130, 40, 66, '#f0c79a')}${E(60, 130, 28, 52, '#4a2a1a', 5)}
  ${P('M28 130 Q28 70 60 70 Q92 70 92 130 Q92 190 60 190 Q28 190 28 130 Z M42 130 Q42 84 60 84 Q78 84 78 130 Q78 176 60 176 Q42 176 42 130 Z', 'none', 0)}`);
r.bijenkorf = svgDoc(170, 240, `${L('M85 0 V40', 8)}
  ${P('M85 40 Q140 50 146 110 Q156 180 130 220 Q85 240 40 220 Q14 180 24 110 Q30 50 85 40 Z', '#ffc928')}
  ${L('M30 90 Q85 106 140 90 M22 136 Q85 152 148 136 M26 182 Q85 196 144 182', 6, '#e0a000')}
  ${E(85, 196, 18, 14, '#6a4024', 5)}`);
r.bij = svgDoc(60, 50, `<g data-part="vleugels" data-pivot="30 18">${E(22, 12, 10, 12, '#e8f6ff', 4)}${E(38, 12, 10, 12, '#e8f6ff', 4)}</g>${E(30, 30, 20, 15, '#ffd23f', 4)}${L('M26 17 V43 M36 18 V42', 5)}${C(48, 28, 3, INK, 0)}`);
r.tent = svgDoc(360, 280, `
  ${P('M180 20 L340 270 H20 Z', '#ff7a59')}${L('M180 20 L180 270', 5, '#d9533f')}
  ${P('M180 70 L248 270 H112 Z', '#5a2a20')}
  <g class="teddy">${C(166, 206, 14, '#c9874c', 5)}${C(198, 206, 14, '#c9874c', 5)}${C(182, 228, 28, '#d9975c', 6)}${oogje(172, 224, 5)}${oogje(192, 224, 5)}${E(182, 240, 9, 6, '#f0c79a', 4)}</g>
  <g class="flap flap-l">${P('M180 70 L112 270 H180 Z', '#ff9a75')}</g><g class="flap flap-r">${P('M180 70 L248 270 H180 Z', '#ff9a75')}</g>
  ${L('M180 20 L180 2', 8)}${P('M182 2 L214 12 L182 22 Z', '#ffd23f', 5)}
  ${L('M20 270 L0 276 M340 270 L360 276', 6)}`);
r.kampvuur = svgDoc(200, 200, `
  <g class="vlammen">${P('M100 160 Q40 140 60 90 Q70 120 84 110 Q70 60 104 20 Q104 70 124 80 Q130 60 140 54 Q164 110 140 150 Q126 164 100 160 Z', '#ff8a3d')}
    ${P('M100 158 Q74 146 80 116 Q92 130 100 122 Q96 96 112 76 Q114 110 128 116 Q136 146 100 158 Z', '#ffd23f', 5)}</g>
  ${P('M30 190 L170 150 L176 170 L36 210 Z', '#8a5a32', 6)}${P('M170 190 L30 150 L24 170 L164 210 Z', '#9a6438', 6)}
  ${[[20, 190], [60, 196], [140, 196], [180, 190]].map(([x, y]) => E(x, y, 16, 10, '#9a97a8', 5)).join('')}`);
const paddo = (x, y, s, k) => `${P(`M${x - 14 * s} ${y} Q${x - 16 * s} ${y - 40 * s} ${x - 10 * s} ${y - 50 * s} H${x + 10 * s} Q${x + 16 * s} ${y - 40 * s} ${x + 14 * s} ${y} Z`, '#fff4e0', 6)}
  ${P(`M${x - 48 * s} ${y - 46 * s} Q${x - 50 * s} ${y - 100 * s} ${x} ${y - 102 * s} Q${x + 50 * s} ${y - 100 * s} ${x + 48 * s} ${y - 46 * s} Z`, k, 6)}
  ${[[-24, -64, 8], [10, -82, 9], [26, -58, 7]].map(([dx, dy, rr]) => `<circle cx="${x + dx * s}" cy="${y + dy * s}" r="${rr * s}" fill="#fff"/>`).join('')}
  ${oogje(x - 6 * s, y - 24 * s, 4 * s)}${oogje(x + 6 * s, y - 24 * s, 4 * s)}`;
r.paddenstoelen = svgDoc(280, 200, `<g class="p p-1">${paddo(70, 196, 1.3, '#ff4d5e')}</g><g class="p p-2">${paddo(170, 196, 1.7, '#ff4d5e')}</g><g class="p p-3">${paddo(240, 196, 1, '#ff8a3d')}</g>`);
r.vis = svgDoc(130, 80, `<path d="M10 40 Q50 0 100 30 L124 12 L120 40 L124 68 L100 50 Q50 80 10 40 Z" fill="#7fc8ff" ${S(6)}/>${oogje(36, 36, 6)}${L('M60 26 q8 14 0 28', 4)}`);

/* ---------- landscape ---------- */
export const BEEK = { x: 3560, y: 830, rx: 300, ry: 70 };
function land() {
  const W = 6000;
  zaai(41);
  let rand = 'M0 1000 L0 640';
  for (let x = 0; x <= W; x += 300) rand += ` Q${x + 150} ${612 + rnd(-14, 14)} ${x + 300} ${638 + rnd(-10, 10)}`;
  rand += ` L${W} 1000 Z`;
  const ys = [];
  for (let x = -800; x <= W + 800; x += 400) ys.push([x, 900 + Math.sin(x / 650) * 30]);
  const c = pts => pts.slice(1).map((p, i) => { const q = pts[i]; return `Q${q[0]} ${q[1]} ${(q[0] + p[0]) / 2} ${(q[1] + p[1]) / 2}`; }).join(' ');
  const top = ys.map(([x, y]) => [x, y - 30]), bot = ys.slice().reverse().map(([x, y]) => [x, y + 30]);
  const pad = `M${top[0][0]} ${top[0][1]} ${c(top)} L${bot[0][0]} ${bot[0][1]} ${c(bot)} Z`;
  const inBeek = (x, y) => ((x - BEEK.x) / (BEEK.rx + 60)) ** 2 + ((y - BEEK.y) / (BEEK.ry + 50)) ** 2 < 1;
  let deco = '';
  for (let i = 0; i < 60; i++) { const x = rnd(40, W - 40), y = rnd(660, 990); if (inBeek(x, y)) continue; deco += `<path d="M${x} ${y} q-4 -14 -14 -18 M${x} ${y} q4 -14 14 -18" stroke="#3f9f4a" stroke-width="7" stroke-linecap="round" fill="none"/>`; }
  for (let i = 0; i < 40; i++) { const x = rnd(40, W - 40), y = rnd(670, 990); if (inBeek(x, y)) continue; const a = rnd(0, 360); deco += `<path d="M${x - 12} ${y} Q${x} ${y - 14} ${x + 12} ${y} Q${x} ${y + 14} ${x - 12} ${y} Z" fill="${['#ff9a3c', '#ffc928', '#d9533f'][i % 3]}" transform="rotate(${a.toFixed(0)} ${x.toFixed(0)} ${y.toFixed(0)})" ${S(3)}/>`; }
  for (let i = 0; i < 26; i++) { const x = rnd(40, W - 40), y = rnd(670, 990); if (inBeek(x, y)) continue; deco += bloemetje(x, y, ['#ff8cc6', '#ffffff', '#c79bff', '#ffd23f'][i % 4], rnd(7, 10)); }
  const beek = `<path d="M${BEEK.x - BEEK.rx - 200} 640 Q${BEEK.x - 200} 700 ${BEEK.x - BEEK.rx} ${BEEK.y - 20} Q${BEEK.x - BEEK.rx - 60} ${BEEK.y + 60} ${BEEK.x - 120} ${BEEK.y + BEEK.ry} Q${BEEK.x + 200} ${BEEK.y + BEEK.ry + 30} ${BEEK.x + BEEK.rx + 40} ${BEEK.y + 10} Q${BEEK.x + BEEK.rx + 80} ${BEEK.y - 60} ${BEEK.x + 160} 700 Q${BEEK.x} 660 ${BEEK.x - BEEK.rx - 120} 640 Z" fill="#5fb8ef" ${S()}/>
    <ellipse cx="${BEEK.x}" cy="${BEEK.y + 6}" rx="${BEEK.rx - 40}" ry="${BEEK.ry - 20}" fill="#7fd3ff"/>
    ${L(`M${BEEK.x - 180} ${BEEK.y - 10} q20 -10 40 0 M${BEEK.x + 60} ${BEEK.y + 20} q20 -10 40 0 M${BEEK.x - 40} ${BEEK.y - 30} q20 -10 40 0 M${BEEK.x - 300} 700 q20 -10 40 0`, 5, '#bfe9ff')}
    ${[[-160, 40], [-40, 52], [90, 46], [200, 20], [-250, -20]].map(([dx, dy], i) => E(BEEK.x + dx, BEEK.y + dy, 34 - i * 2, 18, '#a7a3b8', 6)).join('')}`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} 1000">
  <path d="${rand}" fill="#7cc65a" ${S()}/>
  <path d="M0 960 Q1500 935 3000 962 T6000 960 V1000 H0 Z" fill="#6ab64c"/>
  <path d="${pad}" fill="#d9b886" ${S(6)}/>
  ${beek}${deco}
</svg>
`;
}
/** Far layer: rows of pine trees (parallax). */
function verte() {
  const W = 4200;
  zaai(13);
  const rij = (y0, h0, kleur, n) => {
    let s = '';
    for (let i = 0; i < n; i++) {
      const x = i * (W / n) + rnd(-30, 30), hh = h0 * rnd(0.8, 1.2), b = hh * 0.36;
      s += `<path d="M${x} ${y0 - hh} L${x + b} ${y0} H${x - b} Z" fill="${kleur}" ${S(5)}/>`;
    }
    return s;
  };
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} 1000">
  <path d="M0 1000 L0 560 Q700 470 1400 540 T2800 520 T4200 540 V1000 Z" fill="#b9e3a0" ${S(6)}/>
  ${rij(600, 260, '#6db57a', 26)}${rij(660, 220, '#4f9f63', 22)}
</svg>
`;
}

for (const [naam, { svg }] of Object.entries(r)) schrijf(naam + '.svg', svg);
schrijf('landschap.svg', land());
schrijf('verte.svg', verte());

/* ---------- menu tile: fox in front of a pine tree, a mushroom ---------- */
schrijf('tegel.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">
  <ellipse cx="100" cy="178" rx="96" ry="18" fill="#7cc65a" stroke="${INK}" stroke-width="4"/>
  ${stuk('den', 92, 2, 92, 180)}
  ${stuk('vos', 4, 74, 150, 112)}
  ${stuk('paddenstoelen', 120, 138, 70, 50)}
</svg>
`);
