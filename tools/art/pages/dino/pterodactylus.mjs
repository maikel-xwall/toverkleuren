// Vliegend reptiel uit de tijd van de dino's: grote vleugels, klapperen en zweven.
import { zon, wolkVorm, palm, kopVorm, gezicht, BUIK } from './_kit.mjs';
export default function (a, h) {
  const { circle, ellipse, union, inter, diff, smooth, mirrorX, capsule } = h;
  zon(a, 860, 130, 55);
  a.part('wolk', [150, 160], () => a.region('wolk', wolkVorm(150, 170, 95), { fill: '#e6f6ff' }));
  a.part('wolk-2', [820, 420], () => a.region('wolk-2', wolkVorm(860, 440, 75), { fill: '#e6f6ff' }));
  // vulkaan in de verte en heuvels
  const berg = smooth([[300, 860], [420, 690], [450, 655], [550, 655], [580, 690], [700, 860]], true, 6);
  a.region('vulkaan', berg, { fill: '#c9a27e' });
  a.region('lava', inter(berg, smooth([[400, 700], [440, 640], [560, 640], [600, 700], [560, 715], [530, 690], [500, 725], [465, 690], [430, 712]])), { fill: '#ff8a3c' });
  a.region('heuvel', smooth([[30, 840], [250, 790], [500, 830], [760, 785], [970, 830], [975, 945], [500, 975], [25, 945]]), { fill: '#b5e88a' });
  palm(a, 'palm', 110, 870, 290, 30, 0.7);
  palm(a, 'palm-2', 890, 880, 250, -30, 0.65);
  const K = '#c79bff', D = '#a77be8', V = '#ffb3d9';
  a.part('figuur', [500, 450], () => {
    const vleugel = smooth([[470, 392], [360, 318], [220, 262], [72, 240], [112, 300], [180, 340], [235, 338], [262, 398], [320, 410], [352, 466], [420, 470], [470, 515]]);
    const punt = inter(vleugel, circle(100, 260, 120));
    a.part('vleugel-links', [470, 440], () => {
      a.region('vleugel-links', vleugel, { fill: V });
      a.region('vleugelpunt-links', punt, { fill: K });
      a.line(smooth([[440, 405], [330, 345], [180, 285]], false), { open: true, w: 8 });
    });
    a.part('vleugel-rechts', [530, 440], () => {
      a.region('vleugel-rechts', mirrorX(vleugel), { fill: V });
      a.region('vleugelpunt-rechts', mirrorX(punt), { fill: K });
      a.line(mirrorX(smooth([[440, 405], [330, 345], [180, 285]], false)), { open: true, w: 8 });
    });
    a.region('voet-links', union(capsule([470, 560], [455, 610], 34, 30), ellipse(450, 615, 30, 18)), { fill: '#ffb35c' });
    a.region('voet-rechts', union(capsule([530, 560], [545, 610], 34, 30), ellipse(550, 615, 30, 18)), { fill: '#ffb35c' });
    const lijf = ellipse(500, 470, 92, 112);
    a.region('lijf', lijf, { fill: K });
    a.region('buik', inter(lijf, ellipse(510, 500, 58, 80)), { fill: BUIK });
    a.part('kop', [500, 380], () => {
      a.region('kuif', smooth([[470, 300], [380, 210], [355, 190], [400, 205], [500, 255]]), { fill: '#ff8fa3' });
      a.region('kop', kopVorm(500, 310, 82, 1, 1.35), { fill: K });
      a.region('snavel', inter(kopVorm(500, 310, 82, 1, 1.35), ellipse(690, 345, 110, 80)), { fill: '#ffd23f' });
      gezicht(a, 500, 310, 82, { oogPart: 'oog', snuit: 1.35 });
    });
  });
}
