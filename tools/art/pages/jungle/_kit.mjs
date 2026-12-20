// Gedeelde hulpjes voor de jungle-kleurplaten.
import { smooth, circle, move, rotate } from '../../lib.mjs';

/** Blad (spits ovaal) met midden (x, y), lengte l, breedte w, gedraaid over rot graden. */
export function leaf(x, y, l, w, rot = 0) {
  const s = smooth([[-l, 0], [-l * 0.45, -w], [l * 0.35, -w * 0.9], [l, 0], [l * 0.35, w * 0.9], [-l * 0.45, w]]);
  return rotate(move(s, x, y), rot, x, y);
}
/** Nerf in een blad (open lijn). */
export function leafVein(x, y, l, rot = 0) {
  return rotate([[x - l * 0.75, y], [x + l * 0.7, y]], rot, x, y);
}
/** Roze wangetjes. */
export function cheeks(a, pts, r = 26, fill = '#ff9fb5') {
  a.region('wang-links', circle(pts[0][0], pts[0][1], r), { fill });
  a.region('wang-rechts', circle(pts[1][0], pts[1][1], r), { fill });
}
/** Glimlach als open lijn. */
export function smile(a, x, y, w = 30, d = 22) {
  a.line(smooth([[x - w, y], [x, y + d], [x + w, y]], false), { open: true });
}
