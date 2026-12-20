// Varken: knort (snuit pulseert, noten), krulstaartje draait rond, staat in een modderplas.
import { ogen, wangen, lach } from './_kit.mjs';
export default function (a, h) {
  const { ellipse, circle, smooth, inter, union, ribbon, roundRect, rect } = h;
  a.region('modder', smooth([[110, 830], [230, 790], [420, 800], [600, 785], [800, 800], [900, 835], [820, 880], [560, 895], [300, 892], [140, 870]]), { fill: '#a8794f' });
  a.part('figuur', [470, 640], () => {
    // krulstaartje: spiraal rond het eigen midden, draait rond
    a.part('krulstaart', [180, 500], () => {
      const pts = [];
      for (let i = 0; i <= 40; i++) { const t = i / 40, ang = 0.3 + t * 1.25 * Math.PI * 2, r = 58 - t * 40; pts.push([180 + Math.cos(ang) * r, 500 + Math.sin(ang) * r]); }
      a.region('krulstaart', ribbon(pts, 28, 24), { fill: '#ff9fc0' });
    });
    [290, 380, 545, 635].forEach((x, i) => {
      const leg = roundRect(x - 45, 620, 90, 200, 42);
      a.region('poot-' + (i + 1), leg, { fill: '#ffc2d6' });
      a.region('hoef-' + (i + 1), inter(leg, rect(x - 50, 772, 100, 60)), { fill: '#d9708f' });
    });
    const body = ellipse(460, 575, 270, 185);
    a.region('lijf', body, { fill: '#ffc2d6' });
    a.region('buik', inter(body, ellipse(460, 760, 250, 110)), { fill: '#ffdbe7' });
    a.region('vlek', inter(body, ellipse(300, 470, 85, 65, -20)), { fill: '#ff9fc0' });
    a.part('kop', [660, 520], () => {
      a.part('oor-links', [625, 290], () => a.region('oor-links', smooth([[590, 330], [560, 250], [565, 200], [640, 250], [670, 300]]), { fill: '#ff9fc0' }));
      a.part('oor-rechts', [795, 290], () => a.region('oor-rechts', smooth([[830, 330], [860, 250], [855, 200], [780, 250], [750, 300]]), { fill: '#ff9fc0' }));
      a.region('kop', ellipse(710, 410, 150, 135), { fill: '#ffc2d6' });
      a.part('snuit', [710, 450], () => {
        a.region('snuit', ellipse(710, 450, 80, 55), { fill: '#ff9fc0' });
        a.ink(ellipse(684, 450, 13, 20));
        a.ink(ellipse(736, 450, 13, 20));
      });
      lach(a, [[675, 518], [710, 536], [745, 518]]);
      ogen(a, [650, 355], [770, 355], 40, [3, 5]);
      wangen(a, [[615, 440], [805, 440]], 25);
    });
  });
}
