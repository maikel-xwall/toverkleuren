// Stands in for Construct: gives the game its files, changes screens, and plays sound through Web Audio.
// (An iPhone lets a page start sound by itself only through an AudioContext that was opened by a touch.)
// The game's own scripts (content.js, experience.js, beeld.js, voice.js) are unchanged copies of the Construct project.
import { Experience } from './experience.js';

const wil = new URLSearchParams(location.hash.slice(1));
const meld = xwall => parent.postMessage({ xwall }, location.origin);

/* ---------- sound packs ---------- */
const pakken = {};
const bestanden = fetch('pakken.json').then(r => r.json()); // {pack: file name}
bestanden.catch(() => {});
const pakVan = n => n.startsWith('v2_music') ? 'muziek' : /^v3_([a-z]{2})_/.exec(n)?.[1] ?? 'fx';
const pak = naam => pakken[naam] ??= (async () => {
  const r = await fetch((await bestanden)[naam]);
  if (!r.ok) throw Error(naam + ' ' + r.status);
  const b = await r.arrayBuffer(), kop = new DataView(b).getUint32(0, true);
  return { lijst: JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, kop))), b, start: 4 + kop };
})().catch(e => { delete pakken[naam]; fout(); throw e; });

let ac = null;
const open = () => {
  if (!ac) ac = new (window.AudioContext || window.webkitAudioContext)();
  if (ac.state !== 'running' && !document.hidden) void ac.resume();
};
for (const s of ['pointerdown', 'pointerup', 'click', 'touchend']) addEventListener(s, open, true);
document.addEventListener('visibilitychange', () => { if (ac) void (document.hidden ? ac.suspend() : ac.resume()); });

const klaar = new Map();
async function ontcijfer(url) {
  const n = url.slice(6);
  if (!klaar.has(n)) klaar.set(n, (async () => {
    const p = await pak(pakVan(n)), plek = p.lijst[n];
    if (!plek) throw Error('geluid ' + n);
    const stuk = p.b.slice(p.start + plek[0], p.start + plek[0] + plek[1]);
    return new Promise((ja, nee) => ac.decodeAudioData(stuk, ja, nee));
  })().catch(e => { klaar.delete(n); throw e; }));
  return klaar.get(n);
}

/** The part of the browser's Audio element that the game uses. */
class Klank {
  #volume = 1; #bron = null; #sterkte = null; #beurt = 0;
  loop = false; preload = ''; currentTime = 0; onended = null; onerror = null;
  constructor(src = '') { this.src = src; }
  get volume() { return this.#volume; }
  set volume(v) { this.#volume = v; if (this.#sterkte) this.#sterkte.gain.value = v; }
  async play() {
    this.pause();
    const beurt = this.#beurt;
    open();
    const buffer = await ontcijfer(this.src);
    if (beurt !== this.#beurt) return;
    const bron = this.#bron = ac.createBufferSource(), sterkte = this.#sterkte = ac.createGain();
    bron.buffer = buffer; bron.loop = this.loop; sterkte.gain.value = this.#volume;
    bron.connect(sterkte).connect(ac.destination);
    bron.onended = () => { if (beurt === this.#beurt) { this.#bron = this.#sterkte = null; this.onended?.(); } };
    bron.start();
  }
  pause() { this.#beurt++; const b = this.#bron; this.#bron = this.#sterkte = null; if (b) { b.onended = null; b.stop(); b.disconnect(); } }
}
globalThis.Audio = Klank;

/* ---------- the Construct runtime, as far as the game needs it ---------- */
const los = parent === window; // opened on its own, outside Mila's Speelparadijs
const rt = {
  globalVars: {}, // no LINK: here there is no X-Wall portal to go back to
  assets: {
    async getProjectFileUrl(n) {
      if (!n.endsWith('.webm')) return n;
      await pak(pakVan(n));
      return 'klank:' + n;
    }
  },
  // the button Beginscherm on the title screen
  callFunction(n) { if (n === 'v2_exit' && !los) meld('weg'); },
  goToLayout(n) {
    setTimeout(() => {
      if (n === 'MainMenu_LO') return spel.title();
      if (n.startsWith('Game_p')) return spel.startGame();
      if (n === 'Completed_LO') { spel.score(); return meld('klaar'); }
      spel.menu();
    });
  }
};
const spel = new Experience(rt);
if (wil.get('geluid') === '0') spel.cfg.music = false;
if (wil.get('stem') === '0') spel.cfg.voice = false;

let gemeld = false;
function fout() {
  if (gemeld) return;
  gemeld = true;
  const d = document.createElement('div');
  d.id = 'fout';
  d.innerHTML = '<p>De geluiden konden niet worden geladen.<br>Is er internet?</p><button type="button">Opnieuw</button>';
  d.querySelector('button').onclick = () => location.reload();
  document.body.append(d);
}

spel.title();
meld('spel'); // the game has its own back buttons
void pak('fx').catch(() => {}); void pak('nl').catch(() => {});
// Works without internet from then on: once the service worker runs, fetch what it does not have yet, a few files at a time.
setTimeout(async () => {
  try {
    await navigator.serviceWorker?.ready;
    const nu = await bestanden, rij = [nu.fx, nu.nl, nu.muziek, ...await fetch('beelden.json').then(r => r.json())];
    await Promise.all([0, 1, 2, 3].map(async () => { for (let n; (n = rij.shift());) if (!await caches.match(new URL(n, location.href).href)) await fetch(n); }));
    // packs of an earlier version are no longer needed
    const kast = await caches.open('geluidenspel'), houd = new Set(Object.values(nu));
    for (const q of await kast.keys()) if (q.url.endsWith('.bin') && !houd.has(q.url.split('/').pop())) await kast.delete(q);
  } catch { /* no internet: what has been seen before is there */ }
}, 4000);
if (wil.has("test")) window.spel = spel;
