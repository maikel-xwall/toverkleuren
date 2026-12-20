// Kitten met bolletje wol: tikt het bolletje weg, dat rolt over de grond.
import { wangen, kattenmond, snorharen, ogen } from './_kit.mjs';
export default function (a, h) {
  const { ellipse, circle, smooth, inter, diff, ribbon, mirrorX, union } = h;
  a.part('figuur', [360, 700], () => {
    a.part('staart', [240, 820], () => {
      a.region('staart', ribbon(smooth([[260, 840], [160, 840], [100, 770], [110, 680], [160, 650]], false), 58, 50), { fill: '#9aa3b5' });
    });
    const body = ellipse(370, 720, 165, 175);
    a.region('lijf', body, { fill: '#b8c0cf' });
    a.region('buik', inter(body, ellipse(380, 780, 95, 140)), { fill: '#ffffff' });
    a.region('poot-links', ellipse(300, 885, 64, 42), { fill: '#ffffff' });
    a.line(smooth([[288, 866], [288, 902]], false), { open: true, w: 8 });
    // pootje dat naar het bolletje tikt
    a.part('pootje', [470, 690], () => {
      a.region('pootje', ribbon(smooth([[460, 700], [530, 730], [590, 780]], false), 66, 70), { fill: '#ffffff' });
      a.line(smooth([[588, 760], [600, 790]], false), { open: true, w: 8 });
    });
    a.part('kop', [370, 560], () => {
      const ear = smooth([[200, 330], [190, 200], [205, 140], [280, 185], [320, 240]]);
      const head = ellipse(370, 400, 205, 170);
      const earR = mirrorX(ear, 370);
      a.region('oor-links', ear, { fill: '#9aa3b5' });
      a.region('oor-rechts', earR, { fill: '#9aa3b5' });
      const inner = smooth([[215, 290], [215, 200], [270, 220], [290, 260]]);
      a.region('binnenoor-links', diff(inter(ear, inner), head), { fill: '#ffc2d1' });
      a.region('binnenoor-rechts', diff(inter(earR, mirrorX(inner, 370)), head), { fill: '#ffc2d1' });
      a.region('kop', head, { fill: '#b8c0cf' });
      a.region('snuit', ellipse(370, 470, 95, 62), { fill: '#ffffff' });
      wangen(a, 225, 515, 450, 30);
      // ogen kijken naar het bolletje
      ogen(a, 290, 450, 380, 58, [14, 8]);
      a.region('neus', smooth([[345, 430], [395, 430], [370, 462]], true, 6), { fill: '#ff7a9c' });
      kattenmond(a, 370, 476, 32);
      snorharen(a, 370, 465, 110, 100, 7);
    });
  });
  // bolletje wol (los deel, rolt weg)
  a.part('bolletje', [720, 820], () => {
    const ball = circle(720, 815, 105);
    a.region('bolletje', ball, { fill: '#ff6fa8' });
    a.region('wol-band', inter(ball, ribbon(smooth([[610, 740], [720, 790], [830, 740]], false), 60, 60)), { fill: '#ff9cc6' });
    a.region('wol-band-2', inter(ball, ribbon(smooth([[610, 905], [720, 860], [830, 905]], false), 60, 60)), { fill: '#ff9cc6' });
    a.line(smooth([[660, 740], [700, 700]], false), { open: true, w: 8 });
    a.line(smooth([[760, 870], [800, 830]], false), { open: true, w: 8 });
    a.line(smooth([[800, 870], [840, 910], [890, 900], [900, 860]], false), { open: true, w: 8 });
  });
}
