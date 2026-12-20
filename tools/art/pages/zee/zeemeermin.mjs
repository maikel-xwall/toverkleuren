// Zeemeermin: zwaait met haar staart.
export default function (a, h) {
  const { ellipse, circle, smooth, ribbon, inter, union, capsule, rect } = h;
  a.part('figuur', [500, 500], () => {
    a.part('haar', [500, 200], () => {
      a.region('haar', smooth([[380, 200], [400, 110], [500, 80], [610, 110], [640, 210], [660, 350], [700, 480], [620, 470], [590, 380], [410, 380], [380, 470], [300, 480], [340, 350]]), { fill: '#ff6f9f' });
    });
    a.part('staart', [500, 540], () => {
      const tail = smooth([[500, 520], [510, 640], [560, 740], [640, 800]], false, 10);
      const t = ribbon(tail, 180, 80);
      a.region('staart', t, { fill: '#2fb3a0' });
      a.region('staart-band', inter(t, ellipse(530, 680, 140, 40, 20)), { fill: '#5fd3c0' });
      a.part('vin', [640, 800], () => {
        a.region('vin', smooth([[630, 790], [690, 720], [760, 720], [720, 800], [780, 860], [700, 870], [640, 830]]), { fill: '#7b5cff' });
      });
    });
    a.region('arm-links', capsule([440, 410], [360, 510], 54, 48), { fill: '#ffe0c7' });
    a.region('lijf', ellipse(500, 450, 85, 100), { fill: '#ffe0c7' });
    a.region('topje', inter(ellipse(500, 450, 85, 100), rect(400, 390, 200, 70)), { fill: '#c084fc' });
    a.part('arm-rechts', [565, 405], () => {
      a.region('arm-rechts', union(capsule([560, 410], [650, 320], 54, 48), circle(660, 305, 38)), { fill: '#ffe0c7' });
    });
    a.region('gezicht', circle(500, 250, 115), { fill: '#ffe0c7' });
    a.region('pony', inter(circle(500, 250, 115), smooth([[370, 230], [430, 150], [520, 175], [600, 130], [640, 230], [640, 100], [370, 100]])), { fill: '#ff6f9f' });
    a.region('bloem', union(...[0, 72, 144, 216, 288].map(d => circle(620 + Math.cos(d * Math.PI / 180) * 30, 150 + Math.sin(d * Math.PI / 180) * 30, 28))), { fill: '#ffd23f' });
    a.region('bloem-hart', circle(620, 150, 22), { fill: '#ff8a3d' });
    a.region('wang-links', circle(445, 300, 24), { fill: '#ff9fb5' });
    a.region('wang-rechts', circle(555, 300, 24), { fill: '#ff9fb5' });
    a.part('ogen', [500, 255], () => {
      a.eye('oog-links', 455, 255, 30, [3, 4]);
      a.eye('oog-rechts', 545, 255, 30, [3, 4]);
    });
    a.line(smooth([[475, 315], [500, 335], [525, 315]], false), { open: true });
  });
}
