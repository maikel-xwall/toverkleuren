// Mila in het draaiende theekopje: het kopje draait en wiebelt, Mila steekt haar armen in de lucht.
import { milaHaar, milaHoofd, milaArm, shirtVorm, kraag, sterVorm, ruitVorm, hartVorm, wolkVorm } from './_kit.mjs';
export default function (a, h) {
  const { ellipse, circle, smooth, union, diff, inter, rect } = h;
  // vlaggetjes en wolkjes
  a.line(smooth([[30, 60], [150, 100], [300, 130]], false), { open: true, w: 9 });
  a.line(smooth([[700, 130], [850, 100], [970, 60]], false), { open: true, w: 9 });
  const vk = ['#ff8cc6', '#7fd3ff', '#fff07a', '#a6eb8c'];
  [[110, 88, 1], [240, 122, 1], [760, 122, -1], [890, 88, -1]].forEach(([x, y, s], i) =>
    a.region('vlag-' + (i + 1), smooth([[x - 46, y - 8 * s], [x + 46, y + 8 * s], [x, y + 90]], true, 4), { fill: vk[i] }));
  a.part('wolk', [140, 330], () => a.region('wolk', wolkVorm(130, 330, 85), { fill: '#e6f6ff' }));
  a.part('ster-lucht', [870, 320], () => a.region('ster-lucht', sterVorm(870, 320, 52, 24), { fill: '#fff07a' }));
  // schotel (draaiplateau)
  a.region('schotel', ellipse(500, 915, 430, 60), { fill: '#c79bff' });
  a.region('schotel-binnen', ellipse(500, 905, 300, 36), { fill: '#e7d6ff' });
  a.part('kopje', [500, 720], () => {
    a.region('voet', smooth([[400, 845], [600, 845], [630, 905], [370, 905]], true, 4), { fill: '#ffd23f' });
    a.region('binnenkant', ellipse(500, 585, 335, 64), { fill: '#ffe3f1' });
    // Mila in het kopje
    const cx = 500, cy = 360, r = 140;
    milaHaar(a, { cx, cy, r });
    milaArm(a, 'arm-links', [433, 517], [292, 345], r, { armband: true, armbandId: 'armband', midden: cx });
    milaArm(a, 'arm-rechts', [567, 517], [708, 345], r, { midden: cx });
    a.region('shirt', shirtVorm(cx, cy, r, 1.9), { fill: '#7fd3ff' });
    kraag(a, { cx, cy, r, kraagKleur: '#ffffff' });
    milaHoofd(a, { cx, cy, r });
    // het kopje zelf
    const rand = [];
    for (let i = 0; i <= 40; i++) { const t = Math.PI * i / 40; rand.push([500 - 335 * Math.cos(t), 585 + 64 * Math.sin(t)]); }
    const kop = smooth([...rand, [812, 675], [740, 800], [620, 860], [380, 860], [260, 800], [188, 675]], true, 6);
    a.region('oor', diff(ellipse(848, 690, 98, 88), ellipse(858, 690, 46, 40)), { fill: '#ff8cc6' });
    a.region('kopje', kop, { fill: '#ff8cc6' });
    const band = inter(kop, smooth([[150, 640], [500, 700], [850, 640], [850, 690], [500, 752], [150, 690]], true, 6));
    a.region('kopje-band', band, { fill: '#ffffff' });
    a.region('ruit-1', ruitVorm(500, 790, 34, 44), { fill: '#7fd3ff' });
    a.region('ster-1', sterVorm(345, 760, 46, 22, 5, -80), { fill: '#fff07a' });
    a.region('ster-2', sterVorm(655, 760, 46, 22, 5, -100), { fill: '#fff07a' });
    a.region('hart-band', union(hartVorm(330, 680, 24), hartVorm(500, 712, 24), hartVorm(670, 680, 24)), { fill: '#ff6fae' });
  });
}
