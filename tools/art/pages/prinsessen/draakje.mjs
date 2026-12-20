// Lief draakje: klappert met de vleugels en blaast een wolk hartjes.
import { hartVorm } from './_kit.mjs';
export default function (a, h) {
  const { ellipse, circle, smooth, inter, union, diff, ribbon, mirrorX, poly } = h;
  a.part('figuur', [500, 620], () => {
    a.part('staart', [620, 790], () => {
      a.region('staart', ribbon(smooth([[600, 800], [720, 850], [820, 810], [860, 720]], false), 80, 34), { fill: '#7fd0b0' });
      a.region('staartpunt', hartVorm(865, 680, 45, 20), { fill: '#ffb0c8' });
    });
    const vleugel = smooth([[400, 530], [330, 420], [230, 330], [150, 320], [175, 400], [130, 450], [195, 490], [165, 560], [260, 570], [360, 610]]);
    for (const [s, m] of [['links', x => x], ['rechts', x => mirrorX(x)]]) {
      a.part('vleugel-' + s, m([[395, 545]])[0], () => {
        a.region('vleugel-' + s, m(vleugel), { fill: '#c79bff' });
        a.region('vleugel-binnen-' + s, m(inter(vleugel, smooth([[390, 560], [300, 440], [200, 380], [230, 470], [250, 540], [330, 590]]))), { fill: '#e6d3ff' });
      });
    }
    const lijf = ellipse(500, 660, 185, 195);
    a.region('lijf', lijf, { fill: '#8fe0c0' });
    const buik = inter(lijf, ellipse(500, 700, 115, 160));
    a.region('buik', buik, { fill: '#fff1b8' });
    for (const y of [640, 700, 760]) a.line(inter(buik, h.rect(300, y - 3, 400, 6)).length ? smooth([[400, y], [500, y + 14], [600, y]], false) : [], { open: true, w: 8 });
    a.region('voet-links', ellipse(400, 845, 85, 48), { fill: '#7fd0b0' });
    a.region('voet-rechts', ellipse(600, 845, 85, 48), { fill: '#7fd0b0' });
    for (const x of [375, 405, 595, 625]) a.line([[x, 870], [x, 892]], { open: true, w: 8 });
    a.region('arm-links', ellipse(345, 650, 40, 62, 30), { fill: '#7fd0b0' });
    a.region('arm-rechts', ellipse(655, 650, 40, 62, -30), { fill: '#7fd0b0' });
    a.part('kop', [500, 480], () => {
      a.region('hoorn-links', smooth([[400, 250], [360, 170], [370, 120], [430, 200], [450, 240]]), { fill: '#ffe680' });
      a.region('hoorn-rechts', mirrorX(smooth([[400, 250], [360, 170], [370, 120], [430, 200], [450, 240]])), { fill: '#ffe680' });
      a.region('kam', union(circle(500, 180, 34), circle(455, 200, 28), circle(545, 200, 28)), { fill: '#ff8cc6' });
      a.region('kop', ellipse(500, 340, 195, 150), { fill: '#8fe0c0' });
      a.region('snuit', ellipse(500, 420, 115, 62), { fill: '#b8f0d8' });
      a.ink(ellipse(465, 405, 9, 12)); a.ink(ellipse(535, 405, 9, 12));
      a.line(smooth([[465, 440], [500, 458], [535, 440]], false), { open: true });
      a.region('wang-links', circle(355, 390, 30), { fill: '#ff9fb5' });
      a.region('wang-rechts', circle(645, 390, 30), { fill: '#ff9fb5' });
      a.part('ogen', [500, 315], () => {
        a.eye('oog-links', 420, 315, 48, [6, 4]);
        a.eye('oog-rechts', 580, 315, 48, [-6, 4]);
      });
    });
  });
}
