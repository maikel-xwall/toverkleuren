// Dansende prins en prinses: ze draaien samen rond, muzieknootjes.
import { hoofd, langHaar, rokVorm, kroonVorm } from './_kit.mjs';
export default function (a, h) {
  const { ellipse, circle, smooth, inter, union, capsule, roundRect } = h;
  a.part('figuur', [500, 600], () => {
    // prinses (links)
    a.part('prinses', [340, 600], () => {
      a.region('prinses-haar', langHaar(340, 270, 95, 2.1), { fill: '#5a3a2e' });
      a.part('rok', [340, 520], () => {
        a.region('rok', rokVorm(340, 505, 880, 200, 60), { fill: '#ffd23f' });
      });
      a.region('prinses-arm-links', union(capsule([290, 420], [255, 540], 40), circle(258, 552, 26)), { fill: '#f0c4a0' });
      hoofd(a, { cx: 340, cy: 270, r: 95, p: 'prinses-', haar: '#5a3a2e', huid: '#f0c4a0', look: [6, 3] });
      a.region('lijfje', smooth([[285, 395], [340, 405], [395, 395], [410, 455], [390, 515], [340, 522], [290, 515], [270, 455]]), { fill: '#ffb03c' });
      a.region('tiara', kroonVorm(340, 185, 110, 60), { fill: '#ff8cc6' });
    });
    // prins (rechts)
    a.part('prins', [660, 600], () => {
      a.region('cape', smooth([[600, 400], [720, 400], [780, 600], [800, 800], [660, 780], [520, 800], [540, 600]]), { fill: '#ff6fae' });
      a.region('laarzen', union(roundRect(590, 790, 72, 90, 30), roundRect(660, 790, 72, 90, 30)), { fill: '#6b4a8a' });
      a.region('broek', union(roundRect(598, 590, 56, 220, 24), roundRect(666, 590, 56, 220, 24)), { fill: '#ffffff' });
      a.region('prins-arm-rechts', union(capsule([715, 420], [750, 545], 40), circle(748, 556, 26)), { fill: '#ffd9bd' });
      a.region('jas', smooth([[605, 385], [660, 395], [715, 385], [735, 500], [740, 615], [660, 625], [580, 615], [585, 500]]), { fill: '#7fb6ff' });
      a.line([[660, 400], [660, 620]], { open: true, w: 8 });
      for (const y of [450, 510, 570]) a.ink(circle(640, y, 8));
      hoofd(a, { cx: 660, cy: 265, r: 95, p: 'prins-', haar: '#ffcf4a', pony: 'kort', look: [-6, 3] });
      a.region('kroon', kroonVorm(660, 182, 120, 85), { fill: '#ffd23f' });
    });
    // elkaars hand vast
    a.region('prinses-arm-rechts', union(capsule([390, 420], [480, 475], 40), circle(490, 478, 28)), { fill: '#f0c4a0' });
    a.region('prins-arm-links', union(capsule([610, 420], [522, 470], 40), circle(512, 472, 28)), { fill: '#ffd9bd' });
  });
}
