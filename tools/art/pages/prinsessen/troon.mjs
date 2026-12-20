// Troon met kroon: de kroon zweeft en fonkelt.
import { kroonVorm, hartVorm } from './_kit.mjs';
export default function (a, h) {
  const { ellipse, circle, smooth, inter, union, diff, rect, roundRect } = h;
  a.part('figuur', [500, 700], () => {
    a.part('troon', [500, 880], () => {
      const rug = smooth([[300, 640], [285, 450], [330, 330], [420, 290], [500, 330], [580, 290], [670, 330], [715, 450], [700, 640]]);
      a.region('rugleuning', rug, { fill: '#ff6fae' });
      a.region('rugkussen', inter(rug, smooth([[350, 640], [340, 470], [380, 380], [440, 360], [500, 395], [560, 360], [620, 380], [660, 470], [650, 640]])), { fill: '#ffc2e2' });
      a.region('hart', hartVorm(500, 490, 62), { fill: '#ffd23f' });
      a.region('poot-links', roundRect(290, 800, 80, 110, 30), { fill: '#c98a5a' });
      a.region('poot-rechts', roundRect(630, 800, 80, 110, 30), { fill: '#c98a5a' });
      a.region('voorkant', roundRect(270, 680, 460, 145, 40), { fill: '#ff6fae' });
      a.region('zitting', roundRect(255, 600, 490, 100, 50), { fill: '#c79bff' });
      for (const [s, x] of [['links', 230], ['rechts', 770]]) {
        a.region('leuning-' + s, roundRect(x - 60, 540, 120, 270, 45), { fill: '#ff8cc6' });
        a.region('bol-' + s, circle(x, 520, 52), { fill: '#ffd23f' });
      }
      a.region('kussen', smooth([[330, 610], [500, 585], [670, 610], [680, 650], [500, 670], [320, 650]]), { fill: '#7fd3ff' });
    });
    a.part('kroon', [500, 160], () => {
      const kroon = kroonVorm(500, 250, 320, 190);
      a.region('kroon', kroon, { fill: '#ffd23f' });
      a.region('kroonband', inter(kroon, rect(300, 200, 400, 60)), { fill: '#ffb03c' });
      a.region('juweel-links', circle(345, 105, 26), { fill: '#7fd3ff' });
      a.region('juweel-midden', hartVorm(500, 82, 30), { fill: '#ff6fae' });
      a.region('juweel-rechts', circle(655, 105, 26), { fill: '#c79bff' });
      a.part('ogen', [500, 165], () => {
        a.eye('oog-links', 450, 160, 30, [3, 3]);
        a.eye('oog-rechts', 550, 160, 30, [-3, 3]);
      });
      a.line(smooth([[480, 212], [500, 225], [520, 212]], false), { open: true, w: 9 });
    });
  });
}
