// Eenhoorn op een wolk: de wolk drijft, de eenhoorn knikt en de manen wapperen.
import { kop, pluk, poot, wolk, ster, REGENBOOG, LIJF, WANG } from './_kit.mjs';
export default function (a, h) {
  const { ellipse, circle, union, ribbon, smooth } = h;
  a.part('wolkje', [180, 200], () => {
    a.region('wolkje', wolk(180, 200, 190, 110), { fill: '#e6f4ff' });
  });
  a.part('ster', [860, 190], () => a.region('ster', ster(860, 190, 70, 36), { fill: '#fff08a' }));
  a.part('figuur', [500, 700], () => {
    a.region('lijf', union(ellipse(470, 575, 215, 120), ribbon(smooth([[580, 560], [630, 470], [680, 400]], false, 8), 150, 130)), { fill: LIJF });
    const w = union(circle(215, 705, 105), circle(350, 650, 125), circle(520, 640, 135), circle(680, 655, 120), circle(800, 725, 92), ellipse(500, 770, 360, 85));
    a.region('wolk', w, { fill: '#cfeaff' });
    a.region('wolk-wang-links', circle(390, 760, 34), { fill: WANG });
    a.region('wolk-wang-rechts', circle(610, 760, 34), { fill: WANG });
    a.line(smooth([[405, 712], [430, 690], [455, 712]], false), { open: true });
    a.line(smooth([[545, 712], [570, 690], [595, 712]], false), { open: true });
    a.line(smooth([[465, 750], [500, 780], [535, 750]], false), { open: true });
    a.part('staart', [275, 570], () => {
      a.region('staart-1', pluk([280, 555], 200, 160, 90, -60), { fill: REGENBOOG[4] });
      a.region('staart-2', pluk([285, 580], 170, 150, 88, -55), { fill: REGENBOOG[5] });
      a.region('staart-3', pluk([290, 605], 140, 130, 82, -50), { fill: REGENBOOG[0] });
    });
    a.part('poot-ver', [560, 620], () => poot(a, 'poot-voor-ver', [560, 625], [690, 610], 72));
    a.part('poot', [520, 645], () => poot(a, 'poot-voor', [520, 650], [655, 665], 76));
    kop(a, {
      deel: ['hoofd', [650, 470]],
      x: 715, y: 345, s: 1.05,
      manen: [[-62, -86, 195, 130, 96, -35], [-100, -34, 176, 140, 98, -40], [-124, 26, 160, 140, 96, -40], [-150, 84, 146, 135, 92, -40], [-176, 136, 134, 120, 86, -45]],
    });
  });
}
