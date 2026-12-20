// Luiaard: hangt aan een tak en zwaait heel langzaam.
import { leaf, leafVein, cheeks, smile } from './_kit.mjs';
export default function (a, h) {
  const { ellipse, circle, smooth, inter, union, ribbon } = h;
  const F = '#b08a66', C = '#f0dcc0';
  a.region('tak', ribbon(smooth([[60, 205], [300, 188], [700, 198], [940, 182]], false), 62, 54), { fill: '#8a5a33' });
  a.part('bladeren', [500, 200], () => {
    for (const [x, y, r, id] of [[140, 140, -30, 'blad-1'], [250, 265, 80, 'blad-2'], [840, 260, 100, 'blad-3'], [870, 125, 25, 'blad-4']]) {
      a.region(id, leaf(x, y, 64, 34, r), { fill: '#5fcf6a' });
      a.line(leafVein(x, y, 64, r), { open: true, w: 8 });
    }
  });
  const claws = (x, y) => { for (const dx of [-18, 0, 18]) a.line(smooth([[x + dx - 4, y - 10], [x + dx + 2, y - 30], [x + dx + 12, y - 26]], false), { open: true, w: 8 }); };
  a.part('figuur', [500, 195], () => {
    a.region('arm-links', ribbon(smooth([[400, 480], [382, 340], [390, 215]], false), 76, 70), { fill: F });
    a.region('hand-links', circle(390, 208, 40), { fill: C });
    claws(390, 200);
    a.part('arm-rechts', [600, 480], () => {
      a.region('arm-rechts', ribbon(smooth([[600, 480], [618, 340], [610, 215]], false), 76, 70), { fill: F });
      a.region('hand-rechts', circle(610, 208, 40), { fill: C });
      claws(610, 200);
    });
    a.region('been-links', ribbon(smooth([[445, 700], [420, 800], [415, 860]], false), 76, 70), { fill: F });
    a.region('been-rechts', ribbon(smooth([[555, 700], [580, 800], [585, 860]], false), 76, 70), { fill: F });
    const body = ellipse(500, 610, 155, 175);
    a.region('lijf', body, { fill: F });
    a.region('buik', inter(body, ellipse(500, 665, 88, 112)), { fill: C });
    a.part('kop', [500, 530], () => {
      const head = circle(500, 405, 138);
      a.region('kop', head, { fill: F });
      a.region('gezicht', inter(head, ellipse(500, 428, 118, 96)), { fill: C });
      a.region('oogvlek-links', ellipse(452, 420, 48, 30, -25), { fill: '#7a5a42' });
      a.region('oogvlek-rechts', ellipse(548, 420, 48, 30, 25), { fill: '#7a5a42' });
      cheeks(a, [[414, 474], [586, 474]], 22);
      a.part('ogen', [500, 414], () => {
        a.eye('oog-links', 458, 414, 28, [3, 3]);
        a.eye('oog-rechts', 542, 414, 28, [-3, 3]);
      });
      a.region('neus', ellipse(500, 460, 28, 18), { fill: '#5a4030' });
      smile(a, 500, 488, 30, 20);
    });
  });
}
