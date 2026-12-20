// Verhaaltje voorlezen bij het tot leven komen.
// 1. Staat er een ingesproken bestand assets/sounds/verhaal-<thema>-<id>.mp3? Dan speelt dat.
// 2. Anders leest de Nederlandse stem van het apparaat het voor (spraaksynthese, werkt ook offline op iPhone/Android).
// 3. Geen Nederlandse stem of geluid uit? Dan alleen ondertitels, in leestempo.
import { settings } from '../store/save';
import { sound } from './sound';
import stemIndex from './stem-index.json';
import { TESTZIN, zinnen } from './zinnen';
export { TESTZIN };

// Ingesproken zinnen (een natuurlijke neurale stem, vooraf opgenomen): public/stem/<code>.mp3.
// Zinnen zonder opname leest de stem van het apparaat voor.
const opgenomen = new Set<string>(stemIndex.zinnen);
/** Vaste code per zin (FNV-1a), dezelfde als in tools/stem/maak.mjs. */
export function zinCode(zin: string): string {
  const s = zin.trim().replace(/\s+/g, ' ');
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193); }
  return (h >>> 0).toString(36);
}
const opname = (zin: string) => { const c = zinCode(zin); return opgenomen.has(c) ? `stem/${c}.mp3` : null; };

export interface Verteller { klaar: Promise<void>; stop(): void }

const synth: SpeechSynthesis | undefined = typeof speechSynthesis !== 'undefined' ? speechSynthesis : undefined;

export { zinnen };

// Hoe "menselijk" een stem meestal klinkt: neurale/natuurlijke stemmen eerst, robotachtige nieuwigheidsstemmen achteraan.
const stemScore = (v: SpeechSynthesisVoice) =>
  (v.lang.toLowerCase().replace('_', '-').includes('nl-nl') ? 2 : 0) +
  (/natural|neural|online|premium|enhanced|verbeterd|siri/i.test(v.name) ? 8 : 0) +
  (/google/i.test(v.name) ? 4 : 0) +
  (/eloquence|eddy|flo\b|grandma|grandpa|oma|opa|reed|rocko|sandy|shelley|espeak|compact/i.test(v.name) ? -10 : 0);

/** Alle Nederlandse stemmen op dit apparaat, de natuurlijkst klinkende eerst. */
export function nlStemmen(): SpeechSynthesisVoice[] {
  if (!synth) return [];
  return synth.getVoices()
    .filter(v => v.lang.replace('_', '-').toLowerCase().startsWith('nl'))
    .sort((a, b) => stemScore(b) - stemScore(a));
}

function nlStem(): SpeechSynthesisVoice | null | undefined {
  if (!synth) return null;
  if (!synth.getVoices().length) return undefined; // nog niet geladen: laat de browser zelf kiezen met lang=nl-NL
  const nl = nlStemmen();
  if (!nl.length) return null;
  const gekozen = settings.get().stem;
  return nl.find(v => v.voiceURI === gekozen) ?? nl[0];
}

// Rustig tempo en de natuurlijke toonhoogte van de stem: een verhoogde toon klinkt al snel als een robot.
const TEMPO = 0.9, TOON = 1.0;
function stel(u: SpeechSynthesisUtterance, stem: SpeechSynthesisVoice | null | undefined) {
  u.lang = stem?.lang ?? 'nl-NL';
  if (stem) u.voice = stem;
  u.rate = TEMPO; u.pitch = TOON;
}
synth?.addEventListener?.('voiceschanged', () => synth.getVoices());
synth?.getVoices();

/** Wacht (kort) tot de stemmen geladen zijn; op Android duurt dat soms even. */
function stemmenGeladen(ms = 1500): Promise<void> {
  if (!synth || synth.getVoices().length) return Promise.resolve();
  return new Promise(r => {
    const klaar = () => { synth.removeEventListener('voiceschanged', klaar); clearTimeout(tm); r(); };
    const tm = window.setTimeout(klaar, ms);
    synth.addEventListener('voiceschanged', klaar);
  });
}
// Chrome ruimt anders lopende zinnen op, waarna 'end' nooit komt
const lopend = new Set<SpeechSynthesisUtterance>();

/** Voor de ouders: laat de stem iets zeggen en vertel welke stem gevonden is. */

export async function testStem(apparaat = false): Promise<string> {
  if (!apparaat && zinnen(TESTZIN).every(z => opname(z))) {
    await zeg(TESTZIN);
    return 'Stem: natuurlijke voorleesstem (zit in de app, werkt ook offline).';
  }
  if (!synth) return 'Deze browser kan niet voorlezen.';
  // direct vanuit de tik spreken (anders blokkeert de browser het)
  const u = new SpeechSynthesisUtterance(TESTZIN);
  stel(u, nlStem());
  if (synth.speaking || synth.pending) synth.cancel();
  lopend.add(u); u.onend = u.onerror = () => lopend.delete(u);
  synth.speak(u);
  await stemmenGeladen();
  const stem = nlStem();
  if (stem) { const n = nlStemmen().length; return `Stem: ${stem.name}${n > 1 ? ` (${nlStemmen().indexOf(stem) + 1} van ${n})` : ''}`; }
  if (stem === null) return 'Geen Nederlandse stem gevonden. Zet in de instellingen van je telefoon bij Tekst-naar-spraak de taal op Nederlands.';
  return 'Stem van het apparaat (Nederlands).';
}

/** Voor de ouders: kies de volgende Nederlandse stem en laat hem meteen iets zeggen. */
export async function volgendeStem(): Promise<string> {
  await stemmenGeladen();
  const nl = nlStemmen();
  if (nl.length > 1) {
    const nu = nlStem();
    const i = nu ? nl.indexOf(nu) : -1;
    settings.set({ stem: nl[(i + 1) % nl.length].voiceURI });
  }
  return testStem(true);
}

/** iOS laat spraak alleen toe als de eerste zin vanuit een tik start: roep dit aan in een tik-handler. */
export function ontgrendelSpraak() {
  if (!synth || ontgrendeld) return;
  // alleen nodig op iPhone/iPad; op Android kan een lege zin de echte zinnen juist verstoren
  if (!/iPad|iPhone|iPod/.test(navigator.userAgent) && !(navigator.maxTouchPoints > 1 && /Macintosh/.test(navigator.userAgent))) return;
  ontgrendeld = true;
  const u = new SpeechSynthesisUtterance(' ');
  u.volume = 0; u.lang = 'nl-NL';
  try { synth.speak(u); } catch { /* geen spraak */ }
}
let ontgrendeld = false;

const leesduur = (zin: string) => 0.7 + zin.split(/\s+/).length * 0.33;

/** Vertelt het verhaal; onZin krijgt de zin die nu klinkt (en null aan het eind). */
export function vertel(tekst: string, bestand: string, onZin: (zin: string | null) => void): Verteller {
  const delen = zinnen(tekst);
  let gestopt = false;
  const timers: number[] = [];
  let stopBron: (() => void) | null = null;
  let klaarZetten!: () => void;
  const klaar = new Promise<void>(r => { klaarZetten = () => { if (!gestopt) onZin(null); r(); }; });
  const later = (s: number, f: () => void) => { timers.push(window.setTimeout(f, s * 1000)); };

  // ondertitels verdeeld over een bekende duur (standaard: leestempo)
  const ondertitels = (totaal?: number, vanaf = 0) => {
    const rest = delen.slice(vanaf);
    const w = rest.map(leesduur), som = w.reduce((a, b) => a + b, 0);
    totaal ??= som;
    let t = 0;
    rest.forEach((z, i) => { later(t, () => onZin(z)); t += (w[i] / som) * totaal!; });
    later(totaal, klaarZetten);
  };

  const geluidAan = settings.get().geluid;
  (async () => {
    if (geluidAan && sound.heeft(bestand)) {
      const r = await sound.speelLang(bestand);
      if (gestopt) { r?.stop(); return; }
      if (r) { stopBron = r.stop; ondertitels(r.duur); return; }
    }
    const allesOpgenomen = delen.every(z => opname(z));
    if (geluidAan && synth && !allesOpgenomen) await stemmenGeladen();
    if (gestopt) return;
    const stem = nlStem();
    if (!geluidAan || (!allesOpgenomen && (!synth || stem === null))) { ondertitels(); return; }
    if (synth && (synth.speaking || synth.pending)) synth.cancel();
    let i = 0, mislukt = 0, stopOpname: (() => void) | null = null;
    delen.forEach(z => { const u = opname(z); if (u) sound.laadUrl(u); });
    const volgende = async () => {
      if (gestopt) return;
      if (i >= delen.length) { klaarZetten(); return; }
      const zin = delen[i++];
      const url = opname(zin);
      if (url) {
        const r = await sound.speelUrl(url);
        if (gestopt) { r?.stop(); return; }
        if (r) {
          onZin(zin);
          stopOpname = r.stop;
          // vangnet voor als 'ended' uitblijft
          await Promise.race([r.klaar, new Promise(res => setTimeout(res, (r.duur + 1) * 1000))]);
          stopOpname = null;
          later(/[!?]$/.test(zin) ? 0.3 : 0.2, volgende);
          return;
        }
        if (!synth || stem === null) { ondertitels(undefined, i - 1); return; }
      }
      if (!synth) { ondertitels(undefined, i - 1); return; }
      const u = new SpeechSynthesisUtterance(zin);
      stel(u, stem);
      let klaarMet = false, gestart = false;
      const begin = performance.now();
      const door = () => {
        lopend.delete(u);
        if (klaarMet || gestopt) return;
        klaarMet = true; clearTimeout(nood);
        // klaar in een flits zonder te beginnen = er klonk niets: één keer opnieuw proberen, daarna alleen ondertitels
        if (!gestart && performance.now() - begin < leesduur(zin) * 250) {
          if (++mislukt <= 1) { i--; later(0.4, () => void volgende()); return; }
          ondertitels(undefined, i - 1); return;
        }
        later(/[!?]$/.test(zin) ? 0.5 : 0.4, () => void volgende());
      };
      // vangnet: sommige browsers sturen nooit 'end'
      const nood = window.setTimeout(door, (leesduur(zin) * 1.8 + 2) * 1000);
      u.onstart = () => { gestart = true; onZin(zin); };
      u.onend = door;
      u.onerror = door;
      onZin(zin);
      lopend.add(u);
      synth.speak(u);
      // Chrome op Android blijft soms 'gepauzeerd' hangen
      if (synth.paused) synth.resume();
    };
    stopBron = () => { stopOpname?.(); synth?.cancel(); };
    void volgende();
  })();

  return {
    klaar,
    stop() {
      gestopt = true;
      timers.forEach(clearTimeout);
      stopBron?.();
      onZin(null);
      klaarZetten();
    }
  };
}

/** Korte gesproken zin (spelletjes). Een nieuwe zin onderbreekt de vorige. */
let huidig: Verteller | null = null;
export function zeg(tekst: string, onZin: (zin: string | null) => void = () => {}): Promise<void> {
  huidig?.stop();
  const v = vertel(tekst, '', onZin);
  huidig = v;
  return v.klaar;
}
export function stilte() { huidig?.stop(); huidig = null; }
