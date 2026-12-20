// Brandweerauto: ladder op het dak, slanghaspel, zwaailicht dat knippert. Rijdt en spuit druppels.
import { wiel, ogen, lach, zon, wolk, weg, rr4 } from './_kit.mjs';
export default function (a, h) {
  const { ellipse, circle, smooth, union, diff, inter, roundRect, rect, poly, capsule } = h;
  zon(a, 120, 120, 58);
  wolk(a, 'wolk', 560, 115, 95);
  weg(a, 830);
  wolk(a, 'wolk-2', 850, 170, 70);
  a.part('figuur', [520, 800], () => {
    // ladder op het dak (kantelt een beetje)
    a.part('ladder', [600, 400], () => {
      a.region('ladder-steun', union(roundRect(560, 360, 70, 60, 16), rect(575, 400, 40, 40)), { fill: '#9a94a8' });
      const L = roundRect(130, 300, 520, 80, 22);
      const gaten = [];
      for (let i = 0; i < 6; i++) gaten.push(roundRect(160 + i * 80, 322, 52, 36, 8));
      a.region('ladder', rotate(diff(L, ...gaten), -4), { fill: '#d9d4e6' });
    });
    function rotate(s, d) { return h.rotate(s, d, 600, 400); }
    // opbouw
    a.region('opbouw', rr4(110, 410, 560, 330, [36, 0, 0, 30]), { fill: '#ff4d4d' });
    a.region('luik-1', roundRect(150, 450, 150, 180, 20), { fill: '#ffb0a6' });
    a.region('luik-2', roundRect(330, 450, 150, 180, 20), { fill: '#ffb0a6' });
    for (const x of [150, 330]) for (const y of [495, 540, 585]) a.line([[x + 16, y], [x + 134, y]], { open: true, w: 8 });
    // slanghaspel met slang
    a.region('haspel', circle(575, 540, 66), { fill: '#ffd23f' });
    a.region('haspel-midden', circle(575, 540, 28), { fill: '#9a94a8' });
    a.line(circle(575, 540, 47), { w: 8 });
    // cabine
    a.region('cabine', rr4(660, 330, 270, 410, [70, 90, 24, 0]), { fill: '#ff4d4d' });
    a.region('raam', rr4(700, 370, 190, 160, [40, 60, 16, 16]), { fill: '#bfe9ff' });
    a.region('streep', rect(110, 650, 820, 46), { fill: '#ffffff' });
    a.region('bumper', roundRect(880, 690, 90, 60, 22), { fill: '#9a94a8' });
    a.region('koplamp', ellipse(915, 610, 34, 30), { fill: '#fff59e' });
    a.region('achterlicht', roundRect(80, 470, 44, 70, 14), { fill: '#ffb03c' });
    // zwaailicht
    a.part('zwaailicht', [790, 320], () => {
      a.region('zwaailicht-voet', roundRect(722, 296, 136, 40, 16), { fill: '#9a94a8' });
      a.region('zwaailicht', union(ellipse(790, 292, 56, 58), rect(734, 270, 112, 30)), { fill: '#5fb6ff' });
    });
    // spuitmond (slang komt van de haspel)
    a.part('spuit', [660, 560], () => {
      a.region('slang', h.ribbon(smooth([[590, 590], [600, 670], [650, 705], [705, 690], [722, 650]], false), 34), { fill: '#ffe07a' });
      a.region('spuitmond', roundRect(700, 590, 44, 70, 14), { fill: '#ffd23f' });
    });
    ogen(a, [760, 455], [842, 455], 38, [6, 2]);
    lach(a, [[770, 590], [810, 615], [855, 590]]);
    wiel(a, 'wiel-achter', 270, 760, 105);
    wiel(a, 'wiel-voor', 780, 760, 105);
  });
}
