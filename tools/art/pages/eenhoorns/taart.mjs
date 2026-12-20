// Verjaardagstaart met eenhoorn: de kaarsjes flakkeren en er vliegt confetti.
import { hart, HOORN, WANG, LIJF } from './_kit.mjs';
export default function (a, h) {
  const { ellipse, circle, union, inter, rect, roundRect, smooth } = h;
  a.part('figuur', [500, 870], () => {
    a.region('bord', ellipse(500, 868, 390, 52), { fill: '#d6eaff' });
    const onder = roundRect(195, 650, 610, 215, 40);
    a.region('taart-onder', onder, { fill: '#ffd2e6' });
    const drups = union(rect(150, 600, 700, 72), ...[250, 350, 450, 550, 650, 750].map((x, i) => ellipse(x, 690 + (i % 2) * 14, 38, 40 + (i % 2) * 12)));
    a.region('glazuur', inter(onder, drups), { fill: '#fff6fb' });
    [[300, 790], [500, 790], [700, 790]].forEach(([x, y], i) => a.region('hartje-' + (i + 1), hart(x, y, 44), { fill: ['#c8a8ff', '#9fd8ff', '#c8a8ff'][i] }));
    // kaarsjes
    for (const [s, x] of [['links', 335], ['rechts', 665]]) {
      a.region('kaars-' + s, roundRect(x - 30, 330, 60, 140, 14), { fill: s === 'links' ? '#9fd8ff' : '#fff08a' });
      for (const y of [365, 410]) a.line([[x - 28, y + 14], [x + 28, y - 14]], { open: true, w: 8 });
      a.line([[x, 330], [x, 312]], { open: true, w: 8 });
      a.part('vlam-' + s, [x, 312], () => {
        a.region('vlam-' + s, smooth([[x, 314], [x - 32, 285], [x - 22, 240], [x, 205], [x + 22, 240], [x + 32, 285]]), { fill: '#ffb03c' });
      });
    }
    // oren en hoorn
    a.region('oor-links', smooth([[370, 470], [385, 380], [410, 345], [440, 390], [450, 470]]), { fill: LIJF });
    a.region('oor-rechts', smooth([[630, 470], [615, 380], [590, 345], [560, 390], [550, 470]]), { fill: LIJF });
    const lb = [455, 465], tip = [500, 220], rb = [545, 465];
    a.region('hoorn', smooth([lb, [478, 340], tip, [522, 340], rb], true, 8), { fill: HOORN });
    for (const f of [0.25, 0.47, 0.67]) {
      const L = [lb[0] + (tip[0] - lb[0]) * f, lb[1] + (tip[1] - lb[1]) * f], g = f - 0.09, R = [rb[0] + (tip[0] - rb[0]) * g, rb[1] + (tip[1] - rb[1]) * g];
      a.line([L, R], { open: true, w: 8 });
    }
    // bovenste laag met gezichtje
    a.region('taart-boven', roundRect(290, 455, 420, 215, 44), { fill: LIJF });
    a.region('wang-links', circle(385, 605, 28), { fill: WANG });
    a.region('wang-rechts', circle(615, 605, 28), { fill: WANG });
    a.part('ogen', [500, 555], () => {
      a.eye('oog-links', 425, 555, 36, [4, 5]);
      a.eye('oog-rechts', 575, 555, 36, [4, 5]);
    });
    a.line(smooth([[470, 612], [500, 636], [530, 612]], false), { open: true });
    // manen: roosjes
    [[712, 490, 50], [728, 585, 46], [705, 668, 42]].forEach(([x, y, r], i) => {
      a.region('roos-' + (i + 1), circle(x, y, r), { fill: ['#ff9fc8', '#c8a8ff', '#9fd8ff'][i] });
      const sp = [];
      for (let k = 0; k <= 22; k++) { const t = k / 22, an = t * Math.PI * 3.2; sp.push([x + Math.cos(an) * r * 0.62 * t, y + Math.sin(an) * r * 0.62 * t]); }
      a.line(sp, { open: true, w: 7 });
    });
  });
}
