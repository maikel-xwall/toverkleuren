// Mila en papa maken een selfie: Mila steekt haar tong uit, papa lacht. Hartjes!
import { milaHaar, milaHoofd, schoudersVorm, kraag, ouder, hartVorm, sterVorm } from './_kit.mjs';
export default function (a, h) {
  const { ellipse, circle, smooth, union } = h;
  a.part('hart-groot', [500, 140], () => a.region('hart-groot', hartVorm(500, 140, 75), { fill: '#ff8cc6' }));
  a.region('hartje-links', hartVorm(110, 300, 48, -15), { fill: '#ffb3d9' });
  a.region('hartje-rechts', hartVorm(905, 230, 44, 15), { fill: '#ffb3d9' });
  a.region('ster-links', sterVorm(140, 120, 50, 23), { fill: '#fff07a' });
  a.region('ster-rechts', sterVorm(915, 600, 42, 20), { fill: '#fff07a' });
  a.part('papa', [680, 900], () => {
    ouder(a, { cx: 680, cy: 470, r: 205, p: 'papa-', soort: 'papa', haarKleur: '#4a3328', shirt: '#7fb6ff', look: [-6, 0] });
    a.region('papa-zakje', h.roundRect(760, 790, 95, 95, 14), { fill: '#ffffff' });
    a.line([[760, 818], [855, 818]], { open: true, w: 8 });
  });
  a.part('mila', [330, 900], () => {
    const cx = 330, cy = 545, r = 175;
    milaHaar(a, { cx, cy, r });
    a.region('mila-shirt', schoudersVorm(cx, cy, r), { fill: '#ff9fcf' });
    kraag(a, { cx, cy, r, knoopjes: false });
    a.region('mila-hartje', hartVorm(300, 880, 46, -10), { fill: '#ffffff' });
    milaHoofd(a, { cx, cy, r, tong: true, look: [5, 0] });
  });
}
