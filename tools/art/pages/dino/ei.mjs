// Dino-eitje: een baby-dino piept uit een gebarsten ei, met een stukje schaal als hoedje.
import { zon, wolkVorm, varen, grond, kopVorm, gezicht, BUIK } from './_kit.mjs';
export default function (a, h) {
  const { circle, ellipse, union, inter, diff, smooth, poly, rotate, move } = h;
  zon(a, 130, 130, 52);
  a.part('wolk', [850, 140], () => a.region('wolk', wolkVorm(850, 150, 100), { fill: '#e6f6ff' }));
  grond(a, 'grond', 820);
  varen(a, 'varen', 90, 860, 0.72);
  varen(a, 'varen-2', 910, 860, 0.72, '#5fc45a');
  // kleine eitjes naast het grote ei
  const eiVorm = (x, y, rx, ry) => smooth([[x, y - ry], [x + rx * 0.8, y - ry * 0.45], [x + rx, y + ry * 0.25], [x + rx * 0.6, y + ry * 0.85], [x, y + ry], [x - rx * 0.6, y + ry * 0.85], [x - rx, y + ry * 0.25], [x - rx * 0.8, y - ry * 0.45]], true, 12);
  const ei1 = eiVorm(215, 700, 88, 110), ei2 = eiVorm(790, 705, 82, 104);
  a.region('eitje-links', ei1, { fill: '#c9f0ff' });
  a.region('eitje-links-vlek', inter(ei1, circle(240, 650, 30)), { fill: '#8cc8ff' });
  a.region('eitje-rechts', ei2, { fill: '#ffe3f0' });
  a.region('eitje-rechts-vlek', inter(ei2, circle(765, 660, 28)), { fill: '#ffb3d9' });
  const groot = eiVorm(500, 600, 215, 265);
  // zigzag-breuklijn
  const zz = [];
  for (let i = 0; i <= 10; i++) zz.push([260 + i * 48, i % 2 ? 470 : 515]);
  const onder = inter(groot, poly([...zz, [760, 900], [240, 900]]));
  a.part('figuur', [500, 830], () => {
    // baby-dino in het ei
    a.region('lijfje', ellipse(500, 520, 150, 110), { fill: '#7fd38a' });
    a.part('kop', [480, 450], () => {
      [[400, 220, -30], [455, 205, 0], [510, 212, 25]].forEach(([x, y, r], i) => a.region('stekeltje-' + (i + 1), rotate(smooth([[x - 26, y + 18], [x, y - 30], [x + 26, y + 18]], true, 8), r, x, y), { fill: '#ffb35c' }));
      a.region('kop', kopVorm(470, 330, 120), { fill: '#7fd38a' });
      gezicht(a, 470, 330, 120, { mond: 'open', oogPart: 'oog' });
      // schaal-hoedje
      const hz = []; for (let i = 0; i <= 6; i++) hz.push([330 + i * 40, i % 2 ? 250 : 275]);
      a.region('hoedje', rotate(inter(ellipse(450, 262, 125, 92), poly([...hz, [570, 120], [330, 120]])), -14, 450, 230), { fill: '#fff6d8' });
    });
    a.region('ei', onder, { fill: '#fff6d8' });
    [[400, 640, 40], [570, 700, 46], [470, 780, 34], [640, 580, 28]].forEach(([x, y, r], i) => a.region('eivlek-' + (i + 1), inter(onder, circle(x, y, r)), { fill: '#ffd23f' }));
    a.line([[350, 515], [375, 560], [350, 590]], { open: true, w: 8 });
    a.line([[640, 515], [615, 555], [645, 585]], { open: true, w: 8 });
    a.region('handje-links', ellipse(330, 505, 44, 34, -20), { fill: '#7fd38a' });
    a.region('handje-rechts', ellipse(670, 505, 44, 34, 20), { fill: '#7fd38a' });
  });
  // nestje
  const nest = smooth([[150, 800], [230, 770], [300, 785], [400, 765], [500, 782], [600, 765], [700, 785], [780, 768], [850, 800], [820, 880], [500, 910], [180, 880]]);
  a.region('nest', nest, { fill: '#e8b874' });
  for (const [x0, y0, x1, y1] of [[210, 820, 330, 850], [380, 810, 520, 840], [560, 840, 700, 815], [700, 850, 800, 825], [300, 870, 430, 880]]) a.line([[x0, y0], [x1, y1]], { open: true, w: 8 });
}
