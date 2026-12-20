// Goudvis in een kom: zwemt rond in de kom, belletjes.
export default function (a, h) {
  const { ellipse, circle, smooth, inter, diff, union, rect, ribbon } = h;
  a.part('figuur', [500, 600], () => {
    const bowl = union(inter(circle(500, 560, 360), rect(100, 240, 800, 700)), ellipse(500, 240, 250, 40));
    a.region('glas', bowl, { fill: '#e8f7ff' });
    const water = inter(bowl, smooth([[100, 360], [300, 340], [500, 360], [700, 340], [900, 360], [900, 950], [100, 950]], true, 8));
    a.region('water', water, { fill: '#9fdcff' });
    a.region('kiezels', inter(bowl, smooth([[100, 820], [260, 780], [420, 810], [580, 780], [760, 810], [900, 790], [900, 950], [100, 950]], true, 8)), { fill: '#ffd59e' });
    a.region('rand', ellipse(500, 240, 250, 40), { fill: '#cdeeff' });
    a.part('plant', [250, 820], () => {
      a.region('waterplant', ribbon(smooth([[250, 830], [220, 740], [270, 650], [235, 560]], false), 60, 40), { fill: '#6fd08c' });
    });
    a.part('plant-2', [740, 820], () => {
      a.region('waterplant-2', ribbon(smooth([[740, 830], [770, 750], [730, 680]], false), 58, 40), { fill: '#3fb877' });
    });
    a.region('steen', ellipse(620, 830, 70, 45), { fill: '#b8c0cf' });
    a.shine(ribbon(smooth([[220, 440], [200, 520], [210, 600]], false), 18, 14));
    // vis iets groter tekenen rond het midden van de kom
    const S = sh => sh.map(([x, y]) => [500 + (x - 460) * 1.3, 560 + (y - 560) * 1.3]);
    a.part('goudvis', [500, 560], () => {
      a.part('staart', S([[400, 560]])[0], () => {
        a.region('staart', S(smooth([[410, 545], [330, 470], [290, 490], [320, 560], [290, 630], [330, 650], [410, 575]])), { fill: '#ff8a3d' });
      });
      a.region('rugvin', S(smooth([[450, 490], [490, 430], [560, 440], [580, 495]])), { fill: '#ff8a3d' });
      const body = S(ellipse(510, 560, 125, 85));
      a.region('lijf', body, { fill: '#ffa53c' });
      a.region('buik', inter(body, S(ellipse(530, 640, 120, 50))), { fill: '#ffe08a' });
      a.region('vlek', inter(body, S(ellipse(450, 520, 50, 40))), { fill: '#ffffff' });
      a.part('vin', S([[520, 590]])[0], () => {
        a.region('vin', S(smooth([[520, 585], [480, 620], [490, 655], [545, 620]])), { fill: '#ff8a3d' });
      });
      a.region('wang', circle(...S([[585, 592]])[0], 22), { fill: '#ff9fb5' });
      const oc = S([[575, 535]])[0];
      a.part('oog', oc, () => a.eye('oog', oc[0], oc[1], 42, [6, 3]));
      a.line(S(smooth([[608, 588], [620, 598], [632, 586]], false)), { open: true, w: 9 });
    });
  });
}
