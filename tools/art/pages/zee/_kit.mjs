// Gedeelde hulpjes voor de zee-platen.
import { smooth, union, rect, inter, circle } from '../../lib.mjs';

/** Water met golvende bovenrand van x0..x1, vanaf hoogte y tot onderaan. */
export function waterShape(y = 780, x0 = 40, x1 = 960, bottom = 960, amp = 22, waves = 5) {
  const top = [];
  for (let i = 0; i <= 60; i++) {
    const x = x0 + (x1 - x0) * i / 60;
    top.push([x, y + Math.sin(i / 60 * Math.PI * 2 * waves) * amp]);
  }
  return union([...top, [x1, bottom - 40], [x1 - 40, bottom], [x0 + 40, bottom], [x0, bottom - 40]]);
}
export function starShape(cx, cy, R, r, rot = -90, n = 5) {
  const pts = [];
  for (let i = 0; i < n * 2; i++) {
    const a = (rot + i * 180 / n) * Math.PI / 180;
    const rr = i % 2 ? r : R;
    pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]);
  }
  return smooth(pts, true, 10);
}
export { inter, rect, circle };
