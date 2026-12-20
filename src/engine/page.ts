// PageView: zet een kleurplaat-SVG om in een kleurbare, animeerbare tekening.
import type { PageState, Paint, RegionState, Stroke, StickerState } from './types';
import { stickerById } from './stickers';
import { paintValue } from './paint';

const NS = 'http://www.w3.org/2000/svg';
let instance = 0;

export interface Part {
  name: string;
  el: SVGGElement;
  pivot: [number, number];
  parent: Part | null;
  baseTransform: string;
  /** lokale matrix [a,b,c,d,e,f] die de animator invult */
  local: number[];
  world: number[];
}
export interface Region {
  id: string;
  path: SVGPathElement;
  wrap: SVGGElement;
  paintLayer: SVGGElement;
  part: Part | null;
  d: string;
  path2d: Path2D;
  order: number;
}

export const IDENTITY = [1, 0, 0, 1, 0, 0];
export function mul(m: number[], n: number[]): number[] {
  return [
    m[0] * n[0] + m[2] * n[1], m[1] * n[0] + m[3] * n[1],
    m[0] * n[2] + m[2] * n[3], m[1] * n[2] + m[3] * n[3],
    m[0] * n[4] + m[2] * n[5] + m[4], m[1] * n[4] + m[3] * n[5] + m[5]
  ];
}
export const apply = (m: number[], x: number, y: number): [number, number] => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]];

export class PageView {
  readonly svg: SVGSVGElement;
  readonly regions = new Map<string, Region>();
  readonly parts = new Map<string, Part>();
  readonly regionList: Region[] = [];
  readonly prefix: string;
  /** Laag bovenop de tekening met geplakte stickers. */
  readonly stickerLayer: SVGGElement;
  state: PageState = { r: {} };

  constructor(svgText: string, opts: { thumb?: boolean } = {}) {
    this.prefix = 'tk' + (++instance);
    const doc = new DOMParser().parseFromString(svgText, 'image/svg+xml');
    const src = doc.documentElement as unknown as SVGSVGElement;
    this.svg = document.importNode(src, true) as SVGSVGElement;
    this.svg.removeAttribute('width');
    this.svg.removeAttribute('height');
    this.svg.setAttribute('viewBox', '0 0 1000 1000');
    this.svg.classList.add('kleurplaat');
    if (opts.thumb) this.svg.classList.add('mini');

    // 'figuur'-deel: als het ontbreekt, wordt alles erin verpakt.
    if (!this.svg.querySelector('[data-part="figuur"]')) {
      const g = document.createElementNS(NS, 'g');
      g.setAttribute('data-part', 'figuur');
      g.setAttribute('data-pivot', '500 500');
      while (this.svg.firstChild) g.appendChild(this.svg.firstChild);
      this.svg.appendChild(g);
    }
    const defs = document.createElementNS(NS, 'defs');
    this.svg.insertBefore(defs, this.svg.firstChild);

    // delen
    this.svg.querySelectorAll<SVGGElement>('[data-part]').forEach(el => {
      const name = el.dataset.part!;
      const pv = (el.dataset.pivot ?? '500 500').trim().split(/[\s,]+/).map(Number);
      const parentEl = el.parentElement?.closest<SVGGElement>('[data-part]') ?? null;
      this.parts.set(name, {
        name, el, pivot: [pv[0] || 0, pv[1] || 0],
        parent: parentEl ? this.parts.get(parentEl.dataset.part!) ?? null : null,
        baseTransform: el.getAttribute('transform') ?? '',
        local: IDENTITY.slice(), world: IDENTITY.slice()
      });
    });

    // lijnen en inkt reageren niet op tikken
    this.svg.querySelectorAll('.line, .lines, .ink').forEach(el => el.setAttribute('pointer-events', 'none'));

    // vlakken
    let order = 0;
    this.svg.querySelectorAll<SVGPathElement>('.region').forEach(path => {
      const id = path.getAttribute('id') || `vlak-${order}`;
      path.removeAttribute('id');
      path.dataset.region = id;
      const d = path.getAttribute('d') ?? '';
      const wrap = document.createElementNS(NS, 'g') as SVGGElement;
      const tf = path.getAttribute('transform');
      if (tf) { wrap.setAttribute('transform', tf); path.removeAttribute('transform'); }
      path.parentNode!.insertBefore(wrap, path);
      wrap.appendChild(path);
      path.setAttribute('fill', '#ffffff');
      path.setAttribute('fill-rule', 'evenodd');
      const clipId = `${this.prefix}-c-${order}`;
      const clip = document.createElementNS(NS, 'clipPath');
      clip.setAttribute('id', clipId);
      const cp = document.createElementNS(NS, 'path');
      cp.setAttribute('d', d);
      cp.setAttribute('clip-rule', 'evenodd');
      clip.appendChild(cp);
      defs.appendChild(clip);
      const paintLayer = document.createElementNS(NS, 'g') as SVGGElement;
      paintLayer.setAttribute('clip-path', `url(#${clipId})`);
      paintLayer.setAttribute('pointer-events', 'none');
      wrap.appendChild(paintLayer);
      const partEl = path.closest<SVGGElement>('[data-part]');
      const r: Region = {
        id, path, wrap, paintLayer, d, path2d: new Path2D(d), order: order++,
        part: partEl ? this.parts.get(partEl.dataset.part!) ?? null : null
      };
      this.regions.set(id, r);
      this.regionList.push(r);
    });
    this.stickerLayer = document.createElementNS(NS, 'g') as SVGGElement;
    this.stickerLayer.setAttribute('class', 'stickers');
    this.svg.appendChild(this.stickerLayer);
  }

  renderStickers() {
    this.stickerLayer.replaceChildren(...(this.state.st ?? []).map((st, i) => stickerEl(st, i)));
  }

  setState(s: PageState) {
    this.state = s;
    for (const r of this.regionList) this.renderRegion(r.id);
    this.renderStickers();
  }

  regionState(id: string): RegionState { return this.state.r[id] ?? {}; }

  renderRegion(id: string) {
    const r = this.regions.get(id);
    if (!r) return;
    const st = this.state.r[id] ?? {};
    r.path.setAttribute('fill', paintValue(st.f));
    r.paintLayer.replaceChildren();
    for (const s of st.s ?? []) r.paintLayer.appendChild(strokeEl(s));
  }

  /** Vindt het vlak onder een schermpunt. */
  regionFromTarget(t: EventTarget | null): Region | null {
    const el = (t as Element | null)?.closest?.('.region') as SVGPathElement | null;
    if (!el || !this.svg.contains(el)) return null;
    return this.regions.get(el.dataset.region!) ?? null;
  }

  /** Schermcoördinaten → tekeningcoördinaten (0..1000). */
  toPage(clientX: number, clientY: number): [number, number] {
    const m = this.svg.getScreenCTM();
    if (!m) return [0, 0];
    const p = new DOMPoint(clientX, clientY).matrixTransform(m.inverse());
    return [p.x, p.y];
  }

  /** Zet de animatie-transformaties van alle delen. */
  applyTransforms() {
    for (const p of this.parts.values()) {
      const l = p.local;
      const isId = l[0] === 1 && l[1] === 0 && l[2] === 0 && l[3] === 1 && l[4] === 0 && l[5] === 0;
      const m = `matrix(${l.map(v => +v.toFixed(4)).join(' ')})`;
      p.el.setAttribute('transform', isId ? p.baseTransform : (p.baseTransform ? p.baseTransform + ' ' : '') + m);
      p.world = p.parent ? mul(p.parent.world, l) : l;
    }
  }
  resetTransforms() {
    for (const p of this.parts.values()) { p.local = IDENTITY.slice(); p.world = IDENTITY.slice(); }
    this.applyTransforms();
  }
  worldOf(part: Part | null | undefined) { return part ? part.world : IDENTITY; }
}

export function stickerEl(st: StickerState, i: number): SVGGElement {
  const g = document.createElementNS(NS, 'g') as SVGGElement;
  g.setAttribute('class', 'sticker');
  g.dataset.i = String(i);
  g.setAttribute('transform', `translate(${st.x} ${st.y}) rotate(${st.r}) scale(${st.sc})`);
  const def = stickerById.get(st.s);
  // binnenste groep: voor het wiebelen tijdens het tot leven komen
  g.innerHTML = `<g class="sticker-in" style="--d:${(i * 0.37) % 1.3}s"><g transform="translate(-50 -50)">${def ? def.svg(def.kleur) : ''}</g></g>`;
  return g;
}

export function strokeEl(s: Stroke): SVGPathElement {
  const p = document.createElementNS(NS, 'path');
  p.setAttribute('d', strokeD(s.pts));
  p.setAttribute('fill', 'none');
  p.setAttribute('stroke', paintValue(s.p, true));
  p.setAttribute('stroke-width', String(s.w));
  p.setAttribute('stroke-linecap', 'round');
  p.setAttribute('stroke-linejoin', 'round');
  return p;
}
export function strokeD(pts: number[]): string {
  if (pts.length < 2) return '';
  if (pts.length === 2) return `M${pts[0]} ${pts[1]}l0.1 0`;
  let d = `M${pts[0]} ${pts[1]}`;
  for (let i = 2; i < pts.length - 2; i += 2) {
    const mx = (pts[i] + pts[i + 2]) / 2, my = (pts[i + 1] + pts[i + 3]) / 2;
    d += `Q${pts[i]} ${pts[i + 1]} ${mx.toFixed(1)} ${my.toFixed(1)}`;
  }
  d += `L${pts[pts.length - 2]} ${pts[pts.length - 1]}`;
  return d;
}

export const emptyState = (): PageState => ({ r: {} });
export const isPainted = (s: PageState) => Object.values(s.r).some(r => r.f || (r.s && r.s.length)) || !!s.st?.length;
export type { Paint };
