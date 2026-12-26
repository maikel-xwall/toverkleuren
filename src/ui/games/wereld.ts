// Shared engine for the "living colouring pages" (levende kleurplaten): a wide world that you slide left/right
// (drag the background, the arrow buttons or a trackpad) with parallax layers. Characters and things can be
// dragged around (lift + shadow + landing) and do something when tapped (animation + balloon + sound/voice).
// A world is data (WereldDef) plus its own extras via hooks (tik, tikDecor, landen, bouw, layout).
import './wereld.css';
import type { Veld } from '../spellen';
import { sound } from '../../audio/sound';
import { fx } from '../../engine/fx';
import type { ParticleType } from '../../engine/types';
import { h, button } from '../dom';
import { icons } from '../icons';

export const rnd = (a: number, b: number) => a + Math.random() * (b - a);
export const kies = <T>(a: readonly T[]) => a[Math.floor(Math.random() * a.length)];

export interface Obj {
  id: string; el: HTMLElement; dob: HTMLElement; anim: HTMLElement; svg: SVGSVGElement;
  x: number; y: number; w: number; h: number; flip: boolean; bezig: boolean; zwemt: boolean;
  tik: number;
}
export interface Decor { el: HTMLElement; svg: SVGSVGElement; x: number; y: number; w: number; h: number }
/** Scenery: fixed things that react to a tap. x = left, y = bottom (units), h = height. */
export interface DecorDef { id: string; x: number; y: number; h: number; z?: number; svg?: string }

export interface WereldDef {
  /** Game id: css prefix, asset folder public/spel/<id>/. */
  id: string;
  /** World width in units (the world is 1000 high). */
  breed: number;
  /** Where feet can stand (y range of the ground / sea floor). */
  grond: [number, number];
  /** Highest point (smallest y) an object can be dragged to. Default 160. */
  ymin?: number;
  /** false: nothing falls by itself (under water, in space). Default true. */
  zwaartekracht?: boolean;
  /** Ids that stay where you drop them although there is gravity (birds). */
  zweeft?: string[];
  /** Ids that sink to the ground although there is no gravity (crab, starfish). */
  zinkt?: string[];
  /** Ids that gently bob up and down all the time. */
  dobber?: string[];
  /** Depth scale by y. Default: 0.8 at the back .. 1.2 at the front of the ground. */
  diepte?: ((y: number) => number) | false;
  hoogte: Record<string, number>;
  /** Living characters (turn when dragged, used for the drag hint, get the "<id>-dier" class). */
  dieren: string[];
  /** Extra ids that turn in the drag direction. */
  draait?: string[];
  /** Ids whose drawing looks to the left (all others look to the right). */
  links?: string[];
  /** Ids that can still be tapped/dragged while busy. */
  altijd?: string[];
  /** Real recorded sound per id (played if the file exists, otherwise the voice says GELUID). */
  echt?: Record<string, string>;
  geluid: Record<string, string>;
  start: [string, number, number][];
  /** Initial mirror per id (called in START order). */
  flip?: (id: string) => boolean;
  decor: DecorDef[];
  /** Main landscape and far layer (svg names) and the far layer width. */
  land: string; verte?: string; verteBreed?: number;
  /** Parallax factors for far layer and sky. Default 0.4 / 0.15. */
  parallax?: [number, number];
  zinnen: { welkom: string; tik: string; sleep: string };
  /** Idle life: id -> css class (or function). Classes in `idleAnim` go on the anim wrapper, others on the svg. */
  idle?: Record<string, string | ((o: Obj) => void)>;
  idleAnim?: string[];
  /** Keep speech balloons and floating things below the header (worlds where things float high). */
  onderKop?: boolean;
  /** Hooks (the world's own extras). bouw runs after the scenery has been made. */
  bouw?(w: Wereld): Promise<void>;
  layout?(w: Wereld): void;
  tik(o: Obj, w: Wereld): void | Promise<void>;
  tikDecor?(id: string, w: Wereld): void | Promise<void>;
  /** Called after a drop (after the generic landing). */
  landen?(o: Obj, w: Wereld): void;
  /** Called when a new object has been made (before it falls; val = it will fall). */
  nieuw?(o: Obj, w: Wereld, val: boolean): void;
}

export interface Wereld {
  v: Veld; def: WereldDef; p: string;
  wereld: HTMLElement; lucht: HTMLElement; verte: HTMLElement; laag: HTMLElement;
  objs: Obj[]; decor: Map<string, Decor>;
  readonly s: number; readonly scroll: number; readonly vw: number;
  diepte(y: number): number;
  zet(o: Obj): void;
  plaats(el: HTMLElement, x: number, yOnder: number, w: number, hh: number): void;
  scherm(x: number, y: number): [number, number];
  spawn(t: ParticleType, x: number, y: number, n: number, sc?: number): void;
  inBeeld(x: number): boolean;
  ballon(o: Obj | null, tekst: string, x?: number, y?: number): void;
  geluid(o: Obj): void;
  zeg(zin: string): void;
  doe(el: Element, cls: string, ms: number): void;
  spetters(x: number, y: number, kleur: string, n?: number): void;
  maak(id: string, x: number, y: number, opts?: { flip?: boolean; val?: number }): Promise<Obj | null>;
  weg(o: Obj): void;
  val(o: Obj, van: number): void;
  aantal(id: string): number;
  ruim(id: string, max: number): void;
  loop(o: Obj, dx: number, ms: number, dy?: number): void;
  kop(o: Obj): number;
  actief(): void;
  haal(n: string): Promise<string>;
  svgVan(tekst: string): SVGSVGElement;
  /** Element in the main layer, made from an svg in the asset folder (not draggable). */
  los(n: string, cls: string, ding?: string): Promise<HTMLElement>;
}

const bronnen = new Map<string, Promise<string>>();
const LEEG = '<svg viewBox="0 0 10 10"></svg>';
export const haalSvg = (map: string, n: string) => {
  const k = map + '/' + n;
  if (!bronnen.has(k)) bronnen.set(k, fetch(`spel/${map}/${n}.svg`).then(r => (r.ok ? r.text() : LEEG)).catch(() => LEEG));
  return bronnen.get(k)!;
};
export const svgVan = (tekst: string) => {
  const d = h('div', { html: tekst });
  const s = d.querySelector('svg') as SVGSVGElement;
  // part pivots become CSS transform-origins (user coordinates, transform-box: view-box)
  s.querySelectorAll<SVGGElement>('[data-pivot]').forEach(g => {
    const [px, py] = (g.dataset.pivot ?? '0 0').split(/\s+/);
    g.style.transformOrigin = `${px}px ${py}px`;
  });
  return s;
};
const verhouding = (s: SVGSVGElement) => { const vb = s.viewBox.baseVal; return vb && vb.height ? vb.width / vb.height : 1; };

export function maakWereld(v: Veld, def: WereldDef): Wereld {
  const p = def.id;
  const BREED = def.breed;
  const [GROND_MIN, GROND_MAX] = def.grond;
  const YMIN = def.ymin ?? 160;
  const ZWAAR = def.zwaartekracht !== false;
  const DIEREN = def.dieren;
  const haal = (n: string) => haalSvg(p, n);
  const links = def.links ?? [];

  v.veld.textContent = '';
  const wereld = h('div', { class: `wereld-wereld ${p}-wereld` });
  const lucht = h('div', { class: `wereld-lucht wereld-laag ${p}-lucht` });
  const verte = h('div', { class: `wereld-verte wereld-laag ${p}-verte` });
  const laag = h('div', { class: `wereld-hoofd wereld-laag ${p}-hoofd` });
  const pijlL = button('rond wereld-pijl wereld-pijl-l', icons.back, () => schuifNaar(scroll - vw * 0.7), { label: 'Naar links', sound: 'tik' });
  const pijlR = button('rond wereld-pijl wereld-pijl-r', icons.back, () => schuifNaar(scroll + vw * 0.7), { label: 'Naar rechts', sound: 'tik' });
  wereld.append(lucht, verte, laag, pijlL, pijlR);
  v.veld.append(wereld);

  /* ---------- layout ---------- */
  let s = 1, vw = 1, vhh = 1, top = 0, scroll = 0, maxScroll = 0;
  const objs: Obj[] = [];
  const decor = new Map<string, Decor>();
  let landEl: HTMLElement | null = null, verteEl: HTMLElement | null = null;
  const [PV, PL] = def.parallax ?? [0.4, 0.15];

  const diepte = def.diepte === false ? () => 1 : def.diepte ?? ((y: number) => 0.8 + 0.4 * (Math.min(GROND_MAX, Math.max(GROND_MIN, y)) - GROND_MIN) / (GROND_MAX - GROND_MIN));
  const zet = (o: Obj) => {
    const d = diepte(o.y);
    o.el.style.transform = `translate3d(${(o.x - o.w / 2) * s}px, ${(o.y - o.h) * s}px, 0) scale(${d})`;
    o.el.style.zIndex = String(10 + Math.round(o.y));
    const spiegel = links.includes(o.id) ? !o.flip : o.flip;
    o.svg.style.transform = spiegel ? 'scaleX(-1)' : '';
    o.el.style.setProperty('--r', o.flip ? '-1' : '1');
  };
  const maat = (o: Obj) => { o.el.style.width = `${o.w * s}px`; o.el.style.height = `${o.h * s}px`; };
  const plaats = (el: HTMLElement, x: number, yOnder: number, w: number, hh: number) => {
    el.style.left = `${x * s}px`; el.style.top = `${(yOnder - hh) * s}px`; el.style.width = `${w * s}px`; el.style.height = `${hh * s}px`;
  };

  function layout() {
    const r = wereld.getBoundingClientRect();
    vw = r.width || innerWidth; vhh = r.height || innerHeight;
    s = Math.min(vhh / (vhh > 600 ? 1000 : 900), vw / (vw < vhh ? 560 : 650));
    top = vhh - 1000 * s;
    maxScroll = Math.max(0, BREED * s - vw);
    for (const l of [lucht, verte, laag]) { l.style.top = `${top}px`; l.style.height = `${1000 * s}px`; }
    laag.style.width = `${BREED * s}px`;
    if (landEl) { landEl.style.width = `${BREED * s}px`; landEl.style.height = `${1000 * s}px`; }
    if (verteEl) { verteEl.style.width = `${(def.verteBreed ?? 4200) * s}px`; verteEl.style.height = `${1000 * s}px`; }
    for (const [, d] of decor) plaats(d.el, d.x, d.y, d.w, d.h);
    def.layout?.(w);
    for (const o of objs) { if (def.onderKop) o.y = Math.max(o.y, hoogst(o)); maat(o); zet(o); }
    zetScroll(scroll);
  }
  function zetScroll(x: number) {
    scroll = Math.max(0, Math.min(maxScroll, x));
    laag.style.transform = `translate3d(${-scroll}px,0,0)`;
    verte.style.transform = `translate3d(${-scroll * PV}px,0,0)`;
    lucht.style.transform = `translate3d(${-scroll * PL}px,0,0)`;
    pijlL.classList.toggle('wereld-uit', scroll < 4);
    pijlR.classList.toggle('wereld-uit', scroll > maxScroll - 4);
  }
  // world units -> screen coordinates (for fx)
  const scherm = (x: number, y: number): [number, number] => {
    const r = wereld.getBoundingClientRect();
    return [r.left + x * s - scroll, r.top + top + y * s];
  };
  const wereldPunt = (cx: number, cy: number): [number, number] => {
    const r = wereld.getBoundingClientRect();
    return [(cx - r.left + scroll) / s, (cy - r.top - top) / s];
  };
  const spawn = (t: ParticleType, x: number, y: number, n: number, sc = 0.7) => { const [a, b] = scherm(x, y); fx.spawn(t, a, b, n, sc); };
  const inBeeld = (x: number) => x * s > scroll - 100 && x * s < scroll + vw + 100;

  /* ---------- one animation loop (only runs while needed) ---------- */
  let vel = 0;                   // px per frame (inertia)
  let doel: number | null = null; // smooth arrow target
  let rand = 0;                  // auto-scroll while dragging near the edge
  let lusAan = false;
  const lus = () => {
    if (v.weg) { lusAan = false; return; }
    let bezig = false;
    if (sleep && rand) {
      zetScroll(scroll + rand);
      if (sleep.obj && sleep.laatste) volg(sleep.laatste[0], sleep.laatste[1]);
      bezig = true;
    } else if (doel !== null) {
      const d = doel - scroll;
      if (Math.abs(d) < 1) { zetScroll(doel); doel = null; } else { zetScroll(scroll + d * 0.14); bezig = true; }
    } else if (Math.abs(vel) > 0.3) {
      zetScroll(scroll + vel); vel *= 0.93;
      if (scroll <= 0 || scroll >= maxScroll) vel = 0;
      bezig = true;
    } else vel = 0;
    if (bezig) requestAnimationFrame(lus); else lusAan = false;
  };
  const startLus = () => { if (!lusAan) { lusAan = true; requestAnimationFrame(lus); } };
  function schuifNaar(x: number) { vel = 0; doel = Math.max(0, Math.min(maxScroll, x)); startLus(); actief(); }

  /* ---------- idle hint ---------- */
  let laatst = Date.now(), sleepGezegd = false;
  const actief = () => { laatst = Date.now(); };

  /* ---------- speech balloon + sounds ---------- */
  const ballon = (o: Obj | null, tekst: string, x?: number, y?: number) => {
    const bx = o ? o.x : x!, by = o ? o.y - o.h * diepte(o.y) - 10 : y!;
    const b = h('div', { class: 'wereld-ballon' }, tekst);
    b.style.left = `${bx * s}px`; b.style.top = `${(def.onderKop ? Math.max(by, (130 - top) / s) : by) * s}px`;
    laag.append(b);
    setTimeout(() => b.remove(), 1700);
  };
  /** Character sound: the real recording if it exists, otherwise the voice says it. Always a small balloon. */
  const geluid = (o: Obj) => {
    const zin = def.geluid[o.id];
    if (!zin) return;
    ballon(o, zin);
    const echt = def.echt?.[o.id] ?? `dier-${o.id}`;
    if (sound.heeft(echt)) sound.play(echt); else void v.zeg(zin);
  };
  const zeg = (zin: string) => { void v.zeg(zin); };

  /** Short CSS animation class on an element (restarts if already running). */
  const doe = (el: Element, cls: string, ms: number) => {
    el.classList.remove(cls); void (el as HTMLElement).getBoundingClientRect(); el.classList.add(cls);
    setTimeout(() => el.classList.remove(cls), ms);
  };
  const spetters = (x: number, y: number, kleur: string, n = 7) => {
    for (let i = 0; i < n; i++) {
      const d = h('div', { class: 'wereld-spat' });
      d.style.left = `${x * s}px`; d.style.top = `${y * s}px`; d.style.background = kleur;
      d.style.setProperty('--dx', `${rnd(-90, 90) * s}px`); d.style.setProperty('--dy', `${rnd(-140, -60) * s}px`);
      d.style.width = d.style.height = `${rnd(14, 26) * s}px`;
      laag.append(d);
      setTimeout(() => d.remove(), 750);
    }
  };

  /* ---------- objects ---------- */
  async function maak(id: string, x: number, y: number, opts: { flip?: boolean; val?: number } = {}) {
    const tekst = await haal(id);
    if (v.weg) return null;
    const svg = svgVan(tekst);
    svg.classList.add('wereld-svg');
    const hh = def.hoogte[id] ?? 200, w = hh * verhouding(svg);
    const anim = h('div', { class: 'wereld-anim' });
    anim.append(svg);
    const dob = h('div', { class: 'wereld-dob' }, anim);
    if (def.dobber?.includes(id)) { dob.classList.add('wereld-dobber'); dob.style.animationDelay = `${-rnd(0, 4).toFixed(2)}s`; }
    const el = h('div', { class: `wereld-obj ${p}-${id}${DIEREN.includes(id) ? ` ${p}-dier` : ''}` }, dob);
    const o: Obj = { id, el, dob, anim, svg, x, y, w, h: hh, flip: opts.flip ?? false, bezig: false, zwemt: false, tik: 0 };
    objs.push(o);
    laag.append(el);
    maat(o); zet(o);
    def.nieuw?.(o, w2, opts.val !== undefined);
    if (opts.val !== undefined) val(o, opts.val);
    return o;
  }
  const weg = (o: Obj) => { const i = objs.indexOf(o); if (i >= 0) objs.splice(i, 1); o.el.remove(); };
  /** Fall from height `van` (units) to o.y with a little bounce. */
  function val(o: Obj, van: number, traag = 1) {
    zet(o);
    const d = diepte(o.y);
    const eind = o.el.style.transform;
    const start = `translate3d(${(o.x - o.w / 2) * s}px, ${(van - o.h) * s}px, 0) scale(${d})`;
    const ms = Math.min(700, 220 + Math.abs(o.y - van) * 0.9) * traag;
    const a = o.el.animate([{ transform: start, easing: traag > 1 ? 'ease-in-out' : 'cubic-bezier(.45,0,1,1)' }, { transform: eind }], { duration: ms });
    a.onfinish = () => { doe(o.anim, 'wereld-plof', 420); };
  }
  const aantal = (id: string) => objs.filter(o => o.id === id).length;
  const ruim = (id: string, max: number) => { const lijst = objs.filter(o => o.id === id); while (lijst.length >= max) weg(lijst.shift()!); };
  const kop = (o: Obj) => o.y - o.h * diepte(o.y);
  /** Highest allowed y for an object (floating things keep their head below the header). */
  const hoogst = (o: Obj) => def.onderKop && (!ZWAAR || def.zweeft?.includes(o.id)) ? Math.max(YMIN, (80 - top) / s + o.h * diepte(o.y) * 0.9) : YMIN;

  /** Move an object over `dx` (and `dy`) units (gallop/drive/swim), turning round at the edges. */
  function loop(o: Obj, dx: number, ms: number, dy = 0) {
    let nx = o.x + dx;
    if (nx < 120 || nx > BREED - 120) { o.flip = !o.flip; nx = o.x - dx; }
    const van = o.el.style.transform;
    o.x = nx;
    if (dy) o.y = Math.max(hoogst(o), Math.min(GROND_MAX, o.y + dy));
    zet(o);
    o.bezig = true;
    const a = o.el.animate([{ transform: van }, { transform: o.el.style.transform }], { duration: ms, easing: 'ease-in-out' });
    a.onfinish = () => { o.bezig = false; def.landen?.(o, w2); };
  }

  /* ---------- dragging & sliding ---------- */
  type Sleep = { id: number; obj: Obj | null; decor: string | null; x0: number; y0: number; dx: number; dy: number; t0: number; gesleept: boolean; laatste: [number, number] | null; hist: [number, number][]; scroll0: number };
  let sleep: Sleep | null = null;
  const draait = [...DIEREN, ...(def.draait ?? [])];
  const altijd = def.altijd ?? [];
  function volg(cx: number, cy: number) {
    const o = sleep!.obj!;
    const [wx, wy] = wereldPunt(cx, cy);
    const nx = Math.max(60, Math.min(BREED - 60, wx - sleep!.dx));
    if (draait.includes(o.id)) { if (nx - o.x > 3) o.flip = false; else if (o.x - nx > 3) o.flip = true; }
    o.x = nx;
    o.y = Math.max(hoogst(o), Math.min(GROND_MAX, wy - sleep!.dy));
    zet(o);
    o.el.style.zIndex = '5000';
  }
  wereld.addEventListener('pointerdown', e => {
    if (sleep || (e.target as Element).closest('.wereld-pijl')) return;
    sound.unlock();
    actief();
    vel = 0; doel = null;
    const t = e.target as Element;
    const oel = t.closest('.wereld-obj');
    const obj = oel ? objs.find(o => o.el === oel) ?? null : null;
    const dec = (t.closest('[data-ding]') as HTMLElement | null)?.dataset.ding ?? null;
    const [wx, wy] = wereldPunt(e.clientX, e.clientY);
    sleep = { id: e.pointerId, obj, decor: dec, x0: e.clientX, y0: e.clientY, dx: obj ? wx - obj.x : 0, dy: obj ? wy - obj.y : 0, t0: Date.now(), gesleept: false, laatste: null, hist: [[e.clientX, performance.now()]], scroll0: scroll };
    try { wereld.setPointerCapture(e.pointerId); } catch { /* ok */ }
    e.preventDefault();
  });
  wereld.addEventListener('pointermove', e => {
    if (!sleep || e.pointerId !== sleep.id) return;
    const mx = e.clientX - sleep.x0, my = e.clientY - sleep.y0;
    if (!sleep.gesleept && Math.hypot(mx, my) > 10) {
      if (sleep.obj?.bezig && !altijd.includes(sleep.obj.id)) sleep.obj = null;
      sleep.gesleept = true;
      if (sleep.obj) {
        sleep.obj.el.getAnimations().forEach(a => a.cancel());
        sleep.obj.el.classList.add('wereld-til');
        sound.play('hou');
      }
    }
    if (!sleep.gesleept) return;
    actief();
    if (sleep.obj) {
      sleep.laatste = [e.clientX, e.clientY];
      volg(e.clientX, e.clientY);
      const r = wereld.getBoundingClientRect(), rnd2 = 80;
      const lx = e.clientX - r.left;
      rand = lx < rnd2 ? -Math.ceil((rnd2 - lx) / 6) : lx > r.width - rnd2 ? Math.ceil((lx - (r.width - rnd2)) / 6) : 0;
      if (rand) startLus();
    } else {
      zetScroll(sleep.scroll0 - mx);
      const nu = performance.now();
      sleep.hist.push([e.clientX, nu]);
      while (sleep.hist.length > 2 && nu - sleep.hist[0][1] > 100) sleep.hist.shift();
    }
  });
  const losLaten = (e: PointerEvent) => {
    if (!sleep || e.pointerId !== sleep.id) return;
    const sl = sleep; sleep = null; rand = 0;
    if (!sl.gesleept) {
      if (sl.obj) void tik(sl.obj);
      else if (sl.decor) { actief(); void def.tikDecor?.(sl.decor, w2); }
      return;
    }
    if (sl.obj) {
      const o = sl.obj;
      o.el.classList.remove('wereld-til');
      landen(o);
    } else {
      const [a, b] = [sl.hist[0], sl.hist[sl.hist.length - 1]];
      const dt = b[1] - a[1];
      vel = dt > 0 && performance.now() - b[1] < 80 ? -(b[0] - a[0]) / dt * 16 : 0;
      vel = Math.max(-60, Math.min(60, vel));
      startLus();
    }
  };
  wereld.addEventListener('pointerup', losLaten);
  wereld.addEventListener('pointercancel', losLaten);
  wereld.addEventListener('wheel', e => {
    const d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    if (!d) return;
    e.preventDefault();
    vel = 0; doel = null;
    zetScroll(scroll + d);
    actief();
  }, { passive: false });

  function tik(o: Obj) {
    actief();
    if (o.bezig && !altijd.includes(o.id)) return;
    return def.tik(o, w2);
  }

  function landen(o: Obj) {
    const van = o.y;
    const zinkt = def.zinkt?.includes(o.id);
    const blijft = ZWAAR ? def.zweeft?.includes(o.id) : !zinkt;
    if (!blijft && o.y < GROND_MIN) o.y = rnd(GROND_MIN + 10, GROND_MIN + 60);
    zet(o);
    if (van < o.y - 4) val(o, van, ZWAAR ? 1 : 2.4); else doe(o.anim, 'wereld-plof', 420);
    sound.play(ZWAAR ? 'plop' : 'bubbels');
    def.landen?.(o, w2);
  }

  /* ---------- build the world ---------- */
  async function bouw() {
    const [land, vert] = await Promise.all([haal(def.land), def.verte ? haal(def.verte) : Promise.resolve('')]);
    if (v.weg) return;
    landEl = h('div', { class: 'wereld-land', html: land });
    laag.append(landEl);
    if (def.verte) { verteEl = h('div', { class: 'wereld-verte-in', html: vert }); verte.append(verteEl); }
    // scenery
    const svgs = await Promise.all(def.decor.map(d => haal(d.svg ?? d.id)));
    if (v.weg) return;
    def.decor.forEach((d, i) => {
      const svg = svgVan(svgs[i]);
      const el = h('div', { class: `wereld-decor ${p}-d-${d.id}`, 'data-ding': d.id });
      el.style.zIndex = String(d.z ?? 1);
      el.append(svg);
      laag.append(el);
      decor.set(d.id, { el, svg, x: d.x, y: d.y, w: d.h * verhouding(svg), h: d.h });
    });
    if (def.bouw) await def.bouw(w2);
    if (v.weg) return;
    layout();
    await Promise.all(def.start.map(([id, x, y]) => maak(id, x, y, { flip: def.flip ? def.flip(id) : Math.random() < 0.3 })));
    if (v.weg) return;
    layout();
    wereld.classList.add('wereld-klaar');
  }

  /* ---------- a little life: now and then a character does something by itself ---------- */
  const IDLE = def.idle ?? {};
  const idleAnim = def.idleAnim ?? [];
  const leven = () => {
    if (v.weg) return;
    if (!sleep && !document.hidden) {
      const kandidaten = objs.filter(o => IDLE[o.id] && !o.bezig && inBeeld(o.x));
      if (kandidaten.length) {
        const o = kies(kandidaten), c = IDLE[o.id]!;
        if (typeof c === 'function') c(o);
        else doe(idleAnim.includes(c) ? o.anim : o.svg, c, 1600);
      }
      if (!sleepGezegd && Date.now() - laatst > 20000) {
        sleepGezegd = true;
        const o = objs.find(o => DIEREN.includes(o.id) && inBeeld(o.x));
        if (o) doe(o.anim, 'wereld-wenk', 2400);
        zeg(def.zinnen.sleep);
      }
    }
    setTimeout(leven, rnd(2200, 3800));
  };

  const los = async (n: string, cls: string, ding?: string) => {
    const el = h('div', { class: `wereld-decor ${cls}`, html: await haal(n) });
    if (ding) el.dataset.ding = ding;
    const s2 = el.querySelector('svg'); if (s2) s2.querySelectorAll<SVGGElement>('[data-pivot]').forEach(g => { const [px, py] = (g.dataset.pivot ?? '0 0').split(/\s+/); g.style.transformOrigin = `${px}px ${py}px`; });
    return el;
  };

  const w2: Wereld = {
    v, def, p, wereld, lucht, verte, laag, objs, decor,
    get s() { return s; }, get scroll() { return scroll; }, get vw() { return vw; },
    diepte, zet, plaats, scherm, spawn, inBeeld, ballon, geluid, zeg, doe, spetters, maak, weg,
    val: (o, van) => val(o, van), aantal, ruim, loop, kop, actief, haal, svgVan, los
  };
  const w = w2;

  const opResize = () => { if (v.weg) { removeEventListener('resize', opResize); return; } const c = (scroll + vw / 2) / s; layout(); zetScroll(c * s - vw / 2); };
  addEventListener('resize', opResize);
  v.opdracht = () => zeg(def.zinnen.tik);
  layout();
  void bouw().then(() => {
    if (v.weg) return;
    zeg(def.zinnen.welkom);
    actief();
    setTimeout(leven, 3000);
  });
  return w2;
}
