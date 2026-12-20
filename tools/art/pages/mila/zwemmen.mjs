// Mila aan zee: badpak met kersjes, een zwemband en een emmertje. Ze springt van plezier.
import { mila, wolkVorm, zon, vogel, sterVorm } from './_kit.mjs';
export default function (a, h) {
  const { ellipse, circle, smooth, union, inter, diff, poly, roundRect, capsule, rect } = h;
  const cx = 465, cy = 432, r = 160;
  const P = (x, y) => [cx + x * r, cy + y * r];
  zon(a, 860, 120, 60);
  a.part('wolk', [170, 130], () => a.region('wolk', wolkVorm(170, 130, 95), { fill: '#ffffff' }));
  vogel(a, 560, 120, 26); vogel(a, 640, 170, 20);
  // zee en zand
  const top = []; for (let i = 0; i <= 40; i++) top.push([15 + i * 24.25, 520 + Math.sin(i * 0.9) * 14]);
  a.region('zee', smooth([...top, [985, 760], [15, 760]], true, 4), { fill: '#7fd3ff' });
  a.line(smooth([[40, 600], [100, 585], [160, 600]], false), { open: true, w: 8 });
  a.line(smooth([[820, 630], [880, 615], [940, 630]], false), { open: true, w: 8 });
  a.region('zand', smooth([[15, 720], [250, 690], [500, 705], [760, 685], [985, 715], [985, 975], [15, 975]], true, 8), { fill: '#ffe3a3' });
  // emmer en schep
  a.region('schep', union(capsule([180, 720], [215, 830], 22), smooth([[195, 820], [245, 815], [250, 880], [220, 900], [190, 880]], true, 4)), { fill: '#ffd23f' });
  a.region('emmer', smooth([[70, 800], [190, 800], [175, 930], [85, 930]], true, 3), { fill: '#ff6fae' });
  a.region('emmer-rand', roundRect(58, 780, 144, 40, 16), { fill: '#ffb3d9' });
  a.line(smooth([[70, 800], [130, 730], [190, 800]], false), { open: true, w: 8 });
  a.region('zeester', sterVorm(870, 900, 62, 30), { fill: '#ffb03c' });
  a.region('schelp', union(ellipse(690, 935, 46, 36), poly([[668, 955], [712, 955], [700, 975], [680, 975]])), { fill: '#ffc2e2' });
  a.line([[690, 905], [690, 960]], { open: true, w: 8 }); a.line([[668, 915], [680, 960]], { open: true, w: 8 }); a.line([[712, 915], [700, 960]], { open: true, w: 8 });
  a.part('figuur', [465, 880], () => {
    mila(a, {
      cx, cy, r, onder: 'badpak', schoen: '#a6eb8c',
      armL: { hand: P(-0.84, 1.78), armband: true },
      armR: { hand: P(1.0, 1.32) },
      voorShirt: () => {
        const [zx, zy] = P(1.3, 1.9);
        const band = diff(ellipse(zx, zy, 0.56 * r, 0.6 * r), ellipse(zx, zy, 0.26 * r, 0.29 * r));
        const kl = ['#ff5f7a', '#ffffff', '#ff5f7a', '#ffffff'];
        for (let i = 0; i < 4; i++) {
          const a0 = (i * 90 + 45) * Math.PI / 180, a1 = ((i + 1) * 90 + 45) * Math.PI / 180, R = r * 2;
          a.region('zwemband-' + (i + 1), inter(band, poly([[zx, zy], [zx + Math.cos(a0) * R, zy + Math.sin(a0) * R], [zx + Math.cos((a0 + a1) / 2) * R * 1.5, zy + Math.sin((a0 + a1) / 2) * R * 1.5], [zx + Math.cos(a1) * R, zy + Math.sin(a1) * R]])), { fill: kl[i] });
        }
      },
      naShirt: () => {
        const pak = union(smooth([P(-0.46, 1.0), P(-0.25, 1.1), P(0, 1.14), P(0.25, 1.1), P(0.46, 1.0), P(0.6, 1.3), P(0.62, 1.7), P(0.68, 2.02), P(0.36, 2.14), P(0.1, 2.0), P(-0.1, 2.0), P(-0.36, 2.14), P(-0.68, 2.02), P(-0.62, 1.7), P(-0.6, 1.3)], true, 8),
          capsule(P(-0.42, 1.05), P(-0.36, 0.92), 0.12 * r), capsule(P(0.42, 1.05), P(0.36, 0.92), 0.12 * r));
        a.region('badpak', pak, { fill: '#9fd6ff' });
        a.region('badpak-ruche', inter(pak, smooth([P(-1, 1.78), P(0, 1.84), P(1, 1.78), P(1, 2.4), P(-1, 2.4)])), { fill: '#ffffff' });
        for (const [id, x, y] of [['kersjes-links', -0.26, 1.42], ['kersjes-rechts', 0.26, 1.5]]) {
          const [kx, ky] = P(x, y);
          a.line(smooth([[kx - 0.1 * r, ky], [kx - 0.02 * r, ky - 0.2 * r], [kx + 0.03 * r, ky - 0.26 * r]], false), { open: true, w: 8 });
          a.line(smooth([[kx + 0.1 * r, ky], [kx + 0.06 * r, ky - 0.18 * r], [kx + 0.03 * r, ky - 0.26 * r]], false), { open: true, w: 8 });
          a.region(id, union(circle(kx - 0.11 * r, ky + 0.04 * r, 0.12 * r), circle(kx + 0.11 * r, ky + 0.04 * r, 0.12 * r)), { fill: '#ff3f5f' });
        }
      },
    });
  });
}
