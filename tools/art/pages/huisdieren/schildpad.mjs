// Schildpad: kop zit eerst half verstopt in het schild en komt dan naar buiten.
import { wangen } from './_kit.mjs';
export default function (a, h) {
  const { ellipse: E0, circle: C0, smooth, inter, diff, union, ribbon: R0, rect } = h;
  // alles iets groter en hoger tekenen: schaal 1.15 rond (450, 600), 30 naar links en 60 omhoog
  const T = s => typeof s[0] === 'number' ? [420 + (s[0] - 450) * 1.15, 540 + (s[1] - 600) * 1.15] : s.map(T);
  const ellipse = (...a) => T(E0(...a)), circle = (...a) => T(C0(...a));
  const ribbon = (pts, w0, w1) => R0(T(pts), w0 * 1.15, w1 * 1.15);
  const sm = (pts, c, n) => T(smooth(pts, c, n));
  a.part('figuur', T([450, 760]), () => {
    // kop (achter het schild, half verstopt)
    a.part('kop', T([640, 640]), () => {
      a.region('nek', ribbon([[560, 660], [650, 640], [710, 610]], 90, 90), { fill: '#9be07a' });
      a.region('kop', ellipse(735, 590, 105, 92), { fill: '#9be07a' });
      a.region('wang', circle(770, 630, 24), { fill: '#ff9fb5' });
      const oc = T([765, 565]); a.part('oog', oc, () => a.eye('oog', oc[0], oc[1], 42, [8, 2]));
      a.line(sm([[790, 640], [810, 652], [830, 636]], false), { open: true, w: 9 });
    });
    // staartje
    a.part('staartje', T([200, 750]), () => {
      a.region('staartje', sm([[230, 735], [150, 752], [125, 790], [180, 800], [235, 780]]), { fill: '#9be07a' });
    });
    // poten
    a.part('poot-achter', T([300, 760]), () => a.region('poot-achter', ellipse(290, 820, 70, 90), { fill: '#9be07a' }));
    a.part('poot-voor', T([580, 760]), () => a.region('poot-voor', ellipse(590, 820, 70, 90), { fill: '#9be07a' }));
    // schild
    const shell = union(inter(ellipse(440, 720, 300, 330), T(rect(100, 300, 700, 420))), ellipse(440, 720, 300, 40));
    a.region('schild', shell, { fill: '#7ccf6b' });
    a.region('schild-vlak-1', inter(shell, sm([[380, 460], [500, 460], [550, 560], [500, 650], [380, 650], [330, 560]], true, 3)), { fill: '#ffd23f' });
    a.region('schild-vlak-2', inter(shell, sm([[230, 500], [300, 470], [300, 630], [210, 640], [180, 560]], true, 3)), { fill: '#ffb347' });
    a.region('schild-vlak-3', inter(shell, sm([[580, 470], [650, 500], [700, 560], [680, 640], [600, 630]], true, 3)), { fill: '#ffb347' });
    a.region('schild-vlak-4', inter(shell, sm([[380, 400], [500, 400], [530, 420], [500, 440], [380, 440], [350, 420]], true, 3)), { fill: '#ff8fb1' });
    a.region('rand', R0(sm([[150, 725], [300, 755], [440, 762], [580, 755], [730, 725]], false), 69, 69), { fill: '#4fa83d' });
  });
}
