// Prinses Mila (game "prinses"): a dress-up doll of Mila built from layers that share ONE coordinate system.
// Writes public/spel/prinses/kast.json (svg markup per layer and per option, plus thumbnails) and public/spel/prinses/tegel.svg.
// Everything is drawn around cx=300, cy=360, r=172 in a viewBox "0 0 600 900", so all layers sit exactly on top of each other
// and CSS transform-origins can be given in plain user units.
// Hair is drawn with the sentinel colour HAAR (#fbe08c); the game swaps that string for the chosen hair colour.
// Usage: node tools/art/spel-prinses.mjs
import fs from 'node:fs';
import path from 'node:path';
import * as H from './lib.mjs';
import { milaHaar, milaHoofd, hartVorm, sterVorm, bloemVorm, ruitVorm, HUID, HAAR } from './pages/mila/_kit.mjs';

const root = path.resolve(import.meta.dirname, '../..');
const out = path.join(root, 'public/spel/prinses');
fs.mkdirSync(out, { recursive: true });

const W = 600, HH = 900, cx = 300, cy = 360, r = 172;
const P = (x, y) => [cx + x * r, cy + y * r];
const { union, inter, diff, ellipse, circle, smooth, ribbon, poly, rotate, roundRect } = H;

/* ---------- helpers ---------- */
let uid = 0;
const id = (s = 'x') => `${s}-${++uid}`;
/** Draw with a fresh Art and return the inner markup (no <svg> wrapper, no ids). */
function teken(fn) {
  const a = new H.Art();
  fn(a);
  return a.toSVG({ colored: true, viewBox: `0 0 ${W} ${HH}` })
    .replace(/^<svg[^>]*>\n?/, '').replace(/<\/svg>\n?$/, '')
    .replace(/ id="[^"]*"/g, '').replace(/ class="(region|line|ink)"/g, '')
    .replace(/ data-pivot="[^"]*"/g, '')
    .replace(/\n\s*/g, '');
}
/** Bounding box of all path coordinates in some markup. */
function bbox(svg) {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const m of svg.matchAll(/ d="([^"]*)"/g)) {
    const nums = m[1].match(/-?\d+(\.\d+)?/g).map(Number);
    for (let i = 0; i + 1 < nums.length; i += 2) {
      x0 = Math.min(x0, nums[i]); x1 = Math.max(x1, nums[i]); y0 = Math.min(y0, nums[i + 1]); y1 = Math.max(y1, nums[i + 1]);
    }
  }
  return [x0, y0, x1, y1];
}
/** Square viewBox around markup (with some room for the stroke). */
function vierkant(svg, pad = 14) {
  const [x0, y0, x1, y1] = bbox(svg);
  const s = Math.max(x1 - x0, y1 - y0) + pad * 2;
  const mx = (x0 + x1) / 2, my = (y0 + y1) / 2;
  return [mx - s / 2, my - s / 2, s, s].map(v => Math.round(v)).join(' ');
}
const lighten = (hex, t) => {
  const n = parseInt(hex.slice(1), 16), c = [n >> 16, (n >> 8) & 255, n & 255].map(v => Math.round(v + (255 - v) * t));
  return '#' + c.map(v => v.toString(16).padStart(2, '0')).join('');
};
const darken = (hex, t) => {
  const n = parseInt(hex.slice(1), 16), c = [n >> 16, (n >> 8) & 255, n & 255].map(v => Math.round(v * (1 - t)));
  return '#' + c.map(v => v.toString(16).padStart(2, '0')).join('');
};
const GOUD = '#ffd23f', ZILVER = '#e3e8f2', ROZE = '#ff8cc6', PAREL = '#fff8ee';

/* ---------- the body ---------- */
const SCHOUDER = { L: P(-0.4, 1.08), R: P(0.4, 1.08) };
const HAND = { L: P(-0.86, 1.8), R: P(0.86, 1.8) };
const NEK = P(0, 0.95);
const TAILLE = P(0, 1.58);
const VOET = 2.84;

/** Arm geometry (same curve as milaArm in the kit). */
function armGeo(kant) {
  const schouder = SCHOUDER[kant], hand = HAND[kant];
  let d = [hand[0] - schouder[0], hand[1] - schouder[1]]; const L = Math.hypot(...d); d = [d[0] / L, d[1] / L];
  const n = [-d[1], d[0]];
  const duimKant = Math.sign(n[0] * (cx - hand[0])) || 1;
  const buig = 0.05 * L * -duimKant;
  const pols = [hand[0] - d[0] * 0.14 * r, hand[1] - d[1] * 0.14 * r];
  const mid = [(schouder[0] + pols[0]) / 2 + n[0] * buig, (schouder[1] + pols[1]) / 2 + n[1] * buig];
  const pad = smooth([schouder, mid, pols], false, 10);
  return { schouder, hand, d, n, duimKant, pols, pad, hoek: Math.atan2(d[1], d[0]) * 180 / Math.PI };
}
function arm(a, kant) {
  const g = armGeo(kant);
  const { hand, d, n, duimKant, hoek } = g;
  const want = union(ellipse(hand[0], hand[1], 0.2 * r, 0.17 * r, hoek),
    ellipse(hand[0] - d[0] * 0.04 * r + n[0] * duimKant * 0.15 * r, hand[1] - d[1] * 0.04 * r + n[1] * duimKant * 0.15 * r, 0.1 * r, 0.07 * r, hoek + 35 * duimKant));
  a.region(id('arm'), union(ribbon(g.pad, 0.34 * r, 0.25 * r), want), { fill: HUID });
}
function benen(a) {
  const been = s => ribbon(smooth([P(s * 0.22, 1.9), P(s * 0.25, 2.35), P(s * 0.27, VOET)], false, 8), 0.34 * r, 0.26 * r);
  a.region(id('benen'), union(been(-1), been(1)), { fill: HUID });
}
function oren(a) {
  for (const s of [-1, 1]) {
    a.region(id('oor'), ellipse(...P(s * 0.95, 0.18), 0.12 * r, 0.155 * r), { fill: HUID, w: 8 });
    a.line(smooth([P(s * 0.93, 0.1), P(s * 0.99, 0.17), P(s * 0.94, 0.25)], false), { open: true, w: 6 });
  }
}
const hoofdMarkup = teken(a => milaHoofd(a, { cx, cy, r, strik: false, haar: HAAR }));
const metStrik = teken(a => milaHoofd(a, { cx, cy, r, strik: true, haar: HAAR }));
const strikMarkup = metStrik.match(/<g data-part="strik">.*?<\/g>/)[0];
const mondDicht = teken(a => {
  a.region(id('mondvlak'), ellipse(...P(0, 0.69), 0.31 * r, 0.155 * r), { fill: HUID, line: false });
  a.region(id('mond'), smooth([P(-0.2, 0.6), P(0, 0.64), P(0.2, 0.6), P(0.12, 0.7), P(0, 0.73), P(-0.12, 0.7)]), { fill: '#d9566e', w: 8 });
});
/** Eyes closed (blink): skin lids over the eyes behind the glasses. */
const ogenDicht = teken(a => {
  const ey = cy + 0.06 * r;
  for (const x of [cx - 0.45 * r, cx + 0.45 * r]) {
    a.region(id('lid'), ellipse(x, ey + 0.02 * r, 0.16 * r, 0.19 * r), { fill: HUID, line: false });
    a.line(smooth([[x - 0.12 * r, ey + 0.04 * r], [x, ey + 0.11 * r], [x + 0.12 * r, ey + 0.04 * r]], false), { open: true, w: 8 });
  }
});

/* ---------- hair (sentinel colour HAAR) ---------- */
const hoofdVorm = (k = 1) => ellipse(cx, cy - 0.05 * r, 1.06 * r * k, 0.96 * r);
function golfRand(x0, y0, y1, amp, s, n = 7) {
  // points down a wavy edge
  const pts = [];
  for (let i = 0; i <= n; i++) { const t = i / n; pts.push(P(s * (x0 + amp * Math.sin(t * Math.PI * 3)), y0 + (y1 - y0) * t)); }
  return pts;
}
function vlecht(a, van, naar, w) {
  // braid: chain of tilted ovals from 'van' to 'naar'
  const n = 6, delen = [];
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n, x = van[0] + (naar[0] - van[0]) * t, y = van[1] + (naar[1] - van[1]) * t;
    delen.push(ellipse(x, y, w * (1 - t * 0.25), w * 0.72 * (1 - t * 0.2), (i % 2 ? 1 : -1) * 28));
  }
  a.region(id('vlecht'), union(...delen), { fill: HAAR, w: 8 });
  for (let i = 1; i < n; i++) {
    const t = i / n, x = van[0] + (naar[0] - van[0]) * t, y = van[1] + (naar[1] - van[1]) * t;
    a.line(smooth([[x - w * 0.55, y - w * 0.15 * (i % 2 ? 1 : -1)], [x, y + w * 0.1], [x + w * 0.55, y + w * 0.15 * (i % 2 ? 1 : -1)]], false, 6), { open: true, w: 6 });
  }
  // tuft + bow
  a.region(id('pluim'), smooth([[naar[0] - w * 0.4, naar[1]], [naar[0] + w * 0.4, naar[1]], [naar[0] + w * 0.6, naar[1] + w * 1.1], [naar[0], naar[1] + w * 0.8], [naar[0] - w * 0.6, naar[1] + w * 1.1]]), { fill: HAAR, w: 7 });
  a.region(id('strikje'), union(ellipse(naar[0] - w * 0.45, naar[1] - w * 0.05, w * 0.45, w * 0.3, 15), ellipse(naar[0] + w * 0.45, naar[1] - w * 0.05, w * 0.45, w * 0.3, -15)), { fill: ROZE, w: 7 });
  a.region(id('knoop'), circle(naar[0], naar[1] - w * 0.05, w * 0.2), { fill: '#ff6fae', w: 6 });
}
function lok(a, s, y1 = 1.35) {
  // a long wavy lock that falls in front of the shoulder
  const pad = smooth([P(s * 0.8, 0.3), P(s * 0.9, 0.55), P(s * 0.78, 0.85), P(s * 0.84, 1.15), P(s * 0.74, y1)], false, 10);
  a.region(id('lok'), ribbon(pad, 0.34 * r, 0.16 * r), { fill: HAAR, w: 8 });
  a.line(smooth([P(s * 0.86, 0.5), P(s * 0.8, 0.8), P(s * 0.84, 1.05)], false), { open: true, w: 6 });
}
const HAAR_STIJLEN = [
  { id: 'eigen', achter: a => milaHaar(a, { cx, cy, r, haar: HAAR }) },
  {
    id: 'golven',
    achter: a => {
      const L = golfRand(1.02, 0.2, 1.78, 0.06, -1), R = golfRand(1.02, 0.2, 1.78, 0.06, 1);
      const zoom = [];
      for (let i = 0; i <= 8; i++) zoom.push(P(1.04 - i * 2.08 / 8, 1.82 + (i % 2 ? 0.1 : 0)));
      a.region(id('haar'), union(hoofdVorm(), smooth([P(0.7, -0.5), ...R, ...zoom, ...L.reverse(), P(-0.7, -0.5)], true, 8)), { fill: HAAR });
      for (const s of [-1, 1]) {
        a.line(smooth([P(s * 0.98, 0.6), P(s * 0.9, 0.95), P(s * 0.98, 1.3), P(s * 0.92, 1.6)], false), { open: true, w: 6 });
        a.line(smooth([P(s * 0.6, 1.2), P(s * 0.54, 1.5), P(s * 0.62, 1.78)], false), { open: true, w: 6 });
      }
    },
    voor: a => { lok(a, -1); lok(a, 1); }
  },
  {
    id: 'vlechten',
    achter: a => a.region(id('haar'), union(hoofdVorm(), ellipse(...P(-0.8, 0.38), 0.3 * r, 0.4 * r), ellipse(...P(0.8, 0.38), 0.3 * r, 0.4 * r)), { fill: HAAR }),
    voor: a => { vlecht(a, P(-0.84, 0.4), P(-0.74, 1.6), 0.19 * r); vlecht(a, P(0.84, 0.4), P(0.74, 1.6), 0.19 * r); }
  },
  {
    id: 'knot',
    achter: a => {
      a.region(id('knot'), circle(...P(0, -1.12), 0.44 * r), { fill: HAAR });
      a.line(smooth([P(-0.24, -1.2), P(0, -1.38), P(0.24, -1.18), P(0.05, -1.0)], false), { open: true, w: 7 });
      a.region(id('band'), ellipse(...P(0, -0.84), 0.4 * r, 0.1 * r), { fill: ROZE, w: 7 });
      a.region(id('haar'), hoofdVorm(0.98), { fill: HAAR });
    }
  },
  {
    id: 'staartjes',
    achter: a => {
      for (const s of [-1, 1]) {
        a.region(id('staart'), smooth([P(s * 0.86, -0.5), P(s * 1.2, -0.62), P(s * 1.5, -0.25), P(s * 1.55, 0.25), P(s * 1.38, 0.7), P(s * 1.3, 0.25), P(s * 1.08, -0.12)]), { fill: HAAR });
        a.line(smooth([P(s * 1.2, -0.38), P(s * 1.38, -0.05), P(s * 1.38, 0.35)], false), { open: true, w: 6 });
      }
      a.region(id('haar'), hoofdVorm(), { fill: HAAR });
      for (const s of [-1, 1]) a.region(id('elastiek'), circle(...P(s * 0.98, -0.42), 0.13 * r), { fill: '#ff6fae', w: 7 });
    }
  },
  {
    id: 'paardenstaart',
    achter: a => {
      a.region(id('staart'), smooth([P(0.55, -0.92), P(0.98, -1.05), P(1.32, -0.62), P(1.38, 0.1), P(1.26, 0.75), P(1.36, 1.2), P(1.08, 0.95), P(1.02, 0.35), P(0.92, -0.35)]), { fill: HAAR });
      a.line(smooth([P(1.06, -0.62), P(1.2, -0.1), P(1.16, 0.5), P(1.22, 0.9)], false), { open: true, w: 6 });
      a.region(id('haar'), hoofdVorm(0.99), { fill: HAAR });
      a.region(id('elastiek'), ellipse(...P(0.86, -0.78), 0.12 * r, 0.16 * r, 40), { fill: '#7fd3ff', w: 7 });
    }
  },
  {
    id: 'kort',
    achter: a => {
      const krullen = [];
      for (let i = 0; i <= 12; i++) {
        const ang = (155 - i * 25.8) * Math.PI / 180;
        krullen.push(circle(cx + Math.cos(ang) * 1.0 * r, cy - 0.05 * r - Math.sin(ang) * 0.92 * r, 0.27 * r));
      }
      a.region(id('haar'), union(hoofdVorm(), ...krullen, ellipse(...P(-0.92, 0.5), 0.26 * r, 0.24 * r), ellipse(...P(0.92, 0.5), 0.26 * r, 0.24 * r)), { fill: HAAR });
      for (const s of [-1, 1]) { a.line(circle(...P(s * 1.1, 0.12), 0.09 * r), { w: 6 }); a.line(circle(...P(s * 0.95, 0.52), 0.08 * r), { w: 6 }); }
    }
  },
  {
    id: 'steil',
    achter: a => {
      a.region(id('haar'), union(hoofdVorm(), roundRect(...P(-1.06, -0.2), 2.12 * r, 1.9 * r, 0.3 * r)), { fill: HAAR });
      for (const x of [-0.92, -0.72, 0.72, 0.92]) a.line([P(x, 0.7), P(x, 1.55)], { open: true, w: 6 });
    },
    voor: a => {
      for (const s of [-1, 1]) {
        a.region(id('lok'), ribbon(smooth([P(s * 0.8, 0.3), P(s * 0.84, 0.8), P(s * 0.8, 1.48)], false, 8), 0.3 * r, 0.24 * r), { fill: HAAR, w: 8 });
        a.line(smooth([P(s * 0.8, 0.75), P(s * 0.82, 1.1), P(s * 0.79, 1.4)], false), { open: true, w: 6 });
      }
    }
  },
  {
    id: 'pijpenkrullen',
    achter: a => {
      const krullen = [];
      for (const s of [-1, 1]) for (const [x, y0] of [[1.0, 0.2], [0.72, 0.5]]) for (let i = 0; i < 6; i++) krullen.push(ellipse(...P(s * (x + (i % 2 ? 0.04 : -0.04)), y0 + i * 0.22), 0.16 * r, 0.14 * r));
      a.region(id('haar'), union(hoofdVorm(), ...krullen), { fill: HAAR });
      for (const s of [-1, 1]) for (const [x, y0] of [[1.0, 0.2], [0.72, 0.5]]) for (let i = 1; i < 6; i++) {
        const [px, py] = P(s * (x + (i % 2 ? 0.04 : -0.04)), y0 + i * 0.22);
        a.line(smooth([[px - 0.12 * r, py - 0.02 * r], [px, py + 0.06 * r], [px + 0.12 * r, py - 0.02 * r]], false, 6), { open: true, w: 5 });
      }
    }
  },
  {
    id: 'knotjes',
    achter: a => {
      for (const s of [-1, 1]) {
        a.region(id('knotje'), circle(...P(s * 0.76, -0.86), 0.33 * r), { fill: HAAR });
        a.line(smooth([P(s * 0.6, -0.9), P(s * 0.76, -1.04), P(s * 0.92, -0.86), P(s * 0.78, -0.74)], false), { open: true, w: 6 });
      }
      a.region(id('haar'), union(hoofdVorm(), ellipse(...P(-0.85, 0.42), 0.3 * r, 0.42 * r), ellipse(...P(0.85, 0.42), 0.3 * r, 0.42 * r)), { fill: HAAR });
    }
  },
  {
    id: 'zijvlecht',
    achter: a => a.region(id('haar'), union(hoofdVorm(), ellipse(...P(-0.85, 0.45), 0.3 * r, 0.45 * r), ellipse(...P(0.85, 0.35), 0.3 * r, 0.4 * r)), { fill: HAAR }),
    voor: a => {
      vlecht(a, P(0.86, 0.3), P(0.7, 1.7), 0.22 * r);
      a.region(id('bloem'), bloemVorm(...P(0.88, 0.34), 0.2 * r), { fill: '#fff07a', w: 7 });
      a.region(id('hart'), circle(...P(0.88, 0.34), 0.07 * r), { fill: '#ff9f40', w: 6 });
    }
  }
];

/* ---------- crowns & headwear ---------- */
const kroonBasis = (y = -0.8) => smooth([P(-0.5, y), P(0, y + 0.07), P(0.5, y)], false, 8);
function edelsteen(a, x, y, s, kleur) {
  a.region(id('steen'), ruitVorm(x, y, s, s * 1.25), { fill: kleur, w: 6 });
  a.shine(circle(x - s * 0.25, y - s * 0.35, s * 0.2));
}
function puntKroon(a, kleur, stenen, punten = 5, hoog = 0.55, y = -0.8) {
  const top = [];
  for (let i = 0; i <= punten * 2; i++) {
    const t = i / (punten * 2), x = -0.55 + 1.1 * t;
    top.push(P(x, (i % 2 === 0 ? y - hoog - 0.05 * Math.cos((t - 0.5) * Math.PI) : y - hoog * 0.45)));
  }
  const vorm = smooth([P(-0.5, y + 0.02), P(0, y + 0.1), P(0.5, y + 0.02), ...top.reverse()], true, 4);
  a.region(id('kroon'), vorm, { fill: kleur });
  a.region(id('band'), inter(vorm, H.rect(...P(-0.7, y - 0.18), 1.4 * r, 0.4 * r)), { fill: darken(kleur, 0.08), w: 7 });
  for (let i = 0; i <= punten; i++) {
    const t = i / punten, x = -0.55 + 1.1 * t;
    a.region(id('bol'), circle(...P(x, y - hoog - 0.05 * Math.cos((t - 0.5) * Math.PI) - 0.04), 0.07 * r), { fill: stenen[i % stenen.length], w: 6 });
  }
  for (const [i, x] of [-0.3, 0, 0.3].entries()) edelsteen(a, ...P(x, y - 0.02 + (x === 0 ? 0.04 : 0.02)), 0.07 * r, stenen[(i + 1) % stenen.length]);
}
const KRONEN = [
  { id: 'strik', markup: strikMarkup },
  { id: 'goud', voor: a => puntKroon(a, GOUD, ['#ff4d6d', '#4aa8ff', '#2fbf62']) },
  {
    id: 'tiara',
    voor: a => {
      const boog = smooth([P(-0.62, -0.66), P(-0.4, -0.98), P(0, -1.22), P(0.4, -0.98), P(0.62, -0.66), P(0.5, -0.7), P(0.3, -0.86), P(0, -0.9), P(-0.3, -0.86), P(-0.5, -0.7)], true, 8);
      a.region(id('tiara'), boog, { fill: ZILVER });
      for (const x of [-0.42, -0.22, 0.22, 0.42]) a.region(id('parel'), circle(...P(x, x < 0 ? -0.93 - (0.42 + x) * 0.6 : -0.93 - (0.42 - x) * 0.6), 0.055 * r), { fill: PAREL, w: 5 });
      a.region(id('hart'), hartVorm(...P(0, -1.06), 0.16 * r), { fill: '#ff6fae', w: 7 });
      a.shine(circle(...P(-0.05, -1.12), 0.03 * r));
    }
  },
  {
    id: 'bloemen',
    voor: a => {
      a.region(id('krans'), ribbon(smooth([P(-0.86, -0.42), P(-0.5, -0.86), P(0, -0.98), P(0.5, -0.86), P(0.86, -0.42)], false, 10), 0.12 * r), { fill: '#7ccf6b', w: 7 });
      const kl = ['#ff8cc6', '#fff07a', '#c79bff', '#ff9f40', '#7fd3ff', '#ff8cc6', '#fff07a'];
      [[-0.82, -0.46], [-0.6, -0.76], [-0.3, -0.94], [0, -1.0], [0.3, -0.94], [0.6, -0.76], [0.82, -0.46]].forEach(([x, y], i) => {
        a.region(id('bloem'), bloemVorm(...P(x, y), 0.15 * r, i * 20), { fill: kl[i], w: 6 });
        a.region(id('hart'), circle(...P(x, y), 0.05 * r), { fill: i % 2 ? '#ff9f40' : '#fff', w: 5 });
      });
    }
  },
  {
    id: 'hoed',
    achter: a => {
      a.region(id('sluier'), smooth([P(0.12, -1.98), P(0.5, -1.7), P(1.2, -0.4), P(1.38, 0.8), P(1.18, 1.3), P(0.95, 0.4), P(0.5, -0.6), P(0.18, -1.5)], true, 8), { fill: '#f3e6ff' });
      a.line(smooth([P(0.45, -1.4), P(0.98, -0.2), P(1.18, 0.9)], false), { open: true, w: 5 });
    },
    voor: a => {
      a.region(id('hoed'), smooth([P(-0.48, -0.8), P(0.48, -0.8), P(0.2, -1.6), P(0.1, -2.0), P(-0.05, -1.7)], true, 6), { fill: '#c79bff' });
      a.region(id('rand'), ellipse(...P(0, -0.82), 0.54 * r, 0.12 * r), { fill: GOUD, w: 7 });
      for (const [x, y] of [[-0.1, -1.2], [0.15, -1.45], [-0.25, -1.0], [0.25, -1.05]]) a.region(id('ster'), sterVorm(...P(x, y), 0.08 * r, 0.04 * r), { fill: '#fff07a', w: 4 });
    }
  },
  {
    id: 'sterren',
    voor: a => {
      a.region(id('band'), ribbon(smooth([P(-0.82, -0.5), P(-0.45, -0.86), P(0, -0.97), P(0.45, -0.86), P(0.82, -0.5)], false, 10), 0.09 * r), { fill: '#4aa8ff', w: 7 });
      [[-0.55, -0.98, 0.13], [0, -1.24, 0.2], [0.55, -0.98, 0.13], [-0.28, -1.12, 0.1], [0.28, -1.12, 0.1]].forEach(([x, y, s]) => a.region(id('ster'), sterVorm(...P(x, y), s * r, s * 0.48 * r), { fill: '#fff07a', w: 6 }));
    }
  },
  { id: 'roze', voor: a => puntKroon(a, '#ff9fcf', ['#fff', '#c79bff', '#7fd3ff'], 3, 0.6) },
  {
    id: 'ijs',
    voor: a => {
      const spikes = [];
      [[-0.5, 0.3], [-0.3, 0.45], [-0.12, 0.38], [0, 0.66], [0.12, 0.38], [0.3, 0.45], [0.5, 0.3]].forEach(([x, hgt]) => spikes.push(poly([P(x - 0.1, -0.74), P(x, -0.82 - hgt), P(x + 0.1, -0.74)])));
      const vorm = union(...spikes, smooth([P(-0.6, -0.72), P(0, -0.66), P(0.6, -0.72), P(0.58, -0.84), P(0, -0.8), P(-0.58, -0.84)], true, 6));
      a.region(id('ijs'), vorm, { fill: '#bfe9ff' });
      edelsteen(a, ...P(0, -0.86), 0.08 * r, '#4aa8ff');
      for (const [x, y] of [[-0.3, -1.0], [0.3, -1.0], [0, -1.18]]) a.shine(circle(...P(x, y), 0.025 * r));
    }
  },
  {
    id: 'hartjes',
    voor: a => {
      a.region(id('band'), ribbon(smooth([P(-0.82, -0.5), P(-0.45, -0.86), P(0, -0.97), P(0.45, -0.86), P(0.82, -0.5)], false, 10), 0.09 * r), { fill: '#ff6fae', w: 7 });
      [[-0.56, -1.0, 0.16, -20], [0, -1.18, 0.24, 0], [0.56, -1.0, 0.16, 20]].forEach(([x, y, s, rot]) => a.region(id('hart'), hartVorm(...P(x, y), s * r, rot), { fill: ['#ff4d6d', '#ff8cc6'][x === 0 ? 0 : 1], w: 7 }));
    }
  },
  {
    id: 'eenhoorn',
    voor: a => {
      a.region(id('band'), ribbon(smooth([P(-0.82, -0.5), P(-0.45, -0.86), P(0, -0.97), P(0.45, -0.86), P(0.82, -0.5)], false, 10), 0.1 * r), { fill: '#c79bff', w: 7 });
      for (const s of [-1, 1]) {
        a.region(id('oor'), smooth([P(s * 0.48, -0.86), P(s * 0.62, -1.28), P(s * 0.72, -0.78)], true, 6), { fill: '#fff', w: 7 });
        a.region(id('oorbinnen'), smooth([P(s * 0.54, -0.88), P(s * 0.62, -1.15), P(s * 0.66, -0.86)], true, 6), { fill: ROZE, w: 5 });
      }
      a.region(id('hoorn'), smooth([P(-0.17, -0.92), P(0.17, -0.92), P(0, -1.62)], true, 5), { fill: GOUD, w: 7 });
      for (const y of [-1.06, -1.22, -1.38]) a.line([P(-0.12 * (1.62 + y) / 0.7, y + 0.03), P(0.12 * (1.62 + y) / 0.7, y - 0.04)], { open: true, w: 5 });
      a.region(id('bloem'), bloemVorm(...P(-0.32, -0.94), 0.12 * r), { fill: '#fff07a', w: 5 });
      a.region(id('bloem2'), bloemVorm(...P(0.32, -0.94), 0.12 * r, 30), { fill: '#7fd3ff', w: 5 });
    }
  },
  { id: 'zilver', voor: a => puntKroon(a, ZILVER, ['#ff6fae', '#c79bff'], 4, 0.42) },
  {
    id: 'regenboog',
    voor: a => {
      const kl = ['#ff5a5a', '#ff9f40', '#ffd23f', '#5fd068', '#4aa8ff', '#a06cff'];
      kl.forEach((k, i) => {
        const R0 = 0.66 - i * 0.075;
        const boog = diff(ellipse(...P(0, -0.74), R0 * r, R0 * 0.72 * r), ellipse(...P(0, -0.74), (R0 - 0.075) * r, (R0 - 0.075) * 0.72 * r), H.rect(...P(-1, -0.74), 2 * r, 1 * r));
        a.region(id('boog'), boog, { fill: k, w: i === 0 || i === kl.length - 1 ? 6 : 0, line: false });
      });
      a.line(diff(ellipse(...P(0, -0.74), 0.66 * r, 0.66 * 0.72 * r), ellipse(...P(0, -0.74), 0.211 * r, 0.211 * 0.72 * r), H.rect(...P(-1, -0.74), 2 * r, 1 * r)), { w: 7 });
      for (const s of [-1, 1]) a.region(id('wolk'), union(circle(...P(s * 0.46, -0.74), 0.12 * r), circle(...P(s * 0.6, -0.76), 0.1 * r), circle(...P(s * 0.34, -0.74), 0.09 * r)), { fill: '#fff', w: 6 });
    }
  }
];

/* ---------- earrings (hang from the ear lobes at P(±0.95, 0.3)) ---------- */
const OOR = s => P(s * 0.96, 0.3);
function knopje(a, x, y, kleur = GOUD) { a.region(id('knop'), circle(x, y, 0.045 * r), { fill: kleur, w: 5 }); }
const OORBELLEN = [
  { id: 'parels', teken: (a, [x, y]) => { knopje(a, x, y); a.region(id('parel'), circle(x, y + 0.13 * r, 0.085 * r), { fill: PAREL, w: 6 }); a.shine(circle(x - 0.025 * r, y + 0.1 * r, 0.025 * r)); } },
  { id: 'hartjes', teken: (a, [x, y]) => { knopje(a, x, y); a.region(id('hart'), hartVorm(x, y + 0.15 * r, 0.11 * r), { fill: '#ff4d6d', w: 6 }); } },
  { id: 'sterren', teken: (a, [x, y]) => { knopje(a, x, y); a.region(id('ster'), sterVorm(x, y + 0.16 * r, 0.12 * r, 0.06 * r), { fill: '#fff07a', w: 6 }); } },
  { id: 'ringen', teken: (a, [x, y]) => a.region(id('ring'), diff(circle(x, y + 0.14 * r, 0.15 * r), circle(x, y + 0.14 * r, 0.095 * r)), { fill: GOUD, w: 6 }) },
  { id: 'druppels', teken: (a, [x, y]) => { knopje(a, x, y, ZILVER); a.region(id('drup'), smooth([[x, y + 0.05 * r], [x + 0.08 * r, y + 0.18 * r], [x, y + 0.27 * r], [x - 0.08 * r, y + 0.18 * r]]), { fill: '#4aa8ff', w: 6 }); a.shine(circle(x - 0.02 * r, y + 0.17 * r, 0.022 * r)); } },
  {
    id: 'aardbeien', teken: (a, [x, y]) => {
      knopje(a, x, y, '#5fd068');
      a.region(id('bes'), smooth([[x - 0.09 * r, y + 0.08 * r], [x + 0.09 * r, y + 0.08 * r], [x + 0.06 * r, y + 0.2 * r], [x, y + 0.27 * r], [x - 0.06 * r, y + 0.2 * r]]), { fill: '#ff4d6d', w: 6 });
      a.region(id('blad'), union(ellipse(x - 0.04 * r, y + 0.07 * r, 0.05 * r, 0.025 * r, 20), ellipse(x + 0.04 * r, y + 0.07 * r, 0.05 * r, 0.025 * r, -20)), { fill: '#5fd068', w: 4 });
      for (const [dx, dy] of [[-0.03, 0.14], [0.03, 0.14], [0, 0.2]]) a.shine(circle(x + dx * r, y + dy * r, 0.012 * r));
    }
  },
  {
    id: 'regenboog', teken: (a, [x, y]) => {
      ['#ff5a5a', '#ffd23f', '#5fd068', '#4aa8ff'].forEach((k, i) => {
        const R0 = 0.13 - i * 0.025;
        a.region(id('boog'), diff(circle(x, y + 0.16 * r, R0 * r), circle(x, y + 0.16 * r, (R0 - 0.025) * r), H.rect(x - r, y + 0.16 * r, 2 * r, r)), { fill: k, w: 3 });
      });
      a.region(id('haak'), H.rect(x - 0.012 * r, y, 0.024 * r, 0.04 * r), { fill: GOUD, w: 3 });
    }
  },
  { id: 'bloemetjes', teken: (a, [x, y]) => { a.region(id('bloem'), bloemVorm(x, y + 0.06 * r, 0.12 * r), { fill: '#c79bff', w: 6 }); a.region(id('hart'), circle(x, y + 0.06 * r, 0.04 * r), { fill: '#fff07a', w: 4 }); } },
  { id: 'diamantjes', teken: (a, [x, y]) => { knopje(a, x, y, ZILVER); a.region(id('ruit'), ruitVorm(x, y + 0.17 * r, 0.08 * r, 0.12 * r), { fill: '#bfe9ff', w: 6 }); a.shine(circle(x - 0.02 * r, y + 0.14 * r, 0.02 * r)); } },
  { id: 'maantjes', teken: (a, [x, y]) => { knopje(a, x, y); a.region(id('maan'), diff(circle(x, y + 0.16 * r, 0.11 * r), circle(x + 0.06 * r, y + 0.12 * r, 0.1 * r)), { fill: '#fff07a', w: 6 }); } },
  {
    id: 'kersen', teken: (a, [x, y]) => {
      a.line(smooth([[x, y], [x - 0.05 * r, y + 0.1 * r], [x - 0.06 * r, y + 0.17 * r]], false, 6), { open: true, w: 5 });
      a.line(smooth([[x, y], [x + 0.05 * r, y + 0.1 * r], [x + 0.06 * r, y + 0.17 * r]], false, 6), { open: true, w: 5 });
      a.region(id('kers1'), circle(x - 0.06 * r, y + 0.2 * r, 0.065 * r), { fill: '#e8364d', w: 5 });
      a.region(id('kers2'), circle(x + 0.06 * r, y + 0.2 * r, 0.065 * r), { fill: '#e8364d', w: 5 });
      a.region(id('blad'), ellipse(x + 0.05 * r, y - 0.01 * r, 0.06 * r, 0.03 * r, -25), { fill: '#5fd068', w: 4 });
    }
  },
  { id: 'vlinders', teken: (a, [x, y]) => { knopje(a, x, y, ROZE); a.region(id('vlinder'), union(ellipse(x - 0.07 * r, y + 0.12 * r, 0.07 * r, 0.06 * r, -20), ellipse(x + 0.07 * r, y + 0.12 * r, 0.07 * r, 0.06 * r, 20), ellipse(x - 0.05 * r, y + 0.21 * r, 0.05 * r, 0.04 * r, 20), ellipse(x + 0.05 * r, y + 0.21 * r, 0.05 * r, 0.04 * r, -20)), { fill: '#7fd3ff', w: 5 }); a.line([[x, y + 0.08 * r], [x, y + 0.24 * r]], { open: true, w: 5 }); } }
];

/* ---------- necklaces (around the neck, over the bodice) ---------- */
const kettingPad = (zak = 0.26) => smooth([P(-0.24, 0.98), P(-0.14, 0.98 + zak * 0.75), P(0, 0.98 + zak), P(0.14, 0.98 + zak * 0.75), P(0.24, 0.98)], false, 12);
function kralen(a, kleuren, R = 0.045, zak = 0.26, n = 11) {
  const pts = kettingPad(zak), stap = (pts.length - 1) / (n - 1);
  for (let i = 0; i < n; i++) { const p = pts[Math.round(i * stap)]; a.region(id('kraal'), circle(p[0], p[1], R * r), { fill: kleuren[i % kleuren.length], w: 4 }); }
}
function koord(a, kleur = GOUD, zak = 0.26) { a.region(id('koord'), ribbon(kettingPad(zak), 0.035 * r), { fill: kleur, w: 4 }); }
const HANGER = P(0, 1.28);
const KETTINGEN = [
  { id: 'geen' },
  { id: 'parels', teken: a => kralen(a, [PAREL], 0.05) },
  { id: 'hart', teken: a => { koord(a); a.region(id('hart'), hartVorm(...HANGER, 0.14 * r), { fill: '#ff4d6d', w: 6 }); a.shine(circle(HANGER[0] - 0.05 * r, HANGER[1] - 0.04 * r, 0.025 * r)); } },
  { id: 'ster', teken: a => { koord(a, ZILVER); a.region(id('ster'), sterVorm(HANGER[0], HANGER[1] + 0.02 * r, 0.15 * r, 0.07 * r), { fill: '#fff07a', w: 6 }); } },
  { id: 'regenboog', teken: a => kralen(a, ['#ff5a5a', '#ff9f40', '#ffd23f', '#5fd068', '#4aa8ff', '#a06cff'], 0.05) },
  { id: 'diamant', teken: a => { koord(a, ZILVER); edelsteen(a, HANGER[0], HANGER[1] + 0.02 * r, 0.1 * r, '#bfe9ff'); } },
  { id: 'bloemen', teken: a => { koord(a, '#7ccf6b'); [[-0.14, 1.18, '#ff8cc6'], [0, 1.25, '#fff07a'], [0.14, 1.18, '#c79bff']].forEach(([x, y, k]) => { a.region(id('bloem'), bloemVorm(...P(x, y), 0.08 * r), { fill: k, w: 4 }); a.region(id('hart'), circle(...P(x, y), 0.025 * r), { fill: '#ff9f40', w: 3 }); }); } },
  { id: 'schelp', teken: a => { koord(a, '#7fd3ff'); const [x, y] = HANGER; a.region(id('schelp'), smooth([[x - 0.13 * r, y], [x, y - 0.12 * r], [x + 0.13 * r, y], [x + 0.06 * r, y + 0.1 * r], [x - 0.06 * r, y + 0.1 * r]], true, 6), { fill: '#ffc2d6', w: 6 }); for (const dx of [-0.06, 0, 0.06]) a.line([[x + dx * 0.4 * r, y + 0.08 * r], [x + dx * r, y - 0.06 * r]], { open: true, w: 4 }); } },
  { id: 'medaillon', teken: a => { koord(a); a.region(id('med'), circle(...HANGER, 0.12 * r), { fill: GOUD, w: 6 }); a.region(id('med-hart'), hartVorm(...HANGER, 0.07 * r), { fill: '#ff6fae', w: 4 }); } },
  { id: 'maan', teken: a => { koord(a, ZILVER); const [x, y] = HANGER; a.region(id('maan'), diff(circle(x, y, 0.13 * r), circle(x + 0.07 * r, y - 0.05 * r, 0.11 * r)), { fill: '#fff07a', w: 6 }); a.region(id('sterretje'), sterVorm(x + 0.07 * r, y + 0.02 * r, 0.05 * r, 0.025 * r), { fill: '#fff07a', w: 3 }); } },
  { id: 'kroontje', teken: a => { koord(a); const [x, y] = HANGER; a.region(id('kr'), poly([[x - 0.12 * r, y + 0.08 * r], [x + 0.12 * r, y + 0.08 * r], [x + 0.13 * r, y - 0.08 * r], [x + 0.06 * r, y - 0.01 * r], [x, y - 0.11 * r], [x - 0.06 * r, y - 0.01 * r], [x - 0.13 * r, y - 0.08 * r]]), { fill: GOUD, w: 6 }); a.region(id('kr-steen'), circle(x, y + 0.03 * r, 0.03 * r), { fill: '#ff4d6d', w: 3 }); } },
  { id: 'snoepjes', teken: a => kralen(a, ['#ff8cc6', '#fff07a', '#7fd3ff', '#c79bff', '#9be8c8'], 0.055, 0.28, 9) }
];

/* ---------- shoes (front view, around the feet at P(±0.29, VOET)) ---------- */
const VOETPT = s => P(s * 0.3, VOET + 0.06);
function schoenVorm(x, y, s, w = 0.3, h = 0.17) {
  return smooth([[x - s * 0.1 * r, y - h * 0.75 * r], [x + s * w * 0.75 * r, y - h * 0.55 * r], [x + s * w * 1.05 * r, y + h * 0.15 * r], [x + s * w * 0.8 * r, y + h * 0.65 * r], [x - s * w * 0.1 * r, y + h * 0.7 * r], [x - s * w * 0.8 * r, y + h * 0.45 * r], [x - s * w * 0.75 * r, y - h * 0.2 * r]]);
}
function hak(a, x, y, s, kleur) { a.region(id('hak'), poly([[x - s * 0.2 * r, y - 0.04 * r], [x - s * 0.04 * r, y - 0.04 * r], [x - s * 0.09 * r, y + 0.11 * r], [x - s * 0.15 * r, y + 0.11 * r]]), { fill: kleur, w: 6 }); }
function schoenen(fn) { return a => { for (const s of [-1, 1]) fn(a, VOETPT(s), s); }; }
const SCHOENEN = [
  {
    id: 'eigen', teken: schoenen((a, [x, y], s) => {
      a.region(id('schoen'), schoenVorm(x, y, s), { fill: '#ff6fae' });
      a.line([[x - s * 0.1 * r, y - 0.11 * r], [x + s * 0.14 * r, y - 0.13 * r]], { open: true, w: 7 });
      a.ink(circle(x + s * 0.14 * r, y - 0.13 * r, 0.03 * r));
    })
  },
  {
    id: 'glas', teken: schoenen((a, [x, y], s) => {
      hak(a, x, y + 0.08 * r, s, '#bfe9ff');
      a.region(id('schoen'), schoenVorm(x, y, s), { fill: '#d9f3ff' });
      a.shine(ellipse(x + s * 0.05 * r, y - 0.02 * r, 0.1 * r, 0.03 * r, s * -10));
      a.region(id('ster'), sterVorm(x - s * 0.08 * r, y - 0.09 * r, 0.06 * r, 0.03 * r), { fill: '#fff', w: 4 });
    })
  },
  {
    id: 'goud', teken: schoenen((a, [x, y], s) => {
      hak(a, x, y + 0.08 * r, s, '#e0a92a');
      a.region(id('schoen'), schoenVorm(x, y, s), { fill: GOUD });
      edelsteen(a, x - s * 0.06 * r, y - 0.07 * r, 0.05 * r, '#ff4d6d');
    })
  },
  {
    id: 'ballet', teken: schoenen((a, [x, y], s) => {
      for (const k of [-1, 1]) a.region(id('lint'), ribbon(smooth([[x - s * 0.02 * r + k * 0.08 * r, y - 0.08 * r], [x - s * 0.02 * r - k * 0.08 * r, y - 0.26 * r], [x - s * 0.02 * r + k * 0.07 * r, y - 0.42 * r]], false, 8), 0.035 * r), { fill: '#ffb3d9', w: 4 });
      a.region(id('schoen'), schoenVorm(x, y, s, 0.27, 0.15), { fill: '#ffc2d6' });
      a.region(id('strikje'), union(ellipse(x - s * 0.02 * r - 0.04 * r, y - 0.08 * r, 0.045 * r, 0.03 * r), ellipse(x - s * 0.02 * r + 0.04 * r, y - 0.08 * r, 0.045 * r, 0.03 * r)), { fill: '#ff6fae', w: 4 });
    })
  },
  {
    id: 'laarzen', teken: schoenen((a, [x, y], s) => {
      a.region(id('schacht'), roundRect(x - 0.17 * r, y - 0.62 * r, 0.32 * r, 0.62 * r, 0.06 * r), { fill: '#a06cff' });
      a.region(id('rand'), roundRect(x - 0.2 * r, y - 0.66 * r, 0.38 * r, 0.12 * r, 0.06 * r), { fill: '#fff', w: 7 });
      a.region(id('schoen'), schoenVorm(x, y, s), { fill: '#a06cff' });
      a.region(id('hart'), hartVorm(x - 0.01 * r, y - 0.32 * r, 0.07 * r), { fill: '#ff8cc6', w: 5 });
    })
  },
  {
    id: 'sneakers', teken: schoenen((a, [x, y], s) => {
      a.region(id('zool'), schoenVorm(x, y + 0.06 * r, s, 0.32, 0.17), { fill: '#ff8cc6' });
      a.region(id('schoen'), schoenVorm(x, y - 0.02 * r, s, 0.3, 0.16), { fill: '#ffffff' });
      a.line([[x - s * 0.08 * r, y - 0.09 * r], [x + s * 0.06 * r, y - 0.11 * r]], { open: true, w: 5 });
      a.line([[x - s * 0.06 * r, y - 0.04 * r], [x + s * 0.08 * r, y - 0.06 * r]], { open: true, w: 5 });
      for (const [dx, dy, k] of [[0.16, 0.0, '#c79bff'], [-0.18, 0.02, '#ffd23f'], [0.04, 0.05, '#7fd3ff'], [0.2, -0.06, '#ff8cc6']]) a.region(id('glitter'), sterVorm(x + s * dx * r, y + dy * r, 0.035 * r, 0.016 * r, 4), { fill: k, w: 2 });
    })
  },
  {
    id: 'sandalen', teken: schoenen((a, [x, y], s) => {
      a.region(id('zool'), ellipse(x + s * 0.02 * r, y + 0.07 * r, 0.3 * r, 0.07 * r), { fill: '#d9925a', w: 7 });
      a.region(id('band1'), ribbon(smooth([[x - 0.2 * r, y + 0.02 * r], [x, y - 0.05 * r], [x + 0.2 * r, y + 0.02 * r]], false, 6), 0.06 * r), { fill: '#ffd23f', w: 5 });
      a.region(id('band2'), ribbon(smooth([[x - 0.16 * r, y - 0.08 * r], [x, y - 0.16 * r], [x + 0.16 * r, y - 0.08 * r]], false, 6), 0.05 * r), { fill: '#ffd23f', w: 5 });
      a.region(id('bloem'), bloemVorm(x - s * 0.02 * r, y - 0.06 * r, 0.07 * r), { fill: '#ff8cc6', w: 4 });
    })
  },
  {
    id: 'rood', teken: schoenen((a, [x, y], s) => {
      hak(a, x, y + 0.08 * r, s, '#b8243d');
      a.region(id('schoen'), schoenVorm(x, y, s), { fill: '#e8364d' });
      a.region(id('strik'), union(ellipse(x - s * 0.02 * r - 0.06 * r, y - 0.09 * r, 0.065 * r, 0.04 * r, 15), ellipse(x - s * 0.02 * r + 0.06 * r, y - 0.09 * r, 0.065 * r, 0.04 * r, -15)), { fill: '#fff', w: 5 });
      a.region(id('knoop'), circle(x - s * 0.02 * r, y - 0.09 * r, 0.025 * r), { fill: '#ffd23f', w: 3 });
    })
  },
  {
    id: 'zilversterren', teken: schoenen((a, [x, y], s) => {
      hak(a, x, y + 0.08 * r, s, '#b7c3d1');
      a.region(id('schoen'), schoenVorm(x, y, s), { fill: ZILVER });
      a.region(id('ster'), sterVorm(x - s * 0.04 * r, y - 0.05 * r, 0.08 * r, 0.04 * r), { fill: '#fff07a', w: 5 });
    })
  },
  {
    id: 'regenboog', teken: schoenen((a, [x, y], s) => {
      const v = schoenVorm(x, y, s);
      ['#ff5a5a', '#ffd23f', '#5fd068', '#4aa8ff'].forEach((k, i) => a.region(id('streep'), inter(v, H.rect(x - r, y - 0.13 * r + i * 0.075 * r, 2 * r, 0.08 * r + (i === 3 ? 0.2 * r : 0))), { fill: k, line: false }));
      a.line(v, { w: 10 });
    })
  },
  {
    id: 'pluisjes', teken: schoenen((a, [x, y], s) => {
      a.region(id('schoen'), schoenVorm(x, y, s), { fill: '#c79bff' });
      a.region(id('pluis'), union(circle(x - s * 0.04 * r, y - 0.1 * r, 0.09 * r), circle(x - s * 0.04 * r - 0.07 * r, y - 0.07 * r, 0.06 * r), circle(x - s * 0.04 * r + 0.07 * r, y - 0.07 * r, 0.06 * r)), { fill: '#ffd6ea', w: 6 });
    })
  }
];

/* ---------- accessories (held in the right hand of the drawing, P(0.86, 1.8)) ---------- */
const HANDR = HAND.R;
const RICHT = [Math.cos(-58 * Math.PI / 180), Math.sin(-58 * Math.PI / 180)];
/** Point along the held object: t (in r) from the hand, in direction RICHT (+ sideways offset). */
const T = (t, zij = 0) => [HANDR[0] + (RICHT[0] * t - RICHT[1] * zij) * r, HANDR[1] + (RICHT[1] * t + RICHT[0] * zij) * r];
const steel = (a, kleur, lengte = 0.8, dik = 0.07) => a.region(id('steel'), ribbon([T(-0.2), T(lengte)], dik * r), { fill: kleur, w: 6 });
const STAVEN = [
  { id: 'geen' },
  {
    id: 'ster', achter: a => {
      steel(a, '#fff');
      a.region(id('lint'), ribbon(smooth([T(0.62), T(0.6, 0.2), T(0.45, 0.3)], false, 6), 0.06 * r), { fill: ROZE, w: 5 });
      a.region(id('ster'), sterVorm(...T(0.95), 0.32 * r, 0.15 * r), { fill: '#ffd23f', w: 8 });
      a.shine(circle(T(0.95)[0] - 0.07 * r, T(0.95)[1] - 0.07 * r, 0.04 * r));
    }
  },
  { id: 'hart', achter: a => { steel(a, '#ff8cc6'); a.region(id('hart'), hartVorm(...T(0.95), 0.3 * r, 12), { fill: '#ff4d6d', w: 8 }); a.region(id('hartje'), hartVorm(...T(0.95), 0.12 * r, 12), { fill: '#ffb3d9', w: 5 }); } },
  {
    id: 'scepter', achter: a => {
      steel(a, GOUD, 0.85, 0.1);
      const top = T(1.0);
      a.region(id('kraag'), ellipse(...T(0.82), 0.15 * r, 0.06 * r, -58 + 90), { fill: GOUD, w: 6 });
      a.region(id('bol'), circle(...top, 0.2 * r), { fill: '#c79bff', w: 7 });
      a.shine(circle(top[0] - 0.07 * r, top[1] - 0.07 * r, 0.05 * r));
      a.region(id('kroontje'), sterVorm(...T(1.27), 0.1 * r, 0.05 * r), { fill: GOUD, w: 5 });
    }
  },
  {
    id: 'tasje', achter: a => {
      const [x, y] = HANDR;
      a.region(id('hengsel'), diff(ellipse(x, y + 0.16 * r, 0.2 * r, 0.26 * r), ellipse(x, y + 0.16 * r, 0.13 * r, 0.19 * r)), { fill: '#ff6fae', w: 6 });
      a.region(id('tas'), smooth([[x - 0.32 * r, y + 0.34 * r], [x + 0.32 * r, y + 0.34 * r], [x + 0.37 * r, y + 0.74 * r], [x, y + 0.82 * r], [x - 0.37 * r, y + 0.74 * r]], true, 6), { fill: ROZE });
      a.region(id('klep'), smooth([[x - 0.32 * r, y + 0.34 * r], [x + 0.32 * r, y + 0.34 * r], [x, y + 0.56 * r]], true, 4), { fill: '#ff6fae', w: 6 });
      a.region(id('hart'), hartVorm(x, y + 0.53 * r, 0.08 * r), { fill: GOUD, w: 4 });
    }
  },
  {
    id: 'boeket', voor: a => {
      for (const z of [-0.08, 0, 0.08]) a.line([T(-0.05, z * 0.4), T(0.5, z * 2)], { open: true, w: 7 });
      a.region(id('blad'), union(ellipse(...T(0.5, -0.22), 0.14 * r, 0.07 * r, -58 - 40), ellipse(...T(0.5, 0.22), 0.14 * r, 0.07 * r, -58 + 40)), { fill: '#5fd068', w: 6 });
      [[0.55, -0.14, '#ff8cc6'], [0.55, 0.14, '#fff07a'], [0.75, 0, '#c79bff'], [0.48, 0, '#ff6f6f']].forEach(([t, z, k], i) => {
        a.region(id('bloem'), bloemVorm(...T(t, z), 0.15 * r, i * 25), { fill: k, w: 5 });
        a.region(id('hartje'), circle(...T(t, z), 0.05 * r), { fill: '#ff9f40', w: 3 });
      });
      a.region(id('papier'), poly([T(0.38, -0.2), T(0.38, 0.2), T(-0.05, 0.06), T(-0.05, -0.06)]), { fill: '#fff', w: 6 });
    }
  },
  {
    id: 'waaier', voor: a => {
      const [x, y] = T(0.05), R = 0.62 * r, rot = -58 + 90;
      const snij = poly([[x, y], [x - 2 * r, y + 0.4 * r], [x - 2 * r, y + 2 * r], [x + 2 * r, y + 2 * r], [x + 2 * r, y + 0.4 * r]]);
      a.region(id('waaier'), rotate(diff(H.circle(x, y, R), snij), rot, x, y), { fill: '#ffb3d9' });
      for (let i = -3; i <= 3; i++) a.line(rotate([[x, y], [x + Math.sin(i * 0.36) * R, y - Math.cos(i * 0.36) * R]], rot, x, y), { open: true, w: 5 });
      a.region(id('rand'), rotate(diff(H.circle(x, y, R), H.circle(x, y, R * 0.82), snij), rot, x, y), { fill: '#c79bff', w: 5 });
      a.region(id('knop'), circle(x, y, 0.06 * r), { fill: GOUD, w: 5 });
    }
  },
  {
    id: 'spiegel', achter: a => {
      steel(a, GOUD, 0.6, 0.1);
      const top = T(0.9);
      a.region(id('lijst'), ellipse(...top, 0.25 * r, 0.31 * r, -58 + 90), { fill: GOUD });
      a.region(id('glas'), ellipse(...top, 0.17 * r, 0.23 * r, -58 + 90), { fill: '#bfe9ff', w: 6 });
      a.shine(ellipse(top[0] - 0.05 * r, top[1] - 0.06 * r, 0.035 * r, 0.09 * r, 30));
    }
  },
  {
    id: 'parasol', achter: a => {
      const top = T(1.08, -0.4);
      a.region(id('stok'), ribbon([T(-0.15), top], 0.055 * r), { fill: '#fff', w: 5 });
      const sch = diff(ellipse(top[0], top[1] + 0.05 * r, 0.62 * r, 0.44 * r), H.rect(top[0] - r, top[1] + 0.05 * r, 2 * r, r));
      a.region(id('scherm'), rotate(sch, 20, ...top), { fill: '#ffb3d9' });
      for (const k of [-0.32, 0, 0.32]) a.line(rotate([[top[0], top[1] - 0.39 * r], [top[0] + k * r, top[1] + 0.05 * r]], 20, ...top), { open: true, w: 5 });
      a.region(id('punt'), circle(...rotate([[top[0], top[1] - 0.42 * r]], 20, ...top)[0], 0.05 * r), { fill: GOUD, w: 4 });
    }
  },
  {
    id: 'ballon', achter: a => {
      const top = P(1.3, 0.45);
      a.line(smooth([[HANDR[0] + 0.02 * r, HANDR[1] - 0.05 * r], [HANDR[0] + 0.2 * r, HANDR[1] - 0.5 * r], [top[0] - 0.08 * r, top[1] + 0.6 * r], [top[0], top[1] + 0.34 * r]], false, 8), { open: true, w: 5 });
      a.region(id('ballon'), hartVorm(...top, 0.38 * r), { fill: '#ff4d6d' });
      a.shine(ellipse(top[0] - 0.15 * r, top[1] - 0.1 * r, 0.05 * r, 0.09 * r, 30));
    }
  },
  {
    id: 'lolly', achter: a => {
      steel(a, '#fff', 0.7);
      const top = T(0.98);
      a.region(id('lolly'), circle(...top, 0.3 * r), { fill: '#ff8cc6' });
      const spir = [];
      for (let i = 0; i <= 40; i++) { const t = i / 40, ang = t * Math.PI * 4, rr = 0.27 * r * t; spir.push([top[0] + Math.cos(ang) * rr, top[1] + Math.sin(ang) * rr]); }
      a.line(spir, { open: true, w: 7 });
    }
  },
  {
    id: 'maan', achter: a => {
      steel(a, '#c79bff');
      const top = T(0.98);
      a.region(id('maan'), diff(circle(...top, 0.3 * r), circle(top[0] + 0.16 * r, top[1] - 0.1 * r, 0.25 * r)), { fill: '#fff07a', w: 8 });
      for (const [dx, dy] of [[0.12, -0.3], [0.26, 0.02]]) a.region(id('sterretje'), sterVorm(top[0] + dx * r, top[1] + dy * r, 0.08 * r, 0.04 * r), { fill: '#fff07a', w: 4 });
    }
  }
];
/* ---------- dresses ---------- */
// skirt shapes from the waist (y 1.56) down
function rokVorm(type) {
  const golf = (x0, y, n, amp, wid) => { const pts = []; for (let i = 0; i <= n; i++) pts.push(P(x0 - i * wid / n, y + (i % 2 ? amp : 0))); return pts; };
  switch (type) {
    case 'bal': return smooth([P(-0.36, 1.54), P(0.36, 1.54), P(0.62, 1.8), P(0.95, 2.15), P(1.12, 2.5), ...golf(1.1, 2.56, 10, 0.07, 2.2), P(-1.12, 2.5), P(-0.95, 2.15), P(-0.62, 1.8)], true, 6);
    case 'a': return smooth([P(-0.36, 1.54), P(0.36, 1.54), P(0.62, 1.85), P(0.86, 2.24), ...golf(0.88, 2.3, 8, 0.05, 1.76), P(-0.86, 2.24), P(-0.62, 1.85)], true, 6);
    case 'tutu': return smooth([P(-0.36, 1.54), P(0.36, 1.54), P(0.8, 1.72), P(1.08, 1.94), ...golf(1.06, 2.04, 12, 0.09, 2.12), P(-1.08, 1.94), P(-0.8, 1.72)], true, 5);
    case 'zeemeermin': return smooth([P(-0.36, 1.54), P(0.36, 1.54), P(0.44, 1.9), P(0.36, 2.2), P(0.7, 2.42), P(0.95, 2.6), ...golf(0.9, 2.62, 8, -0.08, 1.8), P(-0.95, 2.6), P(-0.7, 2.42), P(-0.36, 2.2), P(-0.44, 1.9)], true, 6);
    case 'lang': return smooth([P(-0.36, 1.54), P(0.36, 1.54), P(0.58, 1.9), P(0.85, 2.3), P(1.02, 2.58), P(0, 2.64), P(-1.02, 2.58), P(-0.85, 2.3), P(-0.58, 1.9)], true, 8);
  }
}
const lijfVorm = (hals = 'rond') => smooth([P(-0.22, 0.94), hals === 'v' ? P(0, 1.16) : P(0, 1.02), P(0.22, 0.94), P(0.42, 1.0), P(0.46, 1.18), P(0.38, 1.42), P(0.37, 1.62), P(0, 1.65), P(-0.37, 1.62), P(-0.38, 1.42), P(-0.46, 1.18), P(-0.42, 1.0)], true, 8);

function mouw(a, kant, type, kleur, accent) {
  if (!type || type === 'geen') return;
  const g = armGeo(kant);
  const { schouder, d, pad, hoek } = g;
  if (type === 'pof' || type === 'tule') {
    const c = [schouder[0] + d[0] * 0.1 * r, schouder[1] + d[1] * 0.1 * r];
    a.region(id('mouw'), ellipse(...c, 0.27 * r, 0.24 * r, hoek), { fill: type === 'tule' ? lighten(kleur, 0.45) : kleur });

    const b = [c[0] + d[0] * 0.22 * r, c[1] + d[1] * 0.22 * r], n = g.n;
    a.region(id('mouwband'), ribbon(smooth([[b[0] - n[0] * 0.17 * r, b[1] - n[1] * 0.17 * r], [b[0] + d[0] * 0.03 * r, b[1] + d[1] * 0.03 * r], [b[0] + n[0] * 0.17 * r, b[1] + n[1] * 0.17 * r]], false, 6), 0.06 * r), { fill: accent, w: 5 });
  } else if (type === 'kort') {
    a.region(id('mouw'), ribbon(pad.slice(0, Math.round(pad.length * 0.32)), 0.44 * r, 0.4 * r), { fill: kleur });
  } else if (type === 'lang' || type === 'klok') {
    const n = Math.round(pad.length * 0.93);
    a.region(id('mouw'), ribbon(pad.slice(0, n), 0.42 * r, type === 'klok' ? 0.5 * r : 0.33 * r), { fill: type === 'klok' ? lighten(kleur, 0.35) : kleur });
    const e = pad[n - 1];
    a.region(id('manchet'), ellipse(e[0], e[1], type === 'klok' ? 0.27 * r : 0.2 * r, 0.075 * r, hoek + 90), { fill: accent, w: 6 });
  }
}

function patroon(a, vorm, type, kleur) {
  const [x0, y0, x1, y1] = bbox(`<path d="${H.pathD(vorm)}"/>`);
  const items = [];
  const stap = 0.34 * r;
  let rij = 0;
  for (let y = y0 + stap * 0.6; y < y1 - stap * 0.3; y += stap, rij++) {
    for (let x = x0 + (rij % 2 ? stap * 0.5 : 0) + stap * 0.3; x < x1; x += stap) {
      if (type === 'sterren') items.push(sterVorm(x, y, 0.07 * r, 0.034 * r));
      else if (type === 'hartjes') items.push(hartVorm(x, y, 0.07 * r));
      else if (type === 'stippen') items.push(circle(x, y, 0.04 * r));
      else if (type === 'sneeuw') items.push(sterVorm(x, y, 0.06 * r, 0.02 * r, 6));
      else if (type === 'bloemen') items.push(bloemVorm(x, y, 0.08 * r, rij * 20));
      else if (type === 'maan') items.push(rij % 2 ? diff(circle(x, y, 0.065 * r), circle(x + 0.035 * r, y - 0.025 * r, 0.055 * r)) : sterVorm(x, y, 0.06 * r, 0.03 * r));
      else if (type === 'schubben') items.push(diff(circle(x, y, 0.1 * r), circle(x, y - 0.05 * r, 0.1 * r)));
    }
  }
  if (!items.length) return;
  // keep the pattern a little inside the outline
  const binnen = inter(union(...items), vorm);
  a.region(id('patroon'), binnen, { fill: kleur, w: type === 'schubben' || type === 'stippen' ? 0 : 4, line: !(type === 'schubben' || type === 'stippen') });
}

const JURKEN = [
  { id: 'roze', kleur: '#ff9fcf', accent: '#ffffff', rok: 'bal', mouw: 'pof', patroon: 'hartjes', pkleur: '#ffe0ef', ruche: '#ffffff', strik: '#ff6fae' },
  { id: 'lila', kleur: '#c9a6ff', accent: '#ffd23f', rok: 'lang', mouw: 'pof', patroon: 'sterren', pkleur: '#ffe98a', ruche: '#e6d6ff' },
  { id: 'ijs', kleur: '#9fdcff', accent: '#ffffff', rok: 'lang', mouw: 'lang', patroon: 'sneeuw', pkleur: '#ffffff', ruche: '#d9f3ff', hals: 'v' },
  { id: 'geel', kleur: '#ffd95a', accent: '#ffb03c', rok: 'bal', mouw: 'kort', lagen: ['#ffe58f', '#ffd23f'], ruche: '#fff3c2' },
  { id: 'rood', kleur: '#f0455e', accent: '#ffd23f', rok: 'a', mouw: 'pof', patroon: 'stippen', pkleur: '#ffffff', strik: '#ffd23f' },
  { id: 'groen', kleur: '#8fe0b0', accent: '#ff8cc6', rok: 'tutu', mouw: 'geen', patroon: 'bloemen', pkleur: '#ffffff', bandjes: true },
  { id: 'regenboog', kleur: '#ff8a8a', accent: '#ffffff', rok: 'bal', mouw: 'pof', lagen: ['#ff9f40', '#ffd23f', '#5fd068', '#4aa8ff', '#a06cff'] },
  { id: 'wit', kleur: '#ffffff', accent: '#ffd6ea', rok: 'bal', mouw: 'tule', patroon: 'stippen', pkleur: '#ffd6ea', ruche: '#f3e6ff', strik: '#ffb3d9' },
  { id: 'zeemeermin', kleur: '#3fd1c4', accent: '#c79bff', rok: 'zeemeermin', mouw: 'geen', patroon: 'schubben', pkleur: '#2bb3a7', bandjes: true },
  { id: 'tutu', kleur: '#ffb3d9', accent: '#ffffff', rok: 'tutu', mouw: 'kort', lagen: ['#ffd6ea', '#ffc2e0'], patroon: 'sterren', pkleur: '#ffffff' },
  { id: 'nacht', kleur: '#5b4fc9', accent: '#ffd23f', rok: 'lang', mouw: 'klok', patroon: 'maan', pkleur: '#ffe98a', hals: 'v' },
  { id: 'oranje', kleur: '#ffad6b', accent: '#ff6fae', rok: 'a', mouw: 'pof', lagen: ['#ffc896'], patroon: 'hartjes', pkleur: '#ffffff', strik: '#ff6fae' }
];
function jurkDelen(j) {
  const rokV = rokVorm(j.rok);
  const rok = teken(a => {
    a.region(id('rok'), rokV, { fill: j.kleur });
    if (j.lagen) {
      // tiers: bands from the hem upwards
      const [, , , y1] = bbox(`<path d="${H.pathD(rokV)}"/>`);
      const n = j.lagen.length, top = 1.62 * r + cy, hoogte = (y1 - top);
      j.lagen.forEach((k, i) => {
        const yy = top + hoogte * (0.28 + (i / n) * 0.7);
        const golf = []; for (let q = 0; q <= 12; q++) golf.push([cx - 1.3 * r + q * 2.6 * r / 12, yy + (q % 2 ? 0.05 * r : 0)]);
        const band = inter(rokV, smooth([...golf, [cx + 1.3 * r, yy + 2 * r], [cx - 1.3 * r, yy + 2 * r]], true, 5));
        a.region(id('laag'), band, { fill: k, w: 7 });
      });
    }
    if (j.patroon) patroon(a, j.lagen ? inter(rokV, H.rect(...P(-1.3, 1.5), 2.6 * r, 0.35 * r)) : rokV, j.patroon, j.pkleur);
    if (j.ruche) {
      const [, , , y1] = bbox(`<path d="${H.pathD(rokV)}"/>`);
      const golf = []; for (let q = 0; q <= 16; q++) golf.push([cx - 1.3 * r + q * 2.6 * r / 16, y1 - 0.16 * r + (q % 2 ? 0.05 * r : 0)]);
      a.region(id('ruche'), inter(rokV, smooth([...golf, [cx + 1.3 * r, y1 + r], [cx - 1.3 * r, y1 + r]], true, 5)), { fill: j.ruche, w: 7 });
    }
    if (j.rok === 'bal' || j.rok === 'lang') for (const s of [-1, 1]) a.line(smooth([P(s * 0.25, 1.75), P(s * 0.42, 2.1), P(s * 0.55, 2.45)], false), { open: true, w: 5 });
  });
  const lijf = teken(a => {
    const v = lijfVorm(j.hals);
    a.region(id('lijf'), v, { fill: j.kleur });
    if (j.bandjes) for (const s of [-1, 1]) a.region(id('bandje'), ribbon([P(s * 0.2, 0.96), P(s * 0.3, 1.12)], 0.08 * r), { fill: j.accent, w: 5 });
    if (j.hals === 'v') a.region(id('kraag'), inter(v, ribbon(smooth([P(-0.24, 0.95), P(0, 1.18), P(0.24, 0.95)], false, 8), 0.07 * r)), { fill: j.accent, w: 5 });
    else a.region(id('kraag'), inter(v, ribbon(smooth([P(-0.24, 0.95), P(0, 1.04), P(0.24, 0.95)], false, 8), 0.07 * r)), { fill: j.accent, w: 5 });
    a.region(id('ceintuur'), inter(v, H.rect(...P(-0.5, 1.5), r, 0.16 * r)), { fill: j.strik ?? j.accent, w: 6 });
    if (j.strik) {
      const k = P(0, 1.57);
      a.region(id('strik'), union(smooth([k, [k[0] - 0.2 * r, k[1] - 0.12 * r], [k[0] - 0.22 * r, k[1] + 0.1 * r]], true, 4), smooth([k, [k[0] + 0.2 * r, k[1] - 0.12 * r], [k[0] + 0.22 * r, k[1] + 0.1 * r]], true, 4)), { fill: j.strik, w: 6 });
      a.region(id('knoop'), circle(...k, 0.05 * r), { fill: j.strik, w: 5 });
    } else {
      edelsteen(a, ...P(0, 1.57), 0.06 * r, j.accent === '#ffffff' ? '#ff6fae' : j.accent);
    }
  });
  return {
    id: j.id,
    rok, lijf,
    mouwL: teken(a => mouw(a, 'L', j.mouw, j.kleur, j.accent)),
    mouwR: teken(a => mouw(a, 'R', j.mouw, j.kleur, j.accent))
  };
}

/* ---------- assemble ---------- */
const data = {
  vb: `0 0 ${W} ${HH}`,
  pivot: { armL: SCHOUDER.L.map(Math.round), armR: SCHOUDER.R.map(Math.round), nek: NEK.map(Math.round), taille: TAILLE.map(Math.round), voeten: P(0, VOET + 0.1).map(Math.round) },
  basis: {
    benen: teken(benen), armL: teken(a => arm(a, 'L')), armR: teken(a => arm(a, 'R')),
    oren: teken(oren), hoofd: hoofdMarkup, mond: mondDicht, ogen: ogenDicht
  },
  haarVb: vierkant(teken(a => { a.region(id('k'), H.rect(...P(-1.55, -1.25), 3.1 * r, 3.1 * r)); })),
  delen: {}
};
data.delen.jurk = JURKEN.map(j => {
  const d = jurkDelen(j);
  const thumb = d.rok + d.mouwL + d.mouwR + d.lijf;
  return { ...d, vb: vierkant(thumb, 10) };
});
data.delen.haar = HAAR_STIJLEN.map(s => {
  const achter = teken(s.achter), voor = s.voor ? teken(s.voor) : '';
  return { id: s.id, achter, voor };
});
data.delen.kroon = KRONEN.map(k => {
  const achter = k.achter ? teken(k.achter) : '', voor = k.markup ?? teken(k.voor);
  return { id: k.id, achter, voor, vb: vierkant(achter + voor, 12) };
});
data.delen.oorbel = OORBELLEN.map(o => {
  const voor = teken(a => { o.teken(a, OOR(-1)); o.teken(a, OOR(1)); });
  const los = teken(a => o.teken(a, OOR(-1)));
  return { id: o.id, voor, duim: los, vb: vierkant(los, 8) };
});
data.delen.ketting = KETTINGEN.map(k => {
  const los = k.teken ? teken(k.teken) : '';
  // on Mila the necklace is drawn a bit bigger (scaled around the neck) so it reads well at phone size
  const [nx, ny] = P(0, 0.98).map(v => Math.round(v));
  const voor = los ? `<g transform="translate(${nx} ${ny}) scale(1.3) translate(${-nx} ${-ny})">${los}</g>` : '';
  return { id: k.id, voor, duim: los, vb: los ? vierkant(los, 12) : '0 0 100 100' };
});
data.delen.schoen = SCHOENEN.map(s => {
  const voor = teken(s.teken);
  return { id: s.id, voor, vb: vierkant(voor, 10) };
});
data.delen.staf = STAVEN.map(s => {
  const achter = s.achter ? teken(s.achter) : '', voor = s.voor ? teken(s.voor) : '';
  return { id: s.id, achter, voor, vb: achter + voor ? vierkant(achter + voor, 12) : '0 0 100 100' };
});
const json = JSON.stringify(data);
fs.writeFileSync(path.join(out, 'kast.json'), json);
console.log('✓ public/spel/prinses/kast.json', Math.round(json.length / 1024), 'kB');
for (const [k, v] of Object.entries(data.delen)) console.log('  ', k, v.length);

/* ---------- full figure for checking + menu tile ---------- */
function figuur({ jurk = 0, haar = 0, kroon = 1, oorbel = 0, ketting = 2, schoen = 1, staf = 1, kleur = HAAR } = {}, armOmhoog = false) {
  const D = data.delen, B = data.basis, j = D.jurk[jurk], hr = D.haar[haar];
  const armR = `<g transform="rotate(${armOmhoog ? -100 : 0} ${data.pivot.armR.join(' ')})">${D.staf[staf].achter}${B.armR}${j.mouwR}${D.staf[staf].voor}</g>`;
  return (D.kroon[kroon].achter + hr.achter + B.benen + D.schoen[schoen].voor + j.rok + B.armL + j.mouwL + (armOmhoog ? '' : armR) + j.lijf + D.ketting[ketting].voor + hr.voor + B.oren + B.hoofd + D.kroon[kroon].voor + D.oorbel[oorbel].voor + (armOmhoog ? armR : '')).replaceAll(HAAR, kleur);
}
// tile: head + dress + crown + raised wand, cropped square
{
  const inner = figuur({ jurk: 0, haar: 0, kroon: 1, oorbel: 1, ketting: 2, staf: 1 });
  const tile = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><svg x="0" y="0" width="200" height="200" viewBox="${P(-1.3, -1.5).map(Math.round).join(' ')} ${Math.round(3.0 * r)} ${Math.round(3.0 * r)}">${inner}</svg></svg>\n`;
  fs.writeFileSync(path.join(out, 'tegel.svg'), tile);
  console.log('✓ public/spel/prinses/tegel.svg', Math.round(tile.length / 1024), 'kB');
}
