// Kat: spint tevreden, de staart krult.
import { wangen, kattenmond, snorharen, ogen } from './_kit.mjs';
export default function (a, h) {
  const { ellipse, circle, smooth, inter, ribbon, mirrorX } = h;
  a.part('figuur', [500, 700], () => {
    // staart (achter het lijf), punt apart zodat hij kan krullen
    a.part('staart', [640, 830], () => {
      a.region('staart', ribbon(smooth([[600, 850], [720, 860], [800, 800], [820, 700]], false), 64, 58), { fill: '#ffa94d' });
      a.part('staartpunt', [820, 700], () => {
        a.region('staartpunt', ribbon(smooth([[820, 700], [830, 610], [790, 560], [740, 580]], false), 58, 54), { fill: '#fff3e0' });
      });
    });
    const body = ellipse(500, 700, 210, 200);
    a.region('lijf', body, { fill: '#ffa94d' });
    a.region('buik', inter(body, ellipse(500, 760, 120, 170)), { fill: '#fff3e0' });
    a.region('streep-links', inter(body, ellipse(290, 650, 80, 40, -20)), { fill: '#ff8a2b' });
    a.region('streep-rechts', inter(body, ellipse(710, 650, 80, 40, 20)), { fill: '#ff8a2b' });
    a.region('poot-links', ellipse(410, 880, 72, 46), { fill: '#fff3e0' });
    a.region('poot-rechts', ellipse(590, 880, 72, 46), { fill: '#fff3e0' });
    a.line(smooth([[395, 860], [395, 900]], false), { open: true, w: 8 });
    a.line(smooth([[605, 860], [605, 900]], false), { open: true, w: 8 });
    // kop
    a.part('kop', [500, 540], () => {
      const ear = smooth([[290, 360], [285, 220], [300, 140], [390, 200], [440, 260]]);
      a.region('oor-links', ear, { fill: '#ffa94d' });
      a.region('oor-rechts', mirrorX(ear), { fill: '#ffa94d' });
      const head = ellipse(500, 390, 235, 185);
      a.region('kop', head, { fill: '#ffa94d' });
      a.region('binnenoor-links', inter(ear, smooth([[310, 300], [315, 200], [380, 230], [400, 290]]), h.diff(ear, head)), { fill: '#ffc2d1' });
      a.region('binnenoor-rechts', mirrorX(inter(ear, smooth([[310, 300], [315, 200], [380, 230], [400, 290]]), h.diff(ear, head))), { fill: '#ffc2d1' });
      a.region('bles', inter(head, smooth([[460, 200], [540, 200], [530, 330], [500, 360], [470, 330]])), { fill: '#ff8a2b' });
      a.region('snuit', ellipse(500, 470, 110, 70), { fill: '#fff3e0' });
      wangen(a, 340, 660, 450, 32);
      ogen(a, 410, 590, 375, 56, [4, 6]);
      a.region('neus', smooth([[470, 425], [530, 425], [500, 462]], true, 6), { fill: '#ff7a9c' });
      kattenmond(a, 500, 478, 38);
      snorharen(a, 500, 470, 130, 120, 8);
    });
  });
}
