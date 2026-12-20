// Verf: maakt de SVG-<defs> (glitter, regenboog, patronen) die alle tekeningen delen.
import type { Paint, GlitterSoort } from './types';

const NS = 'http://www.w3.org/2000/svg';
let defsRoot: SVGDefsElement | null = null;
const made = new Set<string>();

function defs(): SVGDefsElement {
  if (defsRoot) return defsRoot;
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('id', 'tk-defs');
  svg.setAttribute('aria-hidden', 'true');
  svg.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
  defsRoot = document.createElementNS(NS, 'defs');
  svg.appendChild(defsRoot);
  document.body.appendChild(svg);
  return defsRoot;
}
function add(id: string, markup: string) {
  if (made.has(id)) return;
  made.add(id);
  const tmp = document.createElementNS(NS, 'svg');
  tmp.innerHTML = markup;
  while (tmp.firstChild) defs().appendChild(tmp.firstChild);
}

/** Pseudo-random (vaste uitkomst) zodat glitter er altijd hetzelfde uitziet. */
function rng(seed: number) { return () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646; }

export const GLITTER: Record<GlitterSoort, { base: string; specks: string[]; spark: string[] }> = {
  goud: { base: '#f0b93a', specks: ['#ffe28a', '#d18f14', '#fff5cc', '#f7cd5c', '#b97a0c'], spark: ['#fff7d1', '#ffe28a'] },
  zilver: { base: '#c3ccd8', specks: ['#ffffff', '#8f9bab', '#e8edf3', '#aab4c2', '#f6f8fb'], spark: ['#ffffff', '#e6f0ff'] },
  roze: { base: '#ff86c3', specks: ['#ffc4e3', '#e0479a', '#fff0f8', '#ff5fae', '#ffd9ee'], spark: ['#ffffff', '#ffd1ea'] },
  regenboog: { base: 'url', specks: ['#ffffff', '#fff6b0', '#ffd1f0', '#c9f3ff'], spark: ['#ffffff', '#fff6b0', '#ffc6ef', '#bff1ff', '#d6ffc4'] }
};
const RAINBOW = ['#ff5a5a', '#ff9f3c', '#ffd93d', '#6fd16f', '#4fb6ff', '#8b6cff', '#d074ff'];

function specks(size: number, colors: string[], count: number, seed: number, rmin = 1.6, rmax = 4.2) {
  const r = rng(seed);
  let s = '';
  for (let i = 0; i < count; i++) {
    const x = (r() * size).toFixed(1), y = (r() * size).toFixed(1);
    const rad = (rmin + r() * (rmax - rmin)).toFixed(1);
    const c = colors[Math.floor(r() * colors.length)];
    if (r() < 0.25) {
      // klein ruitje voor een 'facet'-effect
      const q = +rad * 1.3;
      s += `<path d="M${x} ${+y - q}L${+x + q * 0.7} ${y}L${x} ${+y + q}L${+x - q * 0.7} ${y}Z" fill="${c}"/>`;
    } else s += `<circle cx="${x}" cy="${y}" r="${rad}" fill="${c}"/>`;
  }
  return s;
}

function rainbowStops() {
  return RAINBOW.map((c, i) => `<stop offset="${(i / (RAINBOW.length - 1)).toFixed(3)}" stop-color="${c}"/>`).join('');
}

/** Tekent een patroontegel één keer als bitmap (veel sneller te schilderen dan honderden vectorpuntjes). */
function bitmapTile(size: number, svgInner: string, scale = 3): string {
  const c = document.createElement('canvas');
  c.width = c.height = size * scale;
  const ctx = c.getContext('2d');
  if (!ctx) return '';
  ctx.scale(scale, scale);
  const tmp = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  tmp.innerHTML = svgInner;
  for (const el of Array.from(tmp.children)) {
    const fill = el.getAttribute('fill') ?? '#000';
    ctx.fillStyle = fill;
    if (el.tagName === 'rect') { ctx.fillRect(0, 0, size, size); continue; }
    if (el.tagName === 'circle') { ctx.beginPath(); ctx.arc(+el.getAttribute('cx')!, +el.getAttribute('cy')!, +el.getAttribute('r')!, 0, Math.PI * 2); ctx.fill(); continue; }
    if (el.tagName === 'path') ctx.fill(new Path2D(el.getAttribute('d')!));
  }
  try { return c.toDataURL('image/png'); } catch { return ''; }
}
function tilePattern(id: string, size: number, inner: string) {
  const url = bitmapTile(size, inner);
  const body = url ? `<image href="${url}" width="${size}" height="${size}" preserveAspectRatio="none"/>` : inner;
  return `<pattern id="${id}" patternUnits="userSpaceOnUse" width="${size}" height="${size}">${body}</pattern>`;
}

export function glitterId(v: GlitterSoort) {
  const id = 'tk-gl-' + v;
  if (made.has(id)) return id;
  const g = GLITTER[v];
  if (v === 'regenboog') {
    add('tk-rb-page', `<linearGradient id="tk-rb-page" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="1000" y2="1000">${rainbowStops()}</linearGradient>`);
    add('tk-gl-specks', tilePattern('tk-gl-specks', 90, specks(90, g.specks, 46, 7, 1.4, 3.6)));
    add(id, `<pattern id="${id}" patternUnits="userSpaceOnUse" width="1000" height="1000"><rect width="1000" height="1000" fill="url(#tk-rb-page)"/><rect width="1000" height="1000" fill="url(#tk-gl-specks)"/></pattern>`);
  } else {
    add(id, tilePattern(id, 90, `<rect width="90" height="90" fill="${g.base}"/>${specks(90, g.specks, 70, v.length * 97 + 3)}`));
  }
  return id;
}

const hex = (c: string) => c.replace('#', '').toLowerCase();
/** Mengt een kleur met wit (voor de lichte ondergrond van patronen). */
export function tint(c: string, amount: number) {
  const n = parseInt(hex(c), 16);
  const r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  const m = (v: number) => Math.round(v + (255 - v) * amount);
  return '#' + [m(r), m(g), m(b)].map(v => v.toString(16).padStart(2, '0')).join('');
}
function isLight(c: string) {
  const n = parseInt(hex(c), 16);
  return (((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114) > 200;
}

function patternId(p: string, c: string) {
  const id = `tk-pat-${p}-${hex(c)}`;
  const light = isLight(c);
  const bg = light ? tint(c, 0) : tint(c, 0.78);
  const fg = light ? '#ffffff' : c;
  const bgFill = light ? c : bg;
  let inner = '';
  let size = 80;
  switch (p) {
    case 'stippen':
      inner = `<circle cx="20" cy="20" r="11" fill="${fg}"/><circle cx="60" cy="60" r="11" fill="${fg}"/>`; break;
    case 'strepen':
      size = 60; inner = `<path d="M-15 15L15 -15M-15 75L75 -15M45 75L75 45" stroke="${fg}" stroke-width="17" stroke-linecap="square"/>`; break;
    case 'hartjes': {
      const h = (x: number, y: number) => `<path transform="translate(${x} ${y})" d="M0 6C-3 -4 -16 -4 -16 6C-16 14 -6 19 0 25C6 19 16 14 16 6C16 -4 3 -4 0 6Z" fill="${fg}"/>`;
      size = 90; inner = h(22, 18) + h(67, 63); break;
    }
    case 'sterren': {
      const st = (x: number, y: number, r: number) => {
        let d = '';
        for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5; const rr = i % 2 ? r * 0.45 : r; d += (i ? 'L' : 'M') + (x + Math.cos(a) * rr).toFixed(1) + ' ' + (y + Math.sin(a) * rr).toFixed(1); }
        return `<path d="${d}Z" fill="${fg}" stroke="${fg}" stroke-width="3" stroke-linejoin="round"/>`;
      };
      size = 90; inner = st(22, 24, 17) + st(67, 68, 17); break;
    }
  }
  add(id, `<pattern id="${id}" patternUnits="userSpaceOnUse" width="${size}" height="${size}"><rect width="${size}" height="${size}" fill="${bgFill}"/>${inner}</pattern>`);
  return id;
}

/** Geeft de SVG-vulwaarde voor een verf (en maakt de nodige defs aan). */
export function paintValue(p: Paint | { k: 'gum' } | undefined, forStroke = false): string {
  if (!p) return '#ffffff';
  switch (p.k) {
    case 'gum': return '#ffffff';
    case 'kleur': return p.c;
    case 'glitter': return `url(#${glitterId(p.v)})`;
    case 'regenboog':
      if (forStroke) { add('tk-rb-page', `<linearGradient id="tk-rb-page" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="1000" y2="1000">${rainbowStops()}</linearGradient>`); return 'url(#tk-rb-page)'; }
      add('tk-rb', `<linearGradient id="tk-rb" x1="0" y1="0" x2="1" y2="0.35">${rainbowStops()}</linearGradient>`);
      return 'url(#tk-rb)';
    case 'patroon': return `url(#${patternId(p.p, p.c)})`;
  }
}

/** Alle defs als tekst (voor het opslaan als afbeelding). */
export function defsMarkup() { return defs().innerHTML; }
export const samePaint = (a?: Paint, b?: Paint) => JSON.stringify(a ?? null) === JSON.stringify(b ?? null);
