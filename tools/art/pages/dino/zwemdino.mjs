// Zwemmend reptiel uit de tijd van de dino's (plesiosaurus): lange nek en vier grote zwemvinnen.
import { zon, wolkVorm, kopVorm, gezicht, staartVorm, vlekken, BUIK } from './_kit.mjs';
export default function (a, h) {
  const { circle, ellipse, union, inter, smooth, ribbon, rotate } = h;
  zon(a, 850, 110, 50);
  a.part('wolk', [180, 110], () => a.region('wolk', wolkVorm(180, 115, 85), { fill: '#e6f6ff' }));
  const top = [];
  for (let i = 0; i <= 60; i++) top.push([-10 + 1020 * i / 60, 225 + Math.sin(i / 60 * Math.PI * 10) * 16]);
  a.region('water', h.poly([...top, [1010, 1010], [-10, 1010]]), { fill: '#9fdcff' });
  a.region('zand', h.union(smooth([[-10, 880], [250, 845], [500, 870], [760, 840], [1010, 875]], false).concat([[1010, 1010], [-10, 1010]])), { fill: '#ffe3a3' });
  const wier = (id, x, y, hh, f) => {
    const pts = []; for (let i = 0; i <= 6; i++) pts.push([x + Math.sin(i * 1.3) * 22, y - hh * i / 6]);
    a.part(id, [x, y], () => a.region(id, ribbon(smooth(pts, false), 50, 30), { fill: f }));
  };
  wier('wier', 90, 880, 300, '#5fc45a'); wier('wier-2', 145, 870, 200, '#8fd66f'); wier('wier-3', 900, 875, 260, '#5fc45a');
  a.region('schelp', union(...[-2, -1, 0, 1, 2].map(i => ellipse(720 + i * 18, 860, 16, 40, i * 14))), { fill: '#ffb3d9' });
  a.part('visje', [800, 700], () => {
    a.region('visje-staart', smooth([[830, 700], [880, 665], [870, 700], [880, 735]]), { fill: '#ffb35c' });
    a.region('visje', ellipse(790, 700, 52, 36), { fill: '#ffd23f' });
    a.ink(circle(765, 693, 7));
  });
  const K = '#6fd3c4', D = '#46b3a4';
  a.part('figuur', [450, 560], () => {
    const vin = (x, y, rot, l) => rotate(smooth([[x - 20, y - 30], [x + l * 0.45, y - 42], [x + l, y - 12], [x + l * 0.95, y + 18], [x + l * 0.45, y + 40], [x - 20, y + 30]]), rot, x, y);
    a.part('vin-achter-2', [320, 600], () => a.region('vin-achter-2', vin(320, 590, 140, 150), { fill: D }));
    a.part('vin-voor-2', [560, 600], () => a.region('vin-voor-2', vin(560, 590, 40, 150), { fill: D }));
    a.region('staart', staartVorm([[290, 560], [200, 580], [140, 620]], 90, 30), { fill: K });
    a.part('nek', [560, 500], () => {
      const nek = ribbon(smooth([[520, 520], [610, 430], [660, 340], [690, 300]], false), 110, 70);
      a.region('nek', nek, { fill: K });
      a.region('kop', kopVorm(705, 280, 82), { fill: K });
      gezicht(a, 705, 280, 82, { oogPart: 'oog' });
    });
    const lijf = ellipse(430, 560, 185, 125, -5);
    a.region('lijf', lijf, { fill: K });
    a.region('buik', inter(lijf, ellipse(440, 655, 150, 62)), { fill: BUIK });
    vlekken(a, 'vlek', lijf, [[360, 510, 34, 26], [450, 490, 28, 22], [290, 560, 26, 22]], D);
    a.part('vin-achter', [330, 630], () => a.region('vin-achter', vin(330, 620, 150, 165), { fill: K }));
    a.part('vin-voor', [540, 630], () => a.region('vin-voor', vin(540, 620, 55, 165), { fill: K }));
  });
}
