// Babyeenhoorn met ballonnen: de ballonnen zweven en wiegen aan hun touwtjes.
import { kop, poot, pluk, REGENBOOG, LIJF, HOEF } from './_kit.mjs';
export default function (a, h) {
  const { ellipse, circle, union, ribbon, smooth, inter, diff } = h;
  const hand = [668, 600];
  const ballon = (i, c, rx, ry, kleur) => {
    a.part('ballon-' + i, hand, () => {
      const bot = [c[0], c[1] + ry];
      a.line(smooth([bot, [(bot[0] + hand[0]) / 2 + 18, (bot[1] + hand[1]) / 2], hand], false), { open: true, w: 8 });
      a.region('ballon-' + i, union(ellipse(c[0], c[1], rx, ry), smooth([[bot[0] - 22, bot[1] + 20], [bot[0], bot[1] - 12], [bot[0] + 22, bot[1] + 20]])), { fill: kleur });
      a.shine(ellipse(c[0] - rx * 0.42, c[1] - ry * 0.4, rx * 0.16, ry * 0.24, 25));
    });
  };
  a.part('figuur', [430, 860], () => {
    a.part('staart', [245, 760], () => {
      a.region('staart-1', pluk([250, 745], 190, 150, 84, -55), { fill: REGENBOOG[4] });
      a.region('staart-2', pluk([255, 772], 160, 140, 82, -50), { fill: REGENBOOG[5] });
    });
    poot(a, 'poot-voor-ver', [500, 700], [512, 860], 74);
    a.region('lijf', union(ellipse(390, 730, 175, 125), ribbon(smooth([[450, 680], [490, 580], [520, 500]], false, 8), 150, 130)), { fill: LIJF });
    // achterbeen (zittend)
    a.region('achterbeen', union(ellipse(330, 760, 100, 82, -10), ribbon(smooth([[300, 830], [380, 850], [450, 850]], false, 6), 66, 64)), { fill: LIJF });
    a.region('hoef-achter', inter(ribbon(smooth([[300, 830], [380, 850], [450, 850]], false, 6), 66, 64), ellipse(470, 850, 60, 60)), { fill: HOEF });
    poot(a, 'poot-voor', [450, 720], [455, 875], 78);
    kop(a, {
      x: 530, y: 430, s: 1.15,
      manen: [[-60, -88, 195, 115, 100, -35], [-96, -42, 178, 125, 104, -40], [-118, 10, 162, 125, 104, -40], [-132, 60, 148, 125, 100, -40], [-138, 108, 132, 120, 92, -45]],
    });
    a.part('arm', [520, 680], () => {
      ballon(1, [740, 190], 82, 96, '#ff9fc8');
      ballon(2, [880, 300], 78, 92, '#9fd8ff');
      ballon(3, [860, 495], 72, 86, '#fff08a');
      poot(a, 'poot-zwaai', [520, 690], hand, 74);
    });
  });
}
