// Vliegtuig: een propellervliegtuigje tussen de wolken. De propeller draait, de wolken zweven.
import { ogen, lach, zon, wolk, vogel } from './_kit.mjs';
export default function (a, h) {
  const { ellipse, circle, smooth, union, diff, inter, roundRect, rect, poly, capsule } = h;
  zon(a, 860, 120, 58);
  vogel(a, 520, 110, 28); vogel(a, 600, 150, 22);
  wolk(a, 'wolk-1', 180, 170, 110);
  wolk(a, 'wolk-2', 800, 800, 120);
  a.region('heuvel-links', smooth([[15, 860], [200, 760], [420, 830], [560, 975], [15, 975]], true, 8), { fill: '#a6e07c' });
  a.region('heuvel-rechts', smooth([[380, 975], [560, 880], [760, 900], [985, 850], [985, 975]], true, 8), { fill: '#7fd36b' });
  a.part('figuur', [500, 520], () => {
    // staart
    a.region('staart', smooth([[150, 470], [110, 280], [170, 260], [300, 450]], true, 6), { fill: '#ff5a5a' });
    // romp
    const romp = smooth([[120, 450], [300, 410], [560, 395], [760, 410], [850, 460], [860, 540], [760, 600], [500, 615], [250, 590], [130, 530]], true, 10);
    a.region('romp', romp, { fill: '#ffffff' });
    a.region('streep', inter(romp, rect(0, 525, 1000, 40)), { fill: '#5fb6ff' });
    a.region('neus', inter(romp, rect(800, 0, 200, 1000)), { fill: '#ff5a5a' });
    a.region('cockpit', smooth([[560, 405], [600, 330], [690, 320], [760, 412]], true, 6), { fill: '#bfe9ff' });
    for (let i = 0; i < 3; i++) a.region('raampje-' + (i + 1), circle(340 + i * 85, 470, 32), { fill: '#bfe9ff' });
    a.region('staartvleugel', ellipse(185, 470, 85, 30, -4), { fill: '#ff5a5a' });
    a.region('vleugel', smooth([[330, 560], [600, 545], [640, 575], [470, 690], [380, 680]], true, 6), { fill: '#ffb03c' });
    ogen(a, [645, 458], [720, 458], 32, [6, 2]);
    lach(a, [[655, 503], [690, 518], [728, 502]], 9);
    a.part('propeller', [885, 500], () => {
      a.region('propeller', union(ellipse(885, 400, 26, 92), ellipse(885, 600, 26, 92)), { fill: '#d9d4e6' });
      a.region('propeller-dop', circle(885, 500, 36), { fill: '#ffd23f' });
    });
  });
}
