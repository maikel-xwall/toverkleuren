// Eenhoorn: steigert op de achterbenen, regenboogmanen wapperen.
import { kop, poot, pluk, REGENBOOG, LIJF } from './_kit.mjs';
export default function (a, h) {
  const { ellipse, union, ribbon, smooth } = h;
  a.part('figuur', [330, 860], () => {
    a.part('staart', [240, 590], () => {
      a.region('staart-1', pluk([245, 575], 195, 165, 92, -70), { fill: REGENBOOG[5] });
      a.region('staart-2', pluk([248, 600], 160, 165, 92, -60), { fill: REGENBOOG[4] });
      a.region('staart-3', pluk([255, 625], 125, 150, 88, -55), { fill: REGENBOOG[0] });
    });
    poot(a, 'poot-achter-ver', [385, 680], [392, 848], 78);
    a.part('voorbeen-ver', [600, 660], () => poot(a, 'poot-voor-ver', [600, 660], [612, 848], 78));
    poot(a, 'poot-achter', [305, 690], [295, 868], 82);
    a.part('voorbeen', [530, 680], () => poot(a, 'poot-voor', [530, 680], [532, 868], 82));
    const lijf = union(ellipse(430, 615, 205, 140), ribbon(smooth([[540, 600], [600, 500], [665, 410]], false, 8), 165, 140));
    a.region('lijf', lijf, { fill: LIJF });
    kop(a, {
      x: 705, y: 350, s: 1.1,
      manen: [[-62, -86, 195, 135, 96, -35], [-100, -32, 175, 150, 96, -35], [-122, 30, 158, 150, 94, -35], [-148, 86, 145, 145, 92, -35], [-172, 136, 135, 135, 88, -35], [-192, 180, 125, 120, 82, -35]],
    });
  });
}
