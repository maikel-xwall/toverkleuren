// Gedeelde hulpjes voor het thema Voertuigen (geen kleurplaat zelf).
// Vriendelijke voertuigen met grote ogen; wielen zijn losse delen zodat ze kunnen draaien.
import { circle, ellipse, smooth, union, diff, inter, rect, roundRect, capsule, rotate } from '../../lib.mjs';

/** Wiel als eigen deel: band, velg, naaf en vier boutjes (zodat je het draaien ziet). */
export function wiel(a, naam, cx, cy, R, o = {}) {
  const band = Math.max(R * 0.32, 30), naaf = Math.max(R * 0.26, 22);
  a.part(naam, [cx, cy], () => {
    a.region(naam + '-band', diff(circle(cx, cy, R), circle(cx, cy, R - band)), { fill: o.band ?? '#4a4458' });
    if (R - band - naaf >= 28) {
      a.region(naam + '-velg', diff(circle(cx, cy, R - band), circle(cx, cy, naaf)), { fill: o.velg ?? '#d9d4e6' });
      a.region(naam + '-naaf', circle(cx, cy, naaf), { fill: o.naaf ?? '#ffd23f' });
      const rb = (R - band + naaf) / 2;
      for (let i = 0; i < 4; i++) { const d = (i * 90 + 45) * Math.PI / 180; a.ink(circle(cx + Math.cos(d) * rb, cy + Math.sin(d) * rb, Math.max(R * 0.06, 6))); }
    } else {
      a.region(naam + '-velg', circle(cx, cy, R - band), { fill: o.velg ?? '#d9d4e6' });
      for (let i = 0; i < 4; i++) { const d = (i * 90 + 45) * Math.PI / 180; a.ink(circle(cx + Math.cos(d) * (R - band) * 0.55, cy + Math.sin(d) * (R - band) * 0.55, Math.max(R * 0.06, 6))); }
    }
  });
}

/** Twee ogen in één deel 'ogen' (knipperen samen). */
export function ogen(a, [x1, y1], [x2, y2], r, look = [5, 3], naam = 'ogen') {
  a.part(naam, [Math.round((x1 + x2) / 2), Math.round((y1 + y2) / 2)], () => {
    a.eye('oog-links', x1, y1, r, look);
    a.eye('oog-rechts', x2, y2, r, look);
  });
}

/** Glimlach als open lijn. */
export function lach(a, pts, w = 10) { a.line(smooth(pts, false), { open: true, w }); }

/** Open, lachende mond (vlak). */
export function mond(a, id, cx, cy, w, hg, fill = '#d9566e') {
  a.region(id, smooth([[cx - w, cy], [cx, cy + hg * 0.18], [cx + w, cy], [cx + w * 0.6, cy + hg * 0.75], [cx, cy + hg], [cx - w * 0.6, cy + hg * 0.75]], true, 8), { fill });
}

/** Zon met stralen in een eigen deel. */
export function zon(a, x, y, R, id = 'zon') {
  const stralen = [];
  for (let i = 0; i < 10; i++) { const ang = i * 36 * Math.PI / 180; stralen.push(ellipse(x + Math.cos(ang) * R * 1.34, y + Math.sin(ang) * R * 1.34, R * 0.28, R * 0.16, i * 36)); }
  a.part(id, [x, y], () => {
    a.region(id + '-stralen', union(...stralen), { fill: '#ffb03c' });
    a.region(id, circle(x, y, R), { fill: '#ffe45c' });
  });
}

/** Wolkje als vorm. */
export function wolkVorm(cx, cy, s) {
  return union(circle(cx - s * 0.55, cy + s * 0.1, s * 0.42), circle(cx, cy - s * 0.12, s * 0.55),
    circle(cx + s * 0.55, cy + s * 0.08, s * 0.4), ellipse(cx, cy + s * 0.22, s * 0.9, s * 0.28));
}
/** Wolkje in een eigen deel (kan zweven). */
export function wolk(a, id, cx, cy, s, fill = '#ffffff') {
  a.part(id, [cx, cy], () => a.region(id, wolkVorm(cx, cy, s), { fill }));
}

/** Ster met n punten (afgerond). */
export function sterVorm(cx, cy, R, r, n = 5, rot = -90) {
  const pts = [];
  for (let i = 0; i < n * 2; i++) {
    const ang = (rot + i * 180 / n) * Math.PI / 180, rr = i % 2 ? r : R;
    pts.push([cx + Math.cos(ang) * rr, cy + Math.sin(ang) * rr]);
  }
  return smooth(pts, true, 8);
}

/** Bloemetje met 5 blaadjes. */
export function bloemVorm(cx, cy, R, rot = 0) {
  return union(...[0, 72, 144, 216, 288].map(d => {
    const ang = (d + rot - 90) * Math.PI / 180;
    return circle(cx + Math.cos(ang) * R * 0.55, cy + Math.sin(ang) * R * 0.55, R * 0.48);
  }), circle(cx, cy, R * 0.5));
}
/** Bloem: blaadjes + hartje als twee vlakken. */
export function bloem(a, id, cx, cy, R, kleur = '#ff8cc6', hart = '#ffe45c') {
  a.region(id, bloemVorm(cx, cy, R), { fill: kleur });
  a.region(id + '-hart', circle(cx, cy, Math.max(R * 0.42, 18)), { fill: hart });
}

/** Vogeltje (twee boogjes). */
export function vogel(a, x, y, s) {
  a.line(smooth([[x - s, y], [x - s * 0.5, y - s * 0.5], [x, y]], false, 6), { open: true, w: 8 });
  a.line(smooth([[x, y], [x + s * 0.5, y - s * 0.5], [x + s, y]], false, 6), { open: true, w: 8 });
}

/** Weg met gras erachter en stippellijn. y = bovenkant weg. */
export function weg(a, y, o = {}) {
  const gy = o.gras ?? y - 90;
  a.region('gras', smooth([[15, gy + 10], [260, gy - 12], [520, gy + 6], [760, gy - 14], [985, gy + 4], [985, y + 10], [15, y + 10]], true, 8), { fill: '#a6e07c' });
  a.region('weg', rect(15, y, 970, 975 - y), { fill: '#a9a3b8' });
  const my = y + (975 - y) * 0.55;
  for (let x = 60; x < 960; x += 170) a.line([[x, my], [x + 80, my]], { open: true, w: 12 });
}

/** Hulp: rechthoek met per hoek een eigen afronding [linksboven, rechtsboven, rechtsonder, linksonder]. */
export function rr4(x, y, w, h, [lb, rb, ro, lo]) {
  const cut = [], add = [];
  if (lb) { cut.push(rect(x - 1, y - 1, lb + 1, lb + 1)); add.push(circle(x + lb, y + lb, lb)); }
  if (rb) { cut.push(rect(x + w - rb, y - 1, rb + 1, rb + 1)); add.push(circle(x + w - rb, y + rb, rb)); }
  if (ro) { cut.push(rect(x + w - ro, y + h - ro, ro + 1, ro + 1)); add.push(circle(x + w - ro, y + h - ro, ro)); }
  if (lo) { cut.push(rect(x - 1, y + h - lo, lo + 1, lo + 1)); add.push(circle(x + lo, y + h - lo, lo)); }
  let s = cut.length ? diff(rect(x, y, w, h), ...cut) : rect(x, y, w, h);
  return add.length ? union(s, ...add.map(c => inter(c, rect(x, y, w, h)))) : s;
}

export { inter, capsule, rotate, roundRect };
