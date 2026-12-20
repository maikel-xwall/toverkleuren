// Slapende dino: opgekruld onder een blad-dekentje, onder de maan en de sterren.
import { wolkVorm, varen, grond, kopVorm, gezicht, plaatVorm, staartVorm, vlekken, bladVorm, sterVorm, BUIK } from './_kit.mjs';
export default function (a, h) {
  const { circle, ellipse, union, inter, diff, smooth, capsule } = h;
  a.part('maan', [180, 170], () => a.region('maan', diff(circle(180, 170, 95), circle(230, 130, 85)), { fill: '#fff07a' }));
  [[420, 110, 44], [620, 180, 38], [830, 100, 44], [900, 300, 36], [330, 300, 36]].forEach(([x, y, r], i) =>
    a.part('ster-' + (i + 1), [x, y], () => a.region('ster-' + (i + 1), sterVorm(x, y, r, r * 0.5), { fill: '#ffd23f' })));
  a.part('wolk', [650, 330], () => a.region('wolk', wolkVorm(660, 340, 80), { fill: '#d9d2f5' }));
  grond(a, 'grond', 820, '#9fd98a');
  varen(a, 'varen', 90, 880, 0.75);
  varen(a, 'varen-2', 920, 870, 0.65, '#5fc45a');
  const K = '#c79bff', D = '#a77be8';
  a.part('figuur', [500, 800], () => {
    [[310, 560, -40], [395, 515, -12], [490, 510, 12], [575, 545, 38]].forEach(([x, y, r], i) =>
      a.region('plaat-' + (i + 1), plaatVorm(x, y, 76, 72, r), { fill: '#ffb35c' }));
    const lijf = ellipse(450, 690, 220, 150);
    a.region('lijf', lijf, { fill: K });
    vlekken(a, 'vlek', lijf, [[330, 640, 34, 28], [420, 600, 28, 24]], D);
    a.region('dekentje', union(bladVorm(470, 720, 200, 95, -8), ellipse(470, 720, 150, 70, -8)), { fill: '#8fd66f' });
    a.line(smooth([[300, 750], [470, 720], [640, 690]], false), { open: true, w: 8 });
    a.region('staart', staartVorm([[260, 730], [250, 820], [380, 850], [520, 835]], 100, 34), { fill: K });
    a.part('kop', [640, 720], () => {
      a.region('kop', kopVorm(720, 690, 105), { fill: K });
      gezicht(a, 720, 690, 105, { mond: 'lach', look: [0, 0], p: '' , ...{ mond: 'slaap' } });
      a.line(smooth([[720 + 0.6 * 105, 690 + 0.6 * 105], [720 + 0.95 * 105, 690 + 0.68 * 105], [720 + 1.25 * 105, 690 + 0.52 * 105]], false, 10), { open: true });
    });
    a.region('pootje', union(capsule([640, 790], [720, 815], 56, 52), ellipse(735, 815, 40, 30)), { fill: K });
  });
}
