// Ezel: balkt (snuit pulseert, noten) en flapt met de lange oren.
import { ogen, wangen, lach } from './_kit.mjs';
export default function (a, h) {
  const { ellipse, circle, smooth, union, inter, ribbon, roundRect, rect } = h;
  a.part('figuur', [440, 620], () => {
    a.part('staart', [205, 500], () => {
      a.region('staart', ribbon(smooth([[215, 495], [170, 540], [155, 610], [158, 660]], false), 30, 26), { fill: '#b8b0c4' });
      a.region('staart-pluim', smooth([[158, 640], [195, 680], [188, 745], [158, 770], [125, 745], [120, 680]]), { fill: '#5e536b' });
    });
    [275, 365, 515, 605].forEach((x, i) => {
      const leg = roundRect(x - 40, 600, 80, 245, 38);
      a.region('poot-' + (i + 1), leg, { fill: '#b8b0c4' });
      a.region('hoef-' + (i + 1), inter(leg, rect(x - 50, 790, 100, 70)), { fill: '#5e536b' });
    });
    const body = ellipse(440, 560, 250, 160);
    a.region('lijf', body, { fill: '#b8b0c4' });
    a.region('buik', inter(body, ellipse(430, 720, 220, 90)), { fill: '#e8e3ee' });
    a.region('zadeldeken', inter(body, roundRect(300, 380, 210, 230, 50)), { fill: '#ff7f9f' });
    a.part('kop', [655, 520], () => {
      const oor = (id, cx, rot, piv) => a.part(id, piv, () => {
        const o = ellipse(cx, 200, 44, 120, rot);
        a.region(id, o, { fill: '#b8b0c4' });
        a.region(id + '-binnen', inter(o, ellipse(cx, 205, 22, 85, rot)), { fill: '#ffc2d6' });
      });
      oor('oor-links', 640, -18, [660, 300]);
      oor('oor-rechts', 770, 18, [750, 300]);
      a.region('kop', ellipse(705, 400, 120, 130), { fill: '#b8b0c4' });
      a.region('kuif', union(circle(675, 285, 34), circle(715, 272, 38), circle(752, 290, 32)), { fill: '#5e536b' });
      a.part('snuit', [705, 488], () => {
        a.region('snuit', ellipse(705, 488, 100, 66), { fill: '#e8e3ee' });
        a.ink(ellipse(672, 478, 12, 17));
        a.ink(ellipse(738, 478, 12, 17));
        lach(a, [[672, 515], [705, 532], [738, 515]]);
      });
      ogen(a, [660, 385], [750, 385], 38, [3, 5]);
      wangen(a, [[612, 440], [798, 440]], 22);
    });
  });
}
