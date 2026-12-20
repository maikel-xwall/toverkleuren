// Trekker: rijdt (wielen draaien), schudt een beetje en puft rookwolkjes uit de uitlaat.
import { ogen, wangen, lach } from './_kit.mjs';
export default function (a, h) {
  const { ellipse, circle, smooth, union, inter, diff, roundRect, rect, poly } = h;
  const wiel = (naam, cx, cy, R) => a.part(naam, [cx, cy], () => {
    const nokken = [];
    for (let i = 0; i < 12; i++) { const d = i * 30 * Math.PI / 180; nokken.push(h.rotate(rect(cx - R * 0.16, cy - R - R * 0.1, R * 0.32, R * 0.25), i * 30, cx, cy)); }
    a.region(naam + '-band', diff(union(circle(cx, cy, R * 0.94), ...nokken), circle(cx, cy, R * 0.62)), { fill: '#4a4458' });
    a.region(naam + '-velg', diff(circle(cx, cy, R * 0.62), circle(cx, cy, R * 0.26)), { fill: '#ffd04a' });
    a.region(naam + '-naaf', circle(cx, cy, R * 0.26), { fill: '#ff7f3f' });
    for (let i = 0; i < 4; i++) { const d = (i * 90 + 45) * Math.PI / 180; a.ink(circle(cx + Math.cos(d) * R * 0.44, cy + Math.sin(d) * R * 0.44, R * 0.07)); }
  });
  a.part('figuur', [500, 640], () => {
    a.part('uitlaat', [660, 450], () => a.region('uitlaat', union(roundRect(640, 330, 40, 150, 16), roundRect(630, 320, 60, 34, 14)), { fill: '#9a94a8' }));
    a.region('cabine', roundRect(200, 280, 300, 340, 40), { fill: '#ff5a5a' });
    a.region('raam', roundRect(240, 320, 220, 170, 30), { fill: '#bfe9ff' });
    a.region('dak', roundRect(180, 250, 340, 60, 30), { fill: '#d63d3d' });
    a.region('motorkap', roundRect(470, 450, 380, 200, 50), { fill: '#ff5a5a' });
    a.region('rooster', roundRect(800, 480, 70, 150, 24), { fill: '#9a94a8' });
    a.region('lamp', circle(840, 450, 36), { fill: '#fff59e' });
    a.region('onderstel', roundRect(180, 600, 680, 80, 34), { fill: '#d63d3d' });
    wiel('wiel-achter', 320, 700, 185);
    a.region('spatbord', diff(inter(circle(320, 700, 210), rect(100, 470, 440, 150)), circle(320, 700, 190)), { fill: '#d63d3d' });
    wiel('wiel-voor', 740, 765, 110);
    ogen(a, [590, 535], [700, 535], 40, [5, 4]);
    wangen(a, [[555, 600], [745, 600]], 22);
    lach(a, [[615, 598], [645, 618], [675, 598]]);
  });
}
