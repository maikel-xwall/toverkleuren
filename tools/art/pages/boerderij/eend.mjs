// Eend met eendjes: zwemmen achter elkaar aan door het water.
import { oog } from './_kit.mjs';
export default function (a, h) {
  const { ellipse, circle, smooth, union, inter, roundRect, poly } = h;
  a.part('zon', [830, 170], () => a.region('zon', circle(830, 170, 70), { fill: '#ffe45c' }));
  a.region('riet', union(roundRect(95, 520, 34, 260, 17), roundRect(150, 480, 34, 300, 17)), { fill: '#7ccf5a' });
  a.region('rietpluim', union(roundRect(88, 470, 48, 110, 24), roundRect(143, 430, 48, 110, 24)), { fill: '#a8794f' });
  a.part('figuur', [490, 640], () => {
    const eendje = (n, cx, cy) => a.part('eendje-' + n, [cx, cy + 40], () => {
      a.region(`eendje-${n}`, union(smooth([[cx - 95, cy - 10], [cx - 40, cy - 50], [cx + 60, cy - 40], [cx + 85, cy + 20], [cx + 20, cy + 60], [cx - 70, cy + 50]]), circle(cx + 50, cy - 85, 55)), { fill: '#ffe45c' });
      a.region(`eendje-${n}-vleugel`, ellipse(cx - 10, cy + 5, 48, 28, -12), { fill: '#ffd02e' });
      a.region(`eendje-${n}-snavel`, ellipse(cx + 112, cy - 72, 38, 17, 8), { fill: '#ff9a2e' });
      a.part(`eendje-${n}-oog`, [cx + 62, cy - 98], () => a.eye(`eendje-${n}-oog`, cx + 62, cy - 98, 22, [5, 3]));
    });
    eendje(2, 175, 700);
    eendje(1, 395, 705);
    a.part('eend', [650, 640], () => {
      a.region('lijf', smooth([[480, 640], [520, 560], [640, 545], [760, 575], [800, 650], [720, 730], [560, 735], [470, 700], [440, 600]]), { fill: '#ffffff' });
      a.part('vleugel', [690, 610], () => a.region('vleugel', smooth([[700, 600], [620, 580], [540, 610], [560, 670], [650, 680]]), { fill: '#e6e0ff' }));
      a.part('kop', [740, 560], () => {
        a.region('nek', ribbon2(h, [[735, 600], [750, 540], [760, 500]], 110), { fill: '#ffffff' });
        a.region('kop', circle(770, 455, 90), { fill: '#ffffff' });
        a.region('snavel', smooth([[830, 460], [895, 445], [925, 480], [875, 505], [825, 495]]), { fill: '#ffa630' });
        oog(a, 'oog', [785, 430], 32, [6, 3]);
        a.region('wang', circle(800, 490, 20), { fill: '#ff9fb5' });
      });
    });
  });
  // water (staat stil, vóór de eenden) met golfjes
  const top = [];
  for (let x = 60; x <= 940; x += 10) top.push([x, 720 + 14 * Math.sin(x / 38)]);
  a.region('water', inter(roundRect(60, 640, 880, 270, 80), poly([...top, [940, 960], [60, 960]])), { fill: '#7fd3ff' });
  a.part('golfjes', [500, 820], () => {
    a.line(smooth([[170, 800], [210, 785], [250, 800]], false), { open: true });
    a.line(smooth([[470, 840], [510, 825], [550, 840]], false), { open: true });
    a.line(smooth([[730, 800], [770, 785], [810, 800]], false), { open: true });
  });
}
function ribbon2(h, pts, w) { return h.ribbon(h.smooth(pts, false), w, w * 0.9); }
