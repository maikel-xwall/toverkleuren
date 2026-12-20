// Mila in de bergen: ze zwaait, de wolkjes zweven en haar lantaarntje wiebelt.
import { mila, wolkVorm, bloemVorm, vogel } from './_kit.mjs';
export default function (a, h) {
  const { ellipse, circle, smooth, union, inter, poly, roundRect, capsule } = h;
  const cx = 500, cy = 478, r = 135;
  const P = (x, y) => [cx + x * r, cy + y * r];
  a.part('zon', [500, 150], () => a.region('zon', circle(500, 150, 62), { fill: '#ffe45c' }));
  // bergen
  const bergL = smooth([[15, 640], [120, 420], [250, 205], [290, 190], [420, 400], [560, 640]], true, 6);
  const bergR = smooth([[420, 640], [600, 400], [740, 170], [780, 160], [900, 380], [985, 640]], true, 6);
  a.region('berg-links', bergL, { fill: '#b8a4ff' });
  a.region('berg-rechts', bergR, { fill: '#9fc4ff' });
  a.region('sneeuw', union(inter(bergL, smooth([[150, 330], [210, 360], [250, 330], [300, 370], [360, 330], [380, 100], [150, 100]], true, 6)),
    inter(bergR, smooth([[640, 300], [700, 330], [750, 300], [800, 340], [860, 300], [870, 80], [640, 80]], true, 6))), { fill: '#ffffff' });
  a.part('wolken', [500, 250], () => {
    a.region('wolk-links', wolkVorm(150, 130, 85), { fill: '#ffffff' });
    a.region('wolk-rechts', wolkVorm(880, 250, 75), { fill: '#ffffff' });
  });
  vogel(a, 380, 260, 22); vogel(a, 600, 240, 18);
  // wei
  a.region('wei', smooth([[15, 640], [250, 590], [500, 615], [750, 585], [985, 630], [985, 975], [15, 975]], true, 8), { fill: '#a6eb8c' });
  // dennenbomen
  for (const [id, x, y, s] of [['boom-links', 120, 760, 1], ['boom-rechts', 880, 760, 1.05]]) {
    a.region(id + '-stam', roundRect(x - 18 * s, y + 70 * s, 36 * s, 70 * s, 10), { fill: '#c98b5a' });
    a.region(id, union(poly([[x, y - 210 * s], [x + 70 * s, y - 90 * s], [x - 70 * s, y - 90 * s]]), poly([[x, y - 150 * s], [x + 95 * s, y + 10 * s], [x - 95 * s, y + 10 * s]]),
      poly([[x, y - 80 * s], [x + 115 * s, y + 85 * s], [x - 115 * s, y + 85 * s]])).map(pg => pg.map(ring => smooth(ring.slice(0, -1), true, 3))), { fill: '#5cc46a' });
  }
  a.region('bloem-wei', bloemVorm(300, 930, 48), { fill: '#ff8cc6' });
  a.line(circle(300, 930, 14), { w: 8 });
  a.region('bloem-wei-2', bloemVorm(720, 935, 44), { fill: '#fff07a' });
  a.line(circle(720, 935, 13), { w: 8 });
  a.part('figuur', [500, 880], () => {
    mila(a, {
      cx, cy, r, shirt: '#7fd3ff', broek: '#ffb03c', hartjes: false,
      armL: {
        hand: P(-0.86, 1.72), armband: true,
        inHand: () => a.part('lantaarn', P(-0.86, 1.72), () => {
          const [hx, hy] = P(-0.86, 1.72);
          a.line(smooth([[hx - 22, hy + 70], [hx, hy - 8], [hx + 22, hy + 70]], false), { open: true, w: 8 });
          a.region('lantaarn-glas', roundRect(hx - 40, hy + 82, 80, 92, 14), { fill: '#fff07a' });
          a.line(smooth([[hx, hy + 150], [hx - 13, hy + 128], [hx, hy + 104], [hx + 13, hy + 128]], true, 4), { w: 8 });
          a.region('lantaarn', union(smooth([[hx - 50, hy + 90], [hx + 50, hy + 90], [hx + 30, hy + 62], [hx - 30, hy + 62]], true, 3), roundRect(hx - 52, hy + 166, 104, 26, 10)), { fill: '#ff6fae' });
        }),
      },
      armR: { hand: P(1.12, 0.42), part: 'arm-zwaai' },
    });
  });
}
