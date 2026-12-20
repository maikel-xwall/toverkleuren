// Konijn: neusje wiebelt, huppelt, oren zwaaien.
import { wangen, ogen } from './_kit.mjs';
export default function (a, h) {
  const { ellipse, circle, smooth, inter, ribbon, mirrorX, rotate } = h;
  a.part('figuur', [500, 720], () => {
    a.region('staartje', circle(680, 820, 58), { fill: '#ffffff' });
    const body = ellipse(500, 740, 190, 180);
    a.region('lijf', body, { fill: '#e9e2f5' });
    a.region('buik', inter(body, ellipse(500, 800, 110, 150)), { fill: '#ffffff' });
    a.region('voet-links', ellipse(400, 890, 95, 42), { fill: '#ffffff' });
    a.region('voet-rechts', ellipse(600, 890, 95, 42), { fill: '#ffffff' });
    // wortel in de pootjes
    const leaf = (ang) => rotate(ellipse(720, 500, 26, 62), ang, 705, 560);
    a.region('wortel-loof', h.union(leaf(-35), leaf(0), leaf(35)), { fill: '#6fd08c' });
    a.region('wortel', ribbon([[700, 575], [660, 625], [620, 675], [580, 725]], 92, 26), { fill: '#ff9a3c' });
    a.line(smooth([[655, 600], [680, 620]], false), { open: true, w: 8 });
    a.line(smooth([[612, 660], [632, 676]], false), { open: true, w: 8 });
    a.region('pootje-links', ellipse(560, 700, 50, 38, -20), { fill: '#e9e2f5' });
    a.region('pootje-rechts', ellipse(665, 650, 48, 36, -20), { fill: '#e9e2f5' });
    a.part('kop', [500, 560], () => {
      const ear = smooth([[410, 320], [360, 220], [345, 120], [380, 70], [430, 110], [455, 220], [460, 310]]);
      const inner = smooth([[415, 290], [380, 210], [378, 130], [405, 112], [425, 150], [435, 230], [440, 290]]);
      a.part('oor-links', [430, 300], () => {
        a.region('oor-links', ear, { fill: '#e9e2f5' });
        a.region('binnenoor-links', inner, { fill: '#ffc2d1' });
      });
      a.part('oor-rechts', [570, 300], () => {
        a.region('oor-rechts', mirrorX(ear), { fill: '#e9e2f5' });
        a.region('binnenoor-rechts', mirrorX(inner), { fill: '#ffc2d1' });
      });
      const head = ellipse(500, 420, 185, 160);
      a.region('kop', head, { fill: '#e9e2f5' });
      a.region('snuit', ellipse(500, 480, 90, 60), { fill: '#ffffff' });
      wangen(a, 375, 625, 470, 30);
      ogen(a, 430, 570, 400, 50, [4, 6]);
      a.region('tandjes', smooth([[472, 505], [528, 505], [526, 555], [474, 555]], true, 3), { fill: '#ffffff' });
      a.line(smooth([[500, 507], [500, 553]], false), { open: true, w: 7 });
      a.part('neus', [500, 462], () => {
        a.region('neus', ellipse(500, 462, 32, 24), { fill: '#ff7a9c' });
        a.line(smooth([[500, 486], [500, 502]], false), { open: true, w: 8 });
        a.line(smooth([[455, 505], [478, 512], [500, 500], [522, 512], [545, 505]], false), { open: true, w: 8 });
      });
    });
  });
}
