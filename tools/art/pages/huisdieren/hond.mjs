// Hond: kwispelt en blaft.
import { wangen, ogen } from './_kit.mjs';
export default function (a, h) {
  const { ellipse, circle, smooth, inter, diff, ribbon, mirrorX } = h;
  a.part('figuur', [500, 720], () => {
    a.part('staart', [660, 800], () => {
      a.region('staart', ribbon(smooth([[640, 810], [740, 780], [800, 700], [810, 620]], false), 62, 50), { fill: '#c98a4b' });
    });
    const body = ellipse(500, 720, 205, 195);
    a.region('lijf', body, { fill: '#e0a96d' });
    a.region('borst', inter(body, ellipse(500, 790, 115, 160)), { fill: '#fff1dc' });
    a.region('vlek-lijf', inter(body, ellipse(320, 680, 95, 80)), { fill: '#c98a4b' });
    a.region('poot-links', ellipse(410, 885, 74, 46), { fill: '#fff1dc' });
    a.region('poot-rechts', ellipse(590, 885, 74, 46), { fill: '#fff1dc' });
    a.line(smooth([[395, 865], [395, 905]], false), { open: true, w: 8 });
    a.line(smooth([[605, 865], [605, 905]], false), { open: true, w: 8 });
    // halsband
    a.region('halsband', ribbon(smooth([[350, 575], [420, 610], [500, 620], [580, 610], [650, 575]], false), 50, 50), { fill: '#ff5d73' });
    a.region('penning', circle(500, 668, 38), { fill: '#ffd23f' });
    a.part('kop', [500, 560], () => {
      const head = ellipse(500, 380, 215, 185);
      a.region('kop', head, { fill: '#e0a96d' });
      a.region('vlek-oog', inter(head, ellipse(600, 350, 95, 90)), { fill: '#c98a4b' });
      a.region('snuit', ellipse(500, 475, 115, 80), { fill: '#fff1dc' });
      // oren (flaporen) met eigen draaipunt
      const ear = smooth([[330, 230], [250, 270], [215, 380], [235, 490], [300, 500], [335, 400], [360, 290]]);
      a.part('oor-links', [320, 250], () => a.region('oor-links', ear, { fill: '#8a5a32' }));
      a.part('oor-rechts', [680, 250], () => a.region('oor-rechts', mirrorX(ear), { fill: '#8a5a32' }));
      wangen(a, 360, 640, 460, 30);
      ogen(a, 420, 580, 360, 52, [4, 6]);
      a.region('neus', ellipse(500, 440, 46, 32), { fill: '#3d2b2b' });
      a.part('bek', [500, 500], () => {
        a.region('tong', smooth([[468, 505], [532, 505], [538, 548], [500, 572], [462, 548]]), { fill: '#ff7a9c' });
        a.line(smooth([[500, 510], [500, 540]], false), { open: true, w: 8 });
      });
      a.line(smooth([[500, 470], [500, 500]], false), { open: true });
      a.line(smooth([[440, 495], [470, 510], [500, 500], [530, 510], [560, 495]], false), { open: true });
    });
  });
}
