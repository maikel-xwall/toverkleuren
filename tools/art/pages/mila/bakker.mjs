// Mila de bakker: koksmuts, schort met een cupcake en een schaal vol koekjes. Op tafel een kom, een garde en een deegroller.
import { mila, hartVorm } from './_kit.mjs';
export default function (a, h) {
  const { ellipse, circle, smooth, union, inter, diff, roundRect, capsule, rect } = h;
  const cx = 360, cy = 368, r = 163;
  const P = (x, y) => [cx + x * r, cy + y * r];
  a.region('vloer', smooth([[40, 860], [500, 835], [960, 860], [965, 935], [500, 968], [35, 935]]), { fill: '#ffe0b3' });
  // raam
  a.region('raam', diff(roundRect(680, 110, 260, 240, 30), roundRect(705, 135, 210, 190, 18)), { fill: '#ffffff' });
  a.region('raam-lucht', roundRect(705, 135, 210, 190, 18), { fill: '#bfe6ff' });
  a.line([[810, 135], [810, 325]], { open: true, w: 10 });
  a.line([[705, 230], [915, 230]], { open: true, w: 10 });
  // tafel met bakspullen
  a.region('tafel', union(roundRect(615, 650, 345, 52, 20), roundRect(640, 690, 42, 215, 16), roundRect(892, 690, 42, 215, 16)), { fill: '#ffb03c' });
  a.region('tafelkleed', smooth([[615, 655], [960, 655], [955, 720], [900, 745], [845, 720], [790, 745], [735, 720], [680, 745], [622, 720]], true, 6), { fill: '#ff9fcf' });
  // kom met beslag en garde
  a.region('garde-steel', capsule([745, 520], [790, 420], 30, 26), { fill: '#c79bff' });
  a.line(smooth([[700, 590], [690, 545], [725, 520], [745, 545], [725, 590]], false), { open: true, w: 8 });
  a.region('beslag', ellipse(720, 560, 95, 26), { fill: '#fff1b8' });
  a.region('kom', smooth([[620, 560], [820, 560], [800, 620], [760, 650], [680, 650], [640, 620]], true, 6), { fill: '#7fd3ff' });
  // cupcake op tafel
  {
    a.region('cupcake-groot-bakje', smooth([[832, 560], [928, 560], [915, 648], [845, 648]], true, 3), { fill: '#a6eb8c' });
    a.region('cupcake-groot-room', union(circle(850, 545, 32), circle(910, 545, 32), circle(880, 515, 36), ellipse(880, 560, 58, 16)), { fill: '#ffb3d9' });
    a.region('kers', circle(880, 470, 18), { fill: '#ff5f7a' });
    a.line(smooth([[880, 455], [886, 438], [898, 428]], false), { open: true, w: 8 });
  }
  // deegroller
  a.region('deegroller', union(capsule([625, 638], [690, 638], 24), roundRect(682, 618, 186, 40, 18), capsule([860, 638], [940, 638], 24)), { fill: '#e8b073' });
  a.part('figuur', [360, 840], () => {
    mila(a, {
      cx, cy, r, strik: false, onder: 'rok', rokKleur: '#ffd23f', shirt: '#ff9fcf', armenVoor: true, hartjes: false, kraag: false,
      naShirt: () => {
        a.region('schort', smooth([P(-0.34, 0.98), P(0.34, 0.98), P(0.38, 1.5), P(0.6, 1.62), P(0.62, 2.18), P(0, 2.22), P(-0.62, 2.18), P(-0.6, 1.62), P(-0.38, 1.5)], true, 6), { fill: '#ffffff' });
        a.region('cupcake-bakje', smooth([P(-0.2, 1.24), P(0.2, 1.24), P(0.15, 1.48), P(-0.15, 1.48)], true, 3), { fill: '#7fd3ff' });
        a.region('cupcake-room', union(circle(...P(-0.12, 1.17), 0.11 * r), circle(...P(0.12, 1.17), 0.11 * r), circle(...P(0, 1.09), 0.12 * r), ellipse(...P(0, 1.23), 0.23 * r, 0.06 * r)), { fill: '#ffb3d9' });
        for (const y of [2.0]) a.line(smooth([P(-0.55, y), P(0, y + 0.04), P(0.55, y)], false), { open: true, w: 8 });
      },
      armL: { hand: P(-0.86, 2.0), armband: true },
      armR: {
        hand: P(0.86, 2.0),
        inHand: () => {
          for (const [i, x] of [[1, -0.46], [2, 0], [3, 0.46]]) {
            a.region('koekje-' + i, circle(...P(x, 1.8), 0.21 * r), { fill: '#e8b073' });
            for (const [dx, dy] of [[-0.08, -0.06], [0.07, -0.08], [0.02, 0.08]]) a.ink(circle(...P(x + dx, 1.8 + dy), 0.035 * r));
          }
          a.region('schaal', smooth([P(-1.0, 1.97), P(1.0, 1.97), P(0.84, 2.15), P(-0.84, 2.15)], true, 4), { fill: '#c79bff' });
        },
      },
      naHoofd: () => {
        a.part('muts', P(0, -0.85), () => {
          a.region('muts', union(circle(...P(-0.42, -1.28), 0.3 * r), circle(...P(0, -1.42), 0.36 * r), circle(...P(0.42, -1.28), 0.3 * r), roundRect(cx - 0.6 * r, cy - 1.3 * r, 1.2 * r, 0.4 * r, 10)), { fill: '#ffffff' });
          a.line(smooth([P(-0.2, -1.12), P(-0.2, -1.3), P(-0.28, -1.4)], false), { open: true, w: 8 });
          a.line(smooth([P(0.22, -1.12), P(0.22, -1.3), P(0.3, -1.4)], false), { open: true, w: 8 });
          a.region('muts-band', roundRect(cx - 0.66 * r, cy - 0.98 * r, 1.32 * r, 0.3 * r, 0.12 * r), { fill: '#ffc2e2' });
          a.region('muts-hartje', hartVorm(...P(0, -0.83), 0.12 * r), { fill: '#ff6fae' });
        });
      },
    });
  });
}
