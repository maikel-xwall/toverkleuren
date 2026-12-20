// Cavia: piept en wiebelt.
import { wangen, ogen, lach } from './_kit.mjs';
export default function (a, h) {
  const { ellipse, circle, smooth, inter, diff, union, mirrorX } = h;
  a.part('figuur', [500, 800], () => {
    const ear = smooth([[290, 380], [240, 330], [250, 270], [320, 280], [350, 340]]);
    a.part('oor-links', [320, 360], () => a.region('oor-links', ear, { fill: '#c98a4b' }));
    a.part('oor-rechts', [680, 360], () => a.region('oor-rechts', mirrorX(ear), { fill: '#c98a4b' }));
    const body = smooth([[500, 290], [690, 330], [810, 480], [850, 660], [800, 820], [640, 880], [500, 885], [360, 880], [200, 820], [150, 660], [190, 480], [310, 330]]);
    a.region('lijf', body, { fill: '#fff4e2' });
    a.region('vlek-links', inter(body, ellipse(230, 640, 150, 230, 10)), { fill: '#e0a96d' });
    a.region('vlek-rechts', inter(body, ellipse(790, 560, 140, 180, -15)), { fill: '#8a5a32' });
    a.region('kuifje', inter(body, smooth([[430, 280], [470, 230], [500, 270], [530, 230], [570, 280], [560, 360], [440, 360]])), { fill: '#e0a96d' });
    a.region('pootje-links', ellipse(400, 880, 60, 34), { fill: '#ffb3a7' });
    a.region('pootje-rechts', ellipse(600, 880, 60, 34), { fill: '#ffb3a7' });
    wangen(a, 355, 645, 555, 36);
    ogen(a, 410, 590, 470, 54, [4, 6]);
    a.region('snuit', union(ellipse(470, 575, 50, 40), ellipse(530, 575, 50, 40)), { fill: '#ffffff' });
    a.region('neus', ellipse(500, 545, 30, 20), { fill: '#ff7a9c' });
    a.part('mondje', [500, 612], () => {
      a.region('mondje', ellipse(500, 628, 26, 24), { fill: '#ff5d73' });
    });
    a.line(smooth([[500, 565], [500, 590]], false), { open: true, w: 8 });
  });
}
