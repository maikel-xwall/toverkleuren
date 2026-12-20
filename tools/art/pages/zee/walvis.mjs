// Walvis: spuit een fontein.
import { waterShape } from './_kit.mjs';
export default function (a, h) {
  const { ellipse, circle, smooth, inter, union, capsule } = h;
  a.part('fontein', [330, 300], () => {
    a.region('fontein', union(capsule([330, 300], [330, 190], 46, 40), circle(270, 170, 44), circle(330, 130, 52), circle(390, 170, 44)), { fill: '#bfe9ff' });
  });
  a.part('figuur', [470, 500], () => {
    a.part('staart', [770, 480], () => {
      a.region('staart', smooth([[750, 470], [810, 400], [870, 300], [905, 345], [880, 420], [950, 400], [935, 460], [850, 500], [780, 540]]), { fill: '#4a78c9' });
    });
    const body = smooth([[110, 560], [130, 430], [240, 340], [420, 300], [600, 320], [720, 390], [800, 480], [760, 560], [630, 640], [420, 680], [220, 660]]);
    a.region('lijf', body, { fill: '#5e8fe0' });
    a.region('buik', inter(body, ellipse(380, 700, 330, 130)), { fill: '#d8e8ff' });
    a.region('vlek', circle(560, 420, 48), { fill: '#86aef0' });
    a.part('vin', [420, 600], () => {
      a.region('vin', smooth([[390, 590], [340, 710], [410, 730], [470, 610]]), { fill: '#4a78c9' });
    });
    a.region('wang', circle(300, 545, 30), { fill: '#ff9fb5' });
    a.part('oog', [255, 470], () => a.eye('oog', 255, 470, 40, [-6, 4]));
    a.line(smooth([[140, 555], [190, 580], [240, 575]], false), { open: true });
  });
  a.region('water', waterShape(800), { fill: '#3f9be0' });
}
