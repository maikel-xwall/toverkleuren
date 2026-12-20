// Graafmachine: de arm met de graafbak beweegt op en neer, de rupsband rolt een stukje.
import { ogen, lach, zon, wolk } from './_kit.mjs';
export default function (a, h) {
  const { ellipse, circle, smooth, union, diff, inter, roundRect, rect, poly, capsule, rotate } = h;
  zon(a, 120, 120, 56);
  wolk(a, 'wolk', 520, 120, 90);
  a.region('grond', smooth([[15, 820], [300, 800], [600, 815], [985, 795], [985, 975], [15, 975]], true, 8), { fill: '#e0b98a' });
  a.region('zandhoop', smooth([[700, 860], [770, 760], [860, 720], [950, 770], [985, 860]], true, 8), { fill: '#ffd98a' });
  a.region('steen-1', ellipse(130, 905, 50, 32), { fill: '#a9a3b8' });
  a.region('steen-2', ellipse(470, 925, 40, 28), { fill: '#a9a3b8' });
  a.part('figuur', [400, 820], () => {
    // rupsband
    a.region('rupsband', roundRect(80, 700, 560, 150, 75), { fill: '#4a4458' });
    for (let i = 0; i < 4; i++) {
      const cx = 160 + i * 133;
      a.part('rol-' + (i + 1), [cx, 775], () => {
        a.region('rol-' + (i + 1), circle(cx, 775, 50), { fill: '#d9d4e6' });
        a.ink(circle(cx, 775, 13));
        for (let k = 0; k < 3; k++) { const d = (k * 120 + 30) * Math.PI / 180; a.line([[cx + Math.cos(d) * 18, 775 + Math.sin(d) * 18], [cx + Math.cos(d) * 38, 775 + Math.sin(d) * 38]], { open: true, w: 8 }); }
      });
    }
    // draaiplateau en cabine
    a.region('plateau', roundRect(120, 640, 480, 70, 26), { fill: '#9a94a8' });
    a.region('motor', roundRect(100, 460, 230, 190, 30), { fill: '#ffd23f' });
    a.region('uitlaat', union(roundRect(150, 380, 36, 90, 14), roundRect(140, 370, 56, 30, 12)), { fill: '#4a4458' });
    a.region('rooster', roundRect(130, 500, 120, 110, 20), { fill: '#ffb03c' });
    for (const y of [530, 555, 580]) a.line([[150, y], [230, y]], { open: true, w: 8 });
    a.region('cabine', roundRect(320, 330, 260, 320, 40), { fill: '#ffd23f' });
    a.region('cabine-dak', roundRect(305, 310, 290, 50, 24), { fill: '#ffb03c' });
    a.region('raam', roundRect(360, 380, 180, 160, 30), { fill: '#bfe9ff' });
    ogen(a, [415, 455], [488, 455], 32, [6, 2]);
    lach(a, [[420, 510], [452, 528], [490, 508]]);
    // arm met graafbak
    a.part('arm', [590, 560], () => {
      a.region('arm', union(capsule([560, 570], [760, 330], 64), capsule([760, 330], [850, 560], 54)), { fill: '#ffb03c' });
      a.ink(circle(760, 330, 14)); a.ink(circle(590, 560, 14));
      a.part('bak', [850, 560], () => {
        const bak = union(smooth([[810, 550], [900, 540], [930, 600], [905, 690], [840, 700], [800, 640]], true, 8),
          smooth([[820, 680], [845, 740], [870, 690], [895, 740], [912, 670]], true, 3));
        a.region('bak', bak, { fill: '#9a94a8' });
        a.ink(circle(850, 560, 14));
      });
    });
  });
}
