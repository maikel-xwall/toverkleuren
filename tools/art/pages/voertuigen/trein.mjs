// Trein: een locomotief met een wagon vol blokken. De schoorsteen puft wolkjes, de wielen draaien.
import { wiel, ogen, lach, zon, weg } from './_kit.mjs';
export default function (a, h) {
  const { ellipse, circle, smooth, union, diff, roundRect, rect, poly } = h;
  zon(a, 120, 120, 56);
  // heuvel en rails
  a.region('heuvel', smooth([[15, 700], [200, 560], [420, 640], [640, 540], [985, 640], [985, 820], [15, 820]], true, 8), { fill: '#a6e07c' });
  a.region('grind', rect(15, 815, 970, 160), { fill: '#e8d3b0' });
  const biels = []; for (let x = 45; x < 960; x += 130) biels.push(roundRect(x, 850, 80, 110, 14));
  a.region('bielzen', h.union(...biels), { fill: '#b07a4a' });
  a.region('rails', roundRect(15, 838, 970, 40, 12), { fill: '#9a94a8' });
  a.part('figuur', [520, 850], () => {
    // wagon met lading
    a.region('blok-1', roundRect(90, 470, 110, 110, 18), { fill: '#ffd23f' });
    a.region('blok-2', circle(270, 500, 70), { fill: '#ff8cc6' });
    a.region('blok-3', smooth([[350, 580], [400, 450], [450, 580]], true, 3), { fill: '#7fd36b' });
    a.region('wagon', roundRect(60, 560, 410, 180, 26), { fill: '#5fb6ff' });
    a.region('wagon-rand', roundRect(45, 540, 440, 46, 20), { fill: '#2f86d6' });
    a.region('koppeling', roundRect(460, 700, 80, 30, 12), { fill: '#9a94a8' });
    // locomotief
    a.part('schoorsteen', [810, 440], () => {
      a.region('schoorsteen', union(poly([[785, 470], [835, 470], [855, 380], [765, 380]]), roundRect(750, 350, 120, 40, 16)), { fill: '#4a4458' });
    });
    a.region('ketel', rr(660, 450, 270, 220, 100), { fill: '#ff5a5a' });
    a.region('ketel-band', rect(780, 452, 40, 216), { fill: '#ffd23f' });
    a.region('koepel', ellipse(720, 450, 40, 34), { fill: '#ffd23f' });
    a.region('cabine', roundRect(520, 330, 190, 400, 20), { fill: '#ff5a5a' });
    a.region('cabine-dak', roundRect(495, 295, 240, 60, 26), { fill: '#4a4458' });
    a.region('raam', roundRect(550, 380, 130, 150, 26), { fill: '#bfe9ff' });
    a.region('onderstel', roundRect(500, 650, 450, 80, 24), { fill: '#4a4458' });
    a.region('lamp', ellipse(935, 520, 30, 36), { fill: '#fff59e' });
    a.region('baanschuiver', poly([[900, 700], [975, 760], [900, 760]]), { fill: '#ffd23f' });
    ogen(a, [585, 440], [645, 440], 26, [5, 2]);
    lach(a, [[585, 490], [615, 505], [648, 490]], 8);
    wiel(a, 'wiel-1', 140, 760, 70, { naaf: '#ff8cc6' });
    wiel(a, 'wiel-2', 390, 760, 70, { naaf: '#ff8cc6' });
    wiel(a, 'wiel-3', 600, 745, 85);
    wiel(a, 'wiel-4', 800, 760, 70);
  });
  function rr(x, y, w, hg, r) { return h.union(h.rect(x, y, w - r, hg), h.ellipse(x + w - r, y + hg / 2, r, hg / 2)); }
}
