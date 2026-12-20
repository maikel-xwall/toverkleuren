// Octopus: armen golven.
export default function (a, h) {
  const { ellipse, circle, smooth, ribbon } = h;
  a.part('figuur', [500, 450], () => {
    const kleuren = ['#ff8fb8', '#ff7aa8', '#ff8fb8', '#ff7aa8', '#ff8fb8', '#ff7aa8'];
    const armen = [[-1, 330], [-0.6, 400], [-0.2, 465], [0.2, 535], [0.6, 600], [1, 670]];
    armen.forEach(([d, x], i) => {
      a.part('arm-' + (i + 1), [x, 500], () => {
        const pts = smooth([[x, 480], [x + d * 70, 620], [x + d * 150, 730], [x + d * 220, 770], [x + d * 250, 720]], false, 8);
        a.region('arm-' + (i + 1), ribbon(pts, 84, 42), { fill: kleuren[i] });
      });
    });
    const head = ellipse(500, 340, 250, 230);
    a.region('kop', smooth([[250, 380], [270, 220], [380, 120], [500, 100], [620, 120], [730, 220], [750, 380], [700, 520], [500, 560], [300, 520]]), { fill: '#ff6f9f' });
    void head;
    a.region('vlek-1', circle(380, 210, 40), { fill: '#ffb3cf' });
    a.region('vlek-2', circle(560, 170, 32), { fill: '#ffb3cf' });
    a.region('vlek-3', circle(650, 260, 36), { fill: '#ffb3cf' });
    a.region('wang-links', circle(370, 440, 32), { fill: '#ff3d6e' });
    a.region('wang-rechts', circle(630, 440, 32), { fill: '#ff3d6e' });
    a.part('ogen', [500, 360], () => {
      a.eye('oog-links', 420, 360, 52, [5, 6]);
      a.eye('oog-rechts', 580, 360, 52, [5, 6]);
    });
    a.line(smooth([[460, 450], [500, 485], [540, 450]], false), { open: true });
  });
}
