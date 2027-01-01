// Ear and voice of the talking cat. Everything happens in memory on the device: nothing is stored or sent.
// Oor listens for a phrase (louder than the room, until it is quiet again); verdraai() changes the pitch without changing the tempo.

export type StemSoort = 'poes' | 'muis' | 'beer';
const STEMMEN: Record<StemSoort, { toon: number; tempo: number }> = {
  poes: { toon: 2 ** (7 / 12), tempo: 1.05 },
  muis: { toon: 2.15, tempo: 1.12 },
  beer: { toon: 0.68, tempo: 0.95 }
};

/* ---------- finding a phrase ---------- */
export class Luisteraar {
  private ruis = -1;
  private voor: Float32Array[] = [];
  private zin: Float32Array[] = [];
  private bezig = false;
  private stil = 0;
  private luid = 0;
  private top = 0;
  niveau = 0;
  /** How long it has to be quiet before the phrase is over, and the longest phrase, in seconds. */
  rust = 0.7; langst = 10;
  constructor(private sr: number, private opZin: (x: Float32Array) => void, private opBegin: () => void, private opNiets: () => void) {}
  get hoort() { return this.bezig; }
  wis() { this.voor = []; this.zin = []; this.bezig = false; this.stil = this.luid = this.top = this.niveau = 0; }

  blok(x: Float32Array) {
    const dt = x.length / this.sr;
    let som = 0, gem = 0;
    for (let i = 0; i < x.length; i++) gem += x[i];
    gem /= x.length;
    for (let i = 0; i < x.length; i++) som += (x[i] - gem) ** 2;
    const rms = Math.sqrt(som / x.length);
    this.niveau = rms;
    if (this.ruis < 0) this.ruis = Math.min(0.03, rms);       // first block: how loud is this room?
    // the noise of the room: follows silence quickly and louder sound slowly
    this.ruis += (rms - this.ruis) * (rms < this.ruis ? 0.2 : this.bezig ? dt / 25 : dt / 5);
    const drempel = Math.max(0.009, this.ruis * 2.8);
    if (!this.bezig) {
      this.voor.push(x);
      while (this.voor.length * dt > 0.35) this.voor.shift();
      if (rms > drempel) {
        this.bezig = true; this.zin = this.voor; this.voor = []; this.stil = 0; this.luid = dt; this.top = rms;
        this.opBegin();
      }
      return;
    }
    this.zin.push(x);
    this.top = Math.max(this.top, rms);
    if (rms > Math.max(drempel * 0.8, this.top * 0.07)) { this.luid += dt; this.stil = 0; } else this.stil += dt;
    if (this.stil > this.rust || this.zin.length * dt > this.langst) {
      const delen = this.zin, echt = this.luid > 0.16;   // shorter is a tap on the screen or a bump
      const weg = Math.max(0, Math.floor((this.stil - 0.15) / dt));
      this.wis();
      if (!echt) { this.opNiets(); return; }
      if (weg) delen.length -= Math.min(weg, delen.length - 1);
      const uit = new Float32Array(delen.reduce((a, d) => a + d.length, 0));
      let p = 0;
      for (const d of delen) { uit.set(d, p); p += d.length; }
      this.opZin(uit);
    }
  }
}

/* ---------- another voice ---------- */
/** Longer or shorter with the same pitch (WSOLA: overlapping pieces, each moved a little so that the waves line up). */
function rek(x: Float32Array, f: number, sr: number): Float32Array {
  const hop = Math.round(sr * 0.014), ven = hop * 2, zoek = Math.round(sr * 0.009);
  const n = Math.floor(x.length * f);
  const uit = new Float32Array(n + ven);
  const w = Float32Array.from({ length: ven }, (_, i) => 0.5 - 0.5 * Math.cos(2 * Math.PI * i / ven));
  let vorig = 0;
  for (let k = 0; k * hop < n; k++) {
    let s = Math.round(k * hop / f);
    if (k) {
      const doel = vorig + hop;                            // the natural follow-up of the previous piece
      const proef = (van: number, tot: number, stap: number, dun: number) => {
        let beste = -Infinity, plek = van;
        for (let c = Math.max(0, van); c <= tot; c += stap) {
          let kruis = 0, kracht = 1e-6;
          for (let i = 0; i < ven; i += dun) { const b = x[c + i] ?? 0; kruis += (x[doel + i] ?? 0) * b; kracht += b * b; }
          const q = kruis / Math.sqrt(kracht);
          if (q > beste) { beste = q; plek = c; }
        }
        return plek;
      };
      const grof = proef(s - zoek, s + zoek, 6, 8);
      s = proef(grof - 5, grof + 5, 1, 4);
    }
    for (let i = 0; i < ven; i++) uit[k * hop + i] += (x[s + i] ?? 0) * w[i];
    vorig = s;
  }
  return uit.subarray(0, n);
}

export function verdraai(bron: Float32Array, sr: number, soort: StemSoort): Float32Array {
  const { toon, tempo } = STEMMEN[soort];
  // remove rumble, make soft voices louder
  const x = new Float32Array(bron.length);
  const a = Math.exp(-2 * Math.PI * 100 / sr);
  let vx = 0, vy = 0;
  for (let i = 0; i < x.length; i++) { vy = a * (vy + bron[i] - vx); vx = bron[i]; x[i] = vy; }
  const lang = rek(x, toon / tempo, sr);
  const uit = new Float32Array(Math.floor(lang.length / toon));
  const gem = Math.max(1, Math.round(toon));               // average neighbours when going up, against a harsh edge
  for (let i = 0; i < uit.length; i++) {
    let s = 0;
    for (let g = 0; g < gem; g++) { const p = (i + g / gem) * toon, j = Math.floor(p), r = p - j; s += (lang[j] ?? 0) * (1 - r) + (lang[j + 1] ?? 0) * r; }
    uit[i] = s / gem;
  }
  let top = 0, kracht = 0;
  for (const s of uit) { top = Math.max(top, Math.abs(s)); kracht += s * s; }
  const rms = Math.sqrt(kracht / Math.max(1, uit.length));
  const sterk = Math.min(30, 0.2 / (rms + 1e-5), 2.2 / (top + 1e-5));
  const rand = Math.min(Math.round(sr * 0.012), uit.length >> 1);
  for (let i = 0; i < uit.length; i++) uit[i] = Math.tanh(uit[i] * sterk) * 0.95 * Math.min(1, i / rand, (uit.length - 1 - i) / rand);
  return uit;
}

/** How far the mouth is open (0..1) and how round it is, 60 times per second. */
export function mondVorm(x: Float32Array, sr: number): { open: number; rond: number }[] {
  const stap = Math.round(sr / 60), uit: { open: number; rond: number }[] = [];
  for (let p = 0; p < x.length; p += stap) {
    let s = 0, nul = 0;
    const eind = Math.min(x.length, p + stap * 2);
    for (let i = p; i < eind; i++) { s += x[i] * x[i]; if (i > p && (x[i] >= 0) !== (x[i - 1] >= 0)) nul++; }
    const rms = Math.sqrt(s / (eind - p)), hoog = nul * sr / (eind - p) / 2;
    uit.push({ open: hoog > 4200 ? Math.min(0.25, rms) : Math.min(1, rms * 2.9), rond: Math.max(0, Math.min(1, 1 - (hoog - 500) / 1600)) });
  }
  return uit;
}

/* ---------- microphone and speaker ---------- */
export class Stem {
  private ac: AudioContext | null = null;
  private stroom: MediaStream | null = null;
  private bron: AudioNode | null = null;
  private knoop: AudioWorkletNode | null = null;
  private speelt: AudioBufferSourceNode | null = null;
  private start = 0;
  private vorm: { open: number; rond: number }[] = [];
  private beurt = 0;
  oor: Luisteraar | null = null;
  /** The ear is closed while the cat makes a sound itself. */
  doof = true;
  constructor(private bij: { zin(x: Float32Array): void; begin(): void; niets(): void; weg(): void }) {}
  get sr() { return this.ac?.sampleRate ?? 48000; }
  get aan() { return !!this.stroom; }

  /** Call from a tap. Gives false without a microphone (or without permission). */
  async open(): Promise<boolean> {
    if (this.stroom) return true;
    const beurt = ++this.beurt;
    let stroom: MediaStream | null = null;
    try {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ac ??= new AC();
      void this.ac.resume();
      stroom = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: true, autoGainControl: false, channelCount: 1 } });
      if (beurt !== this.beurt) { stroom.getTracks().forEach(t => t.stop()); return false; }
      await this.ac.resume();
      if (!this.knoop) {
        await this.ac.audioWorklet.addModule('spel/poes/oor.js');
        this.knoop = new AudioWorkletNode(this.ac, 'poes-oor', { numberOfInputs: 1, numberOfOutputs: 1 });
        const nul = this.ac.createGain(); nul.gain.value = 0;
        this.knoop.connect(nul).connect(this.ac.destination);   // without a destination some browsers do not run it
        this.oor = new Luisteraar(this.ac.sampleRate, this.bij.zin, this.bij.begin, this.bij.niets);
        this.knoop.port.onmessage = e => { if (!this.doof && this.stroom) this.oor!.blok(e.data as Float32Array); };
      }
      if (beurt !== this.beurt) { stroom.getTracks().forEach(t => t.stop()); return false; }
      this.stroom = stroom;
      this.bron = this.ac.createMediaStreamSource(stroom);
      this.bron.connect(this.knoop);
      stroom.getTracks()[0].onended = () => { if (this.stroom === stroom) { this.dicht(); this.bij.weg(); } };
      return true;
    } catch (e) {
      console.warn('Pratende poes: no microphone', e);
      stroom?.getTracks().forEach(t => t.stop());
      return false;
    }
  }
  /** Microphone off (the light of the phone goes out as well). */
  dicht() {
    this.beurt++;
    this.stroom?.getTracks().forEach(t => t.stop());
    this.stroom = null;
    this.bron?.disconnect(); this.bron = null;
    this.oor?.wis();
  }
  speel(x: Float32Array): Promise<void> {
    this.stop();
    const ac = this.ac;
    if (!ac || !x.length) return Promise.resolve();
    const buf = ac.createBuffer(1, x.length, ac.sampleRate);
    buf.getChannelData(0).set(x);
    const s = ac.createBufferSource(); s.buffer = buf; s.connect(ac.destination);
    this.vorm = mondVorm(x, ac.sampleRate);
    this.speelt = s; this.start = ac.currentTime;
    return new Promise(r => {
      const klaar = () => { if (this.speelt === s) this.speelt = null; r(); };
      s.onended = klaar;
      setTimeout(klaar, buf.duration * 1000 + 800);
      s.start();
    });
  }
  stop() { const s = this.speelt; this.speelt = null; try { s?.stop(); } catch { /* already done */ } }
  /** The mouth of this moment, or null when the cat is not talking. */
  mond() {
    if (!this.speelt || !this.ac) return null;
    return this.vorm[Math.floor((this.ac.currentTime - this.start) * 60)] ?? { open: 0, rond: 0 };
  }
  sluit() { this.dicht(); this.stop(); void this.ac?.close().catch(() => undefined); this.ac = null; this.knoop = null; }
}
