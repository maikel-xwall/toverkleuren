// Mila zwaait: grote lach, ronde bril, strikje en bloemetjes op haar broekje.
import { mila, bloemVorm, wolkVorm, zon, vlinder, vogel } from './_kit.mjs';
export default function (a, h) {
  const { circle, smooth } = h;
  const cx = 500, cy = 300, r = 172;
  const P = (x, y) => [cx + x * r, cy + y * r];
  zon(a, 130, 130, 58);
  a.part('wolk', [850, 140], () => a.region('wolk', wolkVorm(850, 150, 105), { fill: '#e6f6ff' }));
  vogel(a, 90, 330, 26); vogel(a, 170, 290, 20);
  a.part('vlinder', [850, 430], () => vlinder(a, 'vlinder', 850, 430, 58, '#c79bff'));
  // grasveldje en bloemen
  a.region('gras', smooth([[40, 830], [250, 785], [500, 800], [750, 785], [960, 830], [970, 925], [500, 965], [30, 925]]), { fill: '#a6eb8c' });
  for (const [id, x, y, k] of [['bloem-gras-links', 140, 790, '#ff8cc6'], ['bloem-gras-rechts', 860, 795, '#ffd23f']]) {
    a.line([[x, y + 30], [x, y + 95]], { open: true, w: 10 });
    a.region(id, bloemVorm(x, y, 64), { fill: k });
    a.line(circle(x, y, 18), { w: 9 });
  }
  a.part('figuur', [500, 790], () => {
    mila(a, {
      cx, cy, r,
      armL: { hand: P(-0.82, 1.78), armband: true },
      armR: { hand: P(1.12, 0.42), part: 'arm-zwaai' },
    });
  });
}
