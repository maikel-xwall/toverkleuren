// Gedeelde hulpjes voor het thema Mila (geen kleurplaat zelf).
// Mila: een meisje van ongeveer 4 jaar met licht blond, golvend haar tot op de schouders,
// een grote ronde bril, bolle wangetjes, een grote lach, een strikje in het haar en een kralenarmbandje.
import { circle, ellipse, smooth, union, inter, diff, capsule, ribbon, poly, rotate, move } from '../../lib.mjs';

export const HUID = '#ffdcc2';
export const HAAR = '#fbe08c';
export const WANG = '#ff9fb5';
export const BRIL = '#ff6fae';

/** Hartvorm rond (cx, cy), breedte ongeveer 2*s. */
export function hartVorm(cx, cy, s, rot = 0) {
  const pts = [];
  const k = s / 16, c = Math.cos(rot * Math.PI / 180), sn = Math.sin(rot * Math.PI / 180);
  for (let i = 0; i < 120; i++) {
    const t = (i / 120) * Math.PI * 2;
    const x = 16 * Math.sin(t) ** 3;
    const y = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) - 2.5;
    pts.push([cx + (x * c - y * sn) * k, cy + (x * sn + y * c) * k]);
  }
  return pts;
}

/** Ster met n punten (afgerond). */
export function sterVorm(cx, cy, R, r, n = 5, rot = -90) {
  const pts = [];
  for (let i = 0; i < n * 2; i++) {
    const a = (rot + i * 180 / n) * Math.PI / 180, rr = i % 2 ? r : R;
    pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]);
  }
  return smooth(pts, true, 8);
}

/** Bloemetje met 5 blaadjes. */
export function bloemVorm(cx, cy, R, rot = 0) {
  return union(...[0, 72, 144, 216, 288].map(d => {
    const a = (d + rot - 90) * Math.PI / 180;
    return circle(cx + Math.cos(a) * R * 0.55, cy + Math.sin(a) * R * 0.55, R * 0.48);
  }), circle(cx, cy, R * 0.5));
}

/** Ruitje (diamantje). */
export function ruitVorm(cx, cy, w, hg) {
  return smooth([[cx, cy - hg], [cx + w, cy], [cx, cy + hg], [cx - w, cy]], true, 4);
}

/** Wolkje. */
export function wolkVorm(cx, cy, s) {
  return union(circle(cx - s * 0.55, cy + s * 0.1, s * 0.42), circle(cx, cy - s * 0.12, s * 0.55),
    circle(cx + s * 0.55, cy + s * 0.08, s * 0.4), ellipse(cx, cy + s * 0.22, s * 0.9, s * 0.28));
}

/** Ring (voor de bril). */
const ring = (cx, cy, R, r) => diff(circle(cx, cy, R), circle(cx, cy, r));

/** Krulletje: een lijntje dat een slagje draait (puur lijn). */
function krulLijn(a, x, y, s, dir = 1) {
  const pts = [];
  for (let i = 0; i <= 14; i++) { const t = i / 14, ang = (0.2 + t * 1.5) * Math.PI * dir, rr = s * (1 - t * 0.6); pts.push([x + Math.cos(ang) * rr, y + Math.sin(ang) * rr]); }
  a.line(pts, { open: true, w: 8 });
}

/**
 * Haar achter het hoofd: zacht golvend, valt in losse krullen tot over de schouders.
 * Teken dit vóór het lijfje en het hoofd. o.krullen = false: zonder losse krullen.
 */
export function milaHaar(a, o) {
  const { cx, cy, r, p = '' } = o;
  const P = (x, y) => [cx + x * r, cy + y * r];
  const vorm = union(ellipse(cx, cy - 0.05 * r, 1.06 * r, 0.96 * r),
    ellipse(...P(-0.88, 0.45), 0.36 * r, 0.52 * r, 12), ellipse(...P(0.88, 0.45), 0.36 * r, 0.52 * r, -12));
  a.region(p + 'haar', vorm, { fill: o.haar ?? HAAR });
  if (o.krullen === false) return;
  for (const [s, kant] of [[-1, 'links'], [1, 'rechts']]) {
    a.region(p + 'krul-' + kant + '-boven', ellipse(...P(s * 1.1, 0.66), 0.25 * r, 0.3 * r, -s * 15), { fill: o.haar ?? HAAR });
    a.region(p + 'krul-' + kant + '-onder', ellipse(...P(s * 0.92, 1.0), 0.27 * r, 0.24 * r, s * 10), { fill: o.haar ?? HAAR });
    krulLijn(a, ...P(s * 1.1, 0.68), 0.12 * r, s);
    krulLijn(a, ...P(s * 0.94, 1.0), 0.11 * r, -s);
  }
}

/**
 * Het hoofd van Mila: gezicht (met hals), zachte pony, ogen met wimpers (deel '<p>ogen'), grote ronde bril,
 * neusje, blosjes, lach, strikje met knoopje (deel '<p>strik').
 * o = { cx, cy, r, p, tong: false, strik: true, hals: true, look: [x, y], schmink: false }
 */
export function milaHoofd(a, o) {
  const { cx, cy, r, p = '' } = o;
  const P = (x, y) => [cx + x * r, cy + y * r];
  let face = union(ellipse(cx, cy, 0.95 * r, 0.9 * r), circle(...P(-0.5, 0.38), 0.42 * r), circle(...P(0.5, 0.38), 0.42 * r));
  if (o.hals !== false) face = union(face, poly([P(-0.2, 0.6), P(0.2, 0.6), P(0.21, 1.0), P(-0.21, 1.0)]), ellipse(...P(0, 1.0), 0.21 * r, 0.08 * r));
  a.region(p + 'gezicht', face, { fill: HUID });
  // pony: zachte, ronde lokken
  const lokken = union(ellipse(cx, cy - 0.86 * r, 1.1 * r, 0.4 * r),
    circle(...P(-0.68, -0.6), 0.27 * r), circle(...P(-0.23, -0.68), 0.28 * r), circle(...P(0.23, -0.67), 0.28 * r), circle(...P(0.68, -0.58), 0.27 * r),
    ellipse(...P(-0.9, -0.16), 0.16 * r, 0.34 * r, 10), ellipse(...P(0.9, -0.16), 0.16 * r, 0.34 * r, -10));
  a.region(p + 'pony', inter(ellipse(cx, cy - 0.03 * r, 1.02 * r, 0.97 * r), lokken), { fill: o.haar ?? HAAR });
  a.line(smooth([P(-0.5, -0.88), P(-0.42, -0.76), P(-0.45, -0.64)], false), { open: true, w: 8 });
  a.line(smooth([P(0.44, -0.86), P(0.5, -0.74), P(0.47, -0.62)], false), { open: true, w: 8 });
  // wangen (ovaaltjes onder de bril)
  if (o.schmink) {
    const vl = (x, y) => union(ellipse(x - 0.1 * r, y - 0.05 * r, 0.11 * r, 0.09 * r, -25), ellipse(x + 0.1 * r, y - 0.05 * r, 0.11 * r, 0.09 * r, 25),
      ellipse(x - 0.07 * r, y + 0.07 * r, 0.075 * r, 0.065 * r, 25), ellipse(x + 0.07 * r, y + 0.07 * r, 0.075 * r, 0.065 * r, -25), ellipse(x, y, 0.03 * r, 0.1 * r));
    a.region(p + 'schmink-links', vl(...P(-0.64, 0.64)), { fill: '#c79bff' });
    a.region(p + 'schmink-rechts', vl(...P(0.64, 0.64)), { fill: '#7fd3ff' });
  } else {
    a.region(p + 'wang-links', ellipse(...P(-0.64, 0.66), Math.max(0.18 * r, 27), Math.max(0.12 * r, 20)), { fill: WANG });
    a.region(p + 'wang-rechts', ellipse(...P(0.64, 0.66), Math.max(0.18 * r, 27), Math.max(0.12 * r, 20)), { fill: WANG });
  }
  // neusje
  a.line(smooth([P(-0.06, 0.42), P(0, 0.46), P(0.06, 0.42)], false), { open: true, w: 8 });
  // mond
  if (o.tong) {
    a.region(p + 'mond', smooth([P(-0.24, 0.56), P(0, 0.6), P(0.24, 0.56), P(0.18, 0.7), P(0, 0.75), P(-0.18, 0.7)]), { fill: '#d9566e' });
    a.region(p + 'tong', union(ellipse(...P(0.03, 0.8), 0.14 * r, 0.15 * r), ellipse(...P(0.03, 0.7), 0.12 * r, 0.06 * r)), { fill: '#ff8fa3' });
    a.line([P(0.03, 0.73), P(0.03, 0.86)], { open: true, w: 8 });
  } else {
    a.region(p + 'mond', smooth([P(-0.25, 0.56), P(0, 0.6), P(0.25, 0.56), P(0.2, 0.72), P(0, 0.82), P(-0.2, 0.72)]), { fill: '#d9566e' });
  }
  // ogen met wimpers achter de bril
  const R = 0.39 * r, th = Math.max(0.15 * r, 22), ey = cy + 0.06 * r;
  const lx = cx - 0.45 * r, rx = cx + 0.45 * r;
  const ox = o.look?.[0] ?? 0, oy = o.look?.[1] ?? 2;
  a.part(p + 'ogen', [cx, ey], () => {
    for (const [x, s, kant] of [[lx, -1, 'links'], [rx, 1, 'rechts']]) {
      const ew = 0.135 * r, eh = 0.165 * r;
      a.region(p + 'oog-' + kant, ellipse(x, ey + 0.02 * r, ew, eh), { fill: '#ffffff', w: 8 });
      a.ink(ellipse(x + ox, ey + oy + 0.03 * r, ew * 0.66, eh * 0.7));
      a.shine(circle(x + ox + ew * 0.25, ey + oy - eh * 0.2, ew * 0.26));
      a.shine(circle(x + ox - ew * 0.2, ey + oy + eh * 0.3, ew * 0.12));
      for (const k of [0.15, 0.35]) {
        const ang = -Math.PI / 2 + s * k * Math.PI;
        const bx = x + Math.cos(ang) * ew, by = ey + 0.02 * r + Math.sin(ang) * eh;
        a.line([[bx, by], [bx + Math.cos(ang) * 0.055 * r, by + Math.sin(ang) * 0.055 * r]], { open: true, w: 8 });
      }
    }
  });
  a.region(p + 'bril', union(ring(lx, ey, R, R - th), ring(rx, ey, R, R - th),
    capsule([lx + R - 10, ey - 0.08 * r], [rx - R + 10, ey - 0.08 * r], Math.max(0.11 * r, 18))), { fill: o.bril ?? BRIL });
  a.line([[lx - R, ey - 0.05 * r], [cx - 0.98 * r, ey - 0.1 * r]], { open: true, w: 10 });
  a.line([[rx + R, ey - 0.05 * r], [cx + 0.98 * r, ey - 0.1 * r]], { open: true, w: 10 });
  // strikje met knoopje
  if (o.strik !== false) {
    const k = P(0.52, -0.84);
    a.part(p + 'strik', k, () => {
      const lus = (dir) => smooth([[k[0], k[1]], [k[0] + dir * 0.18 * r, k[1] - 0.28 * r], [k[0] + dir * 0.42 * r, k[1] - 0.22 * r], [k[0] + dir * 0.44 * r, k[1] + 0.12 * r], [k[0] + dir * 0.2 * r, k[1] + 0.2 * r]]);
      const linten = union(smooth([[k[0] - 0.05 * r, k[1]], [k[0] - 0.16 * r, k[1] + 0.34 * r], [k[0] - 0.04 * r, k[1] + 0.3 * r]], true, 4),
        smooth([[k[0] + 0.05 * r, k[1]], [k[0] + 0.18 * r, k[1] + 0.32 * r], [k[0] + 0.06 * r, k[1] + 0.3 * r]], true, 4));
      a.region(p + 'strik', rotate(union(lus(-1), lus(1), linten), 18, k[0], k[1]), { fill: o.strikKleur ?? '#ff8cc6' });
      a.line(rotate(smooth([[k[0] - 0.12 * r, k[1] - 0.04 * r], [k[0] - 0.28 * r, k[1] - 0.12 * r]], false, 4), 18, k[0], k[1]), { open: true, w: 8 });
      a.line(rotate(smooth([[k[0] + 0.12 * r, k[1] - 0.04 * r], [k[0] + 0.28 * r, k[1] - 0.12 * r]], false, 4), 18, k[0], k[1]), { open: true, w: 8 });
      a.region(p + 'strik-knoop', ellipse(k[0], k[1], Math.max(0.14 * r, 21), Math.max(0.13 * r, 20)), { fill: o.knoopKleur ?? '#ffd23f' });
    });
  }
}

/** Want-handje (handpalm + duim) aan het eind van een arm in richting d. */
function wantVorm(hand, d, r, duimKant) {
  const hoek = Math.atan2(d[1], d[0]) * 180 / Math.PI, n = [-d[1], d[0]];
  return union(ellipse(hand[0], hand[1], 0.2 * r, 0.17 * r, hoek),
    ellipse(hand[0] - d[0] * 0.04 * r + n[0] * duimKant * 0.15 * r, hand[1] - d[1] * 0.04 * r + n[1] * duimKant * 0.15 * r, 0.1 * r, 0.07 * r, hoek + 35 * duimKant));
}

/**
 * Ronde, taps toelopende arm van schouder naar hand, met een want-handje.
 * o.armband = true: kralenarmbandje bij de pols (eigen vlak). o.midden = x van het lijfje (duim wijst daarheen).
 */
export function milaArm(a, id, schouder, hand, r, o = {}) {
  let d = [hand[0] - schouder[0], hand[1] - schouder[1]]; const L = Math.hypot(...d); d = [d[0] / L, d[1] / L];
  const n = [-d[1], d[0]];
  let duimKant = o.duim;
  if (!duimKant) duimKant = o.midden != null ? (Math.sign(n[0] * (o.midden - hand[0])) || 1) : (n[1] < 0 ? 1 : -1);
  const buig = (o.buig ?? 0.05) * L * -duimKant;
  const pols = [hand[0] - d[0] * 0.14 * r, hand[1] - d[1] * 0.14 * r];
  const mid = [(schouder[0] + pols[0]) / 2 + n[0] * buig, (schouder[1] + pols[1]) / 2 + n[1] * buig];
  a.region(id, union(ribbon(smooth([schouder, mid, pols], false, 8), 0.36 * r, 0.26 * r), wantVorm(hand, d, r, duimKant)), { fill: HUID });
  if (o.armband) {
    const bx = hand[0] - d[0] * 0.27 * r, by = hand[1] - d[1] * 0.27 * r;
    const kr = 0.095 * r, kralen = [];
    for (const i of [-1, 0, 1]) kralen.push(circle(bx + n[0] * i * kr * 1.6, by + n[1] * i * kr * 1.6, kr));
    a.region(o.armbandId ?? id + '-armband', union(...kralen), { fill: o.armbandKleur ?? '#7fd3ff' });
  }
}

/** Mollige beentjes met schoentjes met bandje. */
export function milaBenen(a, o) {
  const { cx, cy, r, p = '' } = o;
  const P = (x, y) => [cx + x * r, cy + y * r];
  const top = o.top ?? 2.0, voet = o.voet ?? 2.52;
  const been = s => ribbon(smooth([P(s * 0.25, top), P(s * 0.28, (top + voet) / 2), P(s * 0.27, voet)], false, 8), 0.4 * r, 0.31 * r);
  a.region(p + 'benen', union(been(-1), been(1)), { fill: HUID });
  a.region(p + 'schoenen', union(ellipse(...P(-0.34, voet + 0.1), 0.28 * r, 0.16 * r, -4), ellipse(...P(0.34, voet + 0.1), 0.28 * r, 0.16 * r, 4)), { fill: o.schoen ?? '#ff6fae' });
  for (const s of [-1, 1]) {
    a.line([P(s * 0.16, voet + 0.02), P(s * 0.4, voet + 0.0)], { open: true, w: 8 });
    a.ink(circle(...P(s * 0.4, voet + 0.0), 0.035 * r));
  }
}

/** Het shirtje (met korte pofmouwtjes). */
export function shirtVorm(cx, cy, r, zoom = 1.85) {
  const P = (x, y) => [cx + x * r, cy + y * r];
  const lijf = smooth([P(-0.25, 0.92), P(0.25, 0.92), P(0.54, 1.03), P(0.6, 1.3), P(0.64, zoom - 0.05), P(0.3, zoom + 0.02), P(-0.3, zoom + 0.02), P(-0.64, zoom - 0.05), P(-0.6, 1.3), P(-0.54, 1.03)]);
  return union(lijf, ellipse(...P(-0.6, 1.15), 0.25 * r, 0.21 * r, 35), ellipse(...P(0.6, 1.15), 0.25 * r, 0.21 * r, -35));
}

/** Schouders voor een portret (tot onder de rand). */
export function schoudersVorm(cx, cy, r) {
  const P = (x, y) => [cx + x * r, cy + y * r];
  return smooth([P(-1.1, 2.8), P(-1.0, 1.3), P(-0.55, 0.98), P(0, 0.95), P(0.55, 0.98), P(1.0, 1.3), P(1.1, 2.8)], true, 8);
}

/** Rond kraagje (twee lobjes) + knoopjes. */
export function kraag(a, o, id = 'kraag') {
  const { cx, cy, r, p = '' } = o;
  const P = (x, y) => [cx + x * r, cy + y * r];
  a.region(p + id, union(ellipse(...P(-0.17, 1.02), 0.21 * r, 0.13 * r, 20), ellipse(...P(0.17, 1.02), 0.21 * r, 0.13 * r, -20)), { fill: o.kraagKleur ?? '#ffffff' });
  if (o.knoopjes !== false) for (const y of [1.28, 1.48]) a.ink(circle(...P(0, y), 0.04 * r));
}

/** Korte broek met twee bloemetjes en zoompjes. */
export function milaShorts(a, o) {
  const { cx, cy, r, p = '' } = o;
  const P = (x, y) => [cx + x * r, cy + y * r];
  a.region(p + 'broek', smooth([P(-0.6, 1.72), P(0.6, 1.72), P(0.66, 2.0), P(0.68, 2.2), P(0.06, 2.2), P(0, 2.08), P(-0.06, 2.2), P(-0.68, 2.2), P(-0.66, 2.0)], true, 6), { fill: o.broek ?? '#9fd6ff' });
  if (o.bloemen !== false) {
    a.region(p + 'bloem-links', bloemVorm(...P(-0.35, 1.97), 0.17 * r, 10), { fill: '#fff07a' });
    a.region(p + 'bloem-rechts', bloemVorm(...P(0.35, 1.97), 0.17 * r, -10), { fill: '#ffb3d9' });
    a.line(circle(...P(-0.35, 1.97), 0.05 * r), { w: 8 });
    a.line(circle(...P(0.35, 1.97), 0.05 * r), { w: 8 });
  }
}

/**
 * Mila staand. o = { cx, cy, r, p, armL: {hand, part, pivot, armband, inHand}, armR: {...}, onder: 'shorts'|'rok'|'badpak'|'geen',
 *   shirt: kleur, hartjes: true, kraag: true, tong, strik, armenVoor, voorShirt(a), naShirt(a), naHoofd(a) }
 * armL = arm aan de linkerkant van de tekening. Schouders op P(±0.48, 1.12), handen omlaag rond P(±0.8, 1.75).
 */
export function mila(a, o) {
  const { cx, cy, r, p = '' } = o;
  const P = (x, y) => [cx + x * r, cy + y * r];
  milaHaar(a, o);
  if (o.benen !== false) milaBenen(a, o);
  if (o.onder === 'shorts' || !o.onder) milaShorts(a, o);
  if (o.onder === 'rok') {
    const hem = [];
    for (let i = 0; i <= 8; i++) hem.push(P(0.84 - i * 1.68 / 8, (i % 2 ? 2.26 : 2.18)));
    const rok = smooth([P(-0.55, 1.6), P(0.55, 1.6), P(0.74, 1.92), ...hem, P(-0.74, 1.92)], true, 6);
    a.region(p + 'rok', rok, { fill: o.rokKleur ?? '#c8a8ff' });
    if (o.rokRuche !== false) a.region(p + 'rok-ruche', inter(rok, smooth([P(-1, 2.02), P(0, 2.06), P(1, 2.02), P(1, 2.5), P(-1, 2.5)])), { fill: o.rucheKleur ?? '#ffffff' });
  }
  o.voorShirt?.(a);
  const arm = (side, cfg) => {
    if (!cfg) return;
    const sch = P(side * 0.48, 1.12);
    const draw = () => milaArm(a, p + 'arm-' + (side < 0 ? 'links' : 'rechts'), sch, cfg.hand, r, { midden: cx, ...cfg });
    if (cfg.part) a.part(cfg.part, cfg.pivot ?? sch, () => { draw(); cfg.inHand?.(a); });
    else { draw(); cfg.inHand?.(a); }
  };
  if (!o.armenVoor) { arm(-1, o.armL); arm(1, o.armR); }
  if (o.onder !== 'badpak') {
    a.region(p + 'shirt', shirtVorm(cx, cy, r, o.zoom ?? (o.onder === 'rok' ? 1.7 : 1.85)), { fill: o.shirt ?? '#ff9fcf' });
    if (o.hartjes !== false) {
      a.region(p + 'hartje-links', hartVorm(...P(-0.32, 1.45), 0.13 * r, -12), { fill: '#ffffff' });
      a.region(p + 'hartje-rechts', hartVorm(...P(0.32, 1.45), 0.13 * r, 12), { fill: '#ffffff' });
    }
    if (o.kraag !== false) kraag(a, o);
  }
  o.naShirt?.(a);
  if (o.armenVoor) { arm(-1, o.armL); arm(1, o.armR); }
  milaHoofd(a, o);
  o.naHoofd?.(a);
}

/** Zonnetje met stralen (straal-vlak + zon-vlak), als deel 'zon'. */
export function zon(a, x, y, R, id = 'zon') {
  const stralen = [];
  for (let i = 0; i < 10; i++) { const ang = i * 36 * Math.PI / 180; stralen.push(ellipse(x + Math.cos(ang) * R * 1.32, y + Math.sin(ang) * R * 1.32, R * 0.26, R * 0.14, i * 36)); }
  a.part(id, [x, y], () => {
    a.region(id + '-stralen', union(...stralen), { fill: '#ffb03c' });
    a.region(id, circle(x, y, R), { fill: '#ffe45c' });
  });
}

/** Vlindertje (één vlak) met lijfje als lijn. */
export function vlinder(a, id, x, y, s, kleur = '#c79bff') {
  a.region(id, union(ellipse(x - s * 0.5, y - s * 0.3, s * 0.55, s * 0.45, -20), ellipse(x + s * 0.5, y - s * 0.3, s * 0.55, s * 0.45, 20),
    ellipse(x - s * 0.38, y + s * 0.38, s * 0.36, s * 0.3, 20), ellipse(x + s * 0.38, y + s * 0.38, s * 0.36, s * 0.3, -20)), { fill: kleur });
  a.line([[x, y - s * 0.5], [x, y + s * 0.6]], { open: true, w: 10 });
  a.line(smooth([[x - 3, y - s * 0.5], [x - s * 0.2, y - s * 0.9], [x - s * 0.35, y - s * 1.0]], false, 4), { open: true, w: 8 });
  a.line(smooth([[x + 3, y - s * 0.5], [x + s * 0.2, y - s * 0.9], [x + s * 0.35, y - s * 1.0]], false, 4), { open: true, w: 8 });
}

/** Vogeltje in de lucht (alleen lijn). */
export function vogel(a, x, y, s) {
  a.line(smooth([[x - s, y], [x - s * 0.5, y - s * 0.5], [x, y]], false, 6), { open: true, w: 8 });
  a.line(smooth([[x, y], [x + s * 0.5, y - s * 0.5], [x + s, y]], false, 6), { open: true, w: 8 });
}

/** Volwassen hoofd met schouders (voor papa en mama). o = { cx, cy, r, p, huid, haarKleur, shirt, soort: 'papa'|'mama' } */
export function ouder(a, o) {
  const { cx, cy, r, p } = o;
  const P = (x, y) => [cx + x * r, cy + y * r];
  const huid = o.huid ?? '#ffd2b3';
  const shirt = union(smooth([P(-1.25, 2.7), P(-1.2, 1.5), P(-0.6, 1.1), P(0, 1.08), P(0.6, 1.1), P(1.2, 1.5), P(1.25, 2.7)], true, 8));
  if (o.soort === 'mama') {
    a.region(p + 'haar', union(ellipse(cx, cy - 0.05 * r, 1.12 * r, 1.08 * r), smooth([P(-1.15, 0), P(-1.2, 0.8), P(-1.05, 1.25), P(-0.6, 1.1), P(0.6, 1.1), P(1.05, 1.25), P(1.2, 0.8), P(1.15, 0)], true, 8),
      circle(...P(-1.0, 1.15), 0.22 * r), circle(...P(1.0, 1.15), 0.22 * r)), { fill: o.haarKleur });
    a.line(smooth([P(-1.0, 0.6), P(-0.92, 0.85), P(-1.0, 1.05)], false), { open: true, w: 8 });
    a.line(smooth([P(1.0, 0.6), P(0.92, 0.85), P(1.0, 1.05)], false), { open: true, w: 8 });
  }
  a.region(p + 'shirt', shirt, { fill: o.shirt });
  a.region(p + 'gezicht', union(ellipse(cx, cy, 0.82 * r, 0.98 * r), poly([P(-0.28, 0.6), P(0.28, 0.6), P(0.3, 1.18), P(-0.3, 1.18)]),
    o.soort === 'papa' ? ellipse(...P(-0.82, 0.08), 0.15 * r, 0.21 * r) : [[cx, cy], [cx + 1, cy], [cx, cy + 1]],
    o.soort === 'papa' ? ellipse(...P(0.82, 0.08), 0.15 * r, 0.21 * r) : [[cx, cy], [cx + 1, cy], [cx, cy + 1]]), { fill: huid });
  a.line(smooth([P(-0.3, 1.14), P(0, 1.3), P(0.3, 1.14)], false), { open: true, w: 9 });
  if (o.soort === 'papa') {
    // kort donker haar, een beetje omhoog gekamd
    const haar = union(inter(ellipse(cx, cy - 0.06 * r, 0.9 * r, 1.06 * r), smooth([P(-0.95, 0.05), P(-0.78, -0.05), P(-0.7, -0.4), P(-0.25, -0.52), P(0.3, -0.58), P(0.72, -0.4), P(0.78, -0.05), P(0.95, 0.05), P(1, -1.5), P(-1, -1.5)], true, 8)),
      ellipse(...P(0.12, -0.96), 0.5 * r, 0.2 * r, -14));
    a.region(p + 'haar', haar, { fill: o.haarKleur });
    a.line(smooth([P(-0.45, -0.62), P(-0.05, -0.85), P(0.45, -1.05)], false), { open: true, w: 8 });
    a.line(smooth([P(0.0, -0.58), P(0.3, -0.78), P(0.58, -0.86)], false), { open: true, w: 8 });
  } else {
    a.region(p + 'pony', inter(ellipse(cx, cy - 0.02 * r, 0.92 * r, 1.04 * r), smooth([P(-1, 0.1), P(-0.85, -0.3), P(-0.4, -0.55), P(0.1, -0.5), P(0.55, -0.3), P(0.92, -0.05), P(1, -1.5), P(-1, -1.5)], true, 8)), { fill: o.haarKleur });
    for (const [x, y] of [[-0.5, 0.42], [-0.38, 0.5], [-0.58, 0.55], [0.5, 0.42], [0.38, 0.5], [0.58, 0.55]]) a.ink(circle(...P(x, y), 0.022 * r));
  }
  a.region(p + 'wang-links', ellipse(...P(-0.52, 0.32), 0.14 * r, 0.1 * r), { fill: WANG });
  a.region(p + 'wang-rechts', ellipse(...P(0.52, 0.32), 0.14 * r, 0.1 * r), { fill: WANG });
  // wenkbrauwen
  a.line(smooth([P(-0.52, -0.21), P(-0.35, -0.3), P(-0.18, -0.25)], false), { open: true, w: 9 });
  a.line(smooth([P(0.18, -0.25), P(0.35, -0.3), P(0.52, -0.21)], false), { open: true, w: 9 });
  a.part(p + 'ogen', [cx, cy], () => {
    for (const [x, kant] of [[-0.35, 'links'], [0.35, 'rechts']]) {
      const [ex, ey] = P(x, 0.0);
      a.region(p + 'oog-' + kant, ellipse(ex, ey, 0.14 * r, 0.16 * r), { fill: '#ffffff', w: 8 });
      a.ink(ellipse(ex + (o.look?.[0] ?? 0), ey + 4, 0.09 * r, 0.11 * r));
      a.shine(circle(ex + (o.look?.[0] ?? 0) + 0.03 * r, ey - 0.03 * r, 0.035 * r));
      if (o.soort === 'mama') for (const k of [0.15, 0.32]) {
        const s = x < 0 ? -1 : 1, ang = -Math.PI / 2 + s * k * Math.PI;
        const bx = ex + Math.cos(ang) * 0.14 * r, by = ey + Math.sin(ang) * 0.16 * r;
        a.line([[bx, by], [bx + Math.cos(ang) * 0.06 * r, by + Math.sin(ang) * 0.06 * r]], { open: true, w: 8 });
      }
    }
  });
  a.line(smooth([P(-0.06, 0.28), P(0, 0.33), P(0.08, 0.28)], false), { open: true, w: 8 });
  a.region(p + 'mond', smooth([P(-0.27, 0.5), P(0, 0.54), P(0.27, 0.5), P(0.2, 0.68), P(0, 0.77), P(-0.2, 0.68)]), { fill: '#d9566e' });
  a.line(smooth([P(-0.22, 0.6), P(0, 0.63), P(0.22, 0.6)], false), { open: true, w: 8 });
}

export { move, rotate };
