// Slang: kronkelt met haar lijf en sist met haar tong.
import { cheeks, smile, leaf, leafVein } from './_kit.mjs';
export default function (a, h) {
  const { ellipse, circle, smooth, inter, union, ribbon, capsule } = h;
  a.region('blad-1', leaf(160, 880, 75, 40, -20), { fill: '#5fcf6a' });
  a.line(leafVein(160, 880, 75, -20), { open: true, w: 8 });
  a.region('blad-2', leaf(870, 880, 75, 40, 200), { fill: '#3fb35a' });
  a.line(leafVein(870, 880, 75, 200), { open: true, w: 8 });
  const spine = smooth([[100, 740], [210, 670], [340, 720], [470, 800], [610, 770], [700, 660], [725, 520]], false, 14);
  const N = 6, n = spine.length - 1;
  const cut = Array.from({ length: N + 1 }, (_, i) => Math.round((i / N) * n));
  const wAt = i => 46 + (122 - 46) * (i / n);
  const cols = ['#7fd36a', '#ffd84a'];
  const seg = k => {
    const i0 = cut[k], i1 = cut[k + 1];
    const piv = k === 0 ? spine[i1] : spine[i0];
    a.part('lijf-' + (k + 1), [Math.round(piv[0]), Math.round(piv[1])], () => {
      a.region('lijf-' + (k + 1), ribbon(spine.slice(i0, i1 + 1), wAt(i0), wAt(i1)), { fill: cols[k % 2] });
      if (k + 1 < N) seg(k + 1);
      else head(spine[n]);
    });
  };
  const head = p => {
    a.part('kop', [Math.round(p[0]), Math.round(p[1])], () => {
      a.part('tong', [745, 505], () => {
        a.region('tong', union(capsule([745, 495], [745, 565], 30, 30), capsule([745, 565], [718, 600], 28, 22), capsule([745, 565], [772, 600], 28, 22)), { fill: '#ff5a6e' });
      });
      const hd = ellipse(740, 420, 140, 105, -6);
      a.region('kop', hd, { fill: '#7fd36a' });
      a.region('kopvlek', inter(hd, ellipse(740, 330, 80, 38, -6)), { fill: '#ffd84a' });
      cheeks(a, [[665, 455], [818, 445]], 24);
      a.part('ogen', [740, 388], () => {
        a.eye('oog-links', 692, 390, 38, [5, 4]);
        a.eye('oog-rechts', 790, 384, 38, [5, 4]);
      });
      smile(a, 742, 462, 34, 22);
    });
  };
  a.part('figuur', [470, 760], () => seg(0));
}
