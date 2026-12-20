// Zeepaardje: deint op en neer.
export default function (a, h) {
  const { ellipse, circle, smooth, ribbon, inter, union, capsule } = h;
  a.part('figuur', [520, 500], () => {
    a.part('rugvin', [420, 470], () => {
      a.region('rugvin', smooth([[440, 400], [350, 380], [320, 460], [350, 540], [440, 540]]), { fill: '#ffb03c' });
    });
    a.part('staart', [530, 640], () => {
      const tail = smooth([[540, 620], [560, 720], [520, 800], [440, 820], [400, 770], [430, 720], [480, 740]], false, 10);
      a.region('staart', ribbon(tail, 110, 50), { fill: '#ffd23f' });
    });
    const spine = smooth([[540, 300], [490, 400], [510, 510], [540, 620]], false, 10);
    const body = ribbon(spine, 190, 120);
    a.region('lijf', body, { fill: '#ffd23f' });
    a.region('buik', inter(body, ellipse(600, 500, 90, 170)), { fill: '#fff1a8' });
    const head = union(ellipse(560, 255, 115, 100), capsule([620, 260], [720, 275], 74, 62));
    a.region('kop', head, { fill: '#ffd23f' });
    a.region('kuif', smooth([[470, 190], [480, 110], [540, 140], [570, 80], [620, 150], [600, 175]]), { fill: '#ffb03c' });
    a.region('wang', circle(620, 300, 28), { fill: '#ff9fb5' });
    a.part('oog', [570, 235], () => a.eye('oog', 570, 235, 40, [6, 3]));
    a.line(smooth([[685, 300], [712, 312], [740, 300]], false), { open: true, w: 9 });
  });
  a.part('bellen', [800, 300], () => {
    a.region('bel-groot', circle(820, 470, 46), { fill: '#bfe9ff' });
    a.region('bel-klein', circle(880, 370, 34), { fill: '#dff4ff' });
  });
}
