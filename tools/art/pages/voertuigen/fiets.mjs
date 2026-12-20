// Fiets: een vrolijke fiets met een mandje vol bloemen. De wielen en trappers draaien.
import { ogen, lach, zon, wolk, bloem, vogel } from './_kit.mjs';
export default function (a, h) {
  const { ellipse, circle, smooth, union, diff, inter, roundRect, rect, poly, capsule } = h;
  zon(a, 120, 120, 54);
  wolk(a, 'wolk', 520, 130, 85);
  vogel(a, 820, 120, 26); vogel(a, 900, 165, 20);
  a.region('gras', smooth([[15, 860], [300, 840], [600, 855], [985, 835], [985, 975], [15, 975]], true, 8), { fill: '#a6e07c' });
  const W1 = [270, 700], W2 = [730, 700], R = 165, BB = [480, 700];
  const fietswiel = (naam, [cx, cy]) => a.part(naam, [cx, cy], () => {
    a.region(naam + '-band', diff(circle(cx, cy, R), circle(cx, cy, R - 34)), { fill: '#4a4458' });
    a.region(naam + '-binnen', diff(circle(cx, cy, R - 34), circle(cx, cy, 30)), { fill: '#ffffff' });
    for (let i = 0; i < 8; i++) { const d = i * 45 * Math.PI / 180; a.line([[cx + Math.cos(d) * 30, cy + Math.sin(d) * 30], [cx + Math.cos(d) * (R - 34), cy + Math.sin(d) * (R - 34)]], { open: true, w: 8 }); }
    a.region(naam + '-naaf', circle(cx, cy, 30), { fill: '#ffd23f' });
    a.ink(circle(cx + 12, cy - 8, 7));
  });
  a.part('figuur', [500, 700], () => {
    fietswiel('wiel-achter', W1);
    fietswiel('wiel-voor', W2);
    const S = [410, 430], K = [690, 420], V = [705, 500];
    // spatborden
    a.region('spatbord-achter', diff(inter(circle(...W1, R + 34), poly([[W1[0], W1[1]], [W1[0] - 300, W1[1] - 40], [W1[0] - 200, W1[1] - 300], [W1[0] + 160, W1[1] - 300]])), circle(...W1, R + 4)), { fill: '#ff8cc6' });
    a.region('spatbord-voor', diff(inter(circle(...W2, R + 34), poly([[W2[0], W2[1]], [W2[0] - 120, W2[1] - 300], [W2[0] + 220, W2[1] - 300], [W2[0] + 300, W2[1] - 40]])), circle(...W2, R + 4)), { fill: '#ff8cc6' });
    const frame = union(capsule(BB, S, 38), capsule([420, 470], [700, 455], 38), capsule(BB, V, 38), capsule(W1, BB, 32),
      capsule(W1, [415, 480], 32), capsule(K, W2, 36), capsule([405, 440], [395, 390], 30));
    a.region('frame', frame, { fill: '#5fb6ff' });
    // kettingkast
    a.region('kettingkast', union(ellipse(380, 700, 120, 36), circle(480, 700, 56)), { fill: '#ffd23f' });
    // trappers
    a.part('trapper', BB, () => {
      const p1 = [BB[0] + 50, BB[1] + 95];
      a.region('crank', capsule(BB, p1, 32), { fill: '#9a94a8' });
      a.region('pedalen', roundRect(p1[0] - 46, p1[1] - 18, 92, 38, 14), { fill: '#4a4458' });
      a.ink(circle(480, 700, 14));
    });
    // zadel
    a.region('zadel', smooth([[300, 380], [380, 360], [470, 372], [470, 405], [390, 410], [310, 410]], true, 8), { fill: '#b07a4a' });
    // stuur
    a.region('stuurpen', capsule(K, [680, 330], 30), { fill: '#9a94a8' });
    a.region('stuur', capsule([680, 330], [585, 310], 30), { fill: '#9a94a8' });
    a.region('handvat', capsule([600, 312], [540, 300], 42), { fill: '#ff5a5a' });
    a.part('bel', [640, 300], () => {
      a.region('bel', union(ellipse(640, 290, 30, 24), rect(615, 290, 50, 18)), { fill: '#ffd23f' });
    });
    // mandje met bloemen (en een vrolijk gezichtje)
    a.region('blad-1', ellipse(720, 345, 50, 24, -30), { fill: '#7fd36b' });
    a.region('blad-2', ellipse(915, 345, 50, 24, 30), { fill: '#7fd36b' });
    bloem(a, 'bloem-1', 745, 295, 58, '#ff5a5a');
    bloem(a, 'bloem-2', 885, 295, 58, '#c79bff');
    bloem(a, 'bloem-3', 815, 215, 60, '#ff8cc6');
    a.region('mandje', smooth([[700, 360], [930, 360], [905, 520], [725, 520]], true, 3), { fill: '#e0b98a' });
    a.region('mandje-rand', roundRect(690, 345, 250, 40, 18), { fill: '#b07a4a' });
    ogen(a, [775, 430], [850, 430], 28, [5, 2]);
    lach(a, [[785, 478], [812, 494], [842, 478]], 8);
    a.region('lamp', ellipse(950, 470, 28, 34), { fill: '#fff59e' });
  });
}
