// Politieauto: zwaailichten op het dak knipperen blauw en rood. Rijdt een stukje heen en weer.
import { wiel, ogen, lach, wolk, weg, rr4 } from './_kit.mjs';
export default function (a, h) {
  const { ellipse, circle, smooth, union, diff, inter, roundRect, rect, poly } = h;
  wolk(a, 'wolk', 560, 120, 90);
  // huisje en boom op de achtergrond
  a.region('huis', rect(50, 280, 190, 330), { fill: '#ffe3a3' });
  a.region('dak', smooth([[30, 290], [145, 170], [260, 290]], true, 3), { fill: '#ff8c6b' });
  a.region('huisraam', roundRect(95, 330, 100, 90, 14), { fill: '#bfe9ff' });
  a.line([[145, 330], [145, 420]], { open: true, w: 8 }); a.line([[95, 375], [195, 375]], { open: true, w: 8 });
  a.region('boom-stam', rect(845, 380, 50, 200), { fill: '#b07a4a' });
  a.region('boom', union(circle(870, 300, 95), circle(800, 350, 60), circle(935, 355, 55)), { fill: '#7fd36b' });
  weg(a, 830);
  a.part('figuur', [500, 800], () => {
    a.part('zwaailicht', [470, 315], () => {
      a.region('lichtbalk', roundRect(370, 320, 200, 40, 16), { fill: '#9a94a8' });
      a.region('licht-links', rr4(385, 262, 85, 62, [36, 0, 0, 0]), { fill: '#4f9dff' });
      a.region('licht-rechts', rr4(470, 262, 85, 62, [0, 36, 0, 0]), { fill: '#9fd0ff' });
    });
    const dak = smooth([[210, 560], [250, 440], [300, 365], [420, 352], [600, 352], [680, 380], [780, 560]], true, 8);
    a.region('carrosserie', union(dak, rr4(60, 520, 880, 230, [70, 110, 40, 40])), { fill: '#ffffff' });
    a.region('achterraam', smooth([[285, 510], [310, 420], [340, 395], [470, 395], [470, 510]], true, 4), { fill: '#bfe9ff' });
    a.region('voorraam', smooth([[505, 510], [505, 395], [615, 395], [660, 420], [720, 510]], true, 4), { fill: '#bfe9ff' });
    a.region('streep', rect(60, 590, 880, 60), { fill: '#4f9dff' });
    a.region('streep-geel', rect(60, 650, 880, 34), { fill: '#ffd23f' });
    a.line([[488, 525], [488, 735]], { open: true, w: 8 });
    a.ink(roundRect(415, 555, 50, 16, 8)); a.ink(roundRect(700, 555, 50, 16, 8));
    a.region('koplamp', ellipse(905, 560, 34, 28), { fill: '#fff59e' });
    a.region('achterlicht', roundRect(60, 540, 40, 50, 12), { fill: '#ff4d4d' });
    a.region('bumper-voor', roundRect(900, 680, 70, 60, 22), { fill: '#9a94a8' });
    a.region('bumper-achter', roundRect(30, 680, 70, 60, 22), { fill: '#9a94a8' });
    ogen(a, [568, 445], [640, 445], 30, [5, 2]);
    lach(a, [[575, 488], [605, 500], [640, 486]], 8);
    wiel(a, 'wiel-achter', 250, 750, 100);
    wiel(a, 'wiel-voor', 750, 750, 100);
  });
}
