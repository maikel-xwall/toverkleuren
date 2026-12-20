// Gedeelde tekenhulpjes voor het thema Eenhoorns en feeën.
import { ellipse, circle, smooth, inter, union, diff, poly, ribbon, rotate } from '../../lib.mjs';

export const REGENBOOG = ['#ff9fc8', '#ffc48a', '#fff08a', '#a8f0b0', '#9fd8ff', '#c8a8ff'];
export const LIJF = '#fdf3ff';
export const SNUIT = '#ffe1f0';
export const HOORN = '#ffd86b';
export const HOEF = '#d9c2ff';
export const WANG = '#ff9fb5';

/** Schaal/verschuif/spiegel een vorm of punt-lijst (lokaal → tekening). */
export function T(shape, s = 1, dx = 0, dy = 0, flip = false) {
  const f = ([x, y]) => [(flip ? -x : x) * s + dx, y * s + dy];
  const map = sh => (typeof sh[0] === 'number') ? f(sh) : (typeof sh[0][0] === 'number' ? sh.map(f) : sh.map(map));
  return map(shape);
}

/** Pluk haar (manen/staart): gebogen lok vanaf wortel in richting hoek (graden, 0 = naar rechts), krul = buiging (graden). */
export function pluk(root, hoek, L, W, krul = 40) {
  const n = 16, spine = [];
  let x = 0, y = 0, a = 0;
  const da = (krul * Math.PI / 180) / n;
  for (let i = 0; i <= n; i++) { spine.push([x, y, a]); a += da * (0.4 + 1.6 * i / n); x += Math.cos(a) * L / n; y += Math.sin(a) * L / n; }
  const Lft = [], Rgt = [];
  spine.forEach(([x, y, a], i) => {
    const t = i / n, w = W / 2 * (0.8 * Math.sin(Math.PI * (0.2 + 0.8 * t)) + 0.2 * (1 - t)) + 4;
    Lft.push([x - Math.sin(a) * w, y + Math.cos(a) * w]); Rgt.push([x + Math.sin(a) * w, y - Math.cos(a) * w]);
  });
  const [ex, ey, ea] = spine[n], tip = [ex + Math.cos(ea) * W * 0.12, ey + Math.sin(ea) * W * 0.12];
  const ring = smooth([...Lft.filter((_, i) => i % 2 === 0 && i < n), tip, ...Rgt.reverse().filter((_, i) => i % 2 === 0 && i > 0)], true, 8);
  return rotate(ring.map(([px, py]) => [px + root[0], py + root[1]]), hoek, root[0], root[1]);
}

/** Ster met 5 punten, licht afgerond. */
export function ster(cx, cy, R, r = R * 0.5, rot = 0) {
  const pts = [];
  for (let i = 0; i < 10; i++) {
    const a = (i * 36 - 90 + rot) * Math.PI / 180, q = i % 2 ? r : R;
    pts.push([cx + Math.cos(a) * q, cy + Math.sin(a) * q]);
  }
  return smooth(pts, true, 4);
}

/** Wolkje: unie van cirkels op een platte onderkant. */
export function wolk(cx, cy, w, h) {
  const r = h * 0.5;
  return union(
    ellipse(cx, cy + h * 0.15, w * 0.5, h * 0.36),
    circle(cx - w * 0.28, cy + h * 0.05, r * 0.72),
    circle(cx - w * 0.02, cy - h * 0.12, r * 0.95),
    circle(cx + w * 0.26, cy + h * 0.02, r * 0.78),
  );
}

/** Hartje. */
export function hart(cx, cy, s) {
  return smooth([[0, -0.25], [0.35, -0.75], [0.95, -0.55], [0.85, 0.05], [0, 0.85], [-0.85, 0.05], [-0.95, -0.55], [-0.35, -0.75]].map(([x, y]) => [cx + x * s, cy + y * s]));
}

/** Poot met hoef (kleurbaar apart). */
export function poot(a, naam, top, bot, w, kleur = LIJF, hoef = HOEF) {
  const sh = ribbon(smooth([top, [(top[0] + bot[0]) / 2, (top[1] + bot[1]) / 2], bot], false, 6), w, w * 0.94);
  let dx = bot[0] - top[0], dy = bot[1] - top[1];
  const l = Math.hypot(dx, dy); dx /= l; dy /= l;
  const nx = -dy, ny = dx, p0 = [bot[0] - dx * 26, bot[1] - dy * 26];
  const half = poly([[p0[0] + nx * 200, p0[1] + ny * 200], [p0[0] + nx * 200 + dx * 300, p0[1] + ny * 200 + dy * 300],
    [p0[0] - nx * 200 + dx * 300, p0[1] - ny * 200 + dy * 300], [p0[0] - nx * 200, p0[1] - ny * 200]]);
  a.region(naam, sh, { fill: kleur });
  a.region('hoef-' + naam.replace(/^poot-/, ''), inter(sh, half), { fill: hoef });
}

/**
 * Eenhoornkop (kijkt naar rechts, of links met flip). Lokaal midden 0,0.
 * o: { x, y, s, flip, hoorn: true, manen: [[rx, ry, hoek, L, W, krul]], slaap: false, p: '' (voorvoegsel), kleuren }
 */
export function kop(a, o) {
  if (o.deel) { const { deel, ...rest } = o; return a.part(deel[0], deel[1], () => kop(a, rest)); }
  const s = o.s ?? 1, X = o.x, Y = o.y, fl = !!o.flip, p = o.p ?? '';
  const t = sh => T(sh, s, X, Y, fl);
  const pt = q => T([q], s, X, Y, fl)[0];
  // manen (achter de kop)
  (o.manen ?? []).forEach((m, i) => {
    const [rx, ry, hk, L, W, kr] = m;
    const root = [rx, ry];
    const sh = pluk(root, hk, L, W, kr ?? 40);
    const piv = pt(root).map(Math.round);
    a.part(p + 'manen-' + (i + 1), piv, () => a.region(p + 'manen-' + (i + 1), t(sh), { fill: (o.manenKleuren ?? REGENBOOG)[i % 6] }));
  });
  // oor
  a.part(p + 'oor', pt([-40, -80]).map(Math.round), () => {
    a.region(p + 'oor', t(smooth([[-85, -55], [-88, -125], [-62, -175], [-35, -125], [-15, -80]])), { fill: o.lijf ?? LIJF });
    a.line(t(smooth([[-62, -150], [-68, -110], [-50, -85]], false)), { open: true, w: 8 });
  });
  // hoorn
  if (o.hoorn !== false) {
    const lb = [-38, -78], tip = [28, -250], rb = [34, -88];
    a.region(p + 'hoorn', t(smooth([lb, [-8, -165], tip, [30, -165], rb], true, 8)), { fill: o.hoornKleur ?? HOORN });
    for (const f of [0.28, 0.5, 0.7]) {
      const L = [lb[0] + (tip[0] - lb[0]) * f, lb[1] + (tip[1] - lb[1]) * f];
      const g = f - 0.1, R = [rb[0] + (tip[0] - rb[0]) * g, rb[1] + (tip[1] - rb[1]) * g];
      a.line(t([L, R]), { open: true, w: 8 });
    }
  }
  // kop + snuit
  const head = union(ellipse(0, 0, 112, 100), ellipse(82, 40, 88, 64, -6));
  a.region(p + 'kop', t(head), { fill: o.lijf ?? LIJF });
  a.region(p + 'snuit', t(inter(head, ellipse(150, 50, 100, 82))), { fill: o.snuit ?? SNUIT });
  a.ink(t(ellipse(146, 26, 8, 11, -20)));
  a.region(p + 'wang', t(o.slaap ? circle(-22, 62, 28) : circle(-8, 48, 28)), { fill: WANG });
  a.line(t(smooth([[104, 74], [130, 88], [156, 70]], false)), { open: true, w: 9 });
  if (o.slaap) {
    a.line(t(smooth([[-20, -4], [10, 16], [40, -4]], false)), { open: true });
    for (const [x0, y0, x1, y1] of [[-17, 1, -32, 10], [37, 1, 52, 10]]) a.line(t([[x0, y0], [x1, y1]]), { open: true, w: 7 });
  } else {
    const ec = pt([18, -12]).map(Math.round);
    a.part(p + 'oog', ec, () => a.eye(p + 'oog', ec[0], ec[1], 38 * s, [fl ? -7 : 7, 4]));
  }
}
