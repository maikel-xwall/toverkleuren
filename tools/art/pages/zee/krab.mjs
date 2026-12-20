// Krab: loopt zijwaarts en knipt met de scharen.
export default function (a, h) {
  const { ellipse, circle, smooth, inter, diff, capsule, ribbon, mirrorX, poly } = h;
  const side = (s, fn) => fn(s === 'links' ? (sh => sh) : (sh => mirrorX(sh, 500)), s === 'links' ? 1 : -1);
  a.part('figuur', [500, 560], () => {
    // poten
    for (const s of ['links', 'rechts']) side(s, (m, k) => {
      a.part('poten-' + s, [500 - k * 170, 600], () => {
        a.region(`poot-${s}-1`, m(ribbon(smooth([[340, 560], [240, 560], [175, 620]], false), 46, 40)), { fill: '#ff6b5b' });
        a.region(`poot-${s}-2`, m(ribbon(smooth([[345, 615], [250, 650], [205, 720]], false), 46, 40)), { fill: '#ff6b5b' });
        a.region(`poot-${s}-3`, m(ribbon(smooth([[370, 660], [300, 720], [280, 790]], false), 46, 40)), { fill: '#ff6b5b' });
      });
    });
    // scharen
    for (const s of ['links', 'rechts']) side(s, (m, k) => {
      const piv = m([[330, 480]])[0];
      a.part('schaar-' + s, piv, () => {
        a.region('arm-' + s, m(ribbon(smooth([[340, 490], [270, 420], [225, 345]], false), 50, 46)), { fill: '#ff6b5b' });
        const claw = circle(200, 270, 92);
        const wedge = poly([[205, 282], [60, 195], [150, 110]]);
        a.region('schaar-' + s, m(diff(claw, wedge)), { fill: '#ff4b3e' });
        const jp = m([[205, 282]])[0];
        a.part('knip-' + s, jp, () => {
          a.region('knip-' + s, m(inter(circle(200, 270, 92), wedge)), { fill: '#ff4b3e' });
        });
      });
    });
    // ogen op steeltjes
    for (const s of ['links', 'rechts']) side(s, (m, k) => {
      a.part('steel-' + s, m([[440, 420]])[0], () => {
        a.region('steel-' + s, m(ribbon(smooth([[440, 420], [430, 340], [420, 290]], false), 40, 34)), { fill: '#ff6b5b' });
        const ec = m([[415, 255]])[0];
        a.part('oog-' + s, ec, () => { a.eye('oog-' + s, ec[0], ec[1], 52, [k * 8, 6]); });
      });
    });
    // lijf
    const body = ellipse(500, 560, 235, 165);
    a.region('lijf', body, { fill: '#ff6b5b' });
    a.region('schild', inter(body, ellipse(500, 470, 200, 95)), { fill: '#ff8f6b' });
    a.region('wang-links', circle(410, 600, 30), { fill: '#ff9fb5' });
    a.region('wang-rechts', circle(590, 600, 30), { fill: '#ff9fb5' });
    a.line(smooth([[460, 590], [500, 625], [540, 590]], false), { open: true });
  });
}
