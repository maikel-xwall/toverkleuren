// Mila en mama, wang aan wang: ze lachen allebei. Hartjes!
import { milaHaar, milaHoofd, schoudersVorm, kraag, ouder, hartVorm, sterVorm } from './_kit.mjs';
export default function (a, h) {
  const { ellipse, circle, smooth, union } = h;
  a.part('hart-groot', [500, 140], () => a.region('hart-groot', hartVorm(500, 140, 75), { fill: '#ff8cc6' }));
  a.region('hartje-links', hartVorm(110, 300, 48, -15), { fill: '#ffb3d9' });
  a.region('hartje-rechts', hartVorm(905, 230, 44, 15), { fill: '#ffb3d9' });
  a.region('ster-links', sterVorm(140, 120, 50, 23), { fill: '#fff07a' });
  a.region('ster-rechts', sterVorm(830, 70, 40, 19), { fill: '#fff07a' });
  a.part('mama', [670, 900], () => {
    ouder(a, { cx: 670, cy: 455, r: 195, p: 'mama-', soort: 'mama', haarKleur: '#c8643c', shirt: '#a6eb8c', look: [-6, 0] });
    a.region('mama-ketting', h.union(...[-0.5, -0.25, 0, 0.25, 0.5].map((t) => h.circle(670 + t * 150, 455 + 1.14 * 195 + 34 * (1 - Math.abs(t) * 1.6) + 10, 17))), { fill: '#ffd23f' });
  });
  a.part('mila', [330, 900], () => {
    const cx = 330, cy = 545, r = 175;
    milaHaar(a, { cx, cy, r });
    a.region('mila-shirt', schoudersVorm(cx, cy, r), { fill: '#ff9fcf' });
    kraag(a, { cx, cy, r, knoopjes: false });
    a.region('mila-hartje', hartVorm(300, 880, 46, -10), { fill: '#ffffff' });
    milaHoofd(a, { cx, cy, r, look: [5, 0] });
  });
}
