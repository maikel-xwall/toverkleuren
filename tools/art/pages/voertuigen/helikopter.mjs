// Helikopter: de grote rotor zoeft rond, de staartrotor draait, de helikopter zweeft boven het landingsplatform.
import { ogen, lach, zon, wolk } from './_kit.mjs';
export default function (a, h) {
  const { ellipse, circle, smooth, union, diff, inter, roundRect, rect, poly, capsule } = h;
  zon(a, 120, 120, 56);
  wolk(a, 'wolk', 840, 160, 90);
  a.region('gras', smooth([[15, 800], [300, 770], [600, 790], [985, 760], [985, 975], [15, 975]], true, 8), { fill: '#a6e07c' });
  a.region('platform', ellipse(520, 880, 300, 70), { fill: '#ffd23f' });
  a.region('platform-midden', ellipse(520, 880, 200, 42), { fill: '#a9a3b8' });
  a.line([[480, 862], [480, 898]], { open: true, w: 10 }); a.line([[560, 862], [560, 898]], { open: true, w: 10 }); a.line([[480, 880], [560, 880]], { open: true, w: 10 });
  a.part('figuur', [520, 520], () => {
    // staart
    a.region('staart', smooth([[380, 470], [120, 440], [90, 470], [120, 500], [380, 560]], true, 6), { fill: '#ffb03c' });
    a.region('staartvin', smooth([[150, 470], [95, 360], [150, 350], [210, 460]], true, 4), { fill: '#7fd36b' });
    a.part('staartrotor', [120, 470], () => {
      a.region('staartrotor', union(ellipse(120, 410, 18, 52), ellipse(120, 530, 18, 52)), { fill: '#d9d4e6' });
      a.region('staartrotor-dop', circle(120, 470, 22), { fill: '#ffd23f' });
    });
    // poten en ski's
    a.region('poot-links', poly([[420, 650], [450, 650], [430, 735], [400, 735]]), { fill: '#9a94a8' });
    a.region('poot-rechts', poly([[620, 650], [650, 650], [670, 735], [640, 735]]), { fill: '#9a94a8' });
    a.region('ski', union(roundRect(330, 725, 420, 38, 19), smooth([[745, 725], [790, 700], [800, 720], [760, 763]], true, 4)), { fill: '#9a94a8' });
    // romp
    const romp = union(ellipse(530, 520, 230, 170), ellipse(430, 560, 150, 110));
    a.region('romp', romp, { fill: '#7fd36b' });
    a.region('raam', inter(romp, smooth([[560, 360], [690, 380], [770, 470], [765, 560], [580, 560], [540, 450]], true, 6)), { fill: '#bfe9ff' });
    a.region('deur', roundRect(370, 450, 140, 160, 30), { fill: '#a6e07c' });
    a.region('deurraam', roundRect(395, 475, 90, 70, 20), { fill: '#bfe9ff' });
    a.region('streep', inter(romp, rect(0, 620, 1000, 40)), { fill: '#ffffff' });
    ogen(a, [620, 455], [700, 455], 34, [6, 2]);
    lach(a, [[625, 520], [665, 540], [710, 518]]);
    // mast en grote rotor
    a.region('mast', union(roundRect(500, 320, 60, 50, 16), roundRect(470, 345, 120, 36, 16)), { fill: '#9a94a8' });
    a.part('rotor', [530, 315], () => {
      a.region('rotor', union(capsule([110, 315], [950, 315], 36)), { fill: '#d9d4e6' });
      a.region('rotor-dop', ellipse(530, 310, 44, 34), { fill: '#ff5a5a' });
    });
  });
}
