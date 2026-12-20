// Mila in de draaimolen: het paardje gaat op en neer, Mila zwaait.
import { milaHaar, milaHoofd, milaArm, shirtVorm, kraag, sterVorm, hartVorm, HUID } from './_kit.mjs';
export default function (a, h) {
  const { ellipse, circle, smooth, union, inter, capsule, poly, roundRect, ribbon, rect } = h;
  // dak van de draaimolen
  const dak = smooth([[110, 160], [300, 88], [500, 52], [700, 88], [890, 160]], true, 10);
  const kleuren = ['#ff8cc6', '#fff1b8', '#7fd3ff', '#fff1b8'];
  for (let i = 0; i < 4; i++) {
    const x0 = 100 + i * 200, x1 = x0 + 200;
    a.region('dak-' + (i + 1), inter(dak, poly([[500, 20], [x0 - (500 - x0) * 0.25, 230], [x1 - (500 - x1) * 0.25, 230]])), { fill: kleuren[i] });
  }
  const bogen = [];
  for (let i = 0; i < 8; i++) bogen.push(circle(150 + i * 100, 196, 50));
  a.region('dak-rand', union(roundRect(95, 145, 810, 52, 22), ...bogen.map(c => inter(c, rect(90, 190, 820, 80)))), { fill: '#c79bff' });
  a.region('lampjes', union(...[0, 1, 2, 3, 4, 5, 6, 7].map(i => circle(150 + i * 100, 171, 17))), { fill: '#fff07a' });
  a.part('bol', [500, 50], () => {
    a.region('bol', circle(500, 45, 28), { fill: '#ffd23f' });
  });
  // paal en vloer
  a.region('vloer', union(ellipse(500, 915, 430, 55), rect(70, 915, 860, 45), ellipse(500, 960, 430, 30)), { fill: '#ffc2e2' });
  a.line(smooth([[70, 915], [300, 965], [500, 970], [700, 965], [930, 915]], false), { open: true, w: 8 });
  a.region('paal', roundRect(585, 215, 38, 700, 16), { fill: '#ffd23f' });
  a.part('paard', [520, 700], () => {
    // staart
    a.region('staart', union(smooth([[300, 660], [230, 665], [192, 720], [200, 810], [240, 775], [258, 835], [292, 772], [325, 715]])), { fill: '#ffb3d9' });
    a.line(smooth([[285, 680], [240, 720], [232, 790]], false), { open: true, w: 8 });
    // benen
    a.region('paard-benen', union(
      capsule([370, 740], [310, 835], 56, 48), capsule([440, 760], [432, 860], 56, 48),
      capsule([640, 745], [715, 785], 56, 48), capsule([715, 785], [722, 850], 48, 46),
      capsule([580, 760], [610, 855], 56, 48)), { fill: '#ffffff' });
    a.region('hoeven', union(ellipse(305, 852, 36, 22, 30), ellipse(432, 875, 36, 22), ellipse(612, 870, 36, 22, -10), ellipse(724, 866, 34, 22)), { fill: '#c79bff' });
    // lijf, hals en hoofd
    const lijf = union(ellipse(490, 700, 215, 95),
      smooth([[600, 650], [640, 560], [690, 490], [760, 470], [800, 500], [740, 590], [700, 690]]),
      ellipse(780, 530, 100, 58, 38), circle(748, 488, 58),
      ellipse(716, 440, 18, 30, -10), ellipse(758, 436, 18, 30, 15));
    a.region('paard', lijf, { fill: '#ffffff' });
    a.region('snuit', ellipse(830, 585, 52, 44, 38), { fill: '#ffe3f1' });
    a.ink(circle(848, 590, 7));
    a.line(smooth([[800, 615], [825, 627], [850, 622]], false), { open: true, w: 8 });
    a.line(smooth([[700, 520], [760, 560], [800, 548]], false), { open: true, w: 9 });
    a.part('paard-oog', [758, 505], () => {
      a.ink(ellipse(758, 508, 14, 17)); a.shine(circle(763, 501, 5));
      a.line([[746, 490], [738, 480]], { open: true, w: 8 }); a.line([[758, 487], [756, 475]], { open: true, w: 8 });
    });
    a.region('manen', union(ellipse(700, 455, 34, 26, -30), ellipse(662, 500, 36, 30, -55), ellipse(632, 560, 36, 32, -65), ellipse(610, 620, 32, 30, -75)), { fill: '#c79bff' });
    a.region('dekje', smooth([[318, 625], [548, 625], [565, 690], [520, 745], [470, 722], [420, 748], [370, 722], [330, 745], [300, 690]]), { fill: '#7fd3ff' });
    a.region('ster-dekje', sterVorm(362, 688, 32, 15), { fill: '#fff07a' });
    a.region('zadel', smooth([[330, 605], [400, 620], [470, 616], [520, 590], [535, 615], [510, 645], [420, 652], [335, 640]]), { fill: '#ff6fae' });
    // Mila zit op het paardje
    const cx = 420, cy = 408, r = 118;
    milaHaar(a, { cx, cy, r });
    a.region('broek', smooth([[352, 590], [492, 590], [520, 628], [500, 662], [380, 665], [345, 630]]), { fill: '#ffb03c' });
    a.region('been', ribbon(smooth([[470, 640], [512, 652], [528, 690], [524, 760]], false, 8), 50, 38), { fill: HUID });
    a.region('schoen', ellipse(542, 776, 40, 24, 8), { fill: '#ff6fae' });
    a.line([[505, 758], [556, 754]], { open: true, w: 8 });
    a.part('arm-zwaai', [363, 540], () => milaArm(a, 'arm-links', [363, 540], [266, 430], r, { armband: true, armbandId: 'armband', midden: cx }));
    a.region('shirt', shirtVorm(cx, cy, r, 1.62), { fill: '#ff9fcf' });
    a.region('hartje', hartVorm(420, 565, 22), { fill: '#ffffff' });
    kraag(a, { cx, cy, r, knoopjes: false });
    milaArm(a, 'arm-rechts', [477, 540], [602, 562], r, { midden: cx });
    milaHoofd(a, { cx, cy, r, look: [4, 2] });
  });
}
