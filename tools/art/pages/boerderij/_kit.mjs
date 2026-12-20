// Gedeelde hulpjes voor de boerderij-kleurplaten.
import { circle, smooth } from '../../lib.mjs';

/** Twee ogen in één deel 'ogen' (knipperen samen). */
export function ogen(a, [x1, y1], [x2, y2], r, look = [4, 5], naam = 'ogen') {
  a.part(naam, [Math.round((x1 + x2) / 2), Math.round((y1 + y2) / 2)], () => {
    a.eye('oog-links', x1, y1, r, look);
    a.eye('oog-rechts', x2, y2, r, look);
  });
}
/** Eén oog (zijaanzicht) in een eigen deel. */
export function oog(a, id, [x, y], r, look = [5, 5]) {
  a.part(id, [x, y], () => a.eye(id, x, y, r, look));
}
/** Roze wangetjes. */
export function wangen(a, pts, r = 24, ids = ['wang-links', 'wang-rechts']) {
  pts.forEach((p, i) => a.region(ids[i], circle(p[0], p[1], r), { fill: '#ff9fb5' }));
}
/** Glimlach als open lijn. */
export function lach(a, pts, w = 10) {
  a.line(smooth(pts, false), { open: true, w });
}
/** Schalen + verschuiven van een vorm of punt(en): (x,y) → (nx + (x-ox)*s, ny + (y-oy)*s). */
export function schaal(shape, s, [ox, oy], [nx, ny]) {
  if (typeof shape[0] === 'number') return [nx + (shape[0] - ox) * s, ny + (shape[1] - oy) * s];
  return shape.map(p => schaal(p, s, [ox, oy], [nx, ny]));
}
