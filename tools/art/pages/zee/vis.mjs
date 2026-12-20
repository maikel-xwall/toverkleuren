// Vis: zwemt heen en weer, belletjes.
export default function (a, h) {
  const { ellipse, circle, smooth, inter, poly } = h;
  a.part('bellen', [850, 260], () => {
    a.region('bel-groot', circle(830, 300, 46), { fill: '#bfe9ff' });
    a.region('bel-klein', circle(890, 175, 32), { fill: '#dff4ff' });
  });
  a.part('figuur', [470, 500], () => {
    a.part('staart', [290, 500], () => {
      a.region('staart', smooth([[310, 450], [220, 380], [120, 310], [145, 420], [175, 500], [145, 580], [120, 690], [220, 620], [310, 550]]), { fill: '#ff8a3d' });
    });
    a.part('rugvin', [470, 330], () => {
      a.region('rugvin', smooth([[350, 360], [400, 260], [500, 205], [600, 235], [640, 350]]), { fill: '#ff8a3d' });
    });
    a.part('buikvin', [470, 680], () => {
      a.region('buikvin', smooth([[410, 660], [425, 735], [490, 760], [545, 730], [550, 660]]), { fill: '#ff8a3d' });
    });
    const body = ellipse(480, 500, 270, 190);
    a.region('lijf', body, { fill: '#ffc93c' });
    a.region('buik', inter(body, ellipse(500, 650, 260, 110)), { fill: '#fff1b8' });
    a.region('streep-1', inter(body, smooth([[300, 250], [350, 250], [380, 500], [350, 760], [300, 760], [330, 500]])), { fill: '#4fb0ff' });
    a.region('streep-2', inter(body, smooth([[420, 250], [470, 250], [500, 500], [470, 760], [420, 760], [450, 500]])), { fill: '#4fb0ff' });
    a.region('kop', inter(body, smooth([[600, 260], [580, 500], [600, 740], [800, 740], [800, 260]].map(p => p), true, 2)), { fill: '#ffb03c' });
    a.part('vin', [500, 545], () => {
      a.region('vin', smooth([[505, 535], [450, 590], [430, 650], [490, 640], [545, 580]]), { fill: '#ff8a3d' });
    });
    a.region('wang', circle(650, 560, 28), { fill: '#ff9fb5' });
    a.part('oog', [665, 450], () => { a.eye('oog', 665, 450, 52); });
    a.line(smooth([[688, 528], [712, 548], [736, 524]], false), { open: true, w: 10 });
  });
}
