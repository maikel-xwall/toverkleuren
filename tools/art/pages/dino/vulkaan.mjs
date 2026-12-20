// Dino bij een vriendelijke vulkaan die zachte rookwolkjes blaast.
import { wolkVorm, palm, varen, grond, kopVorm, gezicht, poot, plaatVorm, staartVorm, vlekken, steenVorm, BUIK } from './_kit.mjs';
export default function (a, h) {
  const { circle, ellipse, union, inter, smooth, capsule } = h;
  // vulkaan
  const berg = h.move(smooth([[380, 830], [520, 520], [580, 350], [620, 330], [780, 330], [820, 350], [880, 520], [990, 830]], true, 8), 50, 0);
  a.part('rook', [750, 300], () => {
    a.region('rook-1', wolkVorm(750, 250, 90), { fill: '#eeeaf4' });
    a.region('rook-2', wolkVorm(820, 135, 70), { fill: '#eeeaf4' });
    a.region('rook-3', wolkVorm(895, 58, 50), { fill: '#eeeaf4' });
  });
  a.region('vulkaan', berg, { fill: '#c9a27e' });
  a.region('lava', inter(berg, h.move(smooth([[540, 420], [600, 310], [800, 310], [860, 420], [820, 450], [790, 410], [760, 480], [720, 420], [680, 470], [640, 415], [590, 450]]), 50, 0)), { fill: '#ff8a3c' });
  a.region('vulkaan-steen', inter(berg, ellipse(860, 660, 60, 40)), { fill: '#a98260' });
  a.region('vulkaan-steen-2', inter(berg, ellipse(700, 560, 46, 32)), { fill: '#a98260' });
  palm(a, 'palm', 110, 840, 380, 40, 0.85);
  grond(a, 'grond', 830);
  varen(a, 'varen', 900, 885, 0.7);
  a.region('steen', steenVorm(640, 900, 60, 40), { fill: '#c9c2d6' });
  const K = '#ffd23f', D = '#f5b324';
  a.part('figuur', [400, 830], () => {
    a.part('staart', [300, 650], () => a.region('staart', staartVorm([[320, 640], [220, 690], [150, 700], [110, 660]], 120, 36), { fill: K }));
    poot(a, 'poot-achter', [350, 700], [340, 795], 86, D);
    const lijf = union(ellipse(400, 610, 140, 150), ellipse(450, 500, 95, 110, 20));
    a.region('lijf', lijf, { fill: K });
    a.region('buik', inter(lijf, ellipse(480, 620, 85, 130, -15)), { fill: BUIK });
    vlekken(a, 'vlek', lijf, [[330, 580, 32, 26], [380, 510, 26, 22]], D);
    poot(a, 'poot-voor', [450, 700], [460, 800], 94, K);
    a.part('kop', [470, 430], () => {
      a.region('kam', smooth([[480, 250], [400, 175], [330, 150], [300, 175], [360, 230], [440, 300]]), { fill: '#ff8fa3' });
      a.region('kop', kopVorm(520, 310, 110), { fill: K });
      gezicht(a, 520, 310, 110, { oogPart: 'oog' });
    });
    a.part('arm', [500, 520], () => a.region('arm', union(capsule([500, 520], [575, 455], 48, 44), ellipse(590, 432, 32, 38, 30)), { fill: K }));
  });
}
