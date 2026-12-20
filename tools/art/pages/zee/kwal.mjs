// Kwal: pulseert omhoog, tentakels golven.
export default function (a, h) {
  const { ellipse, circle, smooth, inter, union, rect, ribbon } = h;
  a.part('figuur', [500, 450], () => {
    const xs = [320, 410, 500, 590, 680];
    xs.forEach((x, i) => {
      a.part('tentakel-' + (i + 1), [x, 540], () => {
        const pts = [];
        for (let j = 0; j <= 10; j++) pts.push([x + Math.sin(j * 0.9 + i) * 26, 540 + j * 30]);
        a.region('tentakel-' + (i + 1), ribbon(smooth(pts, false, 6), 48, 30), { fill: ['#c8a2ff', '#ff9fd8', '#9fd8ff', '#ff9fd8', '#c8a2ff'][i] });
      });
    });
    const top = inter(ellipse(500, 470, 290, 300), rect(150, 100, 700, 420));
    const scallops = union(...[255, 352, 451, 549, 648, 745].map(x => circle(x, 515, 52)));
    const bell = union(top, inter(scallops, rect(150, 470, 700, 200)));
    a.region('hoed', bell, { fill: '#e7c6ff' });
    a.region('rand', inter(bell, rect(150, 470, 700, 200)), { fill: '#c8a2ff' });
    a.region('stip-1', circle(380, 280, 40), { fill: '#ffffff' });
    a.region('stip-2', circle(560, 240, 30), { fill: '#ffffff' });
    a.region('stip-3', circle(660, 330, 38), { fill: '#ffffff' });
    a.region('wang-links', circle(380, 445, 30), { fill: '#ff9fb5' });
    a.region('wang-rechts', circle(620, 445, 30), { fill: '#ff9fb5' });
    a.part('oog-links', [425, 385], () => a.eye('oog-links', 425, 385, 44, [4, 6]));
    a.part('oog-rechts', [575, 385], () => a.eye('oog-rechts', 575, 385, 44, [4, 6]));
    a.line(smooth([[470, 440], [500, 465], [530, 440]], false), { open: true });
  });
}
