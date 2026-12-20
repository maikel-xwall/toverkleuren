// Prinses in baljurk: draait rondjes, de jurk zwiert.
import { hoofd, langHaar, rokVorm, kroonVorm, hartVorm } from './_kit.mjs';
export default function (a, h) {
  const { ellipse, circle, smooth, inter, union, capsule } = h;
  const cx = 500, cy = 280, r = 112;
  a.part('figuur', [500, 600], () => {
    a.part('haar', [500, 200], () => {
      a.region('haar', langHaar(cx, cy, r, 2.0), { fill: '#ffcf4a' });
    });
    // rok
    a.part('rok', [500, 560], () => {
      const rok = rokVorm(500, 545, 905, 330, 80);
      a.region('rok', rok, { fill: '#ff8cc6' });
      a.region('rok-midden', inter(rok, ellipse(500, 860, 120, 300)), { fill: '#ffc2e2' });
      a.region('rok-rand', inter(rok, smooth([[100, 820], [250, 790], [400, 815], [500, 800], [600, 815], [750, 790], [900, 820], [900, 1000], [100, 1000]])), { fill: '#c79bff' });
      a.region('hartje-links', hartVorm(320, 720, 42), { fill: '#fff0f7' });
      a.region('hartje-rechts', hartVorm(680, 720, 42), { fill: '#fff0f7' });
    });
    // armen
    a.region('arm-links', union(capsule([405, 470], [365, 590], 44), circle(368, 605, 30)), { fill: '#ffd9bd' });
    a.region('arm-rechts', union(capsule([595, 470], [635, 590], 44), circle(632, 605, 30)), { fill: '#ffd9bd' });
    hoofd(a, { cx, cy, r, haar: '#ffcf4a' });
    // lijfje
    a.region('lijfje', smooth([[430, 430], [500, 445], [570, 430], [590, 500], [565, 570], [500, 580], [435, 570], [410, 500]]), { fill: '#ff5fa8' });
    a.region('strik', union(smooth([[500, 560], [440, 525], [430, 600]]), smooth([[500, 560], [560, 525], [570, 600]]), circle(500, 562, 24)), { fill: '#c79bff' });
    a.region('mouw-links', ellipse(415, 455, 48, 42, -20), { fill: '#ffc2e2' });
    a.region('mouw-rechts', ellipse(585, 455, 48, 42, 20), { fill: '#ffc2e2' });
    a.part('kroon', [500, 175], () => {
      a.region('kroon', kroonVorm(500, 185, 130, 95), { fill: '#ffd23f' });
      a.region('juweel', circle(500, 150, 20), { fill: '#7fd3ff' });
    });
  });
}
