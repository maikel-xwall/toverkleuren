// Geit: kauwt op een grassprietje (onderkaak wiebelt) en mekkert.
import { ogen, wangen, lach } from './_kit.mjs';
export default function (a, h) {
  const { ellipse, circle, smooth, inter, ribbon, roundRect, rect } = h;
  a.part('figuur', [440, 620], () => {
    a.part('staartje', [200, 470], () => a.region('staartje', smooth([[215, 470], [150, 400], [130, 360], [175, 375], [235, 440]]), { fill: '#f3ead8' }));
    [270, 355, 510, 595].forEach((x, i) => {
      const leg = roundRect(x - 34, 600, 68, 250, 32);
      a.region('poot-' + (i + 1), leg, { fill: '#f3ead8' });
      a.region('hoef-' + (i + 1), inter(leg, rect(x - 40, 800, 80, 60)), { fill: '#6e5a4e' });
    });
    const body = ellipse(430, 560, 245, 150);
    a.region('lijf', body, { fill: '#f3ead8' });
    a.region('vlek-2', inter(body, ellipse(500, 470, 80, 60, 15)), { fill: '#c9a27e' });
    a.region('vlek-1', inter(body, ellipse(290, 600, 80, 70)), { fill: '#c9a27e' });
    a.part('kop', [640, 470], () => {
      a.region('hoorn-links', ribbon(smooth([[668, 295], [645, 225], [608, 195], [578, 208]], false), 46, 26), { fill: '#b9a48c' });
      a.region('hoorn-rechts', ribbon(smooth([[742, 295], [765, 225], [802, 195], [832, 208]], false), 46, 26), { fill: '#b9a48c' });
      a.part('oor-links', [620, 350], () => a.region('oor-links', ellipse(560, 365, 75, 30, 18), { fill: '#c9a27e' }));
      a.part('oor-rechts', [790, 350], () => a.region('oor-rechts', ellipse(850, 365, 75, 30, -18), { fill: '#c9a27e' }));
      a.part('kaak', [705, 470], () => {
        a.region('grasspriet', ribbon(smooth([[700, 500], [760, 520], [810, 500], [850, 470]], false), 30, 18), { fill: '#7ccf5a' });
        a.region('baard', smooth([[660, 480], [705, 470], [750, 480], [735, 560], [705, 615], [680, 560]]), { fill: '#e3d6bf' });
      });
      a.region('kop', smooth([[620, 300], [705, 265], [790, 300], [805, 380], [765, 470], [705, 500], [645, 470], [605, 380]]), { fill: '#f3ead8' });
      a.region('snuit', ellipse(705, 450, 72, 50), { fill: '#ffc9d6' });
      a.ink(ellipse(682, 440, 10, 15));
      a.ink(ellipse(728, 440, 10, 15));
      lach(a, [[680, 474], [705, 486], [730, 474]]);
      ogen(a, [660, 360], [750, 360], 36, [3, 5]);
      wangen(a, [[630, 415], [780, 415]], 20);
    });
  });
}
