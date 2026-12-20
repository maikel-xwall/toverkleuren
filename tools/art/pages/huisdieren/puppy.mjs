// Puppy met bal: de bal stuitert, de puppy kwispelt en kijkt mee.
import { wangen, ogen, lach } from './_kit.mjs';
export default function (a, h) {
  const { ellipse, circle, smooth, inter, ribbon, mirrorX } = h;
  a.part('figuur', [380, 720], () => {
    a.part('staart', [220, 800], () => {
      a.region('staart', ribbon(smooth([[240, 810], [160, 790], [120, 720], [130, 660]], false), 56, 46), { fill: '#f5f0e6' });
    });
    const body = ellipse(380, 740, 175, 170);
    a.region('lijf', body, { fill: '#f5f0e6' });
    a.region('vlek-rug', inter(body, ellipse(250, 720, 90, 110)), { fill: '#3d3d4d' });
    a.region('buik', inter(body, ellipse(400, 800, 95, 120)), { fill: '#ffffff' });
    a.region('poot-links', ellipse(310, 890, 66, 42), { fill: '#ffffff' });
    a.region('poot-rechts', ellipse(470, 890, 66, 42), { fill: '#ffffff' });
    a.line(smooth([[298, 872], [298, 906]], false), { open: true, w: 8 });
    a.line(smooth([[482, 872], [482, 906]], false), { open: true, w: 8 });
    a.part('kop', [390, 600], () => {
      const head = ellipse(390, 430, 210, 185);
      a.region('kop', head, { fill: '#f5f0e6' });
      a.region('vlek-oog', inter(head, ellipse(300, 400, 95, 95)), { fill: '#3d3d4d' });
      a.region('snuit', ellipse(400, 515, 105, 72), { fill: '#ffffff' });
      const ear = smooth([[230, 300], [160, 340], [140, 450], [175, 540], [230, 530], [250, 420], [275, 330]]);
      a.part('oor-links', [240, 320], () => a.region('oor-links', ear, { fill: '#3d3d4d' }));
      a.part('oor-rechts', [540, 320], () => a.region('oor-rechts', mirrorX(ear, 390), { fill: '#3d3d4d' }));
      wangen(a, 262, 540, 505, 28);
      ogen(a, 320, 470, 410, 54, [12, -6]);
      a.region('neus', ellipse(400, 482, 42, 30), { fill: '#3d2b2b' });
      a.line(smooth([[400, 510], [400, 530]], false), { open: true });
      a.region('tong', smooth([[410, 540], [462, 536], [470, 585], [440, 605], [414, 580]]), { fill: '#ff7a9c' });
      a.line(smooth([[350, 535], [375, 548], [400, 530], [425, 545], [460, 530]], false), { open: true });
      a.region('strik', smooth([[330, 210], [390, 245], [450, 210], [445, 290], [390, 260], [335, 290]], true, 8), { fill: '#ff5d73' });
    });
  });
  // bal (los deel, stuitert)
  a.part('bal', [770, 815], () => {
    const ball = circle(770, 815, 100);
    a.region('bal', ball, { fill: '#4fb0ff' });
    a.region('bal-streep', inter(ball, ribbon(smooth([[660, 850], [770, 790], [880, 750]], false), 64, 64)), { fill: '#ffd23f' });
    a.region('bal-ster', circle(735, 880, 30), { fill: '#ff5d73' });
    a.shine(ellipse(810, 745, 22, 14, -30));
  });
}
