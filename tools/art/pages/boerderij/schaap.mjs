// Schaap: springt heen en weer over een hekje (het hekje staat stil).
import { oog, lach, schaal } from './_kit.mjs';
export default function (a, h) {
  const { ellipse, circle, smooth, union, inter, ribbon, roundRect, rect } = h;
  // zon en wolkje
  a.part('zon', [190, 190], () => {
    a.region('zonnestralen', union(...[0, 45, 90, 135, 180, 225, 270, 315].map(d => circle(190 + 92 * Math.cos(d * Math.PI / 180), 190 + 92 * Math.sin(d * Math.PI / 180), 30))), { fill: '#ffb830' });
    a.region('zon', circle(190, 190, 78), { fill: '#ffe45c' });
  });
  a.part('wolk', [760, 210], () => a.region('wolk', union(ellipse(760, 235, 130, 52), circle(705, 205, 55), circle(785, 180, 68)), { fill: '#e6f4ff' }));
  // gras en bloem (staan stil)
  a.region('gras', smooth([[70, 880], [200, 850], [500, 862], [800, 848], [930, 878], [880, 915], [500, 925], [120, 915]]), { fill: '#8fd96b' });
  a.region('bloem-blad', union(...[0, 72, 144, 216, 288].map(d => circle(860 + 40 * Math.sin(d * Math.PI / 180), 800 - 40 * Math.cos(d * Math.PI / 180), 32))), { fill: '#ffb0d0' });
  a.region('bloem-hart', circle(860, 800, 30), { fill: '#ffd84a' });
  const K = 0.9, O = [345, 640], N = [500, 662];
  const T = sh => schaal(sh, K, O, N), P = pt => schaal(pt, K, O, N);
  a.part('figuur', P([345, 640]).map(Math.round), () => {
    [190, 250, 345, 405].forEach((x, i) => {
      a.region('poot-' + (i + 1), T(roundRect(x - 30, 690, 60, 175, 26)), { fill: '#5b4a5e' });
    });
    a.part('staartje', P([140, 600]).map(Math.round), () => a.region('staartje', T(circle(132, 600, 46)), { fill: '#ffffff' }));
    const wol = union(...[[300, 640, 150, 115], [190, 600, 70], [260, 540, 72], [350, 540, 72], [420, 600, 66], [410, 690, 62], [300, 720, 70], [200, 690, 66]]
      .map(c => c.length === 4 ? ellipse(c[0], c[1], c[2], c[3]) : circle(c[0], c[1], c[2])));
    a.region('wol', T(wol), { fill: '#fffdf5' });
    a.part('kop', P([450, 600]).map(Math.round), () => {
      a.part('oor', P([470, 500]).map(Math.round), () => a.region('oor', T(ellipse(420, 505, 62, 30, -25)), { fill: '#5b4a5e' }));
      a.region('kop', T(ellipse(510, 560, 95, 108, -12)), { fill: '#5b4a5e' });
      a.region('snuit', T(ellipse(545, 628, 66, 48, -12)), { fill: '#8a7590' });
      a.region('kuif', T(union(circle(455, 468, 42), circle(505, 446, 46), circle(553, 470, 40))), { fill: '#fffdf5' });
      const e = P([535, 540]).map(Math.round);
      oog(a, 'oog', e, 30, [5, 3]);
      a.region('wang', T(circle(572, 590, 26)), { fill: '#ff9fb5' });
      lach(a, T([[520, 642], [548, 662], [580, 642]]));
    });
  });
  // hekje (staat stil, vóór het schaap als het eroverheen springt)
  a.region('paal-links', roundRect(392, 670, 66, 215, 20), { fill: '#d9a066' });
  a.region('paal-rechts', roundRect(578, 670, 66, 215, 20), { fill: '#d9a066' });
  a.region('plank-boven', roundRect(360, 705, 316, 62, 22), { fill: '#f0be7d' });
  a.region('plank-onder', roundRect(360, 795, 316, 62, 22), { fill: '#f0be7d' });
}
