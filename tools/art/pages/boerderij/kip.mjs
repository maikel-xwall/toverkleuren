// Kip met kuikens: de kip pikt en klappert, de kuikens huppelen en piepen.
import { oog, lach } from './_kit.mjs';
export default function (a, h) {
  const { ellipse, circle, smooth, union, inter, ribbon, poly } = h;
  a.part('figuur', [380, 600], () => {
    a.part('kip', [380, 600], () => {
      a.region('poot-links', ribbon(smooth([[330, 700], [325, 790], [290, 830]], false), 30, 26), { fill: '#ffa630' });
      a.region('poot-rechts', ribbon(smooth([[420, 700], [425, 790], [460, 830]], false), 30, 26), { fill: '#ffa630' });
      a.part('staart', [200, 520], () => a.region('staart', smooth([[230, 560], [130, 470], [110, 360], [175, 400], [190, 330], [240, 410], [285, 380], [280, 480]]), { fill: '#d9774a' }));
      const body = ellipse(370, 580, 210, 170);
      a.region('lijf', body, { fill: '#fff4e0' });
      a.part('vleugel', [430, 560], () => a.region('vleugel', smooth([[450, 560], [390, 520], [300, 545], [240, 610], [320, 650], [420, 630]]), { fill: '#f2d6b3' }));
      a.part('kop', [480, 470], () => {
        a.region('kam', union(circle(500, 290, 34), circle(545, 275, 36), circle(588, 298, 32)), { fill: '#ff5a5a' });
        a.region('kop', circle(540, 390, 105), { fill: '#fff4e0' });
        a.region('lel', smooth([[640, 440], [665, 475], [650, 520], [620, 500], [615, 455]]), { fill: '#ff5a5a' });
        a.region('snavel', smooth([[625, 380], [705, 408], [628, 440]]), { fill: '#ffb830' });
        oog(a, 'oog', [565, 365], 34, [6, 4]);
        a.region('wang', circle(585, 430, 22), { fill: '#ff9fb5' });
      });
    });
    const kuiken = (n, cx, cy) => {
      a.part('kuiken-' + n, [cx, cy + 60], () => {
        a.region(`kuiken-${n}-poten`, union(ribbon([[cx - 20, cy + 50], [cx - 25, cy + 88]], 22), ribbon([[cx + 20, cy + 50], [cx + 25, cy + 88]], 22)), { fill: '#ffa630' });
        a.region(`kuiken-${n}`, union(circle(cx, cy, 78), circle(cx + 30, cy - 70, 55)), { fill: '#ffe45c' });
        a.region(`kuiken-${n}-vleugel`, ellipse(cx - 12, cy + 12, 44, 28, -25), { fill: '#ffd02e' });
        a.region(`kuiken-${n}-snavel`, smooth([[cx + 78, cy - 82], [cx + 120, cy - 68], [cx + 80, cy - 52]]), { fill: '#ff9a2e' });
        a.part(`kuiken-${n}-oog`, [cx + 45, cy - 85], () => a.eye(`kuiken-${n}-oog`, cx + 45, cy - 85, 22, [4, 3]));
      });
    };
    kuiken(1, 650, 730);
    kuiken(2, 815, 745);
  });
}
