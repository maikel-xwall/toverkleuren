// Gedeelde hulpjes voor het thema Prinsessen (geen kleurplaat zelf).
import { circle, smooth, poly, union, inter, ellipse } from '../../lib.mjs';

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

/** Ster met n punten. */
export function sterVorm(cx, cy, R, r, n = 5, rot = -90) {
  const pts = [];
  for (let i = 0; i < n * 2; i++) {
    const a = (rot + i * 180 / n) * Math.PI / 180, rr = i % 2 ? r : R;
    pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]);
  }
  return pts;
}

/** Kroon: onderrand op hoogte by, breedte w, hoogte hg. Ronde bolletjes op de punten. */
export function kroonVorm(cx, by, w, hg) {
  const x0 = cx - w / 2, x1 = cx + w / 2, b = w * 0.07;
  const body = poly([[x0 + 4, by], [x0, by - hg * 0.85], [x0 + w * 0.27, by - hg * 0.5], [cx, by - hg], [x1 - w * 0.27, by - hg * 0.5], [x1, by - hg * 0.85], [x1 - 4, by]]);
  return union(body, circle(x0, by - hg * 0.85, b), circle(cx, by - hg, b * 1.1), circle(x1, by - hg * 0.85, b));
}

/**
 * Hoofd van een prinses/prins: gezicht (met hals), pony/haar voor, wangen, ogen (deel), glimlach.
 * o = { cx, cy, r, p: prefix, huid, haar, look, pony: 'golf'|'kort', hals: true }
 */
export function hoofd(a, o) {
  const { cx, cy, r, p = '', huid = '#ffd9bd', haar = '#ffcf4a', look = [4, 4] } = o;
  let face = circle(cx, cy, r);
  if (o.hals !== false) face = union(face, poly([[cx - r * 0.24, cy + r * 0.6], [cx + r * 0.24, cy + r * 0.6], [cx + r * 0.26, cy + r * 1.45], [cx - r * 0.26, cy + r * 1.45]]));
  a.region(p + 'gezicht', face, { fill: huid });
  const R = r + 8;
  const pony = o.pony === 'kort'
    ? smooth([[cx - R - 30, cy - R - 40], [cx + R + 30, cy - R - 40], [cx + R + 10, cy - r * 0.05], [cx + r * 0.8, cy - r * 0.2], [cx + r * 0.45, cy - r * 0.42], [cx, cy - r * 0.36], [cx - r * 0.45, cy - r * 0.5], [cx - r * 0.8, cy - r * 0.25], [cx - R - 10, cy - r * 0.05]])
    : smooth([[cx - R - 30, cy - R - 40], [cx + R + 30, cy - R - 40], [cx + R + 20, cy + r * 0.3], [cx + r * 0.78, cy + r * 0.1], [cx + r * 0.6, cy - r * 0.3], [cx + r * 0.25, cy - r * 0.45], [cx, cy - r * 0.3], [cx - r * 0.25, cy - r * 0.48], [cx - r * 0.6, cy - r * 0.35], [cx - r * 0.78, cy + r * 0.1], [cx - R - 20, cy + r * 0.3]]);
  a.region(p + 'pony', inter(circle(cx, cy, R), pony), { fill: haar });
  a.region(p + 'wang-links', circle(cx - r * 0.56, cy + r * 0.42, r * 0.17), { fill: '#ff9fb5' });
  a.region(p + 'wang-rechts', circle(cx + r * 0.56, cy + r * 0.42, r * 0.17), { fill: '#ff9fb5' });
  const ey = cy + r * 0.12;
  a.part(p + 'ogen', [cx, ey], () => {
    a.eye(p + 'oog-links', cx - r * 0.36, ey, r * 0.23, look);
    a.eye(p + 'oog-rechts', cx + r * 0.36, ey, r * 0.23, look);
  });
  a.line(smooth([[cx - r * 0.2, cy + r * 0.48], [cx, cy + r * 0.62], [cx + r * 0.2, cy + r * 0.48]], false), { open: true });
}

/** Lang haar achter het hoofd (van boven tot schouders). */
export function langHaar(cx, cy, r, lengte = 1.9) {
  return smooth([[cx - r * 1.05, cy], [cx - r * 0.85, cy - r * 0.85], [cx, cy - r * 1.15], [cx + r * 0.85, cy - r * 0.85], [cx + r * 1.05, cy],
    [cx + r * 1.25, cy + r * lengte * 0.6], [cx + r * 1.1, cy + r * lengte], [cx + r * 0.6, cy + r * lengte * 0.92], [cx, cy + r * 0.9],
    [cx - r * 0.6, cy + r * lengte * 0.92], [cx - r * 1.1, cy + r * lengte], [cx - r * 1.25, cy + r * lengte * 0.6]]);
}

/** Klokvormige baljurk-rok vanaf de taille (cx, ty) tot de zoom (zy), halve breedte hw. */
export function rokVorm(cx, ty, zy, hw, tw = 70) {
  const pts = [[cx - tw, ty], [cx + tw, ty], [cx + hw * 0.68, ty + (zy - ty) * 0.5], [cx + hw, zy - 30]];
  const n = 6;
  for (let i = 0; i <= n; i++) {
    const x = cx + hw - (2 * hw) * i / n;
    pts.push([x, zy + (i % 2 ? 30 : 0) - (i === 0 || i === n ? 20 : 0)]);
  }
  pts.push([cx - hw, zy - 30], [cx - hw * 0.68, ty + (zy - ty) * 0.5]);
  return smooth(pts);
}

export { ellipse };
