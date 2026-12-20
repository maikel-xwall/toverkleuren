// Kikkerprins: springt, het kroontje wiebelt.
import { kroonVorm, hartVorm } from './_kit.mjs';
export default function (a, h) {
  const { ellipse, circle, smooth, inter, union, diff, capsule, mirrorX, poly } = h;
  a.part('figuur', [500, 880], () => {
    // achterpoten
    for (const [s, m] of [['links', x => x], ['rechts', x => mirrorX(x)]]) {
      a.part('been-' + s, m([[350, 760]])[0], () => {
        const been = ellipse(310, 770, 120, 95, -15);
        a.region('been-' + s, m(been), { fill: '#7fd36b' });
        a.region('vlek-' + s, m(circle(270, 740, 34)), { fill: '#4fb85a' });
        a.region('voet-' + s, m(smooth([[300, 850], [220, 845], [170, 870], [195, 895], [245, 885], [260, 905], [320, 895]])), { fill: '#7fd36b' });
      });
    }
    // lijf
    const lijf = ellipse(500, 660, 190, 200);
    a.region('lijf', lijf, { fill: '#8fe08a' });
    a.region('buik', inter(lijf, ellipse(500, 720, 125, 150)), { fill: '#e7ffd1' });
    // armpjes
    a.region('arm-links', union(capsule([370, 600], [395, 770], 52), ellipse(405, 790, 48, 30)), { fill: '#7fd36b' });
    a.region('arm-rechts', union(capsule([630, 600], [605, 770], 52), ellipse(595, 790, 48, 30)), { fill: '#7fd36b' });
    // kop
    const kop = union(ellipse(500, 420, 235, 150), circle(395, 300, 85), circle(605, 300, 85));
    a.region('kop', kop, { fill: '#8fe08a' });
    a.region('strikje', union(smooth([[500, 585], [430, 550], [425, 625]]), smooth([[500, 585], [570, 550], [575, 625]]), circle(500, 587, 26)), { fill: '#ff6fae' });
    a.region('wang-links', circle(340, 450, 32), { fill: '#ff9fb5' });
    a.region('wang-rechts', circle(660, 450, 32), { fill: '#ff9fb5' });
    a.line(smooth([[400, 455], [450, 500], [500, 510], [550, 500], [600, 455]], false), { open: true });
    a.ink(circle(475, 400, 8)); a.ink(circle(525, 400, 8));
    a.part('kroon', [500, 280], () => {
      a.region('kroon', kroonVorm(500, 280, 150, 125), { fill: '#ffd23f' });
      a.region('juweel', hartVorm(500, 232, 26), { fill: '#ff6fae' });
    });
    a.part('oog-links', [395, 300], () => { a.eye('oog-links', 395, 300, 58, [8, 6]); });
    a.part('oog-rechts', [605, 300], () => { a.eye('oog-rechts', 605, 300, 58, [-8, 6]); });
  });
}
