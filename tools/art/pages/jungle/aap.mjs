// Aap: slingert aan een liaan en zwaait.
import { leaf, leafVein, cheeks, smile } from './_kit.mjs';
export default function (a, h) {
  const { ellipse, circle, smooth, inter, union, ribbon } = h;
  a.region('tak', ribbon(smooth([[70, 75], [300, 58], [560, 64], [930, 48]], false), 58, 46), { fill: '#9a6a3f' });
  a.part('bladeren', [500, 70], () => {
    const L = [[190, 135, 62, 34, 75, 'blad-1'], [830, 120, 62, 34, 70, 'blad-2']];
    for (const [x, y, l, w, r, id] of L) {
      a.region(id, leaf(x, y, l, w, r), { fill: '#5fcf6a' });
      a.line(leafVein(x, y, l, r), { open: true, w: 8 });
    }
  });
  a.part('figuur', [640, 70], () => {
    a.region('liaan', ribbon(smooth([[640, 62], [628, 150], [648, 240], [640, 330]], false), 46, 42), { fill: '#7cc46a' });
    a.part('staart', [585, 780], () => {
      a.region('staart', ribbon(smooth([[575, 785], [670, 815], [745, 765], [745, 685], [690, 670], [670, 715]], false), 44, 36), { fill: '#a8683a' });
    });
    a.region('been-links', ribbon(smooth([[455, 790], [425, 850], [405, 890]], false), 62, 58), { fill: '#a8683a' });
    a.region('been-rechts', ribbon(smooth([[555, 795], [595, 845], [630, 870]], false), 62, 58), { fill: '#a8683a' });
    a.region('voet-links', ellipse(392, 905, 52, 32, -10), { fill: '#f2c79a' });
    a.region('voet-rechts', ellipse(655, 880, 52, 32, 20), { fill: '#f2c79a' });
    const body = ellipse(500, 690, 122, 142);
    a.region('lijf', body, { fill: '#a8683a' });
    a.region('buik', inter(body, ellipse(492, 725, 80, 100)), { fill: '#f2c79a' });
    a.part('arm-links', [440, 625], () => {
      a.region('arm-links', ribbon(smooth([[440, 630], [335, 668], [245, 635]], false), 58, 54), { fill: '#a8683a' });
      a.region('hand-links', circle(232, 618, 40), { fill: '#f2c79a' });
    });
    a.part('kop', [420, 590], () => {
      a.region('oor-links', circle(272, 470, 54), { fill: '#a8683a' });
      a.region('oor-rechts', circle(528, 470, 54), { fill: '#a8683a' });
      a.region('oor-binnen-links', circle(272, 470, 30), { fill: '#f2c79a' });
      a.region('oor-binnen-rechts', circle(528, 470, 30), { fill: '#f2c79a' });
      const head = circle(400, 480, 128);
      a.region('kop', head, { fill: '#a8683a' });
      a.region('gezicht', inter(head, union(circle(360, 465, 60), circle(440, 465, 60), ellipse(400, 540, 96, 64))), { fill: '#f2c79a' });
      cheeks(a, [[328, 528], [472, 528]], 24);
      a.part('ogen', [400, 458], () => {
        a.eye('oog-links', 360, 456, 38, [5, 3]);
        a.eye('oog-rechts', 440, 456, 38, [5, 3]);
      });
      a.ink(circle(390, 515, 6)); a.ink(circle(410, 515, 6));
      smile(a, 400, 548, 36, 24);
    });
    a.region('arm-rechts', ribbon(smooth([[570, 615], [612, 480], [640, 345]], false), 58, 54), { fill: '#a8683a' });
    a.region('hand-rechts', circle(640, 330, 40), { fill: '#f2c79a' });
  });
}
