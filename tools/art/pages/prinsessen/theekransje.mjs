// Theekransje met knuffels: kopjes wiebelen, stoomwolkjes.
import { hartVorm } from './_kit.mjs';
export default function (a, h) {
  const { ellipse, circle, smooth, inter, union, diff, ribbon, rect, roundRect } = h;
  a.part('figuur', [500, 650], () => {
    // beer
    a.part('beer', [270, 620], () => {
      a.region('beer-lijf', ellipse(270, 600, 135, 120), { fill: '#d9a26b' });
      a.region('beer-oren', union(circle(180, 290, 50), circle(360, 290, 50)), { fill: '#d9a26b' });
      a.region('beer-kop', circle(270, 380, 118), { fill: '#e8b884' });
      a.region('beer-snuit', ellipse(270, 425, 58, 44), { fill: '#fff1dc' });
      a.ink(ellipse(270, 408, 18, 13));
      a.line(smooth([[248, 440], [270, 452], [292, 440]], false), { open: true, w: 9 });
      a.region('beer-wangen', union(circle(195, 425, 22), circle(345, 425, 22)), { fill: '#ff9fb5' });
      a.part('beer-ogen', [270, 355], () => {
        a.eye('beer-oog-links', 225, 355, 30, [4, 3]);
        a.eye('beer-oog-rechts', 315, 355, 30, [4, 3]);
      });
    });
    // konijn
    a.part('konijn', [730, 620], () => {
      a.region('konijn-lijf', ellipse(730, 610, 125, 115), { fill: '#f3ecff' });
      a.region('konijn-oren', union(ellipse(680, 215, 44, 105, -10), ellipse(785, 215, 44, 105, 12)), { fill: '#f3ecff' });
      a.region('konijn-binnenoren', union(ellipse(680, 225, 22, 72, -10), ellipse(785, 225, 22, 72, 12)), { fill: '#ffc2e2' });
      a.region('konijn-kop', circle(730, 390, 112), { fill: '#fbf8ff' });
      a.region('konijn-strik', union(smooth([[730, 290], [670, 260], [670, 320]]), smooth([[730, 290], [790, 260], [790, 320]]), circle(730, 290, 22)), { fill: '#ff6fae' });
      a.ink(hartVorm(730, 425, 14));
      a.line(smooth([[708, 445], [730, 458], [752, 445]], false), { open: true, w: 9 });
      a.region('konijn-wangen', union(circle(660, 430, 22), circle(800, 430, 22)), { fill: '#ff9fb5' });
      a.part('konijn-ogen', [730, 370], () => {
        a.eye('konijn-oog-links', 685, 370, 30, [-4, 3]);
        a.eye('konijn-oog-rechts', 775, 370, 30, [-4, 3]);
      });
    });
    // tafel
    const kleed = smooth([[110, 640], [890, 640], [905, 760], [870, 860], [800, 835], [720, 865], [640, 835], [560, 865], [500, 840], [440, 865], [360, 835], [280, 865], [200, 835], [130, 860], [95, 760]]);
    a.region('tafelkleed', kleed, { fill: '#ffc2e2' });
    a.region('kleed-rand', inter(kleed, rect(0, 790, 1000, 200)), { fill: '#ff8cc6' });
    a.region('tafelblad', ellipse(500, 640, 400, 55), { fill: '#ffe3ef' });
    // kopjes
    for (const [s, x] of [['links', 285], ['rechts', 715]]) {
      a.part('kopje-' + s, [x, 640], () => {
        a.region('schoteltje-' + s, ellipse(x, 640, 95, 28), { fill: '#bfe9ff' });
        const oor = s === 'links' ? x + 62 : x - 62;
        a.line(ellipse(oor, 588, 22, 24), { w: 12 });
        a.region('kopje-' + s, union(inter(ellipse(x, 560, 70, 75), rect(x - 80, 560, 160, 80)), ellipse(x, 560, 70, 18)), { fill: '#ffe680' });
      });
    }
    // theepot
    a.part('theepot', [500, 640], () => {
      a.region('tuit', ribbon(smooth([[560, 590], [615, 560], [640, 500]], false), 44, 30), { fill: '#c79bff' });
      a.region('theepot-oor', diff(ellipse(410, 560, 55, 50), ellipse(410, 560, 25, 22)), { fill: '#c79bff' });
      a.region('theepot', ellipse(500, 565, 100, 82), { fill: '#e6d3ff' });
      a.region('theepot-hart', hartVorm(500, 575, 40), { fill: '#ff8cc6' });
      a.part('deksel', [500, 490], () => {
        a.region('deksel', union(ellipse(500, 490, 62, 22), circle(500, 462, 22)), { fill: '#c79bff' });
      });
    });
  });
}
