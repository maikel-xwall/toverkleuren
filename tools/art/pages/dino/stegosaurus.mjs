// Stegosaurus: grote platen op zijn rug en stekels op zijn staart.
import { zon, wolkVorm, varen, grond, palm, kopVorm, gezicht, poot, staartVorm, plaatVorm, vlekken, BUIK } from './_kit.mjs';
export default function (a, h) {
  const { circle, ellipse, union, inter, smooth } = h;
  zon(a, 140, 130, 55);
  a.part('wolk', [560, 120], () => a.region('wolk', wolkVorm(560, 130, 95), { fill: '#e6f6ff' }));
  palm(a, 'palm', 880, 840, 430, -40, 0.85);
  grond(a, 'grond', 830);
  varen(a, 'varen', 90, 890, 0.65);
  const K = '#9be07a', D = '#6cc35a', P = ['#ff8fa3', '#ffb35c', '#ffd23f', '#ffb35c', '#ff8fa3'];
  a.part('figuur', [450, 830], () => {
    a.part('staart', [240, 640], () => {
      [[118, 680, -40], [92, 725, -85]].forEach(([x, y, r], i) => a.region('stekel-' + (i + 1), plaatVorm(x, y, 50, 95, r), { fill: '#fff6e0' }));
      a.region('staart', staartVorm([[270, 630], [170, 650], [95, 690], [80, 740]], 120, 40), { fill: K });
    });
    // rugplaten (elk een eigen vlak)
    [[260, 520, -38, 100], [345, 460, -15, 120], [440, 445, 5, 125], [530, 475, 25, 110], [600, 530, 45, 88]].forEach(([x, y, r, s], i) =>
      a.region('plaat-' + (i + 1), plaatVorm(x, y, s * 1.05, s * 1.25, r), { fill: P[i] }));
    poot(a, 'poot-achter-2', [280, 700], [280, 800], 84, D);
    poot(a, 'poot-voor-2', [530, 700], [540, 800], 80, D);
    const lijf = union(ellipse(420, 620, 230, 150, -6));
    a.region('lijf', lijf, { fill: K });
    a.region('buik', inter(lijf, ellipse(430, 740, 190, 70)), { fill: BUIK });
    vlekken(a, 'vlek', lijf, [[330, 570, 34, 28], [440, 540, 30, 26], [540, 590, 28, 24]], D);
    poot(a, 'poot-achter', [320, 710], [315, 815], 94, K);
    poot(a, 'poot-voor', [560, 710], [575, 815], 90, K);
    a.part('kop', [620, 640], () => {
      a.region('nek', ellipse(640, 640, 80, 70, -20), { fill: K });
      a.region('kop', kopVorm(725, 610, 92), { fill: K });
      gezicht(a, 725, 610, 92, { oogPart: 'oog' });
    });
  });
}
