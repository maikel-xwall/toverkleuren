// Pony: hinnikt (kop omhoog, noten) en galoppeert op de plaats.
import { oog, lach } from './_kit.mjs';
export default function (a, h) {
  const { ellipse, circle, smooth, union, inter, ribbon, rect } = h;
  a.part('figuur', [440, 620], () => {
    a.part('staart', [235, 480], () => a.region('staart', ribbon(smooth([[245, 480], [180, 510], [150, 590], [160, 690], [135, 750]], false), 78, 50), { fill: '#b36ad6' }));
    [[265, 'been-1'], [345, 'been-2'], [520, 'been-3'], [600, 'been-4']].forEach(([x, id], i) => {
      a.part(id, [x, 600], () => {
        const leg = ribbon([[x, 590], [x, 650], [x, 720], [x, 800]], 66);
        a.region(id, leg, { fill: '#ffd9a8' });
        a.region('hoef-' + (i + 1), inter(leg, rect(x - 40, 780, 80, 60)), { fill: '#8a6a5a' });
      });
    });
    a.region('lijf', ellipse(435, 545, 230, 140), { fill: '#ffd9a8' });
    a.region('vlek', inter(ellipse(435, 545, 230, 140), ellipse(300, 520, 85, 70)), { fill: '#ffffff' });
    a.part('kop', [595, 480], () => {
      a.region('nek', ribbon(smooth([[590, 500], [630, 400], [675, 330]], false), 150, 130), { fill: '#ffd9a8' });
      a.region('manen', ribbon(smooth([[680, 205], [610, 245], [570, 320], [545, 410], [545, 480]], false), 80, 64), { fill: '#b36ad6' });
      a.part('oor', [690, 230], () => a.region('oor', smooth([[660, 240], [675, 150], [720, 215]]), { fill: '#ffd9a8' }));
      a.region('kop', ellipse(725, 300, 105, 90, 18), { fill: '#ffd9a8' });
      a.region('snuit', ellipse(800, 365, 72, 58, 18), { fill: '#ffe9d1' });
      a.ink(ellipse(830, 360, 10, 15, 18));
      a.region('kuif', union(circle(720, 215, 36), circle(765, 225, 30)), { fill: '#b36ad6' });
      oog(a, 'oog', [740, 290], 36, [6, 4]);
      a.region('wang', circle(745, 355, 22), { fill: '#ff9fb5' });
      lach(a, [[790, 400], [815, 412], [840, 398]]);
    });
  });
}
