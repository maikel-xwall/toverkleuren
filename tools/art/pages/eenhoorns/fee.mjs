// Fee met toverstaf: fladdert met haar vleugels en strooit toverstof.
import { ster, WANG } from './_kit.mjs';
const HUID = '#ffe0c8';
export default function (a, h) {
  const { ellipse, circle, union, inter, diff, rect, ribbon, smooth, mirrorX, capsule } = h;
  a.part('figuur', [500, 500], () => {
    // vleugels
    for (const [s, m] of [['links', x => x], ['rechts', x => mirrorX(x, 500)]]) {
      a.part('vleugels-' + s, s === 'links' ? [470, 480] : [530, 480], () => {
        a.region('vleugel-' + s + '-boven', m(ellipse(310, 370, 160, 105, -32)), { fill: '#c9ecff' });
        a.region('vleugel-' + s + '-onder', m(ellipse(340, 575, 115, 78, 32)), { fill: '#f6d0ff' });
      });
    }
    // haar achter
    a.region('haar', union(ellipse(500, 300, 172, 170), smooth([[340, 330], [325, 470], [380, 520], [500, 470], [620, 520], [675, 470], [660, 330]])), { fill: '#ffd36b' });
    // benen en schoentjes
    a.region('been-links', capsule([455, 700], [445, 830], 58, 56), { fill: HUID });
    a.region('been-rechts', capsule([545, 700], [555, 830], 58, 56), { fill: HUID });
    a.region('schoen-links', ellipse(430, 848, 58, 36), { fill: '#ff8fc0' });
    a.region('schoen-rechts', ellipse(570, 848, 58, 36), { fill: '#ff8fc0' });
    // linkerarm
    a.region('arm-links', union(ribbon(smooth([[445, 455], [385, 520], [345, 585]], false, 6), 58, 56), circle(342, 592, 36)), { fill: HUID });
    // jurk
    const hem = [];
    for (let i = 0; i <= 6; i++) hem.push([300 + i * 400 / 6, i % 2 ? 745 : 718]);
    const jurk = smooth([[440, 430], [560, 430], [600, 520], [690, 700], ...hem.slice().reverse(), [310, 700], [400, 520]]);
    a.region('jurk', jurk, { fill: '#c8a8ff' });
    a.region('lijfje', inter(jurk, rect(300, 400, 400, 130)), { fill: '#ff9fc8' });
    // rechterarm met toverstaf
    a.part('arm', [555, 455], () => {
      a.line([[668, 368], [770, 205]], { open: true, w: 14 });
      a.part('ster', [780, 185], () => a.region('ster', ster(780, 185, 78, 40, 8), { fill: '#fff08a' }));
      a.region('arm-rechts', union(ribbon(smooth([[555, 455], [615, 420], [665, 372]], false, 6), 58, 56), circle(668, 370, 36)), { fill: HUID });
    });
    // gezicht
    a.region('gezicht', ellipse(500, 305, 128, 122), { fill: HUID });
    a.region('pony', inter(ellipse(500, 300, 140, 135), smooth([[362, 320], [370, 210], [480, 140], [620, 180], [655, 290], [600, 262], [520, 252], [445, 272], [395, 320]])), { fill: '#ffc54a' });
    a.part('bloem', [600, 175], () => {
      a.region('bloem', union(...[0, 72, 144, 216, 288].map(d => circle(600 + 36 * Math.cos(d * Math.PI / 180), 175 + 36 * Math.sin(d * Math.PI / 180), 30))), { fill: '#ff8fc0' });
      a.ink(circle(600, 175, 13));
    });
    a.region('wang-links', circle(425, 375, 26), { fill: WANG });
    a.region('wang-rechts', circle(575, 375, 26), { fill: WANG });
    a.part('ogen', [500, 330], () => {
      a.eye('oog-links', 455, 330, 33, [3, 4]);
      a.eye('oog-rechts', 545, 330, 33, [3, 4]);
    });
    a.line(smooth([[472, 380], [500, 400], [528, 380]], false), { open: true });
  });
}
