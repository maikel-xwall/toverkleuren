// Langnek: een brachiosaurus-baby die met zijn lange nek blaadjes uit een hoge boom eet.
import { zon, wolkVorm, varen, grond, bloem, kopVorm, gezicht, poot, staartVorm, vlekken, bladVorm, BUIK } from './_kit.mjs';
export default function (a, h) {
  const { circle, ellipse, union, inter, ribbon, smooth } = h;
  zon(a, 130, 130, 55);
  a.part('wolk', [390, 120], () => a.region('wolk', wolkVorm(390, 130, 95), { fill: '#e6f6ff' }));
  // boom
  a.region('boom-stam', union(ribbon(smooth([[870, 850], [868, 600], [865, 330]], false), 88, 70), ellipse(870, 845, 78, 26)), { fill: '#c98a4b' });
  a.line(smooth([[855, 520], [878, 545], [885, 590]], false), { open: true, w: 8 });
  const kroon = union(circle(870, 235, 95), circle(810, 300, 66), circle(925, 305, 60), circle(805, 175, 62), circle(915, 155, 60));
  a.region('boom-kroon', kroon, { fill: '#5fc45a' });
  a.region('boom-blad-1', inter(kroon, circle(915, 270, 45)), { fill: '#8fd66f' });
  a.region('boom-blad-2', inter(kroon, circle(815, 165, 42)), { fill: '#8fd66f' });
  grond(a, 'grond', 840);
  varen(a, 'varen', 85, 900, 0.7);
  bloem(a, 'bloem', 640, 880, 40, '#ff8cc6');
  const K = '#8cc8ff', D = '#5f9fe0';
  a.part('figuur', [400, 840], () => {
    a.part('staart', [210, 610], () => a.region('staart', staartVorm([[230, 600], [130, 640], [70, 720], [95, 790]], 130, 36), { fill: K }));
    poot(a, 'poot-achter-2', [250, 680], [250, 800], 82, D);
    poot(a, 'poot-voor-2', [470, 690], [480, 805], 82, D);
    // nek met kop (beweegt)
    a.part('nek', [500, 560], () => {
      const nek = ribbon(smooth([[470, 580], [560, 430], [610, 300], [630, 240]], false), 150, 88);
      a.region('nek', nek, { fill: K });
      vlekken(a, 'nekvlek', nek, [[560, 420, 26, 22], [600, 330, 22, 20]], D);
      a.region('kop', union(kopVorm(650, 215, 88), circle(625, 140, 46)), { fill: K });
      a.region('blaadje', bladVorm(790, 265, 46, 26, 30), { fill: '#8fd66f' });
      a.line([[760, 248], [822, 284]], { open: true, w: 8 });
      gezicht(a, 650, 215, 88, { oogPart: 'oog' });
    });
    const lijf = ellipse(380, 620, 215, 150);
    a.region('lijf', lijf, { fill: K });
    a.region('buik', inter(lijf, ellipse(390, 730, 175, 70)), { fill: BUIK });
    vlekken(a, 'vlek', lijf, [[300, 540, 40, 30], [400, 520, 30, 24], [230, 620, 30, 26]], D);
    poot(a, 'poot-achter', [300, 700], [295, 820], 92, K);
    poot(a, 'poot-voor', [520, 700], [535, 820], 92, K);
  });
}
