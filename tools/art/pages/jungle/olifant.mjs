// Olifant: flappert met de oren en spuit water uit zijn slurf.
import { cheeks } from './_kit.mjs';
export default function (a, h) {
  const { ellipse, circle, smooth, inter, union, ribbon, roundRect, mirrorX } = h;
  a.part('figuur', [500, 760], () => {
    a.part('oor-links', [360, 390], () => {
      const ear = ellipse(248, 420, 150, 178, -8);
      a.region('oor-links', ear, { fill: '#9fc3e6' });
      a.region('oor-binnen-links', inter(ear, ellipse(262, 432, 98, 128, -8)), { fill: '#f7b7cb' });
    });
    a.part('oor-rechts', [640, 390], () => {
      const ear = mirrorX(ellipse(248, 420, 150, 178, -8));
      a.region('oor-rechts', ear, { fill: '#9fc3e6' });
      a.region('oor-binnen-rechts', inter(ear, mirrorX(ellipse(262, 432, 98, 128, -8))), { fill: '#f7b7cb' });
    });
    a.region('lijf', ellipse(500, 745, 200, 150), { fill: '#9fc3e6' });
    a.region('poot-links', roundRect(368, 760, 110, 145, 44), { fill: '#9fc3e6' });
    a.region('poot-rechts', roundRect(522, 760, 110, 145, 44), { fill: '#9fc3e6' });
    a.region('nagels-links', inter(roundRect(368, 760, 110, 145, 44), ellipse(423, 905, 50, 30)), { fill: '#fff1d6' });
    a.region('nagels-rechts', inter(roundRect(522, 760, 110, 145, 44), ellipse(577, 905, 50, 30)), { fill: '#fff1d6' });
    a.region('kop', circle(500, 420, 172), { fill: '#9fc3e6' });
    a.region('kuif', union(circle(470, 262, 26), circle(500, 252, 28), circle(530, 262, 26)), { fill: '#9fc3e6' });
    a.region('mond', ellipse(445, 562, 34, 24), { fill: '#e8536b' });
    cheeks(a, [[388, 478], [612, 478]], 26);
    a.part('ogen', [500, 400], () => {
      a.eye('oog-links', 438, 400, 36, [4, 4]);
      a.eye('oog-rechts', 562, 400, 36, [-4, 4]);
    });
    a.part('slurf', [500, 480], () => {
      const tr = ribbon(smooth([[500, 465], [502, 560], [525, 640], [590, 680], [655, 650], [685, 585]], false), 92, 62);
      a.region('slurf', tr, { fill: '#9fc3e6' });
      for (const [x, y, r] of [[478, 540, 0], [480, 590, 0]]) a.line(smooth([[x, y], [x + 22, y + 8], [x + 44, y]], false), { open: true, w: 8 });
    });
  });
}
