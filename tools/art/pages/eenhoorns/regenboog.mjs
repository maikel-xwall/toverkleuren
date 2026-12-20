// Regenboog met wolkjes: de wolkjes met gezichtjes stuiteren en lachen.
import { wolk, ster, REGENBOOG, WANG } from './_kit.mjs';
export default function (a, h) {
  const { circle, inter, diff, rect, ellipse } = h;
  const wolkje = (id, cx, cy, w, hh, kleur) => {
    a.part(id, [cx, cy + hh * 0.5], () => {
      a.region(id, wolk(cx, cy, w, hh), { fill: kleur });
      const k = w / 300;
      a.region(id + '-wang-links', circle(cx - 82 * k, cy + 38 * k, 24 * k), { fill: WANG });
      a.region(id + '-wang-rechts', circle(cx + 82 * k, cy + 38 * k, 24 * k), { fill: WANG });
      a.part(id + '-ogen', [cx, cy], () => {
        a.eye(id + '-oog-links', cx - 48 * k, cy, 25 * k, [2, 3]);
        a.eye(id + '-oog-rechts', cx + 48 * k, cy, 25 * k, [2, 3]);
      });
      a.part(id + '-mond', [cx, cy + 34 * k], () => {
        const m = inter(ellipse(cx, cy + 34 * k, 30 * k, 34 * k), rect(cx - 50, cy + 34 * k, 100, 60));
        a.ink(m);
        a.shine(inter(ellipse(cx, cy + 62 * k, 16 * k, 9 * k), ellipse(cx, cy + 34 * k, 30 * k, 34 * k)));
      });
    });
  };
  a.part('sterren', [500, 220], () => {
    a.part('ster-links', [150, 230], () => a.region('ster-links', ster(150, 230, 62, 32, -10), { fill: '#fff08a' }));
    a.part('ster-rechts', [850, 230], () => a.region('ster-rechts', ster(850, 230, 62, 32, 10), { fill: '#fff08a' }));
  });
  a.part('figuur', [500, 760], () => {
    const C = [500, 770], R = [425, 368, 311, 254, 197, 140];
    for (let i = 0; i < 5; i++) {
      a.region('boog-' + (i + 1), inter(diff(circle(C[0], C[1], R[i], 200), circle(C[0], C[1], R[i + 1], 200)), rect(0, 0, 1000, C[1])), { fill: REGENBOOG[[0, 1, 2, 3, 4][i]] });
    }
    wolkje('wolk-links', 215, 750, 340, 195, '#ffffff');
    wolkje('wolk-rechts', 785, 750, 340, 195, '#ffffff');
  });
  wolkje('wolkje', 500, 175, 270, 155, '#e6f4ff');
}
