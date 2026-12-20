// Mila en de eekhoorn: de eekhoorn huppelt op de boomstronk en zwaait met zijn pluimstaart.
import { mila, wolkVorm, zon, bloemVorm } from './_kit.mjs';
export default function (a, h) {
  const { ellipse, circle, smooth, union, inter, roundRect } = h;
  const cx = 330, cy = 360, r = 150;
  const P = (x, y) => [cx + x * r, cy + y * r];
  zon(a, 860, 115, 55);
  a.part('wolken', [400, 120], () => {
    a.region('wolk-links', wolkVorm(140, 110, 90), { fill: '#ffffff' });
    a.region('wolk-midden', wolkVorm(560, 90, 70), { fill: '#ffffff' });
  });
  a.region('gras', smooth([[15, 800], [250, 765], [520, 790], [760, 760], [985, 790], [985, 975], [15, 975]], true, 8), { fill: '#a6eb8c' });
  a.region('bloem-gras', bloemVorm(560, 900, 46), { fill: '#ffb3d9' });
  a.line(circle(560, 900, 13), { w: 8 });
  // boomstronk
  a.region('boomstronk', smooth([[650, 760], [870, 760], [880, 900], [910, 930], [610, 930], [640, 900]], true, 4), { fill: '#c98b5a' });
  a.region('stronk-top', ellipse(760, 760, 110, 32), { fill: '#f2c48d' });
  a.line(ellipse(760, 760, 55, 14), { w: 8 });
  a.line(smooth([[700, 800], [705, 850], [700, 900]], false), { open: true, w: 8 });
  a.line(smooth([[820, 800], [815, 860], [822, 905]], false), { open: true, w: 8 });
  // de eekhoorn
  a.part('eekhoorn', [760, 760], () => {
    a.part('staart', [820, 700], () => {
      const pad = [[800, 720, 42], [860, 700, 55], [915, 640, 62], [940, 555, 64], [930, 470, 60], [890, 410, 52], [835, 385, 44], [795, 405, 34]];
      a.region('staart', union(...pad.map(([x, y, rr]) => circle(x, y, rr))), { fill: '#e07a3e' });
      a.line(smooth([[915, 480], [925, 555], [900, 630]], false), { open: true, w: 8 });
      a.line(smooth([[845, 405], [885, 425], [905, 455]], false), { open: true, w: 8 });
    });
    a.region('eekhoorn-lijf', union(ellipse(755, 670, 82, 98), ellipse(715, 755, 42, 20), ellipse(800, 755, 42, 20)), { fill: '#f0965a' });
    a.region('buik', ellipse(752, 690, 50, 66), { fill: '#ffe3c4' });
    a.region('oren', union(smooth([[700, 490], [688, 405], [740, 470]], true, 4), smooth([[790, 470], [835, 400], [818, 490]], true, 4)), { fill: '#f0965a' });
    a.region('kop', ellipse(758, 525, 82, 72), { fill: '#f0965a' });
    a.region('snuit', ellipse(762, 562, 40, 28), { fill: '#ffe3c4' });
    a.ink(ellipse(762, 548, 12, 9));
    a.line(smooth([[745, 572], [762, 582], [779, 572]], false), { open: true, w: 8 });
    a.region('eekhoorn-wangen', union(ellipse(702, 556, 24, 18), ellipse(820, 556, 24, 18)), { fill: '#ff9fb5' });
    a.part('eekhoorn-ogen', [760, 510], () => {
      for (const x of [722, 798]) { a.ink(ellipse(x, 512, 15, 19)); a.shine(circle(x + 5, 505, 6)); }
    });
    a.region('eikel', ellipse(758, 640, 34, 40), { fill: '#e8b073' });
    a.region('eikel-dop', union(ellipse(758, 610, 42, 20), roundRect(752, 578, 12, 22, 5)), { fill: '#a0663c' });
    a.region('pootjes', union(ellipse(718, 630, 22, 30, -30), ellipse(798, 630, 22, 30, 30)), { fill: '#f0965a' });
  });
  a.part('figuur', [330, 840], () => {
    mila(a, {
      cx, cy, r, hartjes: false, shirt: '#ffd23f', broek: '#ff8cc6',
      armL: { hand: P(-0.84, 1.78), armband: true },
      armR: { hand: P(1.15, 0.5), part: 'arm-zwaai' },
    });
  });
}
