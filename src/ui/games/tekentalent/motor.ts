// Small canvas engine that offers the part of the Construct scripting API that tekenen.js needs,
// so the same game logic runs on the X-Wall (Construct) and here. World = 1920 × 1080.
// On a phone held upright the picture is turned a quarter, so it always fills the screen.
import DrawGame from './tekenen.js';

export const BASIS = 'spel/tekentalent/';
const B = 1920, H = 1080;
type Rgb = [number, number, number];
type Frame = [number, number, number, number];
interface Ruw { t: string; x: number; y: number; w: number; h: number; ox: number; oy: number; c: number[]; g?: number; a?: string; f?: number; iv?: Record<string, string | number>; tx?: string; pt?: number; fc?: Rgb }
export interface SpelData { layouts: Record<string, { n: string; v: boolean; i: Ruw[] }[]>; types: Record<string, Record<string, (Frame | null)[]>> }
export interface Laag { name: string; isVisible: boolean; cssPxToLayer(x: number, y: number): [number, number] }
interface Haken { geluid(naam: string): void; klok(): void; weg(): void; gewonnen(): Promise<void> }

const TEGELS = new Set(['sTiledWint', 'sProgress', 'FX_progress']);
const uit = (t: number) => Math.sqrt(1 - (t - 1) ** 2);

class Ding {
  x = 0; y = 0; width = 100; height = 100; angle = 0; opacity = 1; isVisible = true;
  originX = 0.5; originY = 0.5; colorRgb: Rgb = [1, 1, 1]; schuif = 0; schuifY = 0;
  instVars: Record<string, string | number>;
  text = ''; sizePt = 20; fontColor: Rgb = [1, 1, 1]; fontFace = ''; horizontalAlign = ''; verticalAlign = '';
  private anim = ''; private frame = 0; private verf: HTMLCanvasElement | null = null; private verfSleutel = '';
  constructor(private m: Motor, readonly type: string, public laag: string, r?: Ruw) {
    this.instVars = { ...(r?.iv ?? (type === 'Text' ? { type: '', types: '', title_level: 0 } : type === 'sKaart' ? { rol: '', nr: 0 } : {})) };
    const an = m.data.types[type];
    this.anim = r?.a ?? (an ? Object.keys(an)[0] : ''); this.frame = r?.f ?? 0;
    const f = this.info();
    if (r) {
      this.x = r.x; this.y = r.y; this.width = r.w; this.height = r.h; this.angle = r.g ?? 0; this.originX = r.ox; this.originY = r.oy;
      this.colorRgb = [r.c[0], r.c[1], r.c[2]]; this.opacity = r.c[3];
      if (r.tx !== undefined) { this.text = r.tx; this.sizePt = r.pt!; this.fontColor = r.fc!; }
    } else if (f) { [this.width, this.height, this.originX, this.originY] = f; }
  }
  private info() { const l = this.m.data.types[this.type]?.[this.anim]; return l && (l[this.frame] ?? l.find(Boolean)); }
  get animationName() { return this.anim; }
  get animationFrame() { return this.frame; }
  set animationFrame(n: number) { this.frame = Math.max(0, Math.min(n, (this.m.data.types[this.type]?.[this.anim]?.length ?? 1) - 1)); }
  setAnimation(naam: string) {
    const k = Object.keys(this.m.data.types[this.type] ?? {}).find(q => q.toLowerCase() === naam.toLowerCase());
    if (k !== undefined) { this.anim = k; this.frame = 0; }
  }
  destroy() { this.m.lijst = this.m.lijst.filter(i => i !== this); }
  moveToTop() { this.m.lijst = this.m.lijst.filter(i => i !== this).concat(this); }
  moveToLayer(l: Laag) { this.laag = l.name; this.moveToTop(); }
  containsPoint(x: number, y: number) { const r = this.getBoundingBox(); return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom; }
  getBoundingBox() {
    const w = Math.abs(this.width), om = Math.cos(this.angle) < 0 ? -1 : 1;
    const mx = this.x + (0.5 - this.originX) * w * om, my = this.y + (0.5 - this.originY) * this.height * om;
    return { left: mx - w / 2, right: mx + w / 2, top: my - this.height / 2, bottom: my + this.height / 2 };
  }
  sleutel() { return this.type === 'SVGPicture' ? 'xwall' : TEGELS.has(this.type) || this.type === 'sColors' ? this.type : `${this.type}-${this.anim}-${this.frame}`.replace(/ /g, '_'); }

  teken(c: CanvasRenderingContext2D) {
    if (!this.isVisible || this.opacity <= 0 || this.type === 'DrawingCanvas') return;
    c.save();
    c.globalAlpha = Math.min(1, this.opacity);
    c.translate(this.x, this.y);
    if (this.angle) c.rotate(this.angle);
    if (this.type === 'Text') this.schrijf(c);
    else {
      const img = this.m.beeld(this.sleutel());
      const w = Math.abs(this.width), h = Math.abs(this.height);
      if (img && w >= 0.5 && h >= 0.5) {
        if (this.width < 0) c.scale(-1, 1);
        const bron = this.kleur(img);
        const x = -this.originX * w, y = -this.originY * h;
        if (TEGELS.has(this.type)) {
          const p = c.createPattern(bron, 'repeat')!;
          const bw = img.naturalWidth, bh = img.naturalHeight;
          p.setTransform(new DOMMatrix().translate(x + this.schuif % bw, y + this.schuifY % bh));
          c.fillStyle = p; c.fillRect(x, y, w, h);
        } else c.drawImage(bron, x, y, w, h);
      }
    }
    c.restore();
  }
  /** Multiply the picture with colorRgb (kept until the colour changes). */
  private kleur(img: HTMLImageElement): CanvasImageSource {
    const [r, g, b] = this.colorRgb;
    if (this.type === 'SVGPicture' || (r > 0.998 && g > 0.998 && b > 0.998)) return img;
    const k = `${this.sleutel()} ${r.toFixed(3)} ${g.toFixed(3)} ${b.toFixed(3)}`;
    if (k === this.verfSleutel && this.verf) return this.verf;
    const v = this.verf ??= document.createElement('canvas');
    v.width = img.naturalWidth; v.height = img.naturalHeight;
    const c = v.getContext('2d')!;
    c.drawImage(img, 0, 0);
    c.globalCompositeOperation = 'multiply';
    c.fillStyle = `rgb(${r * 255},${g * 255},${b * 255})`; c.fillRect(0, 0, v.width, v.height);
    c.globalCompositeOperation = 'destination-in'; c.drawImage(img, 0, 0);
    this.verfSleutel = k;
    return v;
  }
  private schrijf(c: CanvasRenderingContext2D) {
    if (!this.text) return;
    const px = this.sizePt * 4 / 3;
    c.font = `700 ${px}px TekentalentRubik, sans-serif`;
    c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillStyle = `rgb(${this.fontColor.map(q => q * 255).join(',')})`;
    const regels: string[] = [];
    for (const w of this.text.split(/\s+/)) {
      const l = regels.length - 1;
      if (l >= 0 && c.measureText(regels[l] + ' ' + w).width <= this.width) regels[l] += ' ' + w; else regels.push(w);
    }
    regels.forEach((r, i) => c.fillText(r, 0, (i - (regels.length - 1) / 2) * px * 1.2 + px * 0.05));
  }
}

export class Motor {
  lijst: Ding[] = [];
  dt = 0; gameTime = 0;
  globalVars = { gekozenLevel: '', maskerWaarde: 0 };
  objects: Record<string, { getAllInstances(): Ding[]; createInstance(laag: string, x: number, y: number): Ding }>;
  layout: { name: string; getLayer(n: string): Laag } = { name: '', getLayer: () => { throw new Error('no layout'); } };
  private lagen = new Map<string, Laag>();
  private luister: Record<string, ((e: { clientX: number; clientY: number }) => void)[]> = {};
  private beelden = new Map<string, HTMLImageElement>();
  private maskers = new Map<string, { w: number; h: number; d: Uint8Array }>();
  private plaksel: { k: string; x: number; y: number; w: number; h: number; m: { w: number; h: number; d: Uint8Array } }[] = [];
  private c: CanvasRenderingContext2D;
  private matrix = new DOMMatrix();
  private om = new DOMMatrix();
  private papier = { doel: 0, stand: 0 };      // 0 = open, 1 = closed (paper transition)
  private wachten: { t: number; f: () => void }[] = [];
  private raf = 0; private vorige = 0; private stop = false;
  private laadNr = 0;
  readonly spel: DrawGame;

  constructor(readonly el: HTMLCanvasElement, readonly data: SpelData, private haken: Haken) {
    this.c = el.getContext('2d')!;
    this.objects = new Proxy({}, {
      get: (_, t: string) => ({
        getAllInstances: () => this.lijst.filter(i => i.type === t),
        createInstance: (laag: string, x: number, y: number) => { const d = new Ding(this, t, laag); d.x = x; d.y = y; this.lijst.push(d); return d; }
      })
    }) as Motor['objects'];
    this.spel = new DrawGame(this);
    this.papier.stand = this.papier.doel = 1;
    el.addEventListener('pointerdown', this.raak);
    el.addEventListener('mousedown', this.raak);        // systems that only send mouse events
    addEventListener('resize', this.maat);
    this.maat();
    this.raf = requestAnimationFrame(t => { this.vorige = t; this.lus(t); });
  }
  addEventListener(naam: string, f: () => void) { (this.luister[naam] ??= []).push(f as never); }
  callFunction(naam: string, ...p: (string | number)[]) {
    if (naam === 'maskerOp') this.maskerOp(p[0] as number, p[1] as number);
    else if (naam === 'geluid') this.haken.geluid(p[0] as string);
    else if (naam === 'fade_in') this.papier.doel = 1;
  }
  goToLayout(naam: string) { void this.laad(naam); }
  beeld(k: string): HTMLImageElement | null {
    let i = this.beelden.get(k);
    if (!i) { i = new Image(); i.src = BASIS + (k === 'xwall' ? 'xwall.svg' : `img/${k}.webp`); this.beelden.set(k, i); }
    return i.complete && i.naturalWidth ? i : null;
  }
  private async klaar(k: string) {
    if (this.beeld(k)) return;
    const i = this.beelden.get(k)!;
    try { await i.decode(); } catch { this.beelden.delete(k); }     // offline: try again next time
  }
  private na(t: number, f: () => void) { this.wachten.push({ t, f }); }

  /** Load a screen: first its pictures, then the objects, then open the paper. */
  async laad(naam: string) {
    if (this.stop) return;
    if (naam === 'LO_Menu') { this.haken.weg(); return; }
    const nr = ++this.laadNr, won = naam === 'LO_Kies' && this.spel.gewonnen;
    const L = this.data.layouts[naam];
    this.papier.doel = 1;
    const dingen = L.flatMap(y => y.i.map(r => new Ding(this, r.t, y.n, r)));
    await Promise.all([...new Set(dingen.filter(d => d.type !== 'Text' && d.type !== 'DrawingCanvas').map(d => d.sleutel())), 'papier-0', 'papier-1'].map(k => this.klaar(k)));
    if (this.stop || nr !== this.laadNr) return;
    this.lijst = dingen; this.plaksel = []; this.wachten = [];
    this.lagen = new Map(L.map(y => [y.n, { name: y.n, isVisible: y.v, cssPxToLayer: (a: number, b: number) => { const p = this.om.transformPoint({ x: a, y: b }); return [p.x, p.y] as [number, number]; } }]));
    this.layout = { name: naam, getLayer: n => this.lagen.get(n)! };
    if (naam === 'LO_Kies') {
      this.spel.kiesStart();
      this.spel.gewonnen = false;
      this.papier.doel = 0;
      if (won) await this.haken.gewonnen();
    } else if (naam === 'LO_Countdown') {
      this.spel.aftellen();
      this.papier.doel = 0;
      const t = this.lijst.find(i => i.type === 'sCountdown')!;
      this.na(0.8, () => this.haken.klok());
      this.na(1.7, () => { t.animationFrame = 1; });
      this.na(2.6, () => { t.animationFrame = 2; });
      this.na(3.5, () => { this.papier.doel = 1; });
      this.na(3.9, () => void this.laad(this.globalVars.gekozenLevel));
    } else {
      this.spel.voorbereiden();
      const ms = this.lijst.filter(i => i.type === 'sMask');
      this.plaksel = ms.map(d => ({ k: d.sleutel(), x: d.x - d.width / 2, y: d.y - d.height / 2, w: d.width, h: d.height, m: this.masker(d.sleutel()) }));
      ms.forEach(d => d.destroy());
      this.spel.start();
      this.papier.doel = 0;
    }
  }
  /** The grey value (blue channel) of every pixel tells which area it is. */
  private masker(k: string) {
    let m = this.maskers.get(k);
    if (!m) {
      const i = this.beeld(k);
      if (!i) return { w: 1, h: 1, d: new Uint8Array(1) };
      const v = document.createElement('canvas'); v.width = i.naturalWidth; v.height = i.naturalHeight;
      const c = v.getContext('2d', { willReadFrequently: true })!; c.drawImage(i, 0, 0);
      const p = c.getImageData(0, 0, v.width, v.height).data, d = new Uint8Array(v.width * v.height);
      for (let n = 0; n < d.length; n++) d[n] = Math.round(p[n * 4 + 2] * p[n * 4 + 3] / 255);
      this.maskers.set(k, m = { w: v.width, h: v.height, d });
    }
    return m;
  }
  private maskerOp(x: number, y: number) {
    let b = 0;
    for (const q of this.plaksel) {
      const u = Math.floor((x - q.x) / q.w * q.m.w), w = Math.floor((y - q.y) / q.h * q.m.h);
      if (u >= 0 && w >= 0 && u < q.m.w && w < q.m.h) b = q.m.d[w * q.m.w + u];
    }
    this.globalVars.maskerWaarde = b / 2.55;
  }

  private raak = (e: MouseEvent) => {
    e.preventDefault();
    if (this.papier.doel || this.papier.stand > 0.5) return;
    const r = this.el.getBoundingClientRect(), p = { clientX: e.clientX - r.left, clientY: e.clientY - r.top };
    this.luister[e.type]?.forEach(f => f(p));
  };
  private maat = () => {
    const w = this.el.clientWidth || innerWidth, h = this.el.clientHeight || innerHeight, d = Math.min(2, devicePixelRatio || 1);
    this.el.width = Math.round(w * d); this.el.height = Math.round(h * d);
    const m = new DOMMatrix();
    if (h > w) { const s = Math.min(h / B, w / H); m.translateSelf(w / 2, h / 2).rotateSelf(90).scaleSelf(s).translateSelf(-B / 2, -H / 2); }
    else { const s = Math.min(w / B, h / H); m.translateSelf(w / 2, h / 2).scaleSelf(s).translateSelf(-B / 2, -H / 2); }
    this.matrix = new DOMMatrix().scale(d).multiply(m); this.om = m.inverse();
  };
  private lus(t: number) {
    if (this.stop) return;
    this.dt = Math.min(0.1, (t - this.vorige) / 1000); this.vorige = t; this.gameTime += this.dt;
    for (const q of this.wachten) q.t -= this.dt;
    const nu = this.wachten.filter(q => q.t <= 0); this.wachten = this.wachten.filter(q => q.t > 0);
    nu.forEach(q => q.f());
    this.luister.tick?.forEach(f => (f as unknown as () => void)());
    if (this.stop) return;
    const p = this.papier;
    p.stand = p.doel > p.stand ? Math.min(1, p.stand + this.dt / 0.35) : Math.max(p.doel, p.stand - this.dt / 0.35);
    for (const i of this.lijst) {
      if (i.type === 'sTiledWint') { i.schuif += 32 * this.dt; i.schuifY += 32 * this.dt; }
      else if (i.type === 'FX_progress') i.schuif -= 50 * this.dt;
      else if (i.type === 'sRays') i.angle += 0.4 * this.dt;
    }
    this.teken();
    this.raf = requestAnimationFrame(q => this.lus(q));
  }
  private teken() {
    const c = this.c;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.fillStyle = '#444a6d'; c.fillRect(0, 0, this.el.width, this.el.height);
    c.setTransform(this.matrix);
    c.save(); c.beginPath(); c.rect(0, 0, B, H); c.clip();
    for (const l of this.lagen.values()) {
      if (!l.isVisible) continue;
      if (l.name === 'mask') for (const q of this.plaksel) { const i = this.beeld(q.k); if (i) c.drawImage(i, q.x, q.y, q.w, q.h); }
      for (const i of this.lijst) if (i.laag === l.name) i.teken(c);
    }
    if (this.papier.stand > 0) {
      const y = (1 - uit(this.papier.stand)) * H, a = this.beeld('papier-0'), b = this.beeld('papier-1');
      c.fillStyle = '#f7f7f7'; c.fillRect(0, -y, B / 2 + 1, H); c.fillRect(B / 2, y, B / 2, H);
      if (a) c.drawImage(a, 0, -y, B / 2, H);
      if (b) c.drawImage(b, B / 2, y, B / 2, H);
    }
    c.restore();
  }
  sluit() {
    this.stop = true; cancelAnimationFrame(this.raf);
    this.el.removeEventListener('pointerdown', this.raak); this.el.removeEventListener('mousedown', this.raak); removeEventListener('resize', this.maat);
    this.lijst = []; this.beelden.clear(); this.maskers.clear();
  }
}
