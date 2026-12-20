// Zeilboot: deint op de golven, het vlaggetje wappert, er springt een visje.
import { ogen, mond, zon, wolk, vogel } from './_kit.mjs';
export default function (a, h) {
  const { ellipse, circle, smooth, union, diff, inter, roundRect, rect, poly } = h;
  zon(a, 870, 120, 56);
  wolk(a, 'wolk', 170, 150, 95);
  wolk(a, 'wolk-2', 330, 290, 60);
  vogel(a, 700, 230, 26); vogel(a, 780, 270, 20);
  const golf = (y0, amp, n) => { const t = []; for (let i = 0; i <= n; i++) t.push([15 + i * 970 / n, y0 + Math.sin(i * Math.PI) * 0 + (i % 2 ? -amp : amp)]); return t; };
  a.region('zee', smooth([...golf(700, 16, 12), [985, 975], [15, 975]], true, 8), { fill: '#7fd3ff' });
  a.part('figuur', [500, 760], () => {
    // mast en zeilen
    a.region('mast', roundRect(482, 170, 36, 500, 14), { fill: '#b07a4a' });
    a.part('vlag', [500, 180], () => a.region('vlag', smooth([[515, 160], [620, 175], [600, 205], [620, 235], [515, 225]], true, 4), { fill: '#ff5a5a' }));
    const zeil = smooth([[530, 230], [600, 300], [760, 520], [800, 600], [530, 600]], true, 8);
    a.region('zeil-1', inter(zeil, rect(500, 0, 500, 360)), { fill: '#ffffff' });
    a.region('zeil-2', inter(zeil, rect(500, 360, 500, 120)), { fill: '#ff8cc6' });
    a.region('zeil-3', inter(zeil, rect(500, 480, 500, 200)), { fill: '#ffffff' });
    const fok = smooth([[468, 260], [468, 600], [270, 600], [350, 460]], true, 8);
    a.region('fok', inter(fok, rect(0, 0, 1000, 470)), { fill: '#ffd23f' });
    a.region('fok-onder', inter(fok, rect(0, 470, 1000, 300)), { fill: '#7fd36b' });
    // romp
    const romp = smooth([[150, 620], [850, 620], [790, 760], [500, 790], [230, 760]], true, 10);
    a.region('romp', romp, { fill: '#ff5a5a' });
    a.region('reling', inter(romp, rect(0, 600, 1000, 50)), { fill: '#ffffff' });
    a.part('ogen', [500, 690], () => {
      a.region('patrijspoort-links', circle(430, 690, 40), { fill: '#bfe9ff' });
      a.region('patrijspoort-rechts', circle(570, 690, 40), { fill: '#bfe9ff' });
      a.ink(circle(437, 694, 21)); a.shine(circle(445, 686, 8));
      a.ink(circle(577, 694, 21)); a.shine(circle(585, 686, 8));
    });
    mond(a, 'mond', 500, 722, 38, 32);
  });
  a.region('golf', smooth([...golf(780, 18, 10).map(([x, y]) => [x, y]), [985, 975], [15, 975]], true, 8), { fill: '#4fb8f0' });
  a.part('visje-2', [850, 900], () => {
    a.region('visje-2', union(ellipse(850, 900, 52, 32), poly([[805, 900], [765, 870], [765, 930]])), { fill: '#ff8cc6' });
    a.ink(circle(875, 893, 7));
  });
  a.part('visje', [150, 860], () => {
    a.region('visje', union(ellipse(150, 860, 60, 36), poly([[200, 860], [245, 825], [245, 895]])), { fill: '#ffb03c' });
    a.ink(circle(122, 852, 8));
  });
}
