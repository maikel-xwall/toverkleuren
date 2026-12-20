// Animator: laat een ingekleurde tekening tot leven komen met de bouwstenen uit het animatiebestand.
import type { AnimSpec, Move, Emitter, ThemeSpec } from './types';
import { PageView, IDENTITY, apply } from './page';
import { fx } from './fx';
import { sound } from '../audio/sound';

interface Pose { tx: number; ty: number; rot: number; sx: number; sy: number }
const TAU = Math.PI * 2;
const smoothstep = (a: number, b: number, x: number) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const easeInOut = (t: number) => t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;

/** De bouwstenenbibliotheek. t = tijd in seconden binnen het venster, env = 0..1 (zacht in/uit). */
export function applyMove(m: Move, t: number, env: number, win: number, pose: Pose) {
  const f = m.snelheid ?? 1;
  const ph = (m.fase ?? 0) * TAU;
  switch (m.type) {
    case 'wiebel': // heen en weer draaien rond het draaipunt
      pose.rot += ((m.midden ?? 0) + (m.hoek ?? 12) * Math.sin(TAU * f * t + ph)) * env; break;
    case 'klapper': { // klapperen: vleugels/vinnen; as 'draai' (standaard), 'x' of 'y'
      const k = Math.abs(Math.sin(Math.PI * f * t + ph));
      if ((m.as ?? 'draai') === 'draai') pose.rot += ((m.midden ?? 0) + (m.hoek ?? 25) * k) * env;
      else if (m.as === 'y') pose.sy *= 1 - (m.diepte ?? 0.6) * k * env;
      else pose.sx *= 1 - (m.diepte ?? 0.6) * k * env;
      break;
    }
    case 'stuiter': { // op en neer springen met een beetje inveren
      const k = Math.abs(Math.sin(Math.PI * f * t + ph));
      pose.ty -= (m.hoogte ?? 60) * k * env;
      const squash = Math.pow(1 - k, 6) * 0.08 * env;
      pose.sy *= 1 - squash; pose.sx *= 1 + squash;
      break;
    }
    case 'zweef': // zacht zweven
      pose.ty += (m.hoogte ?? 30) * Math.sin(TAU * f * t + ph) * env;
      pose.tx += (m.breedte ?? 0) * Math.sin(Math.PI * f * t + ph) * env;
      break;
    case 'zwem': { // heen en weer zwemmen (en omdraaien bij de keerpunten)
      const a = TAU * f * t + ph;
      pose.tx += (m.afstand ?? 150) * Math.sin(a) * env;
      pose.ty += (m.deining ?? 12) * Math.sin(a * 3) * env;
      if (m.omdraaien !== false) pose.sx *= 1 + (Math.tanh(Math.cos(a) * 5) - 1) * env;
      break;
    }
    case 'draai': { // rondjes draaien (eindigt weer rechtop)
      const n = m.rondjes ?? 1;
      pose.rot += 360 * n * easeInOut(Math.max(0, Math.min(1, t / win)));
      break;
    }
    case 'knipper': { // ogen knipperen
      const every = m.elke ?? 2.5;
      const local = ((t + (m.fase ?? 0) * every) % every) - (every - 0.22);
      if (local > 0) pose.sy *= 1 - 0.9 * Math.sin((local / 0.22) * Math.PI);
      break;
    }
    case 'pulseer': { // groter en kleiner worden
      const s = (m.schaal ?? 0.08) * Math.sin(TAU * f * t + ph) * env;
      if (m.plat) { pose.sx *= 1 + s; pose.sy *= 1 - s; } else { pose.sx *= 1 + s; pose.sy *= 1 + s; }
      break;
    }
  }
  if (m.dx) pose.tx += m.dx * env;
  if (m.dy) pose.ty += m.dy * env;
}

function poseMatrix(p: Pose, px: number, py: number): number[] {
  const r = p.rot * Math.PI / 180, c = Math.cos(r), s = Math.sin(r);
  const a = c * p.sx, b = s * p.sx, cc = -s * p.sy, d = c * p.sy;
  return [a, b, cc, d, px + p.tx - (a * px + cc * py), py + p.ty - (b * px + d * py)];
}

export class Animator {
  private t = 0;
  private running = false;
  private emitAcc = new Map<Emitter, number>();
  private soundsDone = new Set<number>();
  readonly duration: number;
  /** Wanneer de beweging uitdooft; kan langer dan `duration` (tijdens een verhaaltje). */
  private end: number;
  onDone: (() => void) | null = null;
  /** Wordt om de twee tellen aangeroepen tijdens het dansen (voor muzieknootjes). */
  opTel: (() => void) | null = null;

  constructor(private view: PageView, private spec: AnimSpec, private theme?: ThemeSpec) {
    this.duration = spec.duur ?? 7;
    this.end = this.duration;
  }
  private dansVan = -1;
  private dansBpm = 120;
  /** Dansen op de maat (vanaf nu), bovenop de gewone bewegingen. */
  dans(bpm: number) { this.dansVan = this.t; this.dansBpm = bpm; }
  /** Blijf bewegen tot eindig() wordt aangeroepen. */
  houdVast() { this.end = 1e6; }
  /** Rustig uitdoven (minstens tot de gewone duur). */
  eindig() { this.end = Math.max(this.duration, this.t + 0.8); }

  start() {
    this.t = 0;
    this.end = this.duration;
    this.dansVan = -1;
    this.running = true;
    this.emitAcc.clear();
    this.soundsDone.clear();
    fx.onFrame = dt => this.step(dt);
    fx.kick();
  }
  stop() {
    this.running = false;
    if (fx.onFrame) fx.onFrame = null;
    this.view.resetTransforms();
  }

  private step(dt: number) {
    if (!this.running) return;
    this.t += dt;
    const t = this.t, D = this.duration, E = this.end;
    const env = smoothstep(0, 0.6, t) * (1 - smoothstep(E - 0.7, E, t));
    const moves: Record<string, Move[]> = { ...(this.spec.delen ?? {}) };
    if (this.spec.figuur) moves.figuur = [...(moves.figuur ?? []), ...this.spec.figuur];
    for (const part of this.view.parts.values()) {
      const list = moves[part.name] ?? [];
      const danst = part.name === 'figuur' && this.dansVan >= 0;
      if (!list.length && !danst) { part.local = IDENTITY; continue; }
      const pose: Pose = { tx: 0, ty: 0, rot: 0, sx: 1, sy: 1 };
      for (const m of list) {
        const van = m.van ?? 0, tot = m.tot ?? D;
        if (t < van) continue;
        const lt = (m.tot !== undefined ? Math.min(t, tot) : t) - van;
        const e = m.van !== undefined || m.tot !== undefined ? smoothstep(van, van + 0.4, t) * (1 - smoothstep(tot - 0.4, tot, t)) * env : env;
        applyMove(m, lt, e, tot - van, pose);
      }
      if (danst && t >= this.dansVan) {
        // op de maat: hupje op elke tel, heen-en-weer per maat
        const tel = (t - this.dansVan) * this.dansBpm / 60;
        const k = smoothstep(this.dansVan, this.dansVan + 0.5, t) * env;
        const hup = Math.abs(Math.sin(Math.PI * tel));
        pose.ty -= hup * 34 * k;
        pose.rot += Math.sin(Math.PI * tel / 2) * 7 * k;
        pose.sx *= 1 + (1 - hup) * 0.05 * k;
        pose.sy *= 1 - (1 - hup) * 0.05 * k;
        if (Math.floor(tel) !== Math.floor(tel - dt * this.dansBpm / 60) && Math.floor(tel) % 2 === 0) this.opTel?.();
      }
      part.local = poseMatrix(pose, part.pivot[0], part.pivot[1]);
    }
    this.view.applyTransforms();

    // deeltjes
    const m = this.view.svg.getScreenCTM();
    if (m) {
      const sc = Math.hypot(m.a, m.b);
      const emitters = this.spec.deeltjes ?? [];
      for (const e of emitters) {
        if (t < (e.van ?? 0.3) || t > (e.tot ?? E - 0.3)) continue;
        const acc = (this.emitAcc.get(e) ?? Math.random()) + dt * (e.per_seconde ?? 2);
        let n = Math.floor(acc);
        this.emitAcc.set(e, acc - n);
        while (n-- > 0) {
          const part = e.deel ? this.view.parts.get(e.deel) : undefined;
          const [px, py] = e.bij ?? [500, 500];
          const [wx, wy] = apply(this.view.worldOf(part), px, py);
          fx.spawn(e.type, m.a * wx + m.c * wy + m.e, m.b * wx + m.d * wy + m.f, 1, sc, e.richting, e.kracht ?? 1);
        }
      }
      // sfeerdeeltjes van het thema, over het hele scherm
      for (const e of this.theme?.deeltjes ?? []) {
        const acc = (this.emitAcc.get(e) ?? 0) + dt * (e.per_seconde ?? 1);
        let n = Math.floor(acc);
        this.emitAcc.set(e, acc - n);
        while (n-- > 0) {
          const fromTop = e.type === 'blaadjes' || e.type === 'confetti';
          fx.spawn(e.type, Math.random() * innerWidth, fromTop ? -20 : innerHeight + 20, 1, sc * 1.2, e.richting, e.kracht ?? 1.4);
        }
      }
    }

    // geluiden
    (this.spec.geluiden ?? []).forEach((s, i) => {
      if (!this.soundsDone.has(i) && t >= s.op) { this.soundsDone.add(i); sound.play(s.naam); }
    });

    if (t >= E) {
      this.running = false;
      fx.onFrame = null;
      this.view.resetTransforms();
      this.onDone?.();
    }
  }
}
