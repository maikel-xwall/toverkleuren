// Dance music and the music under a song, made on the spot (no files). Everything follows one clock, so that she dances in time.
import { settings } from '../../../store/save';

export type Lied = 'disco' | 'samba' | 'twist';
const LIED: Record<Lied, { bpm: number; akkoord: number[][] }> = {
  disco: { bpm: 118, akkoord: [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]] },
  samba: { bpm: 104, akkoord: [[48, 52, 55], [57, 60, 64], [50, 53, 57], [55, 59, 62]] },
  twist: { bpm: 148, akkoord: [[48, 52, 55], [48, 52, 55], [53, 57, 60], [55, 59, 62]] }
};
const hz = (n: number) => 440 * 2 ** ((n - 69) / 12);

export class Muziek {
  private ac: AudioContext | null = null; private uit!: GainNode; private ruis!: AudioBuffer;
  private lied: Lied | null = null; private begin = 0; private stap = 0;
  private start() {
    if (!this.ac) {
      const ac = this.ac = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
      this.uit = ac.createGain(); const c = ac.createDynamicsCompressor(); this.uit.connect(c).connect(ac.destination);
      this.ruis = ac.createBuffer(1, ac.sampleRate * 0.5, ac.sampleRate); const d = this.ruis.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    void this.ac.resume(); this.uit.gain.cancelScheduledValues(0); this.uit.gain.value = settings.get().geluid ? 0.5 : 0;
    return this.ac;
  }
  private toon(t: number, n: number, duur: number, vol: number, soort: OscillatorType, aan = 0.008) { const ac = this.ac!, o = ac.createOscillator(), g = ac.createGain(); o.type = soort; o.frequency.value = hz(n); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + aan); g.gain.exponentialRampToValueAtTime(0.0001, t + duur); o.connect(g).connect(this.uit); o.start(t); o.stop(t + duur + 0.05); }
  private sis(t: number, duur: number, vol: number, hp: number) { const ac = this.ac!, s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = this.ruis; f.type = 'highpass'; f.frequency.value = hp; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + duur); s.connect(f).connect(g).connect(this.uit); s.start(t, Math.random() * 0.2, duur + 0.02); }
  private boem(t: number, vol = 0.9) { const ac = this.ac!, o = ac.createOscillator(), g = ac.createGain(); o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(45, t + 0.12); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.22); o.connect(g).connect(this.uit); o.start(t); o.stop(t + 0.25); }

  speel(l: Lied) { const ac = this.start(); this.lied = l; this.begin = ac.currentTime + 0.08; this.stap = 0; }
  stop() { this.lied = null; if (this.ac) this.uit.gain.setTargetAtTime(0, this.ac.currentTime, 0.06); }
  get bezig() { return this.lied; }
  /** Beats since the start. */
  get tel() { return this.lied && this.ac ? Math.max(0, (this.ac.currentTime - this.begin) * LIED[this.lied].bpm / 60) : 0; }
  /** Call every frame: plans the notes of the next moment. */
  tik() {
    if (!this.lied || !this.ac) return;
    const { bpm, akkoord } = LIED[this.lied], zestiende = 15 / bpm;
    if (this.begin + this.stap * zestiende < this.ac.currentTime - 0.3) this.stap = Math.ceil((this.ac.currentTime - this.begin) / zestiende);   // after a pause: do not catch up
    while (this.begin + this.stap * zestiende < this.ac.currentTime + 0.22) {
      const i = this.stap++, t = this.begin + i * zestiende, s = i % 16, maat = Math.floor(i / 16), a = akkoord[maat % 4], mel = [0, 2, 1, 2, 0, 1, 2, 1];
      if (this.lied === 'disco') {
        if (s % 4 === 0) this.boem(t); if (s % 4 === 2) this.sis(t, 0.09, 0.16, 7000); if (s === 4 || s === 12) this.sis(t, 0.14, 0.3, 1600);
        if (s % 2 === 0) this.toon(t, a[0] - 12 + (s % 4 ? 12 : 0), 0.16, 0.2, 'sawtooth'); if (s === 2 || s === 6 || s === 10 || s === 14) a.forEach(n => this.toon(t, n + 12, 0.12, 0.06, 'square'));
        if (maat % 2 && s % 2 === 0) this.toon(t, a[mel[s / 2]] + 24, 0.15, 0.1, 'triangle');
      } else if (this.lied === 'samba') {
        if ([0, 6, 8, 14].includes(s)) this.boem(t, 0.7); if (s % 2 === 0) this.sis(t, 0.05, 0.1, 6000); if ([0, 3, 6, 10, 12].includes(s)) this.toon(t, 84, 0.05, 0.16, 'square');
        if ([0, 6, 8, 14].includes(s)) this.toon(t, a[0] - 12 + (s > 6 ? 7 : 0), 0.24, 0.3, 'triangle'); if ([3, 6, 11, 14].includes(s)) a.forEach(n => this.toon(t, n + 12, 0.14, 0.09, 'triangle'));
        if ([0, 2, 5, 8, 10, 13].includes(s)) this.toon(t, a[[0, 1, 2, 1, 2, 0][[0, 2, 5, 8, 10, 13].indexOf(s)]] + 24, 0.2, 0.12, 'sine');
      } else {
        if (s % 8 === 0) this.boem(t, 0.8); if (s % 8 === 4) this.sis(t, 0.15, 0.32, 1400); if (s % 4 === 0 || s % 4 === 3) this.sis(t, 0.04, 0.09, 8000);
        if (s % 4 === 0) this.toon(t, a[0] - 12 + [0, 4, 7, 9][s / 4], 0.2, 0.34, 'triangle'); if (s % 8 === 4) a.forEach(n => this.toon(t, n + 12, 0.12, 0.08, 'sawtooth'));
        if ([0, 3, 4, 8, 11, 12].includes(s) && maat % 2) this.toon(t, a[2] + 12 + [0, 2, 0, 3, 2, 0][[0, 3, 4, 8, 11, 12].indexOf(s)], 0.13, 0.13, 'square');
      }
    }
  }
  /** Soft guitar and bells under a song, in its own key (0 = C). Has no strict beat, because a child sings freely. */
  begeleid(toon: number, duur: number) {
    const ac = this.start(), t0 = ac.currentTime + 0.05, maat = 1.8, gr = 48 + ((toon % 12) + 12) % 12 - (toon % 12 > 6 ? 12 : 0), vak = [[0, 4, 7], [0, 4, 7], [5, 9, 12], [7, 11, 14], [0, 4, 7], [9, 12, 16], [5, 9, 12], [7, 11, 14]];
    for (let m = 0; m * maat < duur + 0.5; m++) { const a = (m + 1) * maat >= duur + 0.5 ? vak[0] : vak[m % 8], t = t0 + m * maat; this.toon(t, gr + a[0] - 12, maat * 1.1, 0.22, 'triangle', 0.02); a.forEach(n => this.toon(t, gr + n + 12, maat * 1.15, 0.045, 'sine', 0.25)); [0, 1, 2, 1, 2, 1].forEach((k, i) => this.toon(t + i * maat / 6, gr + a[k] + 12, 0.55, 0.1, 'triangle')); if (m % 2) this.toon(t + maat / 2, gr + a[2] + 24, 0.8, 0.05, 'sine'); }
  }
  sluit() { this.lied = null; void this.ac?.close().catch(() => undefined); this.ac = null; }
}

/** The key that fits a sung melody best (0 = C ... 11 = B), from its pitches. */
export function toonsoort(x: Float32Array, sr: number): number {
  const stap = Math.max(1, Math.round(sr / 12000)), r = sr / stap, n = 640, vak = new Float32Array(12);
  for (let p = 0; p + (n * 2) * stap < x.length; p += Math.round(sr * 0.05)) {
    let e = 0; for (let i = 0; i < n; i++) e += x[p + i * stap] ** 2; if (e / n < 1e-4) continue;
    let beste = 0, bij = 0; for (let l = Math.floor(r / 900); l < Math.min(n, r / 120); l++) { let c = 0, f = 1e-9; for (let i = 0; i < n; i += 2) { const b = x[p + (i + l) * stap]; c += x[p + i * stap] * b; f += b * b; } const q = c / Math.sqrt(f * e / 2); if (q > beste * 1.03) { beste = q; bij = l; } }
    if (beste > 0.75) vak[((Math.round(69 + 12 * Math.log2(r / bij / 440)) % 12) + 12) % 12] += Math.sqrt(e);
  }
  const maj = [5, 0.2, 2.5, 0.3, 3.5, 3, 0.2, 4.5, 0.3, 2.6, 0.3, 1.6]; let top = -1, k = 0;
  for (let t = 0; t < 12; t++) { let s = 0; for (let i = 0; i < 12; i++) s += vak[(i + t) % 12] * maj[i]; if (s > top) { top = s; k = t; } }
  return k;
}
