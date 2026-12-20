// Bus: een vrolijke bus met kinderen achter de ramen. De wielen draaien, de bus wipt een beetje.
import { wiel, ogen, lach, zon, wolk, weg, rr4 } from './_kit.mjs';
export default function (a, h) {
  const { ellipse, circle, smooth, union, diff, inter, roundRect, rect, poly } = h;
  zon(a, 120, 115, 52);
  wolk(a, 'wolk', 560, 110, 85);
  wolk(a, 'wolk-2', 860, 150, 65);
  weg(a, 830);
  a.part('figuur', [500, 800], () => {
    a.region('bus', rr4(40, 290, 920, 470, [60, 90, 30, 30]), { fill: '#ffd23f' });
    a.region('dak', rr4(40, 290, 920, 60, [60, 90, 0, 0]), { fill: '#ffb03c' });
    a.region('streep', rect(40, 610, 920, 44), { fill: '#ff5a5a' });
    // ramen met kinderen
    const kids = [
      ['#ffdcc2', '#7a4b2a'], ['#c98a5c', '#2b2233'], ['#ffe2cc', '#fbe08c'],
    ];
    for (let i = 0; i < 3; i++) {
      const x = 80 + i * 175;
      const raam = roundRect(x, 380, 150, 190, 30);
      a.region('raam-' + (i + 1), raam, { fill: '#bfe9ff' });
      const hx = x + 75, hy = 490;
      a.region('haar-' + (i + 1), inter(raam, union(circle(hx, hy - 8, 56), i === 2 ? union(circle(hx - 52, hy + 10, 26), circle(hx + 52, hy + 10, 26)) : circle(hx, hy - 8, 1))), { fill: kids[i][1] });
      a.region('kind-' + (i + 1), inter(raam, union(ellipse(hx, hy + 12, 48, 46), ellipse(hx, hy + 85, 62, 30))), { fill: kids[i][0] });
      a.ink(circle(hx - 17, hy + 8, 7)); a.ink(circle(hx + 17, hy + 8, 7));
      a.line(smooth([[hx - 16, hy + 30], [hx, hy + 40], [hx + 16, hy + 30]], false), { open: true, w: 7 });
    }
    // deur
    a.region('deur', roundRect(615, 370, 130, 380, 18), { fill: '#bfe9ff' });
    a.line([[680, 380], [680, 740]], { open: true, w: 10 });
    // voorruit met ogen
    a.region('voorruit', rr4(775, 370, 160, 210, [20, 70, 20, 20]), { fill: '#bfe9ff' });
    ogen(a, [818, 455], [890, 455], 30, [6, 2]);
    lach(a, [[820, 520], [855, 540], [895, 518]]);
    a.region('bordje', roundRect(320, 300, 300, 42, 18), { fill: '#ffffff' });
    a.region('koplamp', ellipse(925, 660, 28, 34), { fill: '#fff59e' });
    a.region('bumper', roundRect(890, 710, 90, 50, 20), { fill: '#9a94a8' });
    a.region('bumper-achter', roundRect(20, 710, 80, 50, 20), { fill: '#9a94a8' });
    wiel(a, 'wiel-achter', 230, 765, 100);
    wiel(a, 'wiel-voor', 790, 765, 100);
  });
}
