// Geluid: speelt bestanden uit /assets/sounds/<naam>.(mp3|m4a|ogg|wav) als ze er zijn,
// en anders een gesynthetiseerde tijdelijke versie (placeholder). Zie assets/sounds/README.md.
import { settings } from '../store/save';

const files = import.meta.glob('/assets/sounds/*.{mp3,m4a,ogg,wav}', { query: '?url', import: 'default', eager: true }) as Record<string, string>;
const fileByName = new Map<string, string>();
for (const [p, url] of Object.entries(files)) fileByName.set(p.split('/').pop()!.replace(/\.[^.]+$/, ''), url);

type Synth = (ac: AudioContext, out: AudioNode, t: number) => void;

function tone(ac: AudioContext, out: AudioNode, t: number, f0: number, f1: number, dur: number, type: OscillatorType = 'sine', vol = 0.3) {
  const o = ac.createOscillator(), g = ac.createGain();
  o.type = type;
  o.frequency.setValueAtTime(f0, t);
  o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(out);
  o.start(t); o.stop(t + dur + 0.05);
}
function noise(ac: AudioContext, out: AudioNode, t: number, dur: number, vol = 0.2, hp = 3000) {
  const buf = ac.createBuffer(1, Math.ceil(ac.sampleRate * dur), ac.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
  const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
  s.buffer = buf; f.type = 'highpass'; f.frequency.value = hp; g.gain.value = vol;
  s.connect(f).connect(g).connect(out); s.start(t);
}
const notes = (ac: AudioContext, out: AudioNode, t: number, fs: number[], step: number, dur: number, type: OscillatorType = 'triangle', vol = 0.25) =>
  fs.forEach((f, i) => tone(ac, out, t + i * step, f, f, dur, type, vol));

const SYNTH: Record<string, Synth> = {
  tik: (ac, o, t) => tone(ac, o, t, 700, 900, 0.07, 'sine', 0.25),
  knop: (ac, o, t) => { tone(ac, o, t, 520, 780, 0.09, 'triangle', 0.25); },
  plop: (ac, o, t) => { tone(ac, o, t, 260, 820, 0.12, 'sine', 0.4); },
  glitter: (ac, o, t) => { for (let i = 0; i < 6; i++) tone(ac, o, t + i * 0.045, 1800 + Math.random() * 1600, 2600 + Math.random() * 1400, 0.18, 'sine', 0.12); noise(ac, o, t, 0.3, 0.05, 6000); },
  penseel: (ac, o, t) => noise(ac, o, t, 0.18, 0.08, 1500),
  gum: (ac, o, t) => { noise(ac, o, t, 0.22, 0.1, 800); tone(ac, o, t, 500, 250, 0.15, 'sine', 0.12); },
  hou: (ac, o, t) => tone(ac, o, t, 300, 900, 3, 'sine', 0.06),
  ongedaan: (ac, o, t) => tone(ac, o, t, 700, 300, 0.16, 'triangle', 0.25),
  kies: (ac, o, t) => notes(ac, o, t, [660, 990], 0.06, 0.12, 'sine', 0.2),
  vinkje: (ac, o, t) => notes(ac, o, t, [523, 659, 784, 1047], 0.08, 0.25, 'triangle', 0.25),
  tover: (ac, o, t) => { tone(ac, o, t, 300, 2400, 0.9, 'sine', 0.15); for (let i = 0; i < 10; i++) tone(ac, o, t + i * 0.07, 1200 + i * 180, 1600 + i * 200, 0.2, 'sine', 0.08); noise(ac, o, t, 0.9, 0.06, 5000); },
  wauw: (ac, o, t) => { notes(ac, o, t, [523, 659, 784, 1047, 1319], 0.07, 0.35, 'square', 0.08); notes(ac, o, t, [262, 330, 392, 523], 0.07, 0.4, 'triangle', 0.2); noise(ac, o, t + 0.3, 0.6, 0.08, 4000); },
  bubbels: (ac, o, t) => { for (let i = 0; i < 5; i++) tone(ac, o, t + i * 0.09, 300 + Math.random() * 300, 900 + Math.random() * 500, 0.08, 'sine', 0.25); },
  knip: (ac, o, t) => { noise(ac, o, t, 0.05, 0.3, 2500); noise(ac, o, t + 0.12, 0.05, 0.3, 2500); },
  stempel: (ac, o, t) => { tone(ac, o, t, 180, 60, 0.15, 'sine', 0.5); noise(ac, o, t, 0.08, 0.2, 1200); notes(ac, o, t + 0.15, [784, 1047], 0.08, 0.2, 'triangle', 0.2); },
  cadeau: (ac, o, t) => { notes(ac, o, t, [392, 523, 659, 784, 1047, 1319, 1568], 0.06, 0.3, 'triangle', 0.18); noise(ac, o, t + 0.1, 0.5, 0.08, 5000); },
  goed: (ac, o, t) => notes(ac, o, t, [659, 784, 1047], 0.09, 0.22, 'triangle', 0.25),
  fout: (ac, o, t) => { tone(ac, o, t, 330, 260, 0.18, 'triangle', 0.2); tone(ac, o, t + 0.2, 260, 200, 0.22, 'triangle', 0.2); },
  pop: (ac, o, t) => { tone(ac, o, t, 500, 1300, 0.08, 'sine', 0.35); noise(ac, o, t, 0.04, 0.1, 3000); },
  slok: (ac, o, t) => { tone(ac, o, t, 170, 420, 0.09, 'sine', 0.4); tone(ac, o, t + 0.1, 380, 190, 0.08, 'sine', 0.3); },
  hap: (ac, o, t) => { for (let i = 0; i < 3; i++) { noise(ac, o, t + i * 0.19, 0.06, 0.16, 1800); tone(ac, o, t + i * 0.19, 190, 110, 0.07, 'triangle', 0.3); } },
  boer: (ac, o, t) => { for (let i = 0; i < 16; i++) tone(ac, o, t + i * 0.033, 105 + Math.sin(i * 0.5) * 24, 68, 0.045, 'sawtooth', 0.24); },
  nies: (ac, o, t) => { noise(ac, o, t, 0.55, 0.035, 2500); tone(ac, o, t + 0.1, 420, 760, 0.5, 'sine', 0.08); noise(ac, o, t + 0.72, 0.3, 0.42, 1200); tone(ac, o, t + 0.72, 900, 260, 0.25, 'sawtooth', 0.12); },
  spons: (ac, o, t) => { noise(ac, o, t, 0.14, 0.07, 1500); tone(ac, o, t, 420 + Math.random() * 200, 700, 0.07, 'sine', 0.06); },
  water: (ac, o, t) => { noise(ac, o, t, 0.24, 0.07, 2600); },
  fohn: (ac, o, t) => { noise(ac, o, t, 0.3, 0.09, 700); tone(ac, o, t, 190, 192, 0.26, 'sawtooth', 0.025); },
  snurk: (ac, o, t) => { for (let i = 0; i < 20; i++) tone(ac, o, t + i * 0.042, 74 + i * 1.4, 62, 0.05, 'sawtooth', 0.05 + 0.1 * Math.sin(i / 20 * Math.PI)); noise(ac, o, t, 0.8, 0.025, 900); tone(ac, o, t + 1.15, 720, 520, 0.5, 'sine', 0.05); },
  gaap: (ac, o, t) => { tone(ac, o, t, 420, 760, 0.5, 'triangle', 0.14); tone(ac, o, t + 0.48, 760, 260, 0.9, 'triangle', 0.14); },
  klap: (ac, o, t) => { noise(ac, o, t, 0.09, 0.4, 1100); noise(ac, o, t + 0.012, 0.06, 0.3, 2400); },
  piep: (ac, o, t) => { tone(ac, o, t, 1500, 2300, 0.08, 'sine', 0.2); tone(ac, o, t + 0.12, 1700, 2600, 0.1, 'sine', 0.2); },
  borstel: (ac, o, t) => { noise(ac, o, t, 0.16, 0.05, 3800); },
  snuit: (ac, o, t) => { for (const s of [0, 0.42]) { noise(ac, o, t + s, 0.3, 0.14, 500); for (let i = 0; i < 6; i++) tone(ac, o, t + s + i * 0.04, 230, 190, 0.05, 'sawtooth', 0.09); } },
  'dier-vis': (ac, o, t) => { tone(ac, o, t, 250, 700, 0.15, 'sine', 0.35); tone(ac, o, t + 0.2, 300, 900, 0.15, 'sine', 0.35); },
  'dier-krab': (ac, o, t) => { for (let i = 0; i < 4; i++) noise(ac, o, t + i * 0.1, 0.04, 0.35, 2000); tone(ac, o, t + 0.45, 500, 700, 0.15, 'square', 0.08); },
  'dier-kwal': (ac, o, t) => { const g = ac.createGain(); g.gain.value = 1; g.connect(o); tone(ac, g, t, 400, 250, 0.5, 'sine', 0.3); tone(ac, g, t + 0.05, 600, 380, 0.45, 'sine', 0.15); },
};
/** Algemeen 'dierengeluid' voor figuren zonder eigen placeholder. */
function generic(name: string): Synth {
  let h = 0; for (const ch of name) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  const base = 300 + (h % 400);
  return (ac, o, t) => { tone(ac, o, t, base, base * 1.5, 0.15, 'triangle', 0.25); tone(ac, o, t + 0.17, base * 1.2, base * 0.9, 0.2, 'triangle', 0.25); };
}

class Sound {
  private ac: AudioContext | null = null;
  private master!: GainNode;
  private sfx!: GainNode;
  private musicGain!: GainNode;
  private buffers = new Map<string, Promise<AudioBuffer | null>>();
  private musicTimer = 0;
  private musicNode: AudioBufferSourceNode | null = null;
  private nextNote = 0;
  private step = 0;

  /** Moet vanuit een tik worden aangeroepen (iOS/Android staan anders geen geluid toe). */
  unlock() {
    if (!this.ac) {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AC) return;
      this.ac = new AC();
      this.master = this.ac.createGain();
      this.master.connect(this.ac.destination);
      this.sfx = this.ac.createGain(); this.sfx.connect(this.master);
      this.musicGain = this.ac.createGain(); this.musicGain.gain.value = 0.35; this.musicGain.connect(this.master);
      this.applySettings();
    }
    if (this.ac.state === 'suspended') this.ac.resume();
  }

  applySettings() {
    if (!this.ac) return;
    this.sfx.gain.value = settings.get().geluid ? 1 : 0;
    if (settings.get().muziek) this.startMusic(); else this.stopMusic();
  }

  /** Een bestand op een vast adres (zoals een ingesproken zin) afspelen, met duur en stopknop. */
  async speelUrl(url: string): Promise<{ duur: number; stop: () => void; klaar: Promise<void> } | null> {
    if (!this.ac) return null;
    if (this.ac.state === 'suspended') { try { await this.ac.resume(); } catch { /* geen tik gehad */ } }
    const buf = await this.load(url, url);
    if (!buf) return null;
    const s = this.ac.createBufferSource(); s.buffer = buf; s.connect(this.sfx);
    const klaar = new Promise<void>(r => { s.onended = () => r(); });
    s.start();
    return { duur: buf.duration, klaar, stop: () => { try { s.stop(); } catch { /* al klaar */ } } };
  }
  /** Alvast ophalen en klaarzetten, zodat de volgende zin zonder pauze begint. */
  laadUrl(url: string) { if (this.ac) void this.load(url, url); }

  private load(name: string, directUrl?: string): Promise<AudioBuffer | null> {
    let p = this.buffers.get(name);
    if (!p) {
      const url = directUrl ?? fileByName.get(name);
      p = url && this.ac ? fetch(url).then(r => r.arrayBuffer()).then(b => this.ac!.decodeAudioData(b)).catch(() => null) : Promise.resolve(null);
      this.buffers.set(name, p);
    }
    return p;
  }

  async play(name: string) {
    if (!this.ac || !settings.get().geluid) return;
    if (fileByName.has(name)) {
      const buf = await this.load(name);
      if (buf) { const s = this.ac.createBufferSource(); s.buffer = buf; s.connect(this.sfx); s.start(); return; }
    }
    if (name.startsWith('stem-')) return; // ingesproken hulpzinnen alleen als er een bestand is
    (SYNTH[name] ?? generic(name))(this.ac, this.sfx, this.ac.currentTime + 0.01);
  }

  /** Spinnende poes: laag geruis dat ongeveer 24 keer per seconde aanzwelt. */
  speelSpin(duur: number) {
    if (!this.ac || !settings.get().geluid) return;
    const ac = this.ac, n = Math.ceil(ac.sampleRate * duur), buf = ac.createBuffer(1, n, ac.sampleRate), d = buf.getChannelData(0);
    let laag = 0;
    for (let i = 0; i < n; i++) {
      const t = i / ac.sampleRate;
      laag += (Math.random() * 2 - 1 - laag) * 0.06;
      d[i] = laag * 2.6 * (0.5 + 0.5 * Math.sin(2 * Math.PI * 24 * t)) ** 2 * Math.sin(Math.PI * t / duur) ** 0.5;
    }
    const s = ac.createBufferSource(); s.buffer = buf; s.connect(this.sfx); s.start();
  }

  heeft(name: string) { return fileByName.has(name); }
  /** Een lang bestand (zoals een ingesproken verhaaltje), met duur en stopknop. */
  async speelLang(name: string): Promise<{ duur: number; stop: () => void } | null> {
    if (!this.ac || !fileByName.has(name)) return null;
    const buf = await this.load(name);
    if (!buf) return null;
    const s = this.ac.createBufferSource(); s.buffer = buf; s.connect(this.sfx); s.start();
    return { duur: buf.duration, stop: () => { try { s.stop(); } catch { /* al klaar */ } } };
  }

  /**
   * Dansliedje na het tot leven komen. Speelt assets/sounds/liedje-<thema>.mp3 of liedje.mp3 als die er is,
   * anders een vrolijk gesynthetiseerd deuntje. Geeft tempo en duur terug zodat de tekening op de maat kan dansen.
   */
  async liedje(thema: string): Promise<{ bpm: number; duur: number; stop: () => void }> {
    const bpm = 132, beat = 60 / bpm;
    if (!this.ac || !settings.get().geluid) return { bpm, duur: 16 * beat, stop: () => {} };
    for (const naam of [`liedje-${thema}`, 'liedje']) {
      if (fileByName.has(naam)) { const r = await this.speelLang(naam); if (r) return { bpm, ...r }; }
    }
    const ac = this.ac, out = this.sfx;
    const keuze = [...thema].reduce((a, c) => a + c.charCodeAt(0), 0) % LIEDJES.length;
    const mel = LIEDJES[keuze];
    const t0 = ac.currentTime + 0.05;
    const g = ac.createGain(); g.gain.value = 1; g.connect(out);
    mel.forEach((f, i) => {
      const t = t0 + i * beat / 2;
      if (f) tone(ac, g, t, f, f, beat * 0.45, 'square', 0.07), tone(ac, g, t, f * 2, f * 2, beat * 0.3, 'sine', 0.05);
      if (i % 2 === 0) {
        const b = [131, 165, 196, 175][Math.floor(i / 8) % 4];
        tone(ac, g, t, b, b, beat * 0.5, 'triangle', 0.16);           // bas
        if (i % 4 === 0) tone(ac, g, t, 120, 45, 0.12, 'sine', 0.35); // trommel
        else noise(ac, g, t, 0.06, 0.12, 6000);                        // tik
      }
    });
    return { bpm, duur: mel.length * beat / 2, stop: () => { g.gain.setTargetAtTime(0, ac.currentTime, 0.05); } };
  }

  /* ---------- achtergrondmuziek ---------- */
  private async startMusic() {
    if (!this.ac || this.musicTimer || this.musicNode) return;
    if (fileByName.has('muziek')) {
      const buf = await this.load('muziek');
      if (buf && settings.get().muziek && !this.musicNode) {
        const s = this.ac.createBufferSource(); s.buffer = buf; s.loop = true; s.connect(this.musicGain); s.start();
        this.musicNode = s;
        return;
      }
    }
    // placeholder: een zacht, vrolijk deuntje
    const mel = [523, 587, 659, 784, 659, 587, 523, 0, 587, 659, 698, 880, 784, 659, 587, 0, 523, 659, 784, 1047, 988, 784, 659, 0, 698, 659, 587, 523, 587, 523, 0, 0];
    const bass = [131, 131, 196, 196, 147, 147, 196, 196];
    this.nextNote = this.ac.currentTime + 0.1;
    this.step = 0;
    const beat = 0.28;
    const tick = () => {
      if (!this.ac) return;
      while (this.nextNote < this.ac.currentTime + 0.6) {
        const f = mel[this.step % mel.length];
        if (f) tone(this.ac, this.musicGain, this.nextNote, f, f, beat * 0.9, 'sine', 0.12);
        if (this.step % 4 === 0) tone(this.ac, this.musicGain, this.nextNote, bass[(this.step / 4) % bass.length], bass[(this.step / 4) % bass.length], beat * 3.5, 'triangle', 0.1);
        this.nextNote += beat; this.step++;
      }
    };
    tick();
    this.musicTimer = window.setInterval(tick, 200);
  }
  private stopMusic() {
    if (this.musicTimer) { clearInterval(this.musicTimer); this.musicTimer = 0; }
    if (this.musicNode) { this.musicNode.stop(); this.musicNode = null; }
  }
  /** Muziek zachter tijdens het tot leven komen. */
  duck(on: boolean | 'stil' | 'uit') {
    if (!this.ac) return;
    this.musicGain.gain.setTargetAtTime(on === 'uit' ? 0 : on === 'stil' ? 0.04 : on ? 0.12 : 0.35, this.ac.currentTime, 0.2);
  }
  suspendAll(hidden: boolean) {
    if (!this.ac) return;
    if (hidden) this.ac.suspend(); else this.ac.resume();
  }
}

// drie korte, vrolijke deuntjes (achtste noten, 0 = rust)
const LIEDJES: number[][] = [
  [523, 523, 659, 784, 880, 784, 659, 0, 587, 587, 698, 880, 784, 698, 587, 0, 523, 659, 784, 1047, 988, 880, 784, 0, 659, 784, 659, 587, 523, 0, 523, 0],
  [392, 523, 523, 659, 523, 659, 784, 0, 698, 659, 587, 659, 523, 0, 392, 0, 440, 523, 587, 659, 698, 784, 880, 0, 784, 659, 587, 494, 523, 0, 523, 0],
  [659, 0, 659, 784, 659, 523, 587, 0, 698, 0, 698, 880, 698, 587, 659, 0, 784, 880, 784, 659, 587, 659, 523, 0, 587, 659, 587, 494, 523, 0, 0, 0]
];

export const sound = new Sound();
document.addEventListener('visibilitychange', () => sound.suspendAll(document.hidden));
