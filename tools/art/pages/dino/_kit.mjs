// Gedeelde hulpjes voor de dino-kleurplaten (geen kleurplaat zelf).
// Alle dino's zijn eigen, ronde baby-ontwerpen: grote kop, grote ogen, korte stevige pootjes.
import { circle, ellipse, smooth, union, inter, diff, capsule, ribbon, poly, rotate, move, mirrorX } from '../../lib.mjs';

export const GROEN = '#8fd66f';
export const DONKERGROEN = '#5fb85a';
export const BUIK = '#fff0b3';
export const WANG = '#ff9fb5';
export const MOND = '#ff7f8f';
export const TONG = '#ffb3c1';

/** Spiegel een punt horizontaal rond ax als dir = -1. */
const fx = (x, ax, dir) => ax + (x - ax) * dir;

/** Ronde dinokop: bol hoofd met een brede snuit. dir = 1 kijkt naar rechts, -1 naar links. */
export function kopVorm(cx, cy, r, dir = 1, snuit = 1) {
  return union(circle(cx, cy, r), ellipse(fx(cx + 0.62 * r * snuit, cx, dir), cy + 0.28 * r, 0.82 * r * snuit, 0.6 * r));
}

/**
 * Gezichtje op een kop uit kopVorm. o = { dir, look, oogR, mond: 'lach'|'open'|'slaap'|'brul', wang, p (id-voorvoegsel), oogPart }
 * Tekent oog, wang, neusgaatje en mond.
 */
export function gezicht(a, cx, cy, r, o = {}) {
  const dir = o.dir ?? 1, p = o.p ?? '', s = o.snuit ?? 1;
  const X = x => fx(x, cx, dir);
  const oogR = o.oogR ?? 0.32 * r;
  const ox = X(cx + 0.12 * r), oy = cy - 0.2 * r;
  // neusgaatje
  a.ink(ellipse(X(cx + 1.18 * r * s), cy + 0.08 * r, 0.06 * r, 0.04 * r, 30 * dir));
  // wang
  if (o.wang === true) a.region(p + 'wang', circle(X(cx + 0.5 * r), cy + 0.38 * r, Math.max(0.17 * r, 17)), { fill: WANG });
  // mond
  const m = o.mond ?? 'lach';
  if (m === 'lach') {
    a.line(smooth([[X(cx + 0.55 * r), cy + 0.6 * r], [X(cx + 0.95 * r * s), cy + 0.68 * r], [X(cx + 1.3 * r * s), cy + 0.5 * r]], false, 10), { open: true });
  } else if (m === 'open' || m === 'brul') {
    const diep = m === 'brul' ? 1.02 : 0.92;
    const mond = smooth([[X(cx + 0.42 * r), cy + 0.5 * r], [X(cx + 0.85 * r * s), cy + 0.56 * r], [X(cx + 1.3 * r * s), cy + 0.4 * r],
      [X(cx + 1.2 * r * s), cy + 0.68 * r], [X(cx + 0.95 * r * s), cy + diep * r], [X(cx + 0.62 * r), cy + (diep - 0.08) * r]]);
    a.region(p + 'mond', mond, { fill: MOND });
    if (r >= 100) a.region(p + 'tong', inter(mond, ellipse(X(cx + 0.86 * r * s), cy + (diep + 0.02) * r, 0.36 * r, 0.24 * r)), { fill: TONG });
  }
  // oog (of slaapoog)
  const oog = () => {
    if (m === 'slaap') {
      a.line(smooth([[ox - oogR * 0.8, oy], [ox, oy + oogR * 0.55], [ox + oogR * 0.8, oy]], false, 8), { open: true, w: 10 });
    } else {
      a.eye(p + 'oog', ox, oy, oogR, o.look ?? [6 * dir, 3]);
    }
  };
  if (o.oogPart) a.part(o.oogPart, [ox, oy], oog); else oog();
  return { ox, oy };
}

/** Stevig pootje van boven (top) naar beneden (voet), met teentjes als lijntjes. */
export function poot(a, id, top, voet, w, fill, dir = 1) {
  const [bx, by] = voet;
  const vorm = union(capsule(top, voet, w, w * 0.95), ellipse(bx + dir * w * 0.12, by + w * 0.12, w * 0.62, w * 0.36));
  a.region(id, vorm, { fill });
  for (const k of [-0.22, 0.12, 0.42]) {
    const tx = bx + dir * w * k, ty = by + w * 0.46;
    a.line(smooth([[tx - 8, ty - 14], [tx, ty - 22], [tx + 8, ty - 14]], false, 4), { open: true, w: 8 });
  }
  return vorm;
}

/** Afgeronde rugplaat/stekel als driehoekje met ronde top. */
export function plaatVorm(bx, by, w, h, rot = 0) {
  const s = smooth([[bx - w / 2, by], [bx - w * 0.32, by - h * 0.55], [bx, by - h], [bx + w * 0.32, by - h * 0.55], [bx + w / 2, by], [bx, by + w * 0.15]], true, 10);
  return rotate(s, rot, bx, by);
}

/** Zon met stralen (2 vlakken). */
export function zon(a, x, y, R, id = 'zon') {
  const stralen = [];
  for (let i = 0; i < 10; i++) { const ang = i * 36 * Math.PI / 180; stralen.push(ellipse(x + Math.cos(ang) * R * 1.34, y + Math.sin(ang) * R * 1.34, R * 0.28, R * 0.15, i * 36)); }
  a.part(id, [x, y], () => {
    a.region(id + '-stralen', union(...stralen), { fill: '#ffb03c' });
    a.region(id, circle(x, y, R), { fill: '#ffe45c' });
  });
}

/** Wolkje. */
export function wolkVorm(cx, cy, s) {
  return union(circle(cx - s * 0.55, cy + s * 0.1, s * 0.42), circle(cx, cy - s * 0.12, s * 0.55),
    circle(cx + s * 0.55, cy + s * 0.08, s * 0.4), ellipse(cx, cy + s * 0.22, s * 0.9, s * 0.28));
}

/** Blad (spits ovaal). */
export function bladVorm(x, y, l, w, rot = 0) {
  const s = smooth([[-l, 0], [-l * 0.45, -w], [l * 0.35, -w * 0.9], [l, 0], [l * 0.35, w * 0.9], [-l * 0.45, w]]);
  return rotate(move(s, x, y), rot, x, y);
}

/** Palmboom: gebogen stam + kroon van bladeren (+ kokosnootjes). */
export function palm(a, id, x, y, h, buig = 40, s = 1) {
  const top = [x + buig, y - h];
  a.region(id + '-stam', ribbon(smooth([[x, y], [x + buig * 0.15, y - h * 0.5], top], false), 62 * s, 44 * s), { fill: '#c98a4b' });
  // ringetjes op de stam
  for (let i = 1; i < 5; i++) {
    const t = i / 5, px = x + buig * (0.15 * t * 2 > 1 ? 1 : t * t), py = y - h * t;
    a.line(smooth([[px - 24 * s, py - 4], [px, py + 8], [px + 24 * s, py - 4]], false, 6), { open: true, w: 8 });
  }
  const [tx, ty] = top;
  const blad = (dx, dy, hang) => {
    const pts = [[tx, ty], [tx + dx * 0.5, ty + dy * 0.5 - 40 * s], [tx + dx, ty + dy + hang]];
    return smooth(pts, false, 10);
  };
  const lijnen = [blad(-190 * s, 10 * s, 60 * s), blad(190 * s, 10 * s, 60 * s), blad(-130 * s, -70 * s, 0), blad(130 * s, -70 * s, 0), blad(-10 * s, -120 * s, -10 * s)];
  a.region(id + '-blad', union(...lijnen.map(l => ribbon(l, 30 * s, 22 * s)), ...lijnen.map(l => ribbon(l.slice(3, -2), 74 * s, 40 * s))), { fill: '#5fc45a' });
  for (const l of lijnen) a.line(l.slice(4, -3), { open: true, w: 8 });
  a.region(id + '-noten', union(circle(tx - 26 * s, ty + 22 * s, 25 * s), circle(tx + 26 * s, ty + 22 * s, 25 * s)), { fill: '#8a5a32' });
}

/** Varen: waaier van gekartelde bladeren vanaf (x, y). */
export function varen(a, id, x, y, s = 1, fill = '#6fcf5f') {
  const delen = [], nerven = [];
  for (const [ang, l] of [[-42, 165], [0, 200], [42, 165]]) {
    const L = l * s, c = Math.cos((ang - 90) * Math.PI / 180), sn = Math.sin((ang - 90) * Math.PI / 180);
    const nx = -sn, ny = c; // loodrecht
    const pts = [];
    for (let i = 0; i <= 6; i++) {
      const t = i / 6, d = L * (0.18 + t * 0.82), w = 46 * s * (1 - t * 0.55);
      const px = x + c * d, py = y + sn * d;
      pts.push([px, py]);
      if (i < 6) {
        delen.push(ellipse(px + nx * w * 0.55 + c * 8, py + ny * w * 0.55 + sn * 8, w * 0.62, w * 0.32, Math.atan2(ny + sn * 0.6, nx + c * 0.6) * 180 / Math.PI));
        delen.push(ellipse(px - nx * w * 0.55 + c * 8, py - ny * w * 0.55 + sn * 8, w * 0.62, w * 0.32, Math.atan2(-ny + sn * 0.6, -nx + c * 0.6) * 180 / Math.PI));
      }
    }
    delen.push(ribbon([[x, y], ...pts], 26 * s, 22 * s));
    nerven.push([[x, y], ...pts.slice(0, -1)]);
  }
  a.region(id, union(...delen), { fill });
  for (const n of nerven) a.line(n, { open: true, w: 8 });
}

/** Steen. */
export function steenVorm(x, y, w, h) {
  return smooth([[x - w, y], [x - w * 0.8, y - h * 0.7], [x - w * 0.2, y - h], [x + w * 0.6, y - h * 0.8], [x + w, y - h * 0.1], [x + w * 0.9, y + h * 0.15], [x - w * 0.9, y + h * 0.15]]);
}

/** Bloemetje met 5 blaadjes. */
export function bloemVorm(cx, cy, R, rot = 0) {
  return union(...[0, 72, 144, 216, 288].map(d => {
    const an = (d + rot - 90) * Math.PI / 180;
    return circle(cx + Math.cos(an) * R * 0.55, cy + Math.sin(an) * R * 0.55, R * 0.48);
  }), circle(cx, cy, R * 0.5));
}
export function bloem(a, id, x, y, R, fill) {
  a.line([[x, y + R * 0.4], [x, y + R * 1.6]], { open: true, w: 9 });
  a.region(id, bloemVorm(x, y, R), { fill });
  a.line(circle(x, y, R * 0.28), { w: 8 });
}

/** Grasheuvel onderaan. */
export function grond(a, id = 'grond', y = 830, fill = '#b5e88a') {
  a.region(id, smooth([[30, y + 10], [250, y - 30], [500, y - 10], [750, y - 35], [970, y + 5], [975, 940], [500, 975], [25, 940]]), { fill });
}

/** Hartvorm rond (cx, cy), breedte ongeveer 2*s. */
export function hartVorm(cx, cy, s, rot = 0) {
  const pts = [];
  const k = s / 16, c = Math.cos(rot * Math.PI / 180), sn = Math.sin(rot * Math.PI / 180);
  for (let i = 0; i < 120; i++) {
    const t = (i / 120) * Math.PI * 2;
    const x = 16 * Math.sin(t) ** 3;
    const y = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) - 2.5;
    pts.push([cx + (x * c - y * sn) * k, cy + (x * sn + y * c) * k]);
  }
  return pts;
}

/** Ster met n punten (afgerond). */
export function sterVorm(cx, cy, R, r, n = 5, rot = -90) {
  const pts = [];
  for (let i = 0; i < n * 2; i++) {
    const an = (rot + i * 180 / n) * Math.PI / 180, rr = i % 2 ? r : R;
    pts.push([cx + Math.cos(an) * rr, cy + Math.sin(an) * rr]);
  }
  return smooth(pts, true, 8);
}

/** Staart: taps toelopende worst langs punten. */
export function staartVorm(pts, w0, w1 = 26) {
  return ribbon(smooth(pts, false), w0, w1);
}

/** Vlekjes (cirkels/ovalen) binnen een vorm. */
export function vlekken(a, id, binnen, lijst, fill) {
  lijst.forEach(([x, y, rx, ry], i) => a.region(`${id}-${i + 1}`, inter(binnen, ellipse(x, y, rx, ry ?? rx)), { fill }));
}

export { circle, ellipse, smooth, union, inter, diff, capsule, ribbon, poly, rotate, move, mirrorX };
