// Dolfijn: springt uit het water.
import { waterShape } from './_kit.mjs';
export default function (a, h) {
  const { ellipse, circle, smooth, inter } = h;
  a.part('figuur', [520, 420], () => {
    a.region('rugvin', smooth([[480, 290], [520, 170], [580, 175], [610, 285]]), { fill: '#5aa9e6' });
    a.part('staart', [235, 505], () => {
      a.region('staart', smooth([[250, 480], [170, 420], [100, 430], [165, 510], [110, 600], [185, 600], [260, 540]]), { fill: '#5aa9e6' });
    });
    const body = smooth([[880, 380], [820, 340], [740, 275], [610, 250], [470, 270], [350, 330], [265, 420], [215, 500], [240, 535], [310, 480], [420, 440], [540, 430], [660, 435], [760, 420], [840, 405]]);
    a.region('lijf', body, { fill: '#7cc4f5' });
    a.region('buik', inter(body, ellipse(600, 520, 360, 120)), { fill: '#dff3ff' });
    a.part('vin', [560, 430], () => {
      a.region('vin', smooth([[530, 420], [500, 520], [560, 545], [610, 430]]), { fill: '#5aa9e6' });
    });
    a.region('wang', circle(700, 385, 24), { fill: '#ff9fb5' });
    a.part('oog', [735, 330], () => a.eye('oog', 735, 330, 34, [5, 3]));
    a.line(smooth([[790, 392], [820, 402], [852, 394]], false), { open: true });
  });
  a.part('water', [500, 850], () => {
    a.region('water', waterShape(770), { fill: '#3f9be0' });
    a.region('golf', inter(waterShape(770), waterShape(830, 40, 960, 960, 18, 4)), { fill: '#2a7cc7' });
  });
}
