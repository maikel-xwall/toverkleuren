// Paddenstoelhuisje: het deurtje gaat open en de lichtjes gaan aan.
export default function (a, h) {
  const { ellipse, circle, union, inter, rect, smooth } = h;
  const bloem = (id, cx, cy, kleur) => a.part(id, [cx, cy + 90], () => {
    a.line([[cx, cy + 40], [cx, cy + 95]], { open: true, w: 12 });
    a.region(id, union(...[0, 72, 144, 216, 288].map(d => circle(cx + 34 * Math.cos((d - 90) * Math.PI / 180), cy + 34 * Math.sin((d - 90) * Math.PI / 180), 30))), { fill: kleur });
    a.ink(circle(cx, cy, 14));
  });
  a.part('figuur', [500, 870], () => {
    a.region('gras', union(ellipse(500, 885, 410, 62), ellipse(300, 860, 140, 50), ellipse(700, 862, 150, 48)), { fill: '#a8f0b0' });
    bloem('bloem-links', 200, 790, '#ff9fc8');
    bloem('bloem-rechts', 805, 800, '#9fd8ff');
    const muur = smooth([[350, 540], [650, 540], [690, 700], [700, 860], [300, 860], [310, 700]]);
    a.region('muur', muur, { fill: '#fff1d6' });
    a.region('onderkant', ellipse(500, 548, 300, 46), { fill: '#ffd2c2' });
    // ramen
    for (const [s, x] of [['links', 390], ['rechts', 610]]) {
      a.part('raam-' + s, [x, 650], () => {
        a.region('raam-' + s, circle(x, 650, 50), { fill: '#fff08a' });
        a.line([[x - 50, 650], [x + 50, 650]], { open: true, w: 8 });
        a.line([[x, 600], [x, 700]], { open: true, w: 8 });
      });
    }
    // deur
    const deur = union(rect(440, 730, 120, 135), circle(500, 730, 60));
    a.region('deuropening', deur, { fill: '#ffc54a' });
    a.part('deur', [440, 790], () => {
      a.region('deur', deur, { fill: '#c98a5a' });
      a.ink(circle(538, 800, 11));
    });
    // hoed
    a.part('hoed', [500, 550], () => {
      const hoed = union(inter(ellipse(500, 520, 350, 330), rect(140, 160, 720, 380)), ellipse(500, 535, 352, 40));
      a.region('hoed', hoed, { fill: '#ff6b7a' });
      [[360, 300, 52], [520, 240, 44], [640, 340, 50], [470, 430, 46], [270, 450, 38], [745, 465, 36]].forEach(([x, y, r], i) =>
        a.region('stip-' + (i + 1), inter(hoed, circle(x, y, r)), { fill: '#ffffff' }));
    });
  });
}
