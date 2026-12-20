// Pegasus: vliegt met grote vleugelslagen.
import { kop, poot, pluk, LIJF } from './_kit.mjs';
const MANEN = ['#9fd8ff', '#c8a8ff', '#ff9fc8', '#9fd8ff', '#c8a8ff', '#ff9fc8'];
export default function (a, h) {
  const { ellipse, union, ribbon, smooth, inter } = h;
  const P = [440, 510];
  const W = smooth([[440, 510], [432, 410], [388, 308], [305, 212], [200, 148], [100, 118], [72, 185], [150, 238], [90, 302], [172, 348], [138, 412], [232, 445], [245, 505], [330, 525], [392, 545]]);
  const kant = (p1, p2) => { // halfvlak links van p1→p2
    const dx = p2[0] - p1[0], dy = p2[1] - p1[1], l = Math.hypot(dx, dy), ux = dx / l * 3000, uy = dy / l * 3000, nx = dy / l * 3000, ny = -dx / l * 3000;
    return [[p1[0] - ux, p1[1] - uy], [p1[0] + ux, p1[1] + uy], [p1[0] + ux + nx, p1[1] + uy + ny], [p1[0] - ux + nx, p1[1] - uy + ny]];
  };
  const L1 = [[150, 238], [380, 430]], L2 = [[172, 348], [380, 460]], L3 = [[232, 445], [380, 495]];
  const schaal = (sh, k, c, d) => sh.map(([x, y]) => [c[0] + (x - c[0]) * k + d[0], c[1] + (y - c[1]) * k + d[1]]);
  a.part('figuur', [480, 560], () => {
    // verre vleugel
    a.part('vleugel-ver', [520, 500], () => {
      a.region('vleugel-ver', h.rotate(union(...[[[400, 450], [130, 155], 118], [[392, 480], [95, 270], 116], [[385, 505], [130, 370], 112]].map(([b, t, w]) => ribbon([b, [(b[0] + t[0]) / 2, (b[1] + t[1]) / 2 - 18], t], w * 0.8, w)), ellipse(410, 445, 120, 100, -40)).map(p => p.map(r => schaal(r, 0.85, P, [90, 50]))), 22, 530, 500), { fill: '#d4c4ff' });
    });
    a.part('achterbeen', [330, 640], () => poot(a, 'poot-achter', [330, 640], [195, 720], 74));
    a.part('voorbeen-ver', [620, 630], () => poot(a, 'poot-voor-ver', [620, 630], [735, 690], 70));
    a.part('staart', [265, 560], () => {
      a.region('staart-1', pluk([270, 545], 190, 190, 96, -60), { fill: MANEN[1] });
      a.region('staart-2', pluk([275, 575], 165, 170, 92, -55), { fill: MANEN[0] });
    });
    a.region('lijf', union(ellipse(460, 585, 215, 120), ribbon(smooth([[570, 570], [630, 480], [690, 400]], false, 8), 150, 130)), { fill: LIJF });
    a.part('voorbeen', [570, 650], () => poot(a, 'poot-voor', [570, 650], [690, 730], 76));
    kop(a, {
      x: 725, y: 355, s: 1.05, hoorn: false, manenKleuren: MANEN,
      manen: [[-62, -86, 195, 130, 96, -35], [-100, -34, 176, 140, 98, -40], [-124, 26, 160, 140, 96, -40], [-150, 84, 146, 135, 92, -40]],
    });
    // nabije vleugel
    a.part('vleugel', P, () => {
      const F = [[[400, 450], [130, 155], 118], [[392, 480], [95, 270], 116], [[385, 505], [130, 370], 112], [[385, 525], [220, 470], 104]];
      for (let i = 3; i >= 0; i--) {
        const [b, t, w] = F[i];
        a.region('veer-' + (i + 1), ribbon([b, [(b[0] + t[0]) / 2, (b[1] + t[1]) / 2 - 18], t], w * 0.8, w), { fill: i % 2 ? '#bfe0ff' : '#d4c4ff' });
      }
      a.region('vleugel', ellipse(410, 445, 120, 100, -40), { fill: '#eef6ff' });
    });
  });
}
