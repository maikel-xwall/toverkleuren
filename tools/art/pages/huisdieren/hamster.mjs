// Hamster in een rad: rent, het rad draait.
export default function (a, h) {
  const { ellipse, circle, smooth, inter, diff, union, ribbon, poly } = h;
  const C = [500, 440], R = 380, Ri = 312;
  a.part('figuur', [500, 600], () => {
    // standaard
    a.region('standaard', union(ribbon([[500, 440], [290, 900]], 62, 66), ribbon([[500, 440], [710, 900]], 62, 66)), { fill: '#8ecae6' });
    a.region('voetje', ellipse(500, 918, 290, 46), { fill: '#5aa9d6' });
    // rad
    a.part('rad', C, () => {
      a.region('rad-binnen', circle(C[0], C[1], Ri), { fill: '#fff7d6' });
      const ring = diff(circle(C[0], C[1], R), circle(C[0], C[1], Ri));
      for (let i = 0; i < 4; i++) {
        const wedge = poly([[C[0], C[1]], ...[0, 1, 2, 3, 4].map(k => {
          const ang = (i * 90 + k * 22.5 - 45) * Math.PI / 180;
          return [C[0] + Math.cos(ang) * 520, C[1] + Math.sin(ang) * 520];
        })]);
        a.region('rad-' + (i + 1), inter(ring, wedge), { fill: ['#ff8fb1', '#ffd23f', '#7ed99a', '#b49cff'][i] });
      }
      for (let i = 0; i < 6; i++) {
        const ang = (i * 60 + 15) * Math.PI / 180;
        a.line([[C[0] + Math.cos(ang) * 50, C[1] + Math.sin(ang) * 50], [C[0] + Math.cos(ang) * Ri, C[1] + Math.sin(ang) * Ri]], { open: true, w: 10 });
      }
      a.region('naaf', circle(C[0], C[1], 48), { fill: '#ff8fb1' });
    });
    // hamster (zijaanzicht, rent naar rechts) onderin het rad
    a.part('hamster', [500, 700], () => {
      a.region('oor', circle(600, 462, 46), { fill: '#f6a85b' });
      a.region('binnenoor', circle(602, 468, 24), { fill: '#ffc2d1' });
      a.part('poten-achter', [400, 690], () => {
        a.region('poot-achter', ellipse(385, 720, 54, 30, 15), { fill: '#ffb3a7' });
      });
      a.part('poten-voor', [640, 690], () => {
        a.region('poot-voor', ellipse(660, 720, 50, 28, -15), { fill: '#ffb3a7' });
      });
      const body = union(ellipse(450, 600, 195, 125), circle(625, 565, 115));
      a.region('lijf', body, { fill: '#f6a85b' });
      a.region('rugvlek', inter(body, ellipse(370, 535, 150, 85)), { fill: '#e08a3c' });
      a.region('buik', inter(body, ellipse(500, 715, 220, 85)), { fill: '#fff3e0' });
      a.region('wang', ellipse(660, 615, 66, 52), { fill: '#fff3e0' });
      a.region('blos', circle(668, 628, 22), { fill: '#ff9fb5' });
      a.region('neus', circle(733, 560, 22), { fill: '#ff7a9c' });
      a.part('oog', [655, 535], () => a.eye('oog', 655, 535, 36, [8, 2]));
      a.line(smooth([[690, 598], [706, 612], [722, 596]], false), { open: true, w: 8 });
      a.line(smooth([[262, 595], [240, 580]], false), { open: true, w: 10 });
    });
  });
}
