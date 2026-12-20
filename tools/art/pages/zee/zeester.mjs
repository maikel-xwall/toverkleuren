// Zeester en schelpen: zeester draait, schelp gaat open met een parel.
import { starShape } from './_kit.mjs';
export default function (a, h) {
  const { ellipse, circle, smooth, inter, union } = h;
  a.region('zand', smooth([[40, 820], [250, 780], [500, 800], [750, 770], [960, 800], [960, 960], [40, 960]], true, 6), { fill: '#ffe3a3' });
  a.part('schelpje', [800, 330], () => {
    a.region('schelpje', union(inter(circle(800, 330, 110), h.rect(680, 200, 240, 135)), h.roundRect(760, 320, 80, 50, 18)), { fill: '#ffb3d1' });
    for (const x of [730, 800, 870]) a.line([[800, 335], [x, 240 + Math.abs(x - 800) * 0.6]], { open: true, w: 9 });
  });
  // schelp met parel
  a.part('schelp', [720, 700], () => {
    a.region('schelp-onder', inter(ellipse(720, 690, 180, 120), h.rect(500, 690, 440, 200)), { fill: '#ffd6a5' });
    a.region('parel', circle(720, 665, 50), { fill: '#ffffff' });
    a.part('schelp-boven', [570, 690], () => {
      const top = union(inter(ellipse(720, 690, 180, 150), h.rect(500, 520, 440, 172)));
      a.region('schelp-boven', top, { fill: '#ffc38a' });
      a.line(smooth([[620, 680], [660, 590]], false), { open: true, w: 9 });
      a.line(smooth([[720, 680], [720, 560]], false), { open: true, w: 9 });
      a.line(smooth([[820, 680], [780, 590]], false), { open: true, w: 9 });
    });
  });
  a.part('zeester', [330, 480], () => {
    a.region('zeester', starShape(330, 480, 260, 115), { fill: '#ff8a3d' });
    [0, 1, 2, 3, 4].forEach(i => {
      const ang = (-90 + i * 72) * Math.PI / 180;
      a.region('stip-' + (i + 1), circle(330 + Math.cos(ang) * 175, 480 + Math.sin(ang) * 175, 30), { fill: '#ffd23f' });
    });
    a.region('wang-links', circle(270, 520, 24), { fill: '#ff9fb5' });
    a.region('wang-rechts', circle(390, 520, 24), { fill: '#ff9fb5' });
    a.part('ogen', [330, 460], () => {
      a.eye('oog-links', 290, 460, 32, [3, 4]);
      a.eye('oog-rechts', 370, 460, 32, [3, 4]);
    });
    a.line(smooth([[305, 525], [330, 545], [355, 525]], false), { open: true });
  });
}
