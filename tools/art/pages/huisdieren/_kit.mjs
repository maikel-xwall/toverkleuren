// Gedeelde hulpjes voor het thema huisdieren.
import { circle, smooth } from '../../lib.mjs';

/** Roze wangetjes links en rechts. */
export function wangen(a, xl, xr, y, r = 30, fill = '#ff9fb5') {
  a.region('wang-links', circle(xl, y, r), { fill });
  a.region('wang-rechts', circle(xr, y, r), { fill });
}

/** Glimlach als open lijn. */
export function lach(a, cx, cy, w = 40, d = 26, lw = 10) {
  a.line(smooth([[cx - w, cy], [cx, cy + d], [cx + w, cy]], false), { open: true, w: lw });
}

/** Kattenmondje (w-vorm) onder een neusje. */
export function kattenmond(a, cx, cy, w = 34) {
  a.line(smooth([[cx, cy - 18], [cx, cy], [cx - w * 0.5, cy + 16], [cx - w, cy + 4]], false), { open: true });
  a.line(smooth([[cx, cy], [cx + w * 0.5, cy + 16], [cx + w, cy + 4]], false), { open: true });
}

/** Snorharen als open lijnen. */
export function snorharen(a, cx, cy, gap, len, w = 8) {
  for (const k of [-1, 1]) {
    for (const [dy, ey] of [[-12, -34], [12, 14]]) {
      a.line(smooth([[cx + k * gap, cy + dy], [cx + k * (gap + len * 0.5), cy + dy + (ey - dy) * 0.4], [cx + k * (gap + len), cy + ey]], false), { open: true, w });
    }
  }
}

/** Twee ogen in één deel 'ogen' (draaipunt in het midden). */
export function ogen(a, xl, xr, y, r, look = [4, 6]) {
  a.part('ogen', [(xl + xr) / 2, y], () => {
    a.eye('oog-links', xl, y, r, look);
    a.eye('oog-rechts', xr, y, r, look);
  });
}
