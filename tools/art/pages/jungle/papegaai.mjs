// Papegaai: klapt met de vleugels en zegt hallo.
import { leaf, leafVein, cheeks } from './_kit.mjs';
export default function (a, h) {
  const { ellipse, circle, smooth, inter, union, ribbon, capsule, rect, mirrorX } = h;
  a.region('tak', ribbon(smooth([[75, 770], [500, 748], [925, 772]], false), 64, 56), { fill: '#9a6a3f' });
  a.part('bladeren', [500, 760], () => {
    a.region('blad-1', leaf(150, 830, 62, 34, 70), { fill: '#5fcf6a' });
    a.line(leafVein(150, 830, 62, 70), { open: true, w: 8 });
    a.region('blad-2', leaf(850, 835, 62, 34, 110), { fill: '#5fcf6a' });
    a.line(leafVein(850, 835, 62, 110), { open: true, w: 8 });
  });
  a.part('figuur', [500, 750], () => {
    a.part('staart', [500, 690], () => {
      a.region('staart-links', capsule([480, 690], [425, 915], 62, 48), { fill: '#4fb0ff' });
      a.region('staart-rechts', capsule([520, 690], [575, 915], 62, 48), { fill: '#4fb0ff' });
      a.region('staart-midden', capsule([500, 690], [500, 935], 64, 50), { fill: '#ffc93c' });
    });
    const body = ellipse(500, 535, 150, 192);
    a.region('lijf', body, { fill: '#ff5a4e' });
    a.region('buik', inter(body, ellipse(500, 600, 92, 140)), { fill: '#ffc93c' });
    a.region('poot-links', ellipse(455, 742, 46, 28), { fill: '#ffa25a' });
    a.region('poot-rechts', ellipse(545, 742, 46, 28), { fill: '#ffa25a' });
    const wing = smooth([[392, 420], [320, 470], [298, 590], [328, 688], [392, 645], [415, 520]]);
    a.part('vleugel-links', [392, 430], () => {
      a.region('vleugel-links', wing, { fill: '#4fb0ff' });
      a.region('vleugelpunt-links', inter(wing, rect(250, 590, 200, 150)), { fill: '#5fcf6a' });
    });
    a.part('vleugel-rechts', [608, 430], () => {
      a.region('vleugel-rechts', mirrorX(wing), { fill: '#4fb0ff' });
      a.region('vleugelpunt-rechts', mirrorX(inter(wing, rect(250, 590, 200, 150))), { fill: '#5fcf6a' });
    });
    a.part('kop', [500, 410], () => {
      a.region('kuif', union(ellipse(462, 175, 24, 56, -22), ellipse(500, 160, 26, 62), ellipse(538, 175, 24, 56, 22)), { fill: '#ffc93c' });
      a.region('kop', circle(500, 292, 134), { fill: '#ff5a4e' });
      a.region('gezicht-links', ellipse(450, 282, 48, 54), { fill: '#ffffff' });
      a.region('gezicht-rechts', ellipse(550, 282, 48, 54), { fill: '#ffffff' });
      cheeks(a, [[398, 345], [602, 345]], 24);
      a.part('ogen', [500, 278], () => {
        a.eye('oog-links', 450, 278, 32, [4, 4]);
        a.eye('oog-rechts', 550, 278, 32, [-4, 4]);
      });
      a.region('ondersnavel', ellipse(500, 400, 40, 30), { fill: '#3a3a4a' });
      a.region('snavel', smooth([[446, 332], [554, 332], [566, 378], [532, 428], [502, 458], [480, 425], [440, 378]]), { fill: '#ffd36b' });
    });
  });
}
