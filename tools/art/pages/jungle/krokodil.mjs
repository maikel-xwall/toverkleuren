// Krokodil: bek klapt open en dicht.
export default function (a, h) {
  const { ellipse, circle, smooth, inter, union, ribbon, capsule, poly } = h;
  const G = '#5fbf5a', L = '#c9ef8a';
  a.part('figuur', [500, 640], () => {
    a.part('staart', [270, 560], () => {
      a.region('staart', ribbon(smooth([[290, 560], [180, 580], [105, 535], [80, 445]], false), 140, 50), { fill: G });
    });
    a.region('poot-achter', union(capsule([300, 600], [285, 705], 78, 74), ellipse(275, 712, 58, 30)), { fill: G });
    a.region('poot-voor', union(capsule([520, 600], [540, 705], 78, 74), ellipse(552, 712, 58, 30)), { fill: G });
    const bumps = union(...[280, 345, 410, 475, 540].map(x => circle(x, 445, 34)));
    a.region('stekels', bumps, { fill: '#3f9a45' });
    const body = ellipse(420, 545, 225, 112);
    a.region('lijf', body, { fill: G });
    a.region('buik', inter(body, ellipse(430, 648, 200, 64)), { fill: L });
    a.region('mond', smooth([[600, 545], [800, 552], [905, 570], [900, 600], [700, 605], [610, 595]]), { fill: '#ff7f8f' });
    const teethDown = union(...[690, 750, 810, 865].map(x => poly([[x - 24, 598], [x + 24, 598], [x, 560]])));
    a.region('tanden-onder', teethDown, { fill: '#ffffff' });
    a.region('onderkaak', smooth([[570, 575], [700, 592], [880, 590], [935, 610], [905, 652], [720, 660], [585, 640]]), { fill: G });
    a.region('onderkin', inter(smooth([[570, 575], [700, 592], [880, 590], [935, 610], [905, 652], [720, 660], [585, 640]]), ellipse(760, 665, 190, 38)), { fill: L });
    a.part('bovenkaak', [600, 575], () => {
      const teethUp = union(...[660, 720, 780, 840, 895].map(x => poly([[x - 24, 560], [x + 24, 560], [x, 605]])));
      a.region('tanden', teethUp, { fill: '#ffffff' });
      const up = union(smooth([[555, 520], [610, 455], [720, 470], [860, 505], [948, 535], [945, 575], [600, 585]]), circle(668, 448, 62));
      a.region('bovenkaak', up, { fill: G });
      a.region('neusgat', circle(915, 530, 18), { fill: '#3f9a45' });
      a.region('wang', circle(735, 545, 24), { fill: '#ff9fb5' });
      a.part('oog', [670, 440], () => a.eye('oog', 670, 440, 40, [8, 3]));
    });
  });
}
