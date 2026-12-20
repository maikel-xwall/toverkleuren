// Tijger: staart zwaait en hij knipoogt.
import { cheeks } from './_kit.mjs';
export default function (a, h) {
  const { ellipse, circle, smooth, inter, union, ribbon, poly, mirrorX } = h;
  const O = '#ff9a3c', W = '#fff4e0', S = '#4a3540';
  a.part('figuur', [500, 780], () => {
    a.part('staart', [650, 820], () => {
      const tail = ribbon(smooth([[640, 830], [760, 822], [828, 745], [840, 640]], false), 50, 44);
      a.region('staart', tail, { fill: O });
      a.region('staartpunt', inter(tail, circle(842, 625, 62)), { fill: W });
    });
    const body = ellipse(500, 725, 178, 165);
    a.region('lijf', body, { fill: O });
    a.region('buik', inter(body, ellipse(500, 785, 92, 120)), { fill: W });
    a.region('streep-1', inter(body, ellipse(330, 690, 75, 22, -12)), { fill: S });
    a.region('streep-2', inter(body, ellipse(338, 775, 70, 22, 10)), { fill: S });
    a.region('streep-3', inter(body, ellipse(670, 690, 75, 22, 12)), { fill: S });
    a.region('streep-4', inter(body, ellipse(662, 775, 70, 22, -10)), { fill: S });
    a.region('poot-links', ellipse(420, 880, 74, 46), { fill: O });
    a.region('poot-rechts', ellipse(580, 880, 74, 46), { fill: O });
    for (const x of [400, 440, 560, 600]) a.line([[x, 894], [x, 918]], { open: true, w: 8 });
    a.part('kop', [500, 580], () => {
      a.region('oor-links', circle(368, 250, 58), { fill: O });
      a.region('oor-rechts', circle(632, 250, 58), { fill: O });
      a.region('oor-binnen-links', circle(368, 250, 32), { fill: '#ffb0a0' });
      a.region('oor-binnen-rechts', circle(632, 250, 32), { fill: '#ffb0a0' });
      const tuft = poly([[345, 395], [292, 470], [370, 478]]);
      const head = union(circle(500, 395, 168), tuft, mirrorX(tuft));
      a.region('kop', head, { fill: O });
      a.region('streep-kop-1', inter(head, ellipse(500, 240, 26, 62)), { fill: S });
      a.region('streep-kop-2', inter(head, union(ellipse(436, 262, 22, 52, -22), ellipse(564, 262, 22, 52, 22))), { fill: S });
      a.region('streep-wang-links', inter(head, ellipse(330, 410, 62, 20, 12)), { fill: S });
      a.region('streep-wang-rechts', inter(head, ellipse(670, 410, 62, 20, -12)), { fill: S });
      cheeks(a, [[395, 455], [605, 455]], 26);
      a.part('oog-links', [435, 370], () => a.eye('oog-links', 435, 370, 36, [4, 4]));
      a.part('oog-rechts', [565, 370], () => a.eye('oog-rechts', 565, 370, 36, [-4, 4]));
      a.region('snuit', union(circle(462, 475, 55), circle(538, 475, 55)), { fill: W });
      a.region('neus', smooth([[468, 435], [532, 435], [516, 465], [500, 472], [484, 465]]), { fill: '#ff7f9f' });
      a.line(smooth([[500, 472], [500, 492]], false), { open: true, w: 8 });
      a.line(smooth([[458, 495], [480, 510], [500, 492], [520, 510], [542, 495]], false), { open: true, w: 8 });
    });
  });
}
