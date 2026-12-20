// Prinses met toverstaf: zwaait en er komen sterretjes uit de staf.
import { hoofd, kroonVorm, sterVorm, hartVorm } from './_kit.mjs';
export default function (a, h) {
  const { ellipse, circle, smooth, inter, union, capsule, ribbon, rect } = h;
  const cx = 430, cy = 295, r = 122;
  const huid = '#c68a5e';
  a.part('figuur', [450, 620], () => {
    // krullenbol
    a.part('haar', [cx, cy], () => {
      let haar = circle(cx, cy - 10, 135);
      for (let i = 0; i < 11; i++) {
        const an = (-200 + i * 22) * Math.PI / 180;
        haar = union(haar, circle(cx + Math.cos(an) * 135, cy - 10 + Math.sin(an) * 135, 50));
      }
      a.region('haar', haar, { fill: '#5a3a2e' });
    });
    // jurk
    const jurk = smooth([[380, 440], [480, 440], [540, 600], [610, 760], [640, 860], [560, 880], [430, 890], [300, 880], [220, 860], [250, 760], [320, 600]]);
    a.region('schoen-links', ellipse(365, 890, 55, 32), { fill: '#ff6fae' });
    a.region('schoen-rechts', ellipse(500, 890, 55, 32), { fill: '#ff6fae' });
    a.region('jurk', jurk, { fill: '#7fd3ff' });
    a.region('jurk-rand', inter(jurk, smooth([[150, 800], [300, 770], [430, 790], [560, 770], [700, 800], [700, 950], [150, 950]])), { fill: '#bfe9ff' });
    a.region('sjerp', inter(jurk, smooth([[300, 560], [560, 520], [575, 585], [300, 630]])), { fill: '#ffd23f' });
    a.region('ster-jurk', sterVorm(430, 700, 55, 26), { fill: '#fff6b0' });
    // linkerarm in de zij
    a.region('arm-links', union(ribbon(smooth([[355, 470], [300, 560], [345, 610]], false), 44, 40), circle(355, 612, 28)), { fill: huid });
    a.region('mouw-links', ellipse(360, 465, 48, 42, -20), { fill: '#bfe9ff' });
    hoofd(a, { cx, cy, r, haar: '#5a3a2e', huid, pony: 'kort', look: [4, 2] });
    a.part('tiara', [cx, 180], () => {
      a.region('tiara', kroonVorm(cx, 190, 150, 70), { fill: '#ffd23f' });
      a.region('tiara-hart', hartVorm(cx, 162, 20), { fill: '#ff6fae' });
    });
    // rechterarm met staf
    a.part('arm', [500, 470], () => {
      a.region('staf', ribbon([[690, 330], [745, 245], [790, 175]], 32, 28), { fill: '#ff8cc6' });
      a.region('arm-rechts', union(capsule([505, 470], [680, 345], 44), circle(690, 335, 32)), { fill: huid });
      a.region('mouw-rechts', ellipse(500, 465, 48, 42, 20), { fill: '#bfe9ff' });
      a.part('ster', [805, 150], () => {
        a.region('ster', union(sterVorm(805, 150, 92, 44), circle(805, 150, 40)), { fill: '#ffe680' });
        a.line(smooth([[787, 162], [805, 175], [823, 162]], false), { open: true, w: 8 });
        a.ink(circle(788, 140, 8)); a.ink(circle(822, 140, 8));
      });
    });
  });
}
