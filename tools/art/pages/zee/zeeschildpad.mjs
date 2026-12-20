// Zeeschildpad: zwemt.
export default function (a, h) {
  const { ellipse, circle, smooth, inter, rect, union, capsule } = h;
  a.part('figuur', [480, 500], () => {
    a.part('vin-achter', [330, 580], () => {
      a.region('vin-achter', smooth([[340, 570], [250, 640], [220, 700], [300, 680], [380, 610]]), { fill: '#7ccf8a' });
    });
    a.part('vin-voor-achter', [600, 420], () => {
      a.region('vin-voor-achter', smooth([[580, 430], [650, 330], [720, 280], [720, 340], [640, 450]]), { fill: '#5fb874' });
    });
    a.part('kop', [680, 500], () => {
      a.region('nek', capsule([640, 510], [740, 480], 110, 100), { fill: '#7ccf8a' });
      a.region('kop', ellipse(790, 465, 105, 90), { fill: '#7ccf8a' });
      a.region('wang', circle(800, 515, 26), { fill: '#ff9fb5' });
      a.part('oog', [810, 440], () => a.eye('oog', 810, 440, 36, [6, 3]));
      a.line(smooth([[840, 505], [865, 520], [888, 500]], false), { open: true });
    });
    const shell = smooth([[220, 520], [260, 390], [380, 320], [520, 320], [640, 380], [690, 500], [640, 590], [460, 620], [280, 600]]);
    a.region('schild-rand', shell, { fill: '#2fb36b' });
    const inner = ellipse(455, 470, 190, 115);
    a.region('schild-1', inter(inner, rect(200, 300, 180, 400)), { fill: '#8fd14f' });
    a.region('schild-2', inter(inner, rect(380, 300, 150, 400)), { fill: '#bdf0c8' });
    a.region('schild-3', inter(inner, rect(530, 300, 200, 400)), { fill: '#8fd14f' });
    a.part('vin-voor', [560, 560], () => {
      a.region('vin-voor', smooth([[540, 550], [620, 650], [700, 720], [720, 660], [620, 560]]), { fill: '#7ccf8a' });
    });
    void union; void circle;
  });
}
