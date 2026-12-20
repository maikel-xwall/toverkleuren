// Mila de fee: geschminkte vlindertjes, fladderende vleugels en een toverstaf vol toverstof.
import { mila, sterVorm, bloemVorm, vlinder } from './_kit.mjs';
export default function (a, h) {
  const { ellipse, circle, smooth, mirrorX, capsule, union } = h;
  const cx = 500, cy = 350, r = 158;
  const P = (x, y) => [cx + x * r, cy + y * r];
  a.region('gras', smooth([[40, 815], [300, 770], [500, 785], [720, 770], [960, 815], [965, 930], [500, 965], [35, 930]]), { fill: '#a6eb8c' });
  // paddenstoel
  a.region('paddenstoel-steel', smooth([[830, 860], [900, 860], [892, 760], [838, 760]], true, 4), { fill: '#fff1dc' });
  a.region('paddenstoel-hoed', smooth([[760, 775], [865, 690], [970, 775]], true, 10), { fill: '#ff5f7a' });
  a.line(circle(830, 740, 13), { w: 8 }); a.line(circle(895, 727, 15), { w: 8 });
  a.line([[130, 820], [130, 880]], { open: true, w: 10 });
  a.region('bloem', bloemVorm(130, 800, 62), { fill: '#ffb3d9' });
  a.line(circle(130, 800, 17), { w: 9 });
  a.part('vlinder', [880, 580], () => vlinder(a, 'vlinder', 885, 585, 50, '#7fd3ff'));
  a.part('ster-lucht', [130, 150], () => a.region('ster-lucht', sterVorm(130, 150, 52, 24), { fill: '#fff07a' }));
  a.part('figuur', [500, 800], () => {
    for (const [s, m] of [['links', x => x], ['rechts', x => mirrorX(x, 500)]]) {
      a.part('vleugel-' + s, s === 'links' ? [460, 552] : [540, 552], () => {
        a.region('vleugel-' + s + '-boven', m(ellipse(290, 472, 170, 112, -30)), { fill: '#c9ecff' });
        a.region('vleugel-' + s + '-onder', m(ellipse(330, 682, 118, 82, 30)), { fill: '#f6d0ff' });
        a.line(m(smooth([[440, 542], [330, 482], [220, 432]], false)), { open: true, w: 8 });
      });
    }
    mila(a, {
      cx, cy, r, onder: 'rok', rokKleur: '#ffb3d9', rucheKleur: '#fff07a', shirt: '#c8a8ff', schmink: true, hartjes: false, kraagKleur: '#fff07a',
      armL: { hand: P(-0.84, 1.8), armband: true },
      armR: {
        hand: [702, 414], part: 'arm-toverstaf', pivot: P(0.48, 1.12),
        inHand: () => {
          a.region('toverstaf', capsule([700, 412], [790, 282], 26), { fill: '#ffffff' });
          a.part('ster', [800, 257], () => a.region('ster', sterVorm(800, 254, 76, 37), { fill: '#fff08a' }));
          a.region('hand-staf', ellipse(702, 414, 0.2 * r, 0.17 * r, -50), { fill: '#ffdcc2' });
        },
      },
    });
  });
}
