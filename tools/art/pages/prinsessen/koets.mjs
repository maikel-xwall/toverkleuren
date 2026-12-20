// Koets met paard: het paard draaft, de wielen draaien.
import { kroonVorm, hartVorm } from './_kit.mjs';
export default function (a, h) {
  const { ellipse, circle, smooth, inter, union, diff, capsule, ribbon, rect, roundRect, poly } = h;
  const wiel = (naam, x, y, r, fill) => {
    a.part(naam, [x, y], () => {
      a.region(naam, circle(x, y, r), { fill });
      for (let i = 0; i < 6; i++) {
        const an = i * Math.PI / 3;
        a.line([[x + Math.cos(an) * 34, y + Math.sin(an) * 34], [x + Math.cos(an) * (r - 14), y + Math.sin(an) * (r - 14)]], { open: true, w: 9 });
      }
      a.line(circle(x, y, r - 14), { w: 8 });
      a.region('naaf-' + naam.split('-')[1], circle(x, y, 32), { fill: '#ff8cc6' });
    });
  };
  a.part('figuur', [500, 600], () => {
    // paard
    a.part('staart', [585, 515], () => {
      a.region('staart', smooth([[595, 495], [535, 470], [490, 520], [492, 610], [515, 680], [540, 610], [570, 560], [600, 540]]), { fill: '#ffe680' });
    });
    for (const [n, x] of [['poot-achter-1', 625], ['poot-voor-1', 775]]) {
      a.part(n, [x, 600], () => {
        a.region(n, union(capsule([x, 590], [x, 725], 52), ellipse(x + 6, 737, 36, 24)), { fill: '#e6d3ff' });
      });
    }
    a.region('lijf', ellipse(705, 545, 150, 100), { fill: '#ffffff' });
    for (const [n, x] of [['poot-achter-2', 665], ['poot-voor-2', 815]]) {
      a.part(n, [x, 610], () => {
        a.region(n, union(capsule([x, 600], [x, 735], 52), ellipse(x + 6, 749, 36, 24)), { fill: '#ffffff' });
      });
    }
    a.region('zadeldeken', inter(ellipse(705, 545, 150, 100), smooth([[640, 430], [760, 430], [775, 560], [705, 600], [625, 560]])), { fill: '#ff6fae' });
    a.part('kop', [790, 500], () => {
      a.region('nek', ribbon(smooth([[790, 540], [805, 485], [815, 405]], false), 120, 105), { fill: '#ffffff' });
      a.region('oor', smooth([[780, 315], [775, 230], [830, 295]]), { fill: '#ffffff' });
      a.region('manen', smooth([[805, 280], [755, 315], [735, 395], [725, 475], [720, 545], [760, 525], [775, 455], [790, 385], [835, 310]]), { fill: '#ffe680' });
      a.region('kop', ellipse(825, 365, 90, 78, 15), { fill: '#ffffff' });
      a.region('snuit', ellipse(880, 413, 62, 54, 15), { fill: '#ffd3e6' });
      a.ink(circle(905, 400, 8));
      a.region('pluim', smooth([[800, 300], [770, 235], [790, 175], [835, 225], [830, 293]]), { fill: '#c79bff' });
      a.part('oog', [815, 355], () => { a.eye('oog', 815, 355, 30, [6, 3]); });
      a.region('wang', circle(800, 410, 18), { fill: '#ff9fb5' });
      a.line(smooth([[860, 440], [882, 450], [905, 437]], false), { open: true, w: 9 });
    });
    // dissel
    a.region('dissel', capsule([500, 640], [640, 590], 30), { fill: '#c98a5a' });
    // koets
    a.region('onderstel', roundRect(120, 610, 420, 50, 25), { fill: '#c98a5a' });
    a.region('koets', smooth([[130, 470], [170, 350], [300, 300], [430, 350], [480, 470], [450, 600], [310, 630], [160, 600]]), { fill: '#ffc2e2' });
    a.region('raam', hartVorm(310, 455, 75), { fill: '#bfe9ff' });
    a.part('kroontje', [305, 300], () => {
      a.region('kroontje', kroonVorm(305, 315, 120, 80), { fill: '#ffd23f' });
    });
    a.region('band', inter(smooth([[130, 470], [170, 350], [300, 300], [430, 350], [480, 470], [450, 600], [310, 630], [160, 600]]), rect(100, 560, 400, 100)), { fill: '#ff6fae' });
    wiel('wiel-achter', 185, 690, 100, '#ffe680');
    wiel('wiel-voor', 445, 705, 85, '#ffe680');
  });
}
