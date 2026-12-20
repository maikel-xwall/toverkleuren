// Parkiet op een schommelstokje: fluit (noten) en wipt op zijn stokje.
import { wangen, lach } from './_kit.mjs';
export default function (a, h) {
  const { ellipse, circle, smooth, inter, diff, union, ribbon, mirrorX, rect } = h;
  a.part('figuur', [500, 80], () => {
    // touwtjes en stokje
    a.line([[240, 790], [500, 80]], { open: true, w: 10 });
    a.line([[760, 790], [500, 80]], { open: true, w: 10 });
    a.region('haakje', diff(circle(500, 80, 40), circle(500, 80, 16)), { fill: '#ffd23f' });
    a.part('vogel', [500, 790], () => {
      // staart achter het stokje
      a.part('staart', [500, 740], () => {
        a.region('staart', smooth([[455, 720], [545, 720], [540, 860], [500, 930], [460, 860]]), { fill: '#3c8ee0' });
      });
      const body = union(ellipse(500, 590, 150, 195), circle(500, 360, 140));
      a.region('lijf', body, { fill: '#7ed957' });
      a.region('buik', inter(body, ellipse(500, 650, 105, 150)), { fill: '#c9f59f' });
      a.region('kop', inter(body, ellipse(500, 330, 175, 150)), { fill: '#ffe066' });
      a.part('vleugel-links', [395, 520], () => {
        a.region('vleugel-links', smooth([[400, 500], [330, 560], [320, 680], [355, 740], [400, 680]]), { fill: '#4fb84a' });
        a.line(smooth([[345, 600], [375, 620]], false), { open: true, w: 8 });
        a.line(smooth([[340, 650], [372, 668]], false), { open: true, w: 8 });
      });
      a.part('vleugel-rechts', [605, 520], () => {
        a.region('vleugel-rechts', mirrorX(smooth([[400, 500], [330, 560], [320, 680], [355, 740], [400, 680]])), { fill: '#4fb84a' });
        a.line(mirrorX(smooth([[345, 600], [375, 620]], false)), { open: true, w: 8 });
        a.line(mirrorX(smooth([[340, 650], [372, 668]], false)), { open: true, w: 8 });
      });
      wangen(a, 405, 595, 405, 28, '#9fc8ff');
      a.part('ogen', [500, 330], () => {
        a.eye('oog-links', 440, 330, 44, [4, 6]);
        a.eye('oog-rechts', 560, 330, 44, [4, 6]);
      });
      a.region('neusje', ellipse(500, 375, 34, 18), { fill: '#7fb6ff' });
      a.part('snavel', [500, 390], () => {
        a.region('snavel', smooth([[465, 388], [535, 388], [520, 440], [500, 462], [480, 440]]), { fill: '#ffb347' });
      });
      // pootjes om het stokje
      a.region('pootje-links', ellipse(455, 775, 34, 28), { fill: '#ffb3a7' });
      a.region('pootje-rechts', ellipse(545, 775, 34, 28), { fill: '#ffb3a7' });
    });
    a.region('stokje', ribbon([[220, 805], [780, 805]], 56, 56), { fill: '#c98a4b' });
    a.line(smooth([[440, 790], [432, 820], [450, 830]], false), { open: true, w: 8 });
    a.line(smooth([[560, 790], [568, 820], [550, 830]], false), { open: true, w: 8 });
  });
}
