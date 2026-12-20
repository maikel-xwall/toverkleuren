// Prinses in de bloementuin: bloemen gaan open, vlinders fladderen.
import { hoofd, langHaar, rokVorm, kroonVorm } from './_kit.mjs';
export default function (a, h) {
  const { ellipse, circle, smooth, inter, union, capsule, ribbon, rect } = h;
  const bloem = (naam, x, y, R, n, fill, hart) => {
    a.part(naam, [x, y], () => {
      let bl = circle(x, y, R * 0.55);
      for (let i = 0; i < n; i++) {
        const an = (i / n) * Math.PI * 2 - Math.PI / 2;
        bl = union(bl, ellipse(x + Math.cos(an) * R * 0.62, y + Math.sin(an) * R * 0.62, R * 0.45, R * 0.36, an * 180 / Math.PI));
      }
      a.region(naam, bl, { fill });
      a.region('hart-' + naam, circle(x, y, R * 0.34), { fill: hart });
    });
  };
  const vlinder = (naam, x, y, fill) => {
    a.part(naam, [x, y], () => {
      a.region(naam, union(ellipse(x - 38, y - 22, 40, 34, -25), ellipse(x + 38, y - 22, 40, 34, 25), ellipse(x - 30, y + 26, 28, 24, 20), ellipse(x + 30, y + 26, 28, 24, -20)), { fill });
      a.ink(ellipse(x, y + 2, 11, 40));
      a.line(smooth([[x - 4, y - 36], [x - 16, y - 62], [x - 28, y - 70]], false), { open: true, w: 7 });
      a.line(smooth([[x + 4, y - 36], [x + 16, y - 62], [x + 28, y - 70]], false), { open: true, w: 7 });
    });
  };
  // vlinders (los van de figuur)
  vlinder('vlinder-links', 160, 230, '#7fd3ff');
  vlinder('vlinder-rechts', 845, 200, '#ffb03c');
  a.part('figuur', [500, 600], () => {
    // stelen en blaadjes
    a.region('steel-links', union(ribbon(smooth([[180, 560], [170, 720], [190, 880]], false), 32, 34), smooth([[180, 760], [240, 700], [300, 690], [270, 760], [190, 790]])), { fill: '#6fcf6b' });
    a.region('steel-rechts', union(ribbon(smooth([[820, 530], [830, 700], [810, 880]], false), 32, 34), smooth([[820, 740], [760, 680], [700, 675], [730, 745], [810, 775]])), { fill: '#6fcf6b' });
    a.region('gras', smooth([[40, 900], [200, 860], [400, 880], [600, 860], [800, 875], [960, 900], [930, 960], [500, 975], [70, 960]]), { fill: '#a6eb8c' });
    // prinses
    const cx = 500, cy = 290, r = 100;
    a.region('haar', langHaar(cx, cy, r, 2.2), { fill: '#ff9b4a' });
    const rok = rokVorm(500, 530, 890, 230, 65);
    a.part('rok', [500, 540], () => {
      a.region('rok', rok, { fill: '#9ee6a8' });
      a.region('rok-rand', inter(rok, smooth([[200, 810], [350, 780], [500, 800], [650, 780], [800, 810], [800, 1000], [200, 1000]])), { fill: '#ffe680' });
    });
    a.region('arm-links', union(capsule([420, 450], [400, 560], 40), circle(410, 570, 26)), { fill: '#ffd9bd' });
    a.region('arm-rechts', union(capsule([580, 450], [600, 560], 40), circle(590, 570, 26)), { fill: '#ffd9bd' });
    hoofd(a, { cx, cy, r, haar: '#ff9b4a' });
    a.region('lijfje', smooth([[435, 420], [500, 432], [565, 420], [580, 480], [560, 545], [500, 552], [440, 545], [420, 480]]), { fill: '#6fcf6b' });
    a.region('mouw-links', ellipse(425, 440, 42, 36, -20), { fill: '#9ee6a8' });
    a.region('mouw-rechts', ellipse(575, 440, 42, 36, 20), { fill: '#9ee6a8' });
    a.part('bloemenkrans', [cx, 195], () => {
      a.region('bloemenkrans', union(circle(cx - 70, 205, 32), circle(cx, 182, 36), circle(cx + 70, 205, 32)), { fill: '#ff8cc6' });
      for (const [x, y] of [[cx - 70, 205], [cx, 182], [cx + 70, 205]]) a.line(circle(x, y, 10), { w: 8 });
    });
    bloem('bloem-links', 185, 520, 150, 6, '#ff8cc6', '#ffe680');
    bloem('bloem-rechts', 815, 490, 140, 5, '#c79bff', '#ffd23f');
    bloem('bloem-klein', 720, 850, 90, 5, '#ffb03c', '#fff1b8');
  });
}
