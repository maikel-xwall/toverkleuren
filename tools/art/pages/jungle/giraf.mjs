// Giraf: eet blaadjes uit de boom, nek beweegt.
export default function (a, h) {
  const { ellipse, circle, smooth, inter, union, ribbon, capsule } = h;
  a.region('stam', ribbon(smooth([[880, 935], [872, 620], [862, 330]], false), 108, 92), { fill: '#9a6a3f' });
  a.part('kruin', [868, 330], () => {
    a.region('kruin', union(circle(860, 235, 96), circle(915, 170, 70), circle(920, 300, 66), circle(790, 300, 66), circle(830, 145, 66), circle(790, 205, 62)), { fill: '#5fcf6a' });
    a.region('blad-1', circle(840, 190, 34), { fill: '#3fb35a' });
    a.region('blad-2', circle(900, 280, 34), { fill: '#3fb35a' });
  });
  a.part('figuur', [340, 760], () => {
    a.part('staart', [160, 590], () => {
      a.region('staart', ribbon(smooth([[165, 590], [125, 650], [112, 715]], false), 30, 26), { fill: '#ffcf5a' });
      a.region('staartpluim', ellipse(110, 745, 26, 40), { fill: '#a8683a' });
    });
    const legs = [[215, 'poot-1'], [285, 'poot-2'], [395, 'poot-3'], [465, 'poot-4']];
    for (const [x, id] of legs) a.region(id, capsule([x, 660], [x + (x > 300 ? 8 : -6), 895], 56, 54), { fill: '#ffcf5a' });
    const body = ellipse(335, 615, 185, 112, -6);
    a.region('lijf', body, { fill: '#ffcf5a' });
    a.region('vlek-1', inter(body, circle(245, 590, 48)), { fill: '#d98a3a' });
    a.region('vlek-2', inter(body, circle(360, 560, 44)), { fill: '#d98a3a' });
    a.region('vlek-3', inter(body, circle(330, 680, 46)), { fill: '#d98a3a' });
    a.region('vlek-4', inter(body, circle(470, 650, 40)), { fill: '#d98a3a' });
    a.part('nek', [470, 615], () => {
      const neck = ribbon(smooth([[455, 620], [520, 455], [585, 300]], false), 120, 84);
      a.region('nek', neck, { fill: '#ffcf5a' });
      a.region('vlek-5', inter(neck, circle(505, 500, 38)), { fill: '#d98a3a' });
      a.region('vlek-6', inter(neck, circle(560, 375, 32)), { fill: '#d98a3a' });
      a.part('kop', [590, 290], () => {
        a.region('hoorn-links', union(capsule([598, 190], [580, 120], 26, 26), circle(578, 112, 24)), { fill: '#ffcf5a' });
        a.region('hoorn-rechts', union(capsule([640, 190], [645, 118], 26, 26), circle(646, 110, 24)), { fill: '#ffcf5a' });
        a.region('oor', ellipse(560, 205, 50, 24, -25), { fill: '#ffcf5a' });
        const head = union(ellipse(630, 235, 88, 72, 18), ellipse(705, 272, 66, 52, 22));
        a.region('kop', head, { fill: '#ffcf5a' });
        a.region('snuit', inter(head, circle(745, 290, 66)), { fill: '#ffe9b0' });
        a.region('wang', circle(650, 285, 20), { fill: '#ff9fb5' });
        a.part('oog', [630, 230], () => a.eye('oog', 630, 230, 30, [6, 3]));
        a.ink(circle(755, 262, 6));
        a.line(smooth([[712, 305], [738, 318], [762, 303]], false), { open: true });
      });
    });
  });
}
