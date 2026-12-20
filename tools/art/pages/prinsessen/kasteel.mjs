// Kasteel: vlaggetjes wapperen, de ramen lichten op.
import { kroonVorm, hartVorm } from './_kit.mjs';
export default function (a, h) {
  const { ellipse, circle, smooth, inter, union, diff, rect, roundRect, poly } = h;
  const raam = (x, y, w, hg) => union(rect(x - w / 2, y, w, hg), circle(x, y, w / 2));
  const kantelen = (x0, x1, y, n) => {
    let s = rect(x0, y, x1 - x0, 40);
    const w = (x1 - x0) / (2 * n - 1);
    for (let i = 0; i < n; i++) s = union(s, rect(x0 + i * 2 * w, y - 40, w, 41));
    return s;
  };
  a.part('figuur', [500, 620], () => {
    a.region('heuvel', smooth([[60, 900], [250, 850], [500, 835], [750, 850], [940, 900], [900, 950], [500, 960], [100, 950]]), { fill: '#8fe08a' });
    // muur tussen de torens
    // vlaggen
    const vlag = (naam, x, y, fill) => {
      a.line([[x, y + 100], [x, y]], { open: true });
      a.part(naam, [x, y + 5], () => {
        a.region(naam, smooth([[x, y - 5], [x + 60, y + 2], [x + 115, y + 10], [x + 80, y + 35], [x + 110, y + 62], [x + 55, y + 58], [x, y + 60]]), { fill });
      });
    };
    vlag('vlag-links', 230, 95, '#ff6fae');
    vlag('vlag-rechts', 770, 95, '#7fd3ff');
    vlag('vlag-midden', 500, 35, '#ffd23f');
    // zijtorens
    for (const [s, x] of [['links', 230], ['rechts', 770]]) {
      a.region('toren-' + s, rect(x - 100, 370, 200, 520), { fill: '#f3ecff' });
      a.region('dak-' + s, smooth([[x - 125, 385], [x - 60, 300], [x, 190], [x + 60, 300], [x + 125, 385], [x, 400]]), { fill: s === 'links' ? '#ff8cc6' : '#c79bff' });
      a.part('raam-' + s, [x, 560], () => {
        a.region('raam-' + s, raam(x, 525, 84, 85), { fill: '#ffe680' });
        a.line([[x, 485], [x, 608]], { open: true, w: 8 });
      });
    }
    // middentoren
    a.region('toren-midden', union(rect(330, 300, 340, 590)), { fill: '#fbf6ff' });
    a.region('dak-midden', smooth([[320, 315], [410, 220], [500, 120], [590, 220], [680, 315], [500, 335]]), { fill: '#ff6fae' });
    a.part('raam-boven', [500, 400], () => {
      a.region('raam-boven', hartVorm(500, 395, 42), { fill: '#ffe680' });
    });
    a.part('ogen', [500, 520], () => {
      a.eye('oog-links', 440, 520, 46, [5, 5]);
      a.eye('oog-rechts', 560, 520, 46, [-5, 5]);
    });
    a.region('wang-links', circle(400, 595, 28), { fill: '#ff9fb5' });
    a.region('wang-rechts', circle(600, 595, 28), { fill: '#ff9fb5' });
    a.line(smooth([[465, 600], [500, 625], [535, 600]], false), { open: true });
    a.part('deur', [500, 890], () => {
      a.region('deur', raam(500, 760, 150, 132), { fill: '#c98a5a' });
      a.line([[500, 690], [500, 890]], { open: true, w: 8 });
      a.ink(circle(475, 820, 9)); a.ink(circle(525, 820, 9));
    });
    // stenen-lijntjes
    for (const [x, y] of [[180, 700], [250, 800], [760, 690], [820, 790], [390, 800], [610, 780]]) a.line([[x, y], [x + 40, y]], { open: true, w: 8 });
  });
}
