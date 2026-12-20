// Triceratops: drie hoorns en een grote kraag. Tel je mee? Een, twee, drie!
import { zon, wolkVorm, varen, grond, bloem, kopVorm, gezicht, poot, staartVorm, vlekken, steenVorm, BUIK } from './_kit.mjs';
export default function (a, h) {
  const { circle, ellipse, union, inter, diff, smooth } = h;
  zon(a, 860, 130, 55);
  a.part('wolk', [180, 140], () => a.region('wolk', wolkVorm(180, 150, 100), { fill: '#e6f6ff' }));
  grond(a, 'grond', 830);
  varen(a, 'varen', 905, 880, 0.7);
  bloem(a, 'bloem', 110, 870, 38, '#ffd23f');
  a.region('steen', steenVorm(560, 905, 60, 40), { fill: '#c9c2d6' });
  const K = '#ffb35c', D = '#f08a3c';
  const hoorn = (bx, by, tx, ty, w) => {
    const dx = tx - bx, dy = ty - by, l = Math.hypot(dx, dy), nx = -dy / l, ny = dx / l;
    return smooth([[bx + nx * w / 2, by + ny * w / 2], [bx + dx * 0.55 + nx * w * 0.28, by + dy * 0.55 + ny * w * 0.28], [tx, ty],
      [bx + dx * 0.55 - nx * w * 0.28, by + dy * 0.55 - ny * w * 0.28], [bx - nx * w / 2, by - ny * w / 2], [bx - dx * 0.1, by - dy * 0.1]], true, 8);
  };
  a.part('figuur', [430, 830], () => {
    a.part('staart', [230, 640], () => a.region('staart', staartVorm([[250, 630], [150, 660], [85, 720]], 110, 34), { fill: K }));
    poot(a, 'poot-achter-2', [270, 690], [270, 795], 84, D);
    poot(a, 'poot-voor-2', [500, 700], [505, 800], 84, D);
    const lijf = ellipse(390, 630, 190, 135);
    a.region('lijf', lijf, { fill: K });
    a.region('buik', inter(lijf, ellipse(400, 735, 160, 62)), { fill: BUIK });
    vlekken(a, 'vlek', lijf, [[300, 560, 36, 28], [390, 540, 28, 22], [240, 640, 28, 24]], D);
    poot(a, 'poot-achter', [310, 710], [305, 815], 92, K);
    a.part('kop', [560, 620], () => {
      // kraag met golfrand
      const rand = union(...Array.from({ length: 9 }, (_, i) => { const an = (-200 + i * 22) * Math.PI / 180; return circle(600 + Math.cos(an) * 150, 470 + Math.sin(an) * 150, 44); }), circle(600, 470, 158));
      a.region('kraag', rand, { fill: '#b98cff' });
      a.region('kraag-binnen', circle(600, 470, 105), { fill: '#e0ccff' });
      [[540, 410], [600, 385], [660, 410]].forEach(([x, y], i) => a.region('kraagvlek-' + (i + 1), circle(x, y, 22), { fill: '#b98cff' }));
      a.region('kop', kopVorm(680, 540, 118), { fill: K });
      gezicht(a, 680, 540, 118, { oogPart: 'oog', look: [7, 4] });
      a.region('hoorn-1', hoorn(650, 450, 690, 330, 52), { fill: '#fff6e0' });
      a.region('hoorn-2', hoorn(715, 462, 790, 355, 52), { fill: '#fff6e0' });
      a.region('hoorn-3', hoorn(815, 520, 845, 445, 46), { fill: '#fff6e0' });
    });
    poot(a, 'poot-voor', [540, 715], [550, 815], 92, K);
  });
}
