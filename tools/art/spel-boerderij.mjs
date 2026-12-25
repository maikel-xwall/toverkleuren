// Art for the game "De boerderij": public/spel/boerderij/*.svg
// Usage: node tools/art/spel-boerderij.mjs
// The animals come from the colouring pages (boerderij/huisdieren), coloured, cut loose from their
// background and cropped. Everything gets viewBox "0 0 w h" (no offset), so the data-pivot values
// can be used directly as CSS transform-origin in the game.
import fs from 'node:fs';
import path from 'node:path';
import * as H from './lib.mjs';
import { mila } from './pages/mila/_kit.mjs';
import koe from './pages/boerderij/koe.mjs';
import varken from './pages/boerderij/varken.mjs';
import schaap from './pages/boerderij/schaap.mjs';
import kip from './pages/boerderij/kip.mjs';
import haan from './pages/boerderij/haan.mjs';
import eend from './pages/boerderij/eend.mjs';
import ezel from './pages/boerderij/ezel.mjs';
import geit from './pages/boerderij/geit.mjs';
import pony from './pages/boerderij/pony.mjs';
import trekker from './pages/boerderij/trekker.mjs';
import hond from './pages/huisdieren/hond.mjs';
import kat from './pages/huisdieren/kat.mjs';

const root = path.resolve(import.meta.dirname, '../..');
const out = path.join(root, 'public/spel/boerderij');
fs.mkdirSync(out, { recursive: true });
const maten = {};
const schrijf = (naam, svg) => { fs.writeFileSync(path.join(out, naam), svg); console.log('✓', naam, svg.length, 'bytes'); };

/** Bounding box of all path data in a node list (absolute M/L coordinates). */
function bbox(nodes, b = [1e9, 1e9, -1e9, -1e9]) {
  for (const n of nodes) {
    if (n.t === 'part') { bbox(n.kids, b); continue; }
    const w = n.t === 'region' || n.t === 'line' ? (n.w ?? 10) : 0;
    const nums = n.d.match(/-?\d+(?:\.\d+)?/g).map(Number);
    for (let i = 0; i + 1 < nums.length; i += 2) {
      b[0] = Math.min(b[0], nums[i] - w); b[1] = Math.min(b[1], nums[i + 1] - w);
      b[2] = Math.max(b[2], nums[i] + w); b[3] = Math.max(b[3], nums[i + 1] + w);
    }
  }
  return b;
}
/** Keep only the parts with these names (searched recursively from the root), drop the rest. */
function houd(art, namen) {
  const gevonden = [];
  const zoek = nodes => { for (const n of nodes) if (n.t === 'part') { if (namen.includes(n.name)) gevonden.push(n); else zoek(n.kids); } };
  zoek(art.root);
  art.root = gevonden;
}
function weg(art, namen) {
  const f = nodes => nodes.filter(n => !((n.t === 'part' && namen.includes(n.name)) || (n.t === 'region' && namen.includes(n.id)))).map(n => (n.t === 'part' ? { ...n, kids: f(n.kids) } : n));
  art.root = f(art.root);
}
/** Write a cropped, coloured svg with thicker outlines; returns [w, h]. */
function bewaar(naam, art, { dik = 1.4, pad = 6 } = {}) {
  const [x0, y0, x1, y1] = bbox(art.root).map((v, i) => (i < 2 ? v - pad : v + pad));
  const w = Math.round(x1 - x0), h = Math.round(y1 - y0);
  let svg = art.toSVG({ colored: true })
    .replace(/ id="[^"]*"/g, '').replace(/ class="(region|line|ink)"/g, '')
    .replace(/ fill-rule="evenodd"/g, '')
    .replace(/stroke-width="(\d+(?:\.\d+)?)"/g, (_, v) => `stroke-width="${Math.round(+v * dik)}"`)
    .replace(/viewBox="[^"]*"/, `viewBox="${Math.round(x0)} ${Math.round(y0)} ${w} ${h}"`);
  schrijf(naam + '.svg', svg);
  maten[naam] = [w, h];
  return svg;
}

/* ---------- animals from the colouring pages ---------- */
const dieren = {
  koe: { mod: koe }, varken: { mod: varken }, schaap: { mod: schaap }, haan: { mod: haan },
  ezel: { mod: ezel }, geit: { mod: geit }, pony: { mod: pony }, trekker: { mod: trekker },
  hond: { mod: hond }, kat: { mod: kat },
  kip: { mod: kip, pas: a => houd(a, ['kip']) },
  eend: { mod: eend, pas: a => houd(a, ['eend']) },
  kuiken: { mod: kip, pas: a => houd(a, ['kuiken-1']) }
};
for (const [naam, d] of Object.entries(dieren)) {
  const art = new H.Art();
  d.mod(art, H);
  if (d.pas) d.pas(art); else houd(art, ['figuur']);
  bewaar(naam, art);
}

/* ---------- Mila the farmer: dungarees, waving arm ---------- */
{
  const art = new H.Art();
  const cx = 500, cy = 300, r = 172;
  const P = (x, y) => [cx + x * r, cy + y * r];
  art.part('figuur', [500, 790], () => mila(art, {
    cx, cy, r, shirt: '#ffe14d', hartjes: false,
    armL: { hand: P(-0.82, 1.78), armband: true },
    armR: { hand: P(1.12, 0.42), part: 'arm-zwaai' },
    naShirt(a) {
      // dungarees bib with straps
      a.region('slab', H.roundRect(...P(-0.42, 1.5), 0.84 * r, 0.62 * r, 0.1 * r), { fill: '#5b8def' });
      a.region('band-l', H.ribbon([P(-0.36, 1.56), P(-0.3, 1.1)], 0.13 * r), { fill: '#5b8def' });
      a.region('band-r', H.ribbon([P(0.36, 1.56), P(0.3, 1.1)], 0.13 * r), { fill: '#5b8def' });
      a.region('knoop-l', H.circle(...P(-0.34, 1.6), 0.06 * r), { fill: '#ffd23f', w: 6 });
      a.region('knoop-r', H.circle(...P(0.34, 1.6), 0.06 * r), { fill: '#ffd23f', w: 6 });
      a.region('zakje', H.roundRect(...P(-0.18, 1.7), 0.36 * r, 0.26 * r, 0.06 * r), { fill: '#86aef5', w: 7 });
    }
  }));
  bewaar('mila', art, { dik: 1.25 });
}


/* =====================================================================================
   Hand-drawn decor & props. Coordinates are world units of the game (1000 = world height),
   so a stroke of 7 looks the same everywhere.
   ===================================================================================== */
const INK = '#2b2233';
const S = (w = 7) => `stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const L = (d, w = 7) => `<path d="${d}" fill="none" ${S(w)}/>`;
const svgDoc = (w, h, inhoud) => ({ w, h, svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}">${inhoud}</svg>\n` });
const oogje = (x, y, r = 9) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${INK}"/><circle cx="${x + r * 0.35}" cy="${y - r * 0.35}" r="${r * 0.35}" fill="#fff"/>`;
const bloemetje = (x, y, k = '#ff8cc6', r = 9) => `<g ${S(3)}>${[0, 72, 144, 216, 288].map(a => `<circle cx="${(x + Math.cos(a * Math.PI / 180) * r).toFixed(1)}" cy="${(y + Math.sin(a * Math.PI / 180) * r).toFixed(1)}" r="${r * 0.62}" fill="${k}"/>`).join('')}<circle cx="${x}" cy="${y}" r="${r * 0.5}" fill="#ffd23f"/></g>`;
const pol = (x, y, s = 1) => L(`M${x - 14 * s} ${y} q4 ${-20 * s} 8 ${-26 * s} M${x} ${y} q0 ${-24 * s} 2 ${-32 * s} M${x + 14 * s} ${y} q-2 ${-18 * s} -8 ${-24 * s}`, 5);
// deterministic random so the landscape stays the same on every build
let seed = 7;
const rnd = (a = 0, b = 1) => { seed = (seed * 16807) % 2147483647; return a + (b - a) * ((seed - 1) / 2147483646); };

function extra() {
  const r = {};
  /* barn: doors open on tap, a mouse peeks out */
  r.schuur = svgDoc(760, 620, `
    <path d="M60 250 H700 V614 H60 Z" fill="#e8434f" ${S()}/>
    ${[110, 160, 600, 650].map(x => L(`M${x} 268 V600`, 4)).join('')}
    <path d="M24 276 L110 118 L380 26 L650 118 L736 276 L700 276 L634 146 L380 62 L126 146 L60 276 Z" fill="#fff" ${S()}/>
    <path d="M126 146 L380 62 L634 146 L700 276 L60 276 Z" fill="#c8323c" ${S()}/>
    <rect x="322" y="136" width="116" height="100" rx="8" fill="#fff" ${S()}/>
    <rect x="336" y="150" width="88" height="72" rx="4" fill="#6b3434" ${S(4)}/>
    <path d="M338 222 Q350 190 366 204 Q380 178 396 200 Q410 186 422 222 Z" fill="#ffd761" ${S(4)}/>
    <rect x="236" y="316" width="288" height="298" fill="#fff" ${S()}/>
    <rect x="252" y="332" width="256" height="282" fill="#4a2730" ${S(5)}/>
    <ellipse cx="380" cy="612" rx="110" ry="14" fill="#ffd761" opacity=".8"/>
    <g class="muis"><path d="M352 614 Q350 576 380 570 Q410 576 408 614 Z" fill="#b7b0c2" ${S(5)}/>
      <circle cx="358" cy="574" r="15" fill="#d9d2e2" ${S(5)}/><circle cx="402" cy="574" r="15" fill="#d9d2e2" ${S(5)}/>
      ${oogje(370, 592, 6)}${oogje(390, 592, 6)}<circle cx="380" cy="604" r="5" fill="#ff8fb0"/></g>
    <g class="deur deur-l"><rect x="252" y="332" width="128" height="282" fill="#e8434f" ${S()}/><rect x="264" y="344" width="104" height="258" fill="none" stroke="#fff" stroke-width="12"/>
      ${L('M270 350 L362 596 M362 350 L270 596', 10).replace(INK, '#fff')}<circle cx="364" cy="474" r="7" fill="${INK}"/></g>
    <g class="deur deur-r"><rect x="380" y="332" width="128" height="282" fill="#e8434f" ${S()}/><rect x="392" y="344" width="104" height="258" fill="none" stroke="#fff" stroke-width="12"/>
      ${L('M398 350 L490 596 M490 350 L398 596', 10).replace(INK, '#fff')}<circle cx="396" cy="474" r="7" fill="${INK}"/></g>
    <rect x="96" y="330" width="96" height="86" rx="8" fill="#bfe9ff" ${S()}/>${L('M144 330 V416 M96 373 H192', 5)}
    <rect x="568" y="330" width="96" height="86" rx="8" fill="#bfe9ff" ${S()}/>${L('M616 330 V416 M568 373 H664', 5)}
    <path d="M354 48 L380 4 L406 48" fill="none" ${S(6)}/><circle cx="380" cy="10" r="6" fill="#ffd23f" ${S(4)}/>`);

  /* farmhouse: windows light up, smoke from the chimney */
  r.huis = svgDoc(560, 520, `
    <rect x="370" y="40" width="64" height="120" fill="#c96f4e" ${S()}/><rect x="360" y="30" width="84" height="22" rx="4" fill="#a8573b" ${S()}/>
    <path d="M60 230 H500 V516 H60 Z" fill="#fff3d6" ${S()}/>
    <path d="M20 248 L280 60 L540 248 Z" fill="#ff7a59" ${S()}/>
    ${L('M90 210 L280 82 M140 222 L280 120 M470 210 L280 82 M420 222 L280 120', 4)}
    <circle cx="280" cy="168" r="34" fill="#bfe9ff" ${S()}/>${L('M280 134 V202 M246 168 H314', 4)}
    <g class="raam"><rect x="96" y="290" width="104" height="96" rx="8" fill="#bfe9ff" ${S()}/><rect class="licht" x="102" y="296" width="92" height="84" rx="5" fill="#ffe98a" opacity="0"/>${L('M148 290 V386 M96 338 H200', 5)}</g>
    <g class="raam"><rect x="360" y="290" width="104" height="96" rx="8" fill="#bfe9ff" ${S()}/><rect class="licht" x="366" y="296" width="92" height="84" rx="5" fill="#ffe98a" opacity="0"/>${L('M412 290 V386 M360 338 H464', 5)}</g>
    <rect x="88" y="386" width="120" height="30" rx="6" fill="#a8573b" ${S(5)}/>${bloemetje(110, 378)}${bloemetje(148, 374, '#ff5d73')}${bloemetje(186, 378, '#c79bff')}
    <rect x="352" y="386" width="120" height="30" rx="6" fill="#a8573b" ${S(5)}/>${bloemetje(374, 378, '#ffd23f')}${bloemetje(412, 374)}${bloemetje(450, 378, '#5fb8ff')}
    <path d="M232 516 V380 Q232 330 280 330 Q328 330 328 380 V516 Z" fill="#6fc58a" ${S()}/><circle cx="310" cy="440" r="8" fill="#ffd23f" ${S(4)}/>
    ${L('M256 360 Q280 344 304 360', 5)}`);

  /* windmill tower; the sails are a separate element so they can turn cheaply */
  r.molen = svgDoc(420, 760, `
    <path d="M110 756 L150 240 H270 L310 756 Z" fill="#f4ede2" ${S()}/>
    ${L('M134 560 H286 M122 690 H298', 5)}
    <path d="M120 250 Q210 120 300 250 Z" fill="#5b8def" ${S()}/>
    <path d="M176 756 V660 Q176 620 210 620 Q244 620 244 660 V756 Z" fill="#6fc58a" ${S()}/>
    <rect x="186" y="380" width="48" height="64" rx="22" fill="#bfe9ff" ${S()}/>
    <rect x="70" y="520" width="280" height="22" rx="6" fill="#d99a5b" ${S(6)}/>
    ${[90, 140, 190, 230, 280, 330].map(x => L(`M${x} 520 V488`, 5)).join('')}${L('M80 488 H340', 6)}`);
  r.wieken = svgDoc(600, 600, `<g>${[0, 90, 180, 270].map(a => `<g transform="rotate(${a} 300 300)">
      <path d="M290 300 L290 22 L310 22 L310 300 Z" fill="#c49a6c" ${S(6)}/>
      <path d="M310 40 H396 V260 H310 Z" fill="#fff" ${S(6)}/>${L('M310 95 H396 M310 150 H396 M310 205 H396 M353 40 V260', 4)}</g>`).join('')}
      <circle cx="300" cy="300" r="34" fill="#ff7a59" ${S(6)}/><circle cx="300" cy="300" r="10" fill="${INK}"/></g>`);

  /* apple tree with apples that can fall */
  const appels = [[170, 180], [330, 140], [400, 270], [120, 310], [260, 300], [350, 370]];
  r.boom = svgDoc(520, 640, `
    <path d="M220 636 Q232 520 226 400 L296 400 Q288 520 304 636 Z" fill="#a8734a" ${S()}/>
    ${L('M244 560 q14 -20 8 -40 M282 470 q-10 -16 -4 -36', 5)}
    <g class="kruin"><path d="M60 330 Q20 250 80 200 Q70 110 160 90 Q210 20 290 50 Q380 30 420 110 Q500 140 480 230 Q520 320 440 380 Q420 450 330 440 Q270 480 200 440 Q100 460 80 390 Q40 370 60 330 Z" fill="#6fd08c" ${S()}/>
      ${L('M140 200 q30 -20 60 -4 M300 120 q30 -14 54 6 M380 300 q24 -10 44 6 M160 380 q26 -12 50 2', 5).replace(INK, '#4fae6a')}
      ${appels.map(([x, y], i) => `<g class="appel" data-i="${i}"><circle cx="${x}" cy="${y}" r="26" fill="#ff4d5e" ${S(6)}/><path d="M${x} ${y - 24} q2 -12 8 -16" ${S(5)} fill="none"/><ellipse cx="${x - 9}" cy="${y - 7}" rx="5" ry="8" fill="#fff" opacity=".7"/></g>`).join('')}</g>`);

  /* haystack */
  r.hooiberg = svgDoc(330, 300, `
    <path d="M14 296 Q8 150 90 80 Q160 10 240 80 Q322 150 316 296 Z" fill="#ffd761" ${S()}/>
    ${L('M60 270 q10 -60 30 -90 M120 280 q0 -90 30 -150 M200 280 q10 -80 -10 -150 M260 270 q0 -60 -24 -110 M100 120 q30 -20 50 -10 M180 70 q20 4 34 20', 5).replace(INK, '#d9a72a')}
    <path d="M140 40 l-6 -30 M160 36 l4 -30 M178 44 l14 -24" ${S(5)} fill="none"/>`);

  /* chicken coop: the hatch opens and a chick comes out */
  r.kippenhok = svgDoc(360, 330, `
    ${L('M70 230 V326 M290 230 V326', 14)}
    <path d="M30 234 H330 V110 H30 Z" fill="#f0be7d" ${S()}/>
    ${[70, 110, 150, 190, 230, 270].map(y => '').join('')}${L('M30 150 H330 M30 192 H330', 4)}
    <path d="M10 124 L180 20 L350 124 Z" fill="#c8323c" ${S()}/>
    <rect x="150" y="140" width="84" height="94" rx="40" fill="#4a2730" ${S()}/>
    <g class="luik"><rect x="150" y="140" width="84" height="94" rx="40" fill="#d99a5b" ${S()}/>${L('M192 146 V228', 4)}<circle cx="222" cy="190" r="6" fill="${INK}"/></g>
    <path d="M150 234 L80 326 H120 L190 234 Z" fill="#d99a5b" ${S(6)}/>${L('M134 260 h30 M114 286 h30 M98 308 h30', 4)}
    <circle cx="80" cy="96" r="0" fill="none"/><rect x="50" y="160" width="70" height="56" rx="6" fill="#bfe9ff" ${S(6)}/>`);

  /* scarecrow with a little bird */
  r.vogelverschrikker = svgDoc(260, 400, `
    ${L('M130 396 V110', 16)}${L('M130 396 V110', 8).replace(INK, '#a8734a')}
    <g class="armen">${L('M20 170 H240', 16)}${L('M20 170 H240', 8).replace(INK, '#a8734a')}
      <path d="M78 150 H182 L196 270 H64 Z" fill="#5b8def" ${S()}/>
      <rect x="104" y="190" width="24" height="24" fill="#ffd23f" ${S(4)}/><rect x="150" y="226" width="22" height="22" fill="#ff7a59" ${S(4)}/>
      <path d="M40 150 H86 V190 H40 Z" fill="#5b8def" ${S(6)}/><path d="M174 150 H220 V190 H174 Z" fill="#5b8def" ${S(6)}/>
      <path d="M20 160 l-16 -10 M20 172 l-18 4 M20 182 l-12 14 M240 160 l16 -10 M240 172 l18 4 M240 182 l12 14" ${S(5)} fill="none"/></g>
    <circle cx="130" cy="110" r="48" fill="#f3dba8" ${S()}/>
    ${oogje(112, 104, 8)}${oogje(148, 104, 8)}${L('M110 128 Q130 144 150 128', 6)}
    <path d="M60 76 Q130 50 200 76 Q190 88 130 86 Q70 88 60 76 Z" fill="#ffd761" ${S()}/>
    <path d="M92 74 Q96 20 130 18 Q164 20 168 74 Z" fill="#ffd761" ${S()}/><path d="M94 64 Q130 54 166 64 L166 74 Q130 66 94 74 Z" fill="#ff5d73"/>
    <g class="vogel"><path d="M214 150 Q206 126 228 120 Q246 112 254 128 L266 128 L254 136 Q250 154 230 154 Z" fill="#ff9a3c" ${S(5)}/>${oogje(240, 128, 4)}<path d="M222 140 q10 -10 20 2" ${S(4)} fill="#ffc27a"/></g>`);

  /* vegetable garden: grows in three steps */
  const rij = (y) => `<path d="M14 ${y} Q260 ${y - 22} 506 ${y} Q260 ${y + 24} 14 ${y} Z" fill="#a8734a" ${S(5)}/>`;
  const wortel = (x, y) => `<g class="groei"><path d="M${x - 14} ${y} L${x} ${y + 30} L${x + 14} ${y} Z" fill="#ff9a3c" ${S(4)}/><path d="M${x} ${y} q-14 -26 -6 -40 M${x} ${y} q2 -30 10 -40 M${x} ${y} q16 -20 22 -30" stroke="#3fae5a" stroke-width="8" stroke-linecap="round" fill="none"/></g>`;
  const kool = (x, y) => `<g class="groei"><circle cx="${x}" cy="${y - 18}" r="26" fill="#8fe08a" ${S(5)}/><path d="M${x - 14} ${y - 22} q14 -16 28 0 M${x - 8} ${y - 8} q8 -10 16 0" ${S(4)} fill="none"/></g>`;
  const bloem = (x, y, k) => `<g class="groei">${L(`M${x} ${y} V${y - 46}`, 6).replace(INK, '#3fae5a')}${bloemetje(x, y - 50, k, 14)}</g>`;
  const spruit = (x, y) => `<path d="M${x} ${y} q-4 -14 -14 -18 M${x} ${y} q4 -14 14 -18" stroke="#3fae5a" stroke-width="7" stroke-linecap="round" fill="none"/>`;
  r.moestuin = svgDoc(520, 200, `
    ${rij(110)}${rij(160)}
    ${[60, 140, 220, 300, 380, 460].map(x => spruit(x, 104)).join('')}${[100, 180, 260, 340, 420].map(x => spruit(x, 154)).join('')}
    <g class="stap stap-1">${[60, 220, 380].map(x => wortel(x, 100)).join('')}${[180, 340].map(x => kool(x, 154)).join('')}</g>
    <g class="stap stap-2">${[140, 300, 460].map(x => wortel(x, 100)).join('')}${[100, 260, 420].map(x => kool(x, 154)).join('')}</g>
    <g class="stap stap-3">${bloem(30, 130, '#ff8cc6')}${bloem(490, 130, '#ffd23f')}${bloem(200, 70, '#c79bff')}${bloem(330, 72, '#ff5d73')}</g>
    ${L('M8 190 L8 120 M512 190 L512 120', 8).replace(INK, '#a8734a')}`);

  /* sun and cloud */
  r.zon = svgDoc(240, 240, `<g class="stralen">${Array.from({ length: 10 }, (_, i) => `<ellipse cx="120" cy="22" rx="14" ry="22" fill="#ffb830" ${S(5)} transform="rotate(${i * 36} 120 120)"/>`).join('')}</g>
    <circle cx="120" cy="120" r="74" fill="#ffe45c" ${S()}/>${oogje(96, 108, 10)}${oogje(144, 108, 10)}
    <circle cx="80" cy="136" r="12" fill="#ffb3a0"/><circle cx="160" cy="136" r="12" fill="#ffb3a0"/>
    <path class="mond-dicht" d="M98 140 Q120 160 142 140" fill="none" ${S(6)}/>
    <path class="mond-open" d="M94 136 Q120 136 146 136 Q144 172 120 172 Q96 172 94 136 Z" fill="#ff5d73" ${S(6)}/>`);
  r.wolk = svgDoc(280, 160, `<path d="M40 140 Q6 140 10 108 Q14 78 50 82 Q52 36 100 34 Q130 6 170 26 Q214 18 222 62 Q270 64 270 104 Q268 140 232 140 Z" fill="#fff" ${S()}/>
    <path d="M110 100 q10 8 20 0 M160 100 q10 8 20 0" ${S(5)} fill="none"/><circle cx="102" cy="116" r="9" fill="#ffc2d1"/><circle cx="190" cy="116" r="9" fill="#ffc2d1"/>`);

  /* draggable props */
  r.kruiwagen = svgDoc(320, 210, `
    ${L('M60 120 L10 190 M220 150 L300 160', 14)}${L('M60 120 L10 190', 7).replace(INK, '#d99a5b')}
    <g class="stro"><path d="M40 84 Q60 20 120 30 Q160 4 200 30 Q250 20 262 84 Z" fill="#ffd761" ${S()}/>${L('M90 60 l10 -20 M140 50 l-4 -22 M190 56 l12 -18 M230 66 l14 -10', 5).replace(INK, '#d9a72a')}</g>
    <path d="M24 76 H286 L256 150 H70 Z" fill="#6fc58a" ${S()}/>${L('M40 96 H276', 5).replace(INK, '#4fae6a')}
    ${L('M296 78 L318 70', 12)}
    <g class="wiel"><circle cx="220" cy="168" r="36" fill="#4a4458" ${S()}/><circle cx="220" cy="168" r="14" fill="#ffd04a" ${S(5)}/></g>
    ${L('M110 150 L100 204 M160 150 L170 204', 10)}`);
  r.hooibaal = svgDoc(230, 170, `<rect x="6" y="20" width="218" height="146" rx="22" fill="#ffd761" ${S()}/>
    <path d="M6 40 Q16 26 30 30" ${S(5)} fill="none"/>${L('M70 22 V164 M160 22 V164', 8).replace(INK, '#d9533f')}
    ${L('M30 70 l20 -8 M100 100 l24 -6 M180 60 l20 6 M40 130 l26 4 M190 130 l14 -10', 5).replace(INK, '#d9a72a')}
    <path d="M40 18 l-8 -14 M120 16 l4 -14 M190 18 l10 -12" ${S(5)} fill="none"/>`);
  r.gieter = svgDoc(220, 180, `<path d="M58 70 Q58 10 100 10 Q138 10 136 70" fill="none" stroke="${INK}" stroke-width="13"/><path d="M58 70 Q58 10 100 10 Q138 10 136 70" fill="none" stroke="#5b8def" stroke-width="5"/>
    <path d="M136 120 L196 46 L210 58 L150 140 Z" fill="#7fb8ff" ${S()}/><ellipse cx="204" cy="50" rx="14" ry="18" transform="rotate(40 204 50)" fill="#bfe1ff" ${S(6)}/>
    <rect x="24" y="66" width="128" height="108" rx="20" fill="#7fb8ff" ${S()}/><path d="M40 96 H134" stroke="#bfe1ff" stroke-width="12" stroke-linecap="round"/>
    ${bloemetje(88, 136, '#ff8cc6', 14)}`);
  r.emmer = svgDoc(170, 180, `<path d="M20 70 Q85 -10 150 70" fill="none" stroke="${INK}" stroke-width="10"/>
    <path d="M14 66 H156 L140 174 H30 Z" fill="#ffd23f" ${S()}/><ellipse cx="85" cy="66" rx="71" ry="16" fill="#fff" ${S()}/>
    <path d="M24 110 H146" stroke="#ffb830" stroke-width="10"/>`);
  const ei = (x, y, i) => `<ellipse class="ei-${i}" cx="${x}" cy="${y}" rx="22" ry="27" fill="#fff4e0" ${S(5)}/>`;
  r.eiermand = svgDoc(240, 170, `<path d="M40 70 Q120 -40 200 70" fill="none" stroke="${INK}" stroke-width="16"/><path d="M40 70 Q120 -40 200 70" fill="none" stroke="#d99a5b" stroke-width="8"/>
    ${[[70, 66, 1], [120, 58, 2], [170, 66, 3], [95, 50, 4], [145, 50, 5], [120, 38, 6]].map(([x, y, i]) => ei(x, y, i)).join('')}
    <path d="M12 70 H228 L206 164 H34 Z" fill="#d99a5b" ${S()}/>${L('M24 100 H216 M30 130 H210', 5).replace(INK, '#a8734a')}
    ${L('M70 74 V160 M120 74 V160 M170 74 V160', 5).replace(INK, '#a8734a')}`);
  r.ei = svgDoc(80, 96, `<g class="schaal"><ellipse cx="40" cy="52" rx="32" ry="40" fill="#fff4e0" ${S(6)}/><ellipse cx="28" cy="38" rx="6" ry="10" fill="#fff"/></g>
    <path class="barst" d="M12 50 L24 40 L34 52 L46 40 L56 52 L68 44" fill="none" ${S(5)}/>`);
  r.appel = svgDoc(90, 96, `<path d="M45 30 q2 -16 12 -22" ${S(6)} fill="none"/><path d="M50 20 Q62 4 80 10 Q70 28 50 20Z" fill="#6fd08c" ${S(5)}/>
    <path d="M45 32 C24 20 6 38 10 60 C14 84 34 94 45 86 C56 94 76 84 80 60 C84 38 66 20 45 32 Z" fill="#ff4d5e" ${S(6)}/><ellipse cx="28" cy="50" rx="6" ry="10" fill="#fff" opacity=".7"/>`);
  r.vis = svgDoc(130, 80, `<path d="M10 40 Q50 0 100 30 L124 12 L120 40 L124 68 L100 50 Q50 80 10 40 Z" fill="#ff9a3c" ${S(6)}/>${oogje(36, 36, 6)}${L('M60 26 q8 14 0 28', 4)}`);
  return r;
}

/** The big static main layer: meadow, path, fences, pond (world 6000 x 1000). */
function landschap() {
  const W = 6000;
  seed = 11;
  // meadow edge
  let rand = 'M0 1000 L0 620';
  for (let x = 0; x <= W; x += 300) rand += ` Q${x + 150} ${590 + rnd(-14, 14)} ${x + 300} ${618 + rnd(-10, 10)}`;
  rand += ` L${W} 1000 Z`;
  // sandy path, winding along the front
  let pad = 'M0 880';
  const ys = [];
  for (let x = -800; x <= W + 800; x += 400) ys.push([x, 880 + Math.sin(x / 700) * 34]);
  pad = 'M' + ys.map(([x, y]) => `${x} ${y - 34}`).join(' L') + ' L' + ys.slice().reverse().map(([x, y]) => `${x} ${y + 34}`).join(' L') + ' Z';
  const smoothPad = (() => { // smooth the path with quadratic curves
    const top = ys.map(([x, y]) => [x, y - 34]), bot = ys.slice().reverse().map(([x, y]) => [x, y + 34]);
    const c = pts => pts.slice(1).map((p, i) => { const q = pts[i]; return `Q${q[0]} ${q[1]} ${(q[0] + p[0]) / 2} ${(q[1] + p[1]) / 2}`; }).join(' ');
    return `M${top[0][0]} ${top[0][1]} ${c(top)} L${bot[0][0]} ${bot[0][1]} ${c(bot)} Z`;
  })();
  void pad;
  const hek = (x0, x1, y) => {
    let s = '';
    s += `<rect x="${x0}" y="${y + 14}" width="${x1 - x0}" height="16" rx="6" fill="#f0be7d" ${S(5)}/><rect x="${x0}" y="${y + 52}" width="${x1 - x0}" height="16" rx="6" fill="#f0be7d" ${S(5)}/>`;
    for (let x = x0 + 10; x <= x1; x += 110) s += `<path d="M${x - 12} ${y + 96} V${y + 8} L${x} ${y - 6} L${x + 12} ${y + 8} V${y + 96} Z" fill="#d99a5b" ${S(5)}/>`;
    return s;
  };
  let tuf = '';
  for (let i = 0; i < 70; i++) { const x = rnd(40, W - 40), y = rnd(650, 990); if (Math.abs(x - 4880) < 380 && y > 690 && y < 890) continue; tuf += pol(x, y, rnd(0.8, 1.3)).replace(INK, '#5fae4a'); }
  let bl = '';
  for (let i = 0; i < 46; i++) { const x = rnd(40, W - 40), y = rnd(660, 990); if (Math.abs(x - 4880) < 380 && y > 690 && y < 890) continue; bl += bloemetje(x, y, ['#ff8cc6', '#ffd23f', '#ffffff', '#c79bff', '#ff5d73'][i % 5], rnd(7, 11)); }
  let stenen = '';
  for (let i = 0; i < 14; i++) { const x = rnd(100, W - 100); const y = 880 + Math.sin(x / 700) * 34 + rnd(-20, 20); stenen += `<ellipse cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" rx="${rnd(10, 18).toFixed(0)}" ry="8" fill="#d9c09a"/>`; }
  const vijver = `<ellipse cx="4880" cy="800" rx="350" ry="92" fill="#5fb8ef" ${S()}/><ellipse cx="4880" cy="808" rx="320" ry="76" fill="#7fd3ff"/>
    ${L('M4660 790 q20 -10 40 0 M4980 830 q20 -10 40 0 M4820 770 q20 -10 40 0 M5060 790 q20 -10 40 0', 5).replace(INK, '#bfe9ff')}
    <path d="M4700 830 a30 14 0 1 0 60 0 l-30 0 z" fill="#6fd08c" ${S(4)}/><path d="M5100 780 a26 12 0 1 0 52 0 l-26 0 z" fill="#6fd08c" ${S(4)}/>
    ${[4550, 4570, 4590, 5190, 5212].map((x, i) => `${L(`M${x} ${i < 3 ? 810 : 790} V${(i < 3 ? 810 : 790) - 90 - i * 8}`, 6).replace(INK, '#3fae5a')}<rect x="${x - 7}" y="${(i < 3 ? 810 : 790) - 110 - i * 8}" width="14" height="34" rx="7" fill="#a8734a" ${S(4)}/>`).join('')}`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} 1000">
  ${hek(2980, 4500, 530)}${hek(5240, 5990, 530)}${hek(20, 120, 540)}
  <path d="${rand}" fill="#9ad86f" ${S()}/>
  <path d="M0 960 Q1500 930 3000 960 T6000 960 V1000 H0 Z" fill="#8acb62"/>
  <path d="${smoothPad}" fill="#f1d9a6" ${S(6)}/>
  ${stenen}${tuf}${bl}${vijver}
</svg>
`;
}

/** Far layer: soft hills with a few trees (parallax). */
function verte() {
  const W = 4200;
  seed = 3;
  const heuvels = (y0, amp, stap, kleur) => {
    let d = `M0 1000 L0 ${y0}`;
    for (let x = 0; x < W; x += stap) d += ` Q${x + stap / 2} ${y0 - amp - rnd(0, amp)} ${x + stap} ${y0 + rnd(-20, 20)}`;
    return `<path d="${d} L${W} 1000 Z" fill="${kleur}" ${S(6)}/>`;
  };
  let bomen = '';
  for (let i = 0; i < 14; i++) { const x = rnd(80, W - 80), y = rnd(500, 560); bomen += `${L(`M${x} ${y} V${y - 40}`, 8).replace(INK, '#8a5a32')}<circle cx="${x}" cy="${y - 60}" r="${rnd(26, 36)}" fill="#7cc75a" ${S(5)}/>`; }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} 1000">
  ${heuvels(470, 90, 900, '#cdeeb0')}${bomen}${heuvels(560, 70, 700, '#b2e28f')}
</svg>
`;
}

/* ---------- decor & props (hand-drawn, below) ---------- */
for (const [naam, { svg, w, h }] of Object.entries(extra())) { schrijf(naam + '.svg', svg); maten[naam] = [w, h]; }
schrijf('landschap.svg', landschap());
schrijf('verte.svg', verte());

/* ---------- menu tile: red barn with a cow and a chicken in front ---------- */
{
  const binnen = n => fs.readFileSync(path.join(out, n + '.svg'), 'utf8').replace(/^<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '');
  const vb = n => fs.readFileSync(path.join(out, n + '.svg'), 'utf8').match(/viewBox="([^"]*)"/)[1];
  const tegel = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">
  <ellipse cx="100" cy="176" rx="96" ry="18" fill="#8fd46b" stroke="#2b2233" stroke-width="4"/>
  <svg x="26" y="4" width="150" height="150" viewBox="${vb('schuur')}">${binnen('schuur')}</svg>
  <svg x="2" y="96" width="116" height="92" viewBox="${vb('koe')}">${binnen('koe')}</svg>
  <svg x="126" y="128" width="66" height="60" viewBox="${vb('kip')}">${binnen('kip')}</svg>
</svg>
`;
  schrijf('tegel.svg', tegel);
}
console.log(JSON.stringify(maten));
