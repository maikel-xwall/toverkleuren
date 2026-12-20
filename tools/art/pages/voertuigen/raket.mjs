// Raket: vliegt de ruimte in tussen de sterren. De vlam flakkert, de sterren fonkelen.
import { ogen, lach, sterVorm } from './_kit.mjs';
export default function (a, h) {
  const { ellipse, circle, smooth, union, diff, inter, roundRect, rect, poly } = h;
  // planeet en maan
  a.region('planeet', circle(170, 230, 95), { fill: '#c79bff' });
  a.region('ring', diff(ellipse(170, 240, 165, 40, -15), ellipse(170, 230, 100, 100), ellipse(170, 240, 120, 18, -15)), { fill: '#ffd23f' });
  a.region('maan', diff(circle(840, 780, 95), circle(880, 740, 85)), { fill: '#fff59e' });
  const sterren = [[830, 150, 56], [740, 330, 42], [150, 520, 50], [250, 830, 52], [870, 500, 46], [110, 690, 40]];
  sterren.forEach(([x, y, R], i) => a.part('ster-' + (i + 1), [x, y], () => a.region('ster-' + (i + 1), sterVorm(x, y, R, R * 0.5), { fill: '#ffe45c' })));
  a.part('figuur', [500, 500], () => {
    a.part('vlam', [500, 770], () => {
      a.region('vlam', smooth([[420, 760], [580, 760], [570, 860], [500, 975], [430, 860]], true, 8), { fill: '#ffb03c' });
      a.region('vlam-binnen', smooth([[455, 765], [545, 765], [540, 830], [500, 900], [460, 830]], true, 8), { fill: '#ffe45c' });
    });
    a.region('vin-links', smooth([[370, 560], [270, 690], [270, 790], [390, 740]], true, 6), { fill: '#ff5a5a' });
    a.region('vin-rechts', smooth([[630, 560], [730, 690], [730, 790], [610, 740]], true, 6), { fill: '#ff5a5a' });
    a.region('straalpijp', poly([[420, 720], [580, 720], [600, 785], [400, 785]]), { fill: '#9a94a8' });
    const romp = smooth([[500, 70], [590, 170], [640, 340], [640, 560], [600, 740], [400, 740], [360, 560], [360, 340], [410, 170]], true, 10);
    a.region('romp', romp, { fill: '#ffffff' });
    a.region('neus', inter(romp, rect(0, 0, 1000, 220)), { fill: '#ff5a5a' });
    a.region('band', inter(romp, rect(0, 560, 1000, 60)), { fill: '#5fb6ff' });
    a.region('raam-rand', circle(500, 380, 112), { fill: '#ffd23f' });
    a.region('raam', circle(500, 380, 82), { fill: '#bfe9ff' });
    ogen(a, [465, 370], [535, 370], 28, [4, 2]);
    lach(a, [[470, 418], [500, 432], [532, 418]], 8);
    a.region('vin-midden', roundRect(480, 600, 40, 180, 18), { fill: '#ff5a5a' });
  });
}
