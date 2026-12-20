// T-rex: klein rond baby-rexje met piepkleine armpjes en een grote lach. Hij stuitert en brult.
import { zon, wolkVorm, palm, varen, grond, steenVorm, kopVorm, gezicht, poot, plaatVorm, staartVorm, vlekken, GROEN, DONKERGROEN, BUIK } from './_kit.mjs';
export default function (a, h) {
  const { circle, ellipse, union, inter, capsule } = h;
  zon(a, 150, 140, 58);
  a.part('wolk', [800, 150], () => a.region('wolk', wolkVorm(800, 160, 110), { fill: '#e6f6ff' }));
  palm(a, 'palm', 120, 840, 400, 40, 0.9);
  grond(a, 'grond', 835);
  varen(a, 'varen', 880, 880, 0.75);
  a.region('steen', steenVorm(700, 900, 70, 45), { fill: '#c9c2d6' });
  const K = '#7fd38a', D = '#56b46a';
  a.part('figuur', [470, 830], () => {
    a.part('staart', [340, 640], () => {
      a.region('staart', staartVorm([[360, 630], [250, 690], [150, 700], [80, 650]], 150, 40), { fill: K });
      a.region('staart-plaat', plaatVorm(200, 670, 64, 60, -80), { fill: '#ffb35c' });
    });
    // rugplaatjes
    [[478, 372, -35], [405, 420, -50], [345, 490, -62], [308, 570, -78]].forEach(([x, y, r], i) =>
      a.region('plaat-' + (i + 1), plaatVorm(x, y, 80, 78, r), { fill: '#ffb35c' }));
    poot(a, 'poot-achter', [400, 690], [385, 790], 92, D);
    const lijf = union(ellipse(455, 600, 165, 165), ellipse(530, 470, 110, 135, 25));
    a.region('lijf', lijf, { fill: K });
    a.region('buik', inter(lijf, ellipse(560, 610, 105, 160, -18)), { fill: BUIK });
    for (const y of [560, 620, 680]) a.line(h.smooth([[480, y + 10], [540, y + 22], [610, y + 4]], false), { open: true, w: 8 });
    vlekken(a, 'vlek', lijf, [[380, 610, 36, 30], [430, 520, 30, 26], [330, 640, 26, 22]], D);
    poot(a, 'poot-voor', [520, 700], [530, 795], 100, K);
    a.part('arm-achter', [575, 520], () => a.region('arm-achter', capsule([575, 520], [625, 560], 44, 38), { fill: D }));
    a.part('kop', [560, 430], () => {
      a.region('kop', kopVorm(620, 320, 125), { fill: K });
      gezicht(a, 620, 320, 125, { mond: 'open', oogPart: 'oog' });
    });
    a.part('arm', [610, 530], () => a.region('arm', capsule([612, 532], [662, 560], 50, 46), { fill: K }));
  });
}
