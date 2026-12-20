// Hulpmiddelen om kleurplaten als SVG te tekenen (alleen voor ontwikkeling).
// De gegenereerde SVG's in assets/pages volgen het vaste kleurplaatformaat
// (zie docs/KLEURPLAAT-FORMAAT.md) en kunnen later door een illustrator worden vervangen.
import pc from 'polygon-clipping';

const TAU = Math.PI * 2;

/* ---------- vormen (ringen = lijst punten [x,y]) ---------- */
export function ellipse(cx, cy, rx, ry, rot = 0, n = 120) {
  const pts = [];
  const c = Math.cos(rot * Math.PI / 180), s = Math.sin(rot * Math.PI / 180);
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU;
    const x = Math.cos(a) * rx, y = Math.sin(a) * ry;
    pts.push([cx + x * c - y * s, cy + x * s + y * c]);
  }
  return pts;
}
export const circle = (cx, cy, r, n) => ellipse(cx, cy, r, r, 0, n ?? Math.max(48, Math.round(r * 1.2)));

export function poly(pts) { return pts.map(p => [p[0], p[1]]); }

/** Gladde gesloten (of open) kromme door punten (Catmull-Rom). */
export function smooth(pts, closed = true, seg = 14) {
  const out = [];
  const n = pts.length;
  const get = i => closed ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))];
  const last = closed ? n : n - 1;
  for (let i = 0; i < last; i++) {
    const p0 = get(i - 1), p1 = get(i), p2 = get(i + 1), p3 = get(i + 2);
    for (let j = 0; j < seg; j++) {
      const t = j / seg, t2 = t * t, t3 = t2 * t;
      const f = (a, b, c, d) => 0.5 * ((2 * b) + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3);
      out.push([f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])]);
    }
  }
  if (!closed) out.push(pts[n - 1]);
  return out;
}

export function roundRect(x, y, w, h, r) {
  return union(union(rect(x + r, y, w - 2 * r, h), rect(x, y + r, w, h - 2 * r)),
    circle(x + r, y + r, r), circle(x + w - r, y + r, r), circle(x + r, y + h - r, r), circle(x + w - r, y + h - r, r));
}
export function rect(x, y, w, h) { return [[x, y], [x + w, y], [x + w, y + h], [x, y + h]]; }

/** Dikke lijn (worst) met ronde uiteinden langs een (gladde) open lijn. */
export function ribbon(pts, w0, w1 = w0) {
  const L = [], R = [];
  for (let i = 0; i < pts.length; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
    let dx = b[0] - a[0], dy = b[1] - a[1];
    const len = Math.hypot(dx, dy) || 1; dx /= len; dy /= len;
    const w = (w0 + (w1 - w0) * (i / (pts.length - 1))) / 2;
    L.push([pts[i][0] - dy * w, pts[i][1] + dx * w]);
    R.push([pts[i][0] + dy * w, pts[i][1] - dx * w]);
  }
  const first = pts[0], last = pts[pts.length - 1];
  return union([...L, ...R.reverse()], circle(first[0], first[1], w0 / 2), circle(last[0], last[1], w1 / 2));
}
export const capsule = (a, b, w0, w1) => ribbon([a, b].length === 2 ? lerpPts(a, b, 12) : [a, b], w0, w1);
function lerpPts(a, b, n) { const o = []; for (let i = 0; i <= n; i++) o.push([a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n]); return o; }

/* ---------- transformaties ---------- */
export function move(shape, dx, dy) { return mapPts(shape, ([x, y]) => [x + dx, y + dy]); }
export function rotate(shape, deg, cx, cy) {
  const c = Math.cos(deg * Math.PI / 180), s = Math.sin(deg * Math.PI / 180);
  return mapPts(shape, ([x, y]) => [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c]);
}
export function mirrorX(shape, ax = 500) { return mapPts(shape, ([x, y]) => [2 * ax - x, y]); }
function mapPts(shape, f) {
  if (typeof shape[0][0] === 'number') return shape.map(f);
  return shape.map(s => mapPts(s, f));
}

/* ---------- booleaanse bewerkingen ---------- */
const toMP = s => (typeof s[0][0] === 'number') ? [[s]] : (typeof s[0][0][0] === 'number' ? [s] : s);
export const union = (...s) => pc.union(...s.map(toMP));
export const inter = (a, ...b) => pc.intersection(toMP(a), ...b.map(toMP));
export const diff = (a, ...b) => pc.difference(toMP(a), ...b.map(toMP));

/* ---------- pad-uitvoer ---------- */
const r1 = v => Math.round(v * 10) / 10;
/** Ramer-Douglas-Peucker: haalt overbodige punten weg (zichtbaar dezelfde vorm, sneller te tekenen). */
export function simplify(pts, tol = 0.45) {
  if (pts.length < 5) return pts;
  const keep = new Uint8Array(pts.length); keep[0] = keep[pts.length - 1] = 1;
  const stack = [[0, pts.length - 1]];
  while (stack.length) {
    const [a, b] = stack.pop();
    const [ax, ay] = pts[a], [bx, by] = pts[b];
    const dx = bx - ax, dy = by - ay, len = Math.hypot(dx, dy) || 1;
    let max = 0, idx = -1;
    for (let i = a + 1; i < b; i++) {
      const d = Math.abs((pts[i][0] - ax) * dy - (pts[i][1] - ay) * dx) / len;
      if (d > max) { max = d; idx = i; }
    }
    if (max > tol && idx > 0) { keep[idx] = 1; stack.push([a, idx], [idx, b]); }
  }
  return pts.filter((_, i) => keep[i]);
}
export function pathD(shape) {
  const mp = toMP(shape);
  let d = '';
  for (const p of mp) for (const ring of p) {
    let pts = ring;
    if (pts.length > 1 && pts[0][0] === pts[pts.length - 1][0] && pts[0][1] === pts[pts.length - 1][1]) pts = pts.slice(0, -1);
    if (pts.length > 8) { const m = pts.length >> 1; pts = [...simplify(pts.slice(0, m + 1)).slice(0, -1), ...simplify([...pts.slice(m), pts[0]]).slice(0, -1)]; }
    d += 'M' + pts.map(q => r1(q[0]) + ' ' + r1(q[1])).join('L') + 'Z';
  }
  return d;
}
export function openD(pts) { pts = simplify(pts); return 'M' + pts.map(q => r1(q[0]) + ' ' + r1(q[1])).join('L'); }

/* ---------- tekening-bouwer ---------- */
export const INK = '#2b2233';
export class Art {
  constructor() { this.root = []; this.cur = this.root; this.ids = new Set(); }
  /** Kleurbaar vlak. opts.fill = voorbeeldkleur (alleen voor ingekleurde illustraties). */
  region(id, shape, opts = {}) {
    if (this.ids.has(id)) throw new Error('dubbele id ' + id);
    this.ids.add(id);
    this.cur.push({ t: 'region', id, d: pathD(shape), fill: opts.fill, line: opts.line !== false, w: opts.w ?? 10 });
  }
  /** Contourlijn (gesloten vorm of open lijn). */
  line(shapeOrPts, opts = {}) {
    const d = opts.open ? openD(shapeOrPts) : pathD(shapeOrPts);
    this.cur.push({ t: 'line', d, w: opts.w ?? 10 });
  }
  /** Vaste zwarte vorm (pupil), niet kleurbaar. */
  ink(shape) { this.cur.push({ t: 'ink', d: pathD(shape) }); }
  /** Vaste witte vorm (glimlichtje), niet kleurbaar. */
  shine(shape) { this.cur.push({ t: 'shine', d: pathD(shape) }); }
  part(name, pivot, fn) {
    const node = { t: 'part', name, pivot, kids: [] };
    this.cur.push(node);
    const prev = this.cur; this.cur = node.kids; fn(); this.cur = prev;
  }
  /** Oog: wit vlak + pupil + glimlichtje. */
  eye(id, cx, cy, r, look = [6, 4]) {
    this.region(id, circle(cx, cy, r));
    this.ink(circle(cx + look[0], cy + look[1], r * 0.55));
    this.shine(circle(cx + look[0] + r * 0.2, cy + look[1] - r * 0.22, r * 0.2));
  }
  toSVG({ colored = false, extraDefs = '', before = '', after = '', viewBox = '0 0 1000 1000' } = {}) {
    const lineAttrs = `fill="none" stroke="${INK}" stroke-linecap="round" stroke-linejoin="round"`;
    const emit = (nodes, ind) => nodes.map(n => {
      const p = '  '.repeat(ind);
      switch (n.t) {
        case 'region': {
          const fill = colored ? (n.fill ?? '#ffffff') : '#ffffff';
          let s = `${p}<path class="region" id="${n.id}" fill="${fill}" fill-rule="evenodd" d="${n.d}"/>`;
          if (n.line) s += `\n${p}<path class="line" ${lineAttrs} stroke-width="${n.w}" d="${n.d}"/>`;
          return s;
        }
        case 'line': return `${p}<path class="line" ${lineAttrs} stroke-width="${n.w}" d="${n.d}"/>`;
        case 'ink': return `${p}<path class="ink" fill="${INK}" d="${n.d}"/>`;
        case 'shine': return `${p}<path class="ink" fill="#ffffff" d="${n.d}"/>`;
        case 'part': return `${p}<g data-part="${n.name}" data-pivot="${n.pivot[0]} ${n.pivot[1]}">\n${emit(n.kids, ind + 1)}\n${p}</g>`;
      }
    }).join('\n');
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}">\n${extraDefs}${before}${emit(this.root, 1)}\n${after}</svg>\n`;
  }
}
