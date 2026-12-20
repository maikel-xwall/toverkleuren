// Effectenlaag: één canvas over het hele scherm voor fonkelende glitter en deeltjes.
// Tekent alleen als er iets te doen is, zodat de batterij gespaard blijft.
import type { PageView, Region } from './page';
import { apply } from './page';
import type { ParticleType, GlitterSoort, Paint } from './types';
import { GLITTER } from './paint';

interface Anchor { x: number; y: number; region: Region; phase: number; speed: number; size: number; sprite: HTMLCanvasElement }
interface Particle {
  x: number; y: number; vx: number; vy: number; g: number; drag: number;
  life: number; max: number; size: number; rot: number; vr: number;
  sprite: HTMLCanvasElement; wob: number; wobF: number; grow: number; flip: number; t0: number;
}

const spriteCache = new Map<string, HTMLCanvasElement>();
function sprite(key: string, size: number, draw: (c: CanvasRenderingContext2D, s: number) => void) {
  let c = spriteCache.get(key);
  if (!c) {
    c = document.createElement('canvas');
    c.width = c.height = size;
    draw(c.getContext('2d')!, size);
    spriteCache.set(key, c);
  }
  return c;
}
function starPath(c: CanvasRenderingContext2D, x: number, y: number, r: number, points = 5, inner = 0.45) {
  c.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const a = -Math.PI / 2 + i * Math.PI / points;
    const rr = i % 2 ? r * inner : r;
    c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
  }
  c.closePath();
}
/** Fonkel: 4-puntige ster met zachte gloed. */
export function sparkleSprite(color: string) {
  return sprite('spark' + color, 64, (c, s) => {
    const h = s / 2;
    const g = c.createRadialGradient(h, h, 0, h, h, h);
    g.addColorStop(0, color); g.addColorStop(0.25, color + 'aa'); g.addColorStop(1, color + '00');
    c.fillStyle = g; c.beginPath(); c.arc(h, h, h * 0.55, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#ffffff';
    c.beginPath();
    c.moveTo(h, 1); c.quadraticCurveTo(h + 3, h - 3, s - 1, h); c.quadraticCurveTo(h + 3, h + 3, h, s - 1);
    c.quadraticCurveTo(h - 3, h + 3, 1, h); c.quadraticCurveTo(h - 3, h - 3, h, 1); c.fill();
  });
}
function heartSprite(color: string) {
  return sprite('heart' + color, 64, (c) => {
    c.translate(32, 30); c.fillStyle = color; c.strokeStyle = '#ffffff'; c.lineWidth = 4;
    c.beginPath(); c.moveTo(0, 12); c.bezierCurveTo(-30, -8, -14, -30, 0, -14); c.bezierCurveTo(14, -30, 30, -8, 0, 12);
    c.beginPath(); c.moveTo(0, 22); c.bezierCurveTo(-34, 0, -22, -30, 0, -14); c.bezierCurveTo(22, -30, 34, 0, 0, 22);
    c.fill(); c.stroke();
  });
}
function starSprite(color: string) {
  return sprite('star' + color, 64, (c) => {
    c.fillStyle = color; c.strokeStyle = '#ffffff'; c.lineWidth = 4; c.lineJoin = 'round';
    starPath(c, 32, 33, 27); c.fill(); c.stroke();
  });
}
function bubbleSprite() {
  return sprite('bubble', 64, (c) => {
    c.fillStyle = 'rgba(255,255,255,0.25)'; c.strokeStyle = 'rgba(255,255,255,0.95)'; c.lineWidth = 4;
    c.beginPath(); c.arc(32, 32, 27, 0, Math.PI * 2); c.fill(); c.stroke();
    c.fillStyle = '#ffffff'; c.beginPath(); c.ellipse(22, 22, 7, 5, -0.7, 0, Math.PI * 2); c.fill();
  });
}
function noteSprite(color: string) {
  return sprite('note' + color, 64, (c) => {
    c.fillStyle = color; c.strokeStyle = color; c.lineWidth = 6; c.lineCap = 'round';
    c.beginPath(); c.ellipse(20, 46, 11, 8, -0.4, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.ellipse(46, 40, 11, 8, -0.4, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.moveTo(29, 44); c.lineTo(29, 10); c.lineTo(55, 5); c.lineTo(55, 38); c.stroke();
  });
}
function rectSprite(color: string) {
  return sprite('rect' + color, 32, (c) => { c.fillStyle = color; c.fillRect(4, 9, 24, 14); });
}
function cloudSprite() {
  return sprite('cloud', 64, (c) => {
    c.fillStyle = 'rgba(255,255,255,0.9)';
    for (const [x, y, r] of [[22, 36, 14], [36, 28, 16], [46, 38, 12], [32, 42, 14]]) { c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill(); }
  });
}
function dropSprite() {
  return sprite('drop', 64, (c) => {
    c.fillStyle = '#7fd0ff'; c.strokeStyle = '#ffffff'; c.lineWidth = 3;
    c.beginPath(); c.moveTo(32, 6); c.bezierCurveTo(48, 30, 50, 40, 46, 48); c.arc(32, 44, 14, 0.3, Math.PI - 0.3); c.bezierCurveTo(14, 40, 16, 30, 32, 6); c.fill(); c.stroke();
  });
}
function zSprite() {
  return sprite('zzz', 64, (c) => {
    c.font = 'bold 48px system-ui, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.lineWidth = 6; c.strokeStyle = '#ffffff'; c.fillStyle = '#7b6cff'; c.strokeText('z', 32, 34); c.fillText('z', 32, 34);
  });
}
function leafSprite(color: string) {
  return sprite('leaf' + color, 64, (c) => {
    c.fillStyle = color; c.strokeStyle = '#2b2233'; c.lineWidth = 3;
    c.beginPath(); c.moveTo(8, 56); c.quadraticCurveTo(8, 8, 56, 8); c.quadraticCurveTo(56, 56, 8, 56); c.fill(); c.stroke();
  });
}

const PARTY = ['#ff5a5a', '#ffb03c', '#ffd93d', '#6fd16f', '#4fb6ff', '#8b6cff', '#ff6fb5'];
const pick = <T>(a: T[]) => a[Math.floor(Math.random() * a.length)];
const rand = (a: number, b: number) => a + Math.random() * (b - a);

export class FX {
  readonly canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private dpr = 1;
  private views = new Map<PageView, Anchor[]>();
  private particles: Particle[] = [];
  private raf = 0;
  private last = 0;
  private time = 0;
  /** extra werk per frame (de animator haakt hier in) */
  onFrame: ((dt: number) => void) | null = null;
  sparklesEnabled = true;

  constructor() {
    this.canvas = document.createElement('canvas');
    this.canvas.className = 'fx-canvas';
    document.body.appendChild(this.canvas);
    this.ctx = this.canvas.getContext('2d')!;
    this.resize();
    addEventListener('resize', () => this.resize());
    document.addEventListener('visibilitychange', () => { if (!document.hidden) this.kick(); });
  }
  private resize() {
    this.dpr = Math.min(2, devicePixelRatio || 1);
    this.canvas.width = Math.round(innerWidth * this.dpr);
    this.canvas.height = Math.round(innerHeight * this.dpr);
  }

  /* ---------- glitter ---------- */
  trackView(view: PageView) { this.views.set(view, []); this.refreshView(view); }
  untrackView(view: PageView) { this.views.delete(view); }
  /** Herberekent de fonkelpunten voor de glittervlakken van een tekening. */
  refreshView(view: PageView) {
    if (!this.views.has(view)) return;
    const anchors: Anchor[] = [];
    const probe = document.createElement('canvas').getContext('2d')!;
    const regions = view.regionList;
    const covered = (x: number, y: number, r: Region) => {
      for (let i = r.order + 1; i < regions.length; i++) if (probe.isPointInPath(regions[i].path2d, x, y, 'evenodd')) return true;
      return false;
    };
    const inside = (r: Region, x: number, y: number) => {
      const p = r.path2d;
      return probe.isPointInPath(p, x, y, 'evenodd') && probe.isPointInPath(p, x + 9, y, 'evenodd') && probe.isPointInPath(p, x - 9, y, 'evenodd') &&
        probe.isPointInPath(p, x, y + 9, 'evenodd') && probe.isPointInPath(p, x, y - 9, 'evenodd');
    };
    const addFor = (r: Region, v: GlitterSoort, sample: () => [number, number] | null, count: number) => {
      const cols = GLITTER[v].spark;
      let tries = 0, made = 0;
      while (made < count && tries < count * 8) {
        tries++;
        const pt = sample();
        if (!pt) continue;
        const [x, y] = pt;
        if (!inside(r, x, y) || covered(x, y, r)) continue;
        anchors.push({ x, y, region: r, phase: Math.random() * Math.PI * 2, speed: rand(1.6, 3.6), size: rand(26, 46), sprite: sparkleSprite(pick(cols)) });
        made++;
      }
    };
    for (const r of regions) {
      const st = view.state.r[r.id];
      if (!st) continue;
      if (st.f?.k === 'glitter') {
        let bb: DOMRect;
        try { bb = r.path.getBBox(); } catch { continue; }
        const area = bb.width * bb.height;
        const count = Math.max(3, Math.min(18, Math.round(area / 4000)));
        addFor(r, st.f.v, () => [bb.x + Math.random() * bb.width, bb.y + Math.random() * bb.height], count);
      }
      for (const s of st.s ?? []) {
        if (s.p.k !== 'glitter') continue;
        const n = s.pts.length / 2;
        addFor(r, s.p.v, () => { const i = Math.floor(Math.random() * n) * 2; return [s.pts[i] + rand(-s.w / 3, s.w / 3), s.pts[i + 1] + rand(-s.w / 3, s.w / 3)]; }, Math.min(30, Math.ceil(n / 3)));
      }
      // fonkels onder latere niet-glitterstreken weghalen
      const strokes = st.s ?? [];
      if (strokes.length) {
        for (let i = anchors.length - 1; i >= 0; i--) {
          const a = anchors[i];
          if (a.region !== r) continue;
          for (const s of strokes) {
            if (s.p.k === 'glitter') continue;
            const rr = (s.w / 2) ** 2;
            let hit = false;
            for (let j = 0; j < s.pts.length; j += 2) if ((s.pts[j] - a.x) ** 2 + (s.pts[j + 1] - a.y) ** 2 < rr) { hit = true; break; }
            if (hit) { anchors.splice(i, 1); break; }
          }
        }
      }
    }
    this.views.set(view, anchors.length > 160 ? anchors.sort(() => Math.random() - 0.5).slice(0, 160) : anchors);
    this.kick();
  }

  /* ---------- deeltjes ---------- */
  /** Maakt deeltjes op schermpositie (x,y). scale = schermpixels per tekeningpixel. */
  spawn(type: ParticleType, x: number, y: number, n = 1, scale = 0.5, dir?: number, power = 1) {
    const s = Math.max(0.25, scale) * 2;
    for (let i = 0; i < n; i++) {
      const p: Particle = { x, y, vx: 0, vy: 0, g: 0, drag: 0, life: 0, max: 1.5, size: 24 * s, rot: 0, vr: 0, sprite: sparkleSprite('#fff7c2'), wob: 0, wobF: 0, grow: 0, flip: 0, t0: Math.random() * 10 };
      const ang = dir !== undefined ? (dir - 90) * Math.PI / 180 + rand(-0.35, 0.35) : rand(0, Math.PI * 2);
      switch (type) {
        case 'belletjes':
          p.sprite = bubbleSprite(); p.size = rand(14, 30) * s; p.vx = rand(-10, 10) * s; p.vy = rand(-70, -40) * s * power; p.max = rand(2.2, 3.4); p.wob = 14 * s; p.wobF = rand(2, 4); break;
        case 'sterren': {
          p.sprite = starSprite(pick(['#ffd93d', '#ffe680', '#ffb03c', '#fff3b0'])); p.size = rand(14, 26) * s;
          const sp = rand(60, 160) * s * power; p.vx = Math.cos(ang) * sp; p.vy = Math.sin(ang) * sp; p.g = 60 * s; p.drag = 1.2; p.vr = rand(-4, 4); p.max = rand(1, 1.6); break;
        }
        case 'hartjes':
          p.sprite = heartSprite(pick(['#ff5a8a', '#ff8fb8', '#ff3d6e', '#ffb3cf'])); p.size = rand(18, 32) * s; p.vx = rand(-25, 25) * s; p.vy = rand(-90, -50) * s * power; p.max = rand(1.6, 2.4); p.wob = 10 * s; p.wobF = 3; break;
        case 'noten':
          p.sprite = noteSprite(pick(['#8b6cff', '#ff6fb5', '#2fa0ff', '#ff8a3d'])); p.size = rand(20, 32) * s; p.vx = rand(-20, 20) * s; p.vy = rand(-80, -50) * s; p.max = 2.2; p.wob = 16 * s; p.wobF = 2.5; break;
        case 'confetti':
          p.sprite = rectSprite(pick(PARTY)); p.size = rand(10, 18) * s; p.vx = rand(-160, 160) * s * power; p.vy = rand(-420, -200) * s * power; p.g = 520 * s; p.drag = 0.9; p.vr = rand(-8, 8); p.flip = rand(4, 10); p.max = rand(2.4, 3.4); break;
        case 'toverstof': {
          p.sprite = sparkleSprite(pick(['#ffffff', '#fff3a8', '#ffc6ef', '#c9f3ff', '#e0ccff'])); p.size = rand(14, 34) * s;
          const sp = rand(20, 120) * s * power; p.vx = Math.cos(ang) * sp; p.vy = Math.sin(ang) * sp; p.drag = 1.5; p.g = 15 * s; p.max = rand(0.7, 1.4); p.vr = rand(-2, 2); break;
        }
        case 'wolkjes':
          p.sprite = cloudSprite(); p.size = rand(24, 40) * s; p.vx = rand(-10, 10) * s; p.vy = rand(-40, -25) * s; p.grow = 0.8; p.max = 2; break;
        case 'druppels': {
          p.sprite = dropSprite(); p.size = rand(12, 22) * s;
          const sp = rand(150, 260) * s * power; p.vx = Math.cos(ang) * sp; p.vy = Math.sin(ang) * sp; p.g = 500 * s; p.max = 1.6; break;
        }
        case 'zzz':
          p.sprite = zSprite(); p.size = rand(22, 34) * s; p.vx = rand(10, 25) * s; p.vy = -40 * s; p.wob = 10 * s; p.wobF = 2; p.max = 2.4; p.grow = 0.5; break;
        case 'blaadjes':
          p.sprite = leafSprite(pick(['#6fd16f', '#3fb877', '#a8e06a'])); p.size = rand(18, 30) * s; p.vx = rand(-20, 20) * s; p.vy = rand(30, 60) * s; p.wob = 30 * s; p.wobF = 1.5; p.vr = rand(-2, 2); p.max = 4; break;
      }
      this.particles.push(p);
    }
    if (this.particles.length > 700) this.particles.splice(0, this.particles.length - 700);
    this.kick();
  }
  clearParticles() { this.particles.length = 0; }

  /* ---------- lus ---------- */
  kick() {
    if (this.raf) return;
    this.last = performance.now();
    this.raf = requestAnimationFrame(this.frame);
  }
  private frame = (now: number) => {
    this.raf = 0;
    const dt = Math.min(0.05, (now - this.last) / 1000);
    this.last = now;
    this.time += dt;
    this.onFrame?.(dt);
    const c = this.ctx, dpr = this.dpr;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, this.canvas.width, this.canvas.height);
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    let busy = !!this.onFrame;

    // glitter
    if (this.sparklesEnabled) for (const [view, anchors] of this.views) {
      if (!anchors.length || !view.svg.isConnected) continue;
      const m = view.svg.getScreenCTM();
      if (!m) continue;
      busy = true;
      const sc = Math.hypot(m.a, m.b);
      const t = this.time;
      for (const a of anchors) {
        const v = Math.sin(t * a.speed + a.phase);
        if (v < 0.35) continue;
        const k = (v - 0.35) / 0.65;
        const [wx, wy] = apply(view.worldOf(a.region.part), a.x, a.y);
        const x = m.a * wx + m.c * wy + m.e, y = m.b * wx + m.d * wy + m.f;
        const size = a.size * sc * (0.35 + 0.65 * k * k);
        c.globalAlpha = Math.min(1, k * 1.4);
        c.drawImage(a.sprite, x - size / 2, y - size / 2, size, size);
      }
    }

    // deeltjes
    const ps = this.particles;
    if (ps.length) busy = true;
    for (let i = ps.length - 1; i >= 0; i--) {
      const p = ps[i];
      p.life += dt;
      if (p.life >= p.max) { ps[i] = ps[ps.length - 1]; ps.pop(); continue; }
      p.vy += p.g * dt;
      if (p.drag) { const f = Math.exp(-p.drag * dt); p.vx *= f; p.vy *= f; }
      p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
      const k = p.life / p.max;
      const alpha = k < 0.1 ? k / 0.1 : k > 0.7 ? (1 - k) / 0.3 : 1;
      const size = p.size * (1 + p.grow * k);
      const wx = p.wob ? Math.sin((p.life + p.t0) * p.wobF) * p.wob : 0;
      c.globalAlpha = alpha;
      if (p.rot || p.flip) {
        c.save();
        c.translate(p.x + wx, p.y);
        c.rotate(p.rot);
        if (p.flip) c.scale(1, Math.cos((p.life + p.t0) * p.flip));
        c.drawImage(p.sprite, -size / 2, -size / 2, size, size);
        c.restore();
      } else c.drawImage(p.sprite, p.x + wx - size / 2, p.y - size / 2, size, size);
    }
    c.globalAlpha = 1;
    if (busy) this.raf = requestAnimationFrame(this.frame);
  };
}

export const fx = new FX();
export const isGlitter = (p?: Paint) => p?.k === 'glitter';
