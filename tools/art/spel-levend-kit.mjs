// Shared helpers for the art of the living colouring pages (spel-oceaan/ruimte/bos/jungle.mjs).
// Same style as spel-boerderij.mjs: flat colours, thick dark outline #2b2233, rounded.
import fs from 'node:fs';
import path from 'node:path';
import * as H from './lib.mjs';

export const root = path.resolve(import.meta.dirname, '../..');
export const INK = '#2b2233';
export const S = (w = 7) => `stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
export const L = (d, w = 7, kleur = INK) => `<path d="${d}" fill="none" stroke="${kleur}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
export const P = (d, fill, w = 7) => `<path d="${d}" fill="${fill}" ${S(w)}/>`;
export const C = (cx, cy, r, fill, w = 7) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}" ${S(w)}/>`;
export const E = (cx, cy, rx, ry, fill, w = 7, extra = '') => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${fill}" ${S(w)}${extra}/>`;
export const oogje = (x, y, r = 9) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${INK}"/><circle cx="${(x + r * 0.35).toFixed(1)}" cy="${(y - r * 0.35).toFixed(1)}" r="${(r * 0.38).toFixed(1)}" fill="#fff"/>`;
export const wang = (x, y, r = 11, k = '#ffb3c4') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${k}" opacity=".85"/>`;
export const lach = (x, y, b = 14, w = 6) => L(`M${x - b} ${y} Q${x} ${y + b * 0.9} ${x + b} ${y}`, w);
/** Group that can be animated: data-part + data-pivot (user coordinates). */
export const deel = (naam, px, py, inhoud) => `<g data-part="${naam}" data-pivot="${px} ${py}">${inhoud}</g>`;
export const svgDoc = (w, h, inhoud) => ({ w, h, svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}">${inhoud}</svg>\n` });
export const bloemetje = (x, y, k = '#ff8cc6', r = 9) => `<g ${S(3)}>${[0, 72, 144, 216, 288].map(a => `<circle cx="${(x + Math.cos(a * Math.PI / 180) * r).toFixed(1)}" cy="${(y + Math.sin(a * Math.PI / 180) * r).toFixed(1)}" r="${(r * 0.62).toFixed(1)}" fill="${k}"/>`).join('')}<circle cx="${x}" cy="${y}" r="${r * 0.5}" fill="#ffd23f"/></g>`;
export const ster = (cx, cy, R, r = R * 0.48, n = 5, rot = -90) => {
  const pts = [];
  for (let i = 0; i < n * 2; i++) { const a = (rot + i * 180 / n) * Math.PI / 180, rr = i % 2 ? r : R; pts.push(`${(cx + Math.cos(a) * rr).toFixed(1)} ${(cy + Math.sin(a) * rr).toFixed(1)}`); }
  return 'M' + pts.join(' L') + ' Z';
};
/** Smooth closed path through points (quadratic midpoints). */
export const glad = (pts, dicht = true) => {
  const n = pts.length;
  const m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  if (!dicht) {
    let d = `M${pts[0][0]} ${pts[0][1]}`;
    for (let i = 1; i < n - 1; i++) { const q = m(pts[i], pts[i + 1]); d += ` Q${pts[i][0]} ${pts[i][1]} ${q[0].toFixed(1)} ${q[1].toFixed(1)}`; }
    return d + ` L${pts[n - 1][0]} ${pts[n - 1][1]}`;
  }
  const s = m(pts[n - 1], pts[0]);
  let d = `M${s[0].toFixed(1)} ${s[1].toFixed(1)}`;
  for (let i = 0; i < n; i++) { const q = m(pts[i], pts[(i + 1) % n]); d += ` Q${pts[i][0]} ${pts[i][1]} ${q[0].toFixed(1)} ${q[1].toFixed(1)}`; }
  return d + ' Z';
};

let seed = 7;
export const zaai = s => { seed = s; };
export const rnd = (a = 0, b = 1) => { seed = (seed * 16807) % 2147483647; return a + (b - a) * ((seed - 1) / 2147483646); };

export function uitvoer(id) {
  const out = path.join(root, 'public/spel', id);
  fs.mkdirSync(out, { recursive: true });
  const schrijf = (naam, svg) => { fs.writeFileSync(path.join(out, naam), svg); console.log('✓', id + '/' + naam, svg.length, 'bytes'); };
  const lees = n => fs.readFileSync(path.join(out, n + '.svg'), 'utf8');
  const binnen = n => lees(n).replace(/^<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '');
  const vb = n => lees(n).match(/viewBox="([^"]*)"/)[1];
  /** Nested svg of an asset for a tile, fitted in (x, y, w, h). */
  const stuk = (n, x, y, w, h, extra = '') => `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="${vb(n)}"${extra}>${binnen(n)}</svg>`;
  return { out, schrijf, lees, binnen, vb, stuk };
}

/* ---------- animals from the colouring pages (as in spel-boerderij.mjs) ---------- */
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
function houd(art, namen) {
  const gevonden = [];
  const zoek = nodes => { for (const n of nodes) if (n.t === 'part') { if (namen.includes(n.name)) gevonden.push(n); else zoek(n.kids); } };
  zoek(art.root);
  art.root = gevonden;
}
/** Coloured, cropped svg of parts of a colouring page. `kleur` maps fill colours to others (variants). */
export function paginaDier(mod, namen = ['figuur'], { dik = 1.4, pad = 6, kleur = {} } = {}) {
  const art = new H.Art();
  mod(art, H);
  houd(art, namen);
  const [x0, y0, x1, y1] = bbox(art.root).map((v, i) => (i < 2 ? v - pad : v + pad));
  const w = Math.round(x1 - x0), h = Math.round(y1 - y0);
  let svg = art.toSVG({ colored: true })
    .replace(/ id="[^"]*"/g, '').replace(/ class="(region|line|ink)"/g, '')
    .replace(/ fill-rule="evenodd"/g, '')
    .replace(/stroke-width="(\d+(?:\.\d+)?)"/g, (_, v) => `stroke-width="${Math.round(+v * dik)}"`)
    .replace(/viewBox="[^"]*"/, `viewBox="${Math.round(x0)} ${Math.round(y0)} ${w} ${h}"`);
  for (const [a, b] of Object.entries(kleur)) svg = svg.split(`fill="${a}"`).join(`fill="${b}"`);
  return svg;
}
export { H };

/** Mila, waving (arm part "arm-zwaai"), as in the farm; opts go to mila() (e.g. shirt colour). */
import { mila } from './pages/mila/_kit.mjs';
export function milaSvg(opts = {}) {
  const mod = art => {
    const cx = 500, cy = 300, r = 172;
    const Pm = (x, y) => [cx + x * r, cy + y * r];
    art.part('figuur', [500, 790], () => mila(art, { cx, cy, r, hartjes: false, armL: { hand: Pm(-0.82, 1.78), armband: true }, armR: { hand: Pm(1.12, 0.42), part: 'arm-zwaai' }, ...opts }));
  };
  return paginaDier(mod, ['figuur'], { dik: 1.25 });
}
