// Kameleon: knippert met zijn oog en schiet zijn tong uit.
import { leaf, leafVein, cheeks } from './_kit.mjs';
export default function (a, h) {
  const { ellipse, circle, smooth, inter, union, ribbon, capsule, rotate } = h;
  const G = '#6fd06a';
  a.region('tak', ribbon(smooth([[60, 720], [400, 708], [700, 725], [940, 708]], false), 62, 54), { fill: '#9a6a3f' });
  a.part('bladeren', [500, 715], () => {
    a.region('blad-1', leaf(150, 795, 64, 34, 75), { fill: '#5fcf6a' });
    a.line(leafVein(150, 795, 64, 75), { open: true, w: 8 });
    a.region('blad-2', leaf(860, 790, 64, 34, 105), { fill: '#5fcf6a' });
    a.line(leafVein(860, 790, 64, 105), { open: true, w: 8 });
  });
  a.part('figuur', [450, 700], () => {
    a.part('tong', [720, 520], () => {
      a.region('tong', capsule([560, 522], [740, 522], 36, 36), { fill: '#ff7fa0' });
      a.region('tongpunt', circle(752, 522, 34), { fill: '#ff4f7f' });
    });
    a.part('staart', [280, 560], () => {
      const pts = [[300, 560], [200, 578], [150, 655], [192, 722], [255, 708], [258, 655]];
      a.region('staart', ribbon(smooth(pts, false, 10), 96, 52), { fill: G });
    });
    a.region('poot-achter', union(ribbon(smooth([[340, 600], [310, 660], [318, 712]], false), 58, 54), ellipse(320, 712, 40, 26)), { fill: G });
    a.region('poot-voor', union(ribbon(smooth([[560, 600], [585, 660], [572, 712]], false), 58, 54), ellipse(575, 712, 40, 26)), { fill: G });
    const body = smooth([[270, 520], [330, 410], [450, 372], [570, 392], [660, 450], [640, 575], [500, 625], [350, 615], [272, 580]]);
    a.region('lijf', body, { fill: G });
    a.region('streep-1', inter(body, ellipse(360, 500, 30, 150, 15)), { fill: '#ffd84a' });
    a.region('streep-2', inter(body, ellipse(460, 495, 30, 150, 15)), { fill: '#4fb0ff' });
    a.region('streep-3', inter(body, ellipse(555, 505, 30, 150, 15)), { fill: '#ff9a3c' });
    a.region('buik', inter(body, ellipse(450, 640, 240, 60)), { fill: '#c9ef8a' });
    a.region('helm', smooth([[575, 440], [590, 330], [665, 365], [705, 430]]), { fill: '#3fb35a' });
    const head = ellipse(660, 480, 112, 88, -8);
    a.region('kop', head, { fill: G });
    a.region('kin', inter(head, ellipse(690, 560, 120, 40, -8)), { fill: '#c9ef8a' });
    a.line(smooth([[612, 512], [680, 522], [748, 512]], false), { open: true });
    a.region('wang', circle(620, 495, 22), { fill: '#ff9fb5' });
    a.part('oog', [665, 440], () => {
      a.region('oogbol', circle(665, 440, 62), { fill: G });
      a.eye('oog', 675, 440, 34, [10, 0]);
    });
  });
}
