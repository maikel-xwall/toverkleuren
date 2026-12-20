// Vlinders en bloemen: de vlinders fladderen rond, de bloemen wiegen.
export default function (a, h) {
  const { ellipse, circle, union, ribbon, smooth, mirrorX, capsule } = h;
  const bloem = (n, cx, cy, r, kleur, hart, steelTot) => {
    a.part('bloem-' + n, [cx, steelTot], () => {
      a.region('steel-' + n, ribbon(smooth([[cx, cy], [cx + 12, (cy + steelTot) / 2], [cx, steelTot]], false, 8), 40, 44), { fill: '#7fd98f' });
      const bx = cx + (n === 2 ? -1 : 1) * 10, by = cy + (steelTot - cy) * 0.62;
      a.region('blad-' + n, smooth([[bx, by], [bx + (n === 2 ? -70 : 70), by - 55], [bx + (n === 2 ? -125 : 125), by - 25], [bx + (n === 2 ? -70 : 70), by + 18]]), { fill: '#a8f0b0' });
      a.part('kop-' + n, [cx, cy], () => {
        a.region('bloem-' + n, union(...[0, 60, 120, 180, 240, 300].map(d => circle(cx + r * 0.95 * Math.cos(d * Math.PI / 180), cy + r * 0.95 * Math.sin(d * Math.PI / 180), r * 0.62))), { fill: kleur });
        a.region('hart-' + n, circle(cx, cy, r * 0.72), { fill: hart });
        a.ink(circle(cx - r * 0.25, cy - r * 0.1, r * 0.1));
        a.ink(circle(cx + r * 0.25, cy - r * 0.1, r * 0.1));
        a.line(smooth([[cx - r * 0.22, cy + r * 0.2], [cx, cy + r * 0.36], [cx + r * 0.22, cy + r * 0.2]], false), { open: true, w: 8 });
      });
    });
  };
  const vlinder = (n, cx, cy, s, k1, k2) => {
    a.part('vlinder-' + n, [cx, cy], () => {
      for (const [kant, m] of [['links', x => x], ['rechts', x => mirrorX(x, cx)]]) {
        a.part(`vleugels-${n}-${kant}`, [cx, cy], () => {
          a.region(`vleugel-${n}-${kant}`, m(union(ellipse(cx - 78 * s, cy - 42 * s, 82 * s, 66 * s, -25), ellipse(cx - 58 * s, cy + 48 * s, 56 * s, 50 * s, 25))), { fill: k1 });
          a.region(`stip-${n}-${kant}`, m(circle(cx - 88 * s, cy - 46 * s, 34 * s)), { fill: k2 });
        });
      }
      a.line(smooth([[cx - 10 * s, cy - 90 * s], [cx - 30 * s, cy - 135 * s], [cx - 50 * s, cy - 150 * s]], false), { open: true, w: 8 });
      a.line(smooth([[cx + 10 * s, cy - 90 * s], [cx + 30 * s, cy - 135 * s], [cx + 50 * s, cy - 150 * s]], false), { open: true, w: 8 });
      a.ink(circle(cx - 50 * s, cy - 150 * s, 10));
      a.ink(circle(cx + 50 * s, cy - 150 * s, 10));
      a.region('lijf-' + n, union(capsule([cx, cy - 40 * s], [cx, cy + 75 * s], 40 * s, 30 * s), circle(cx, cy - 70 * s, 36 * s)), { fill: '#c8a8ff' });
      a.ink(circle(cx - 13 * s, cy - 74 * s, 6.5 * s));
      a.ink(circle(cx + 13 * s, cy - 74 * s, 6.5 * s));
    });
  };
  a.part('figuur', [500, 880], () => {
    a.region('gras', union(ellipse(500, 900, 440, 70), ellipse(260, 870, 170, 55), ellipse(760, 875, 170, 50)), { fill: '#a8f0b0' });
    bloem(1, 220, 620, 78, '#fff08a', '#ffc48a', 880);
    bloem(3, 790, 640, 78, '#9fd8ff', '#fff08a', 880);
    bloem(2, 505, 545, 96, '#ff9fc8', '#fff08a', 885);
  });
  vlinder(1, 260, 260, 1, '#ffc48a', '#ff9fc8');
  vlinder(2, 740, 250, 0.9, '#c8f0ff', '#c8a8ff');
}
