// Mama-dino buigt haar lange nek naar haar baby. Hartjes!
import { zon, wolkVorm, varen, grond, palm, bloem, kopVorm, gezicht, poot, staartVorm, plaatVorm, vlekken, hartVorm, BUIK } from './_kit.mjs';
export default function (a, h) {
  const { circle, ellipse, union, inter, smooth, ribbon, capsule } = h;
  zon(a, 860, 120, 52);
  a.part('wolk', [150, 120], () => a.region('wolk', wolkVorm(150, 130, 90), { fill: '#e6f6ff' }));
  grond(a, 'grond', 830);
  bloem(a, 'bloem', 80, 870, 36, '#ff8cc6');
  varen(a, 'varen', 920, 880, 0.7);
  [[840, 390, 46, 12], [600, 220, 38, -10], [760, 230, 30, 8]].forEach(([x, y, s, r], i) =>
    a.part('hart-' + (i + 1), [x, y], () => a.region('hart-' + (i + 1), hartVorm(x, y, s, r), { fill: '#ff6f91' })));
  const M = '#8cc8ff', MD = '#5f9fe0', B = '#ffb3d9', BD = '#ff8cc6';
  a.part('mama', [330, 820], () => {
    a.region('mama-staart', staartVorm([[180, 610], [100, 650], [60, 720], [80, 780]], 120, 34), { fill: M });
    poot(a, 'mama-poot-achter-2', [210, 680], [210, 790], 84, MD);
    poot(a, 'mama-poot-voor-2', [420, 690], [430, 795], 84, MD);
    a.part('mama-nek', [430, 560], () => {
      a.region('mama-nek', ribbon(smooth([[400, 580], [470, 420], [560, 340], [620, 360]], false), 140, 90), { fill: M });
      a.region('mama-kop', kopVorm(640, 420, 100), { fill: M });
      gezicht(a, 640, 420, 100, { oogPart: 'mama-oog', p: 'mama-', look: [6, 6] });
    });
    const lijf = ellipse(320, 620, 200, 140);
    a.region('mama-lijf', lijf, { fill: M });
    a.region('mama-buik', inter(lijf, ellipse(330, 725, 165, 62)), { fill: BUIK });
    vlekken(a, 'mama-vlek', lijf, [[240, 550, 36, 28], [340, 525, 28, 22], [190, 630, 28, 24]], MD);
    poot(a, 'mama-poot-achter', [250, 700], [245, 815], 92, M);
    poot(a, 'mama-poot-voor', [450, 700], [465, 815], 92, M);
  });
  a.part('baby', [720, 830], () => {
    a.region('baby-staart', staartVorm([[790, 720], [860, 750], [900, 720]], 70, 26), { fill: B });
    [[770, 620, 25], [810, 660, 50]].forEach(([x, y, r], i) => a.region('baby-plaat-' + (i + 1), plaatVorm(x, y, 52, 50, r), { fill: '#ffd23f' }));
    poot(a, 'baby-poot-2', [760, 760], [765, 810], 60, BD, -1);
    a.region('baby-lijf', ellipse(735, 720, 85, 90), { fill: B });
    a.region('baby-buik', inter(ellipse(735, 720, 85, 90), ellipse(700, 740, 50, 70)), { fill: BUIK });
    poot(a, 'baby-poot', [710, 770], [700, 815], 64, B, -1);
    a.part('baby-kop', [720, 640], () => {
      a.region('baby-kop', kopVorm(745, 580, 80, -1), { fill: B });
      gezicht(a, 745, 580, 80, { dir: -1, oogPart: 'baby-oog', p: 'baby-', mond: 'open', look: [-5, -4] });
    });
  });
}
