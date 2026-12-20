// Leeuw: schudt zijn manen en brult.
import { cheeks } from './_kit.mjs';
export default function (a, h) {
  const { ellipse, circle, smooth, inter, union, ribbon } = h;
  a.part('figuur', [500, 760], () => {
    a.part('staart', [650, 810], () => {
      a.region('staart', ribbon(smooth([[640, 815], [755, 805], [815, 730], [828, 660]], false), 40, 34), { fill: '#f5b84a' });
      a.region('staartpluim', union(circle(830, 625, 46), circle(808, 600, 30), circle(855, 600, 30)), { fill: '#c8702f' });
    });
    const body = ellipse(500, 745, 185, 150);
    a.region('lijf', body, { fill: '#f5b84a' });
    a.region('buik', inter(body, ellipse(500, 800, 92, 110)), { fill: '#fde3a7' });
    a.region('poot-links', ellipse(420, 878, 74, 46), { fill: '#f5b84a' });
    a.region('poot-rechts', ellipse(580, 878, 74, 46), { fill: '#f5b84a' });
    for (const x of [400, 440, 560, 600]) a.line([[x, 892], [x, 916]], { open: true, w: 8 });
    a.part('kop', [500, 620], () => {
      const bumps = [];
      for (let i = 0; i < 12; i++) { const t = (i / 12) * Math.PI * 2; bumps.push(circle(500 + Math.cos(t) * 222, 400 + Math.sin(t) * 222, 66)); }
      a.region('manen', union(circle(500, 400, 228), ...bumps), { fill: '#c8702f' });
      a.region('oor-links', circle(382, 262, 52), { fill: '#f5b84a' });
      a.region('oor-rechts', circle(618, 262, 52), { fill: '#f5b84a' });
      a.region('oor-binnen-links', circle(382, 262, 28), { fill: '#ffb0a0' });
      a.region('oor-binnen-rechts', circle(618, 262, 28), { fill: '#ffb0a0' });
      a.region('kop', circle(500, 412, 162), { fill: '#f5b84a' });
      cheeks(a, [[398, 470], [602, 470]], 26);
      a.part('ogen', [500, 395], () => {
        a.eye('oog-links', 438, 395, 36, [4, 4]);
        a.eye('oog-rechts', 562, 395, 36, [-4, 4]);
      });
      a.part('mond', [500, 530], () => {
        a.region('mond', ellipse(500, 560, 44, 36), { fill: '#e8536b' });
      });
      a.region('snuit', union(circle(462, 492, 52), circle(538, 492, 52)), { fill: '#fde3a7' });
      a.region('neus', smooth([[466, 452], [534, 452], [518, 482], [500, 490], [482, 482]]), { fill: '#8a4a32' });
      a.line(smooth([[500, 492], [500, 512]], false), { open: true, w: 8 });
      a.ink(circle(455, 505, 5)); a.ink(circle(440, 490, 5)); a.ink(circle(545, 505, 5)); a.ink(circle(560, 490, 5));
    });
  });
}
