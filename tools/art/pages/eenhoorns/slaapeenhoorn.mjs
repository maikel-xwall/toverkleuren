// Slapende eenhoorn onder de sterren: rustig ademen, sterren twinkelen, zzz.
import { kop, poot, pluk, ster, REGENBOOG, LIJF, HOEF } from './_kit.mjs';
export default function (a, h) {
  const { ellipse, circle, union, diff, inter, ribbon, smooth } = h;
  a.part('maan', [800, 200], () => a.region('maan', diff(circle(800, 200, 105), circle(850, 165, 92)), { fill: '#fff3a8' }));
  [[190, 190, 62], [470, 130, 52], [610, 330, 46]].forEach(([x, y, r], i) =>
    a.part('ster-' + (i + 1), [x, y], () => a.region('ster-' + (i + 1), ster(x, y, r, r * 0.55, i * 12), { fill: '#fff08a' })));
  a.region('heuvel', union(ellipse(500, 860, 440, 72), ellipse(280, 840, 200, 60)), { fill: '#c9b8ff' });
  a.part('figuur', [520, 830], () => {
    a.part('staart', [740, 700], () => {
      a.region('staart-1', pluk([745, 690], -20, 150, 92, 70), { fill: REGENBOOG[4] });
      a.region('staart-2', pluk([748, 720], 10, 150, 90, 70), { fill: REGENBOOG[5] });
    });
    a.region('lijf', union(ellipse(540, 700, 230, 125), ribbon(smooth([[420, 680], [360, 640]], false, 6), 150, 150)), { fill: LIJF });
    const dij = ellipse(650, 715, 105, 90, -10);
    a.region('achterbeen', dij, { fill: LIJF });
    poot(a, 'poot-achter', [660, 790], [520, 800], 70);
    poot(a, 'poot-voor-ver', [420, 760], [235, 770], 70);
    kop(a, {
      deel: ['hoofd', [380, 690]],
      x: 330, y: 640, s: 1, flip: true, slaap: true,
      manen: [[-62, -86, 200, 120, 96, -35], [-100, -34, 182, 130, 98, -40], [-124, 26, 166, 130, 96, -40], [-150, 84, 155, 120, 90, -45]],
    });
    poot(a, 'poot-voor', [470, 790], [255, 815], 72);
  });
}
