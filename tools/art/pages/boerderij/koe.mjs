// Koe: loeit (noten uit de snuit), staart zwaait, oren wiebelen.
import { ogen, wangen, lach } from './_kit.mjs';
export default function (a, h) {
  const { ellipse, smooth, inter, ribbon, roundRect, rect } = h;
  a.part('figuur', [450, 620], () => {
    a.part('staart', [205, 520], () => {
      a.region('staart', ribbon(smooth([[215, 515], [165, 545], [140, 610], [136, 670]], false), 32, 28), { fill: '#fff6e8' });
      a.region('staart-pluim', smooth([[136, 650], [178, 690], [172, 760], [136, 785], [100, 760], [96, 692]]), { fill: '#7a5440' });
    });
    [275, 370, 520, 615].forEach((x, i) => {
      const leg = roundRect(x - 42, 600, 84, 245, 40);
      a.region('poot-' + (i + 1), leg, { fill: '#fff6e8' });
      a.region('hoef-' + (i + 1), inter(leg, rect(x - 50, 790, 100, 70)), { fill: '#7a5440' });
    });
    const body = ellipse(440, 560, 262, 168);
    a.region('lijf', body, { fill: '#fff6e8' });
    a.region('vlek-1', inter(body, smooth([[250, 420], [330, 400], [400, 440], [390, 520], [310, 545], [255, 500]])), { fill: '#7a5440' });
    a.region('vlek-2', inter(body, ellipse(205, 640, 85, 95, 15)), { fill: '#7a5440' });
    a.region('vlek-3', inter(body, smooth([[450, 570], [520, 545], [580, 590], [550, 650], [470, 650]])), { fill: '#7a5440' });
    a.region('uier', ellipse(445, 728, 74, 44), { fill: '#ffb3c6' });
    a.part('kop', [650, 500], () => {
      a.region('hoorn-links', smooth([[618, 300], [580, 250], [592, 205], [630, 245], [655, 292]]), { fill: '#ffe9a8' });
      a.region('hoorn-rechts', smooth([[782, 300], [820, 250], [808, 205], [770, 245], [745, 292]]), { fill: '#ffe9a8' });
      a.part('oor-links', [600, 350], () => a.region('oor-links', ellipse(560, 345, 66, 34, -22), { fill: '#7a5440' }));
      a.part('oor-rechts', [800, 350], () => a.region('oor-rechts', ellipse(840, 345, 66, 34, 22), { fill: '#7a5440' }));
      a.region('kop', ellipse(700, 390, 128, 120), { fill: '#fff6e8' });
      a.region('snuit', ellipse(700, 478, 112, 68), { fill: '#ffb3c6' });
      a.ink(ellipse(664, 468, 14, 19));
      a.ink(ellipse(736, 468, 14, 19));
      lach(a, [[668, 507], [700, 524], [732, 507]]);
      ogen(a, [652, 372], [748, 372], 38, [3, 5]);
      wangen(a, [[598, 408], [802, 408]], 22);
    });
  });
}
