// Verhaaltje voorlezen bij het tot leven komen.
// 1. Staat er een ingesproken bestand assets/sounds/verhaal-<thema>-<id>.mp3? Dan speelt dat.
// 2. Anders leest de Nederlandse stem van het apparaat het voor (spraaksynthese, werkt ook offline op iPhone/Android).
// 3. Geen Nederlandse stem of geluid uit? Dan alleen ondertitels, in leestempo.
import { settings } from '../store/save';
import { sound } from './sound';

export interface Verteller { klaar: Promise<void>; stop(): void }

const synth: SpeechSynthesis | undefined = typeof speechSynthesis !== 'undefined' ? speechSynthesis : undefined;

export function zinnen(tekst: string): string[] {
  return (tekst.match(/[^.!?]+[.!?]*/g) ?? []).map(z => z.trim()).filter(Boolean);
}

function nlStem(): SpeechSynthesisVoice | null | undefined {
  if (!synth) return null;
  const all = synth.getVoices();
  if (!all.length) return undefined; // nog niet geladen: laat de browser zelf kiezen met lang=nl-NL
  const nl = all.filter(v => v.lang.replace('_', '-').toLowerCase().startsWith('nl'));
  if (!nl.length) return null;
  const score = (v: SpeechSynthesisVoice) =>
    (v.lang.toLowerCase().includes('nl-nl') ? 4 : 0) + (v.localService ? 2 : 0) +
    (/premium|enhanced|siri|google|neural|natural/i.test(v.name) ? 3 : 0);
  return nl.sort((a, b) => score(b) - score(a))[0];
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
export async function testStem(): Promise<string> {
  if (!synth) return 'Deze browser kan niet voorlezen.';
  // direct vanuit de tik spreken (anders blokkeert de browser het)
  const u = new SpeechSynthesisUtterance('Hallo! Ik lees de verhaaltjes voor.');
  u.lang = 'nl-NL'; u.rate = 0.92; u.pitch = 1.15;
  const stem0 = nlStem(); if (stem0) { u.voice = stem0; u.lang = stem0.lang; }
  lopend.add(u); u.onend = u.onerror = () => lopend.delete(u);
  synth.speak(u);
  await stemmenGeladen();
  const stem = nlStem();
  if (stem) return `Stem: ${stem.name}`;
  if (stem === null) return 'Geen Nederlandse stem gevonden. Zet in de instellingen van je telefoon bij Tekst-naar-spraak de taal op Nederlands.';
  return 'Stem van het apparaat (Nederlands).';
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
    if (geluidAan && synth) await stemmenGeladen();
    if (gestopt) return;
    const stem = nlStem();
    if (!geluidAan || !synth || stem === null) { ondertitels(); return; }
    if (synth.speaking || synth.pending) synth.cancel();
    let i = 0, mislukt = 0;
    const volgende = () => {
      if (gestopt) return;
      if (i >= delen.length) { klaarZetten(); return; }
      const zin = delen[i++];
      const u = new SpeechSynthesisUtterance(zin);
      u.lang = stem?.lang ?? 'nl-NL';
      if (stem) u.voice = stem;
      u.rate = 0.92; u.pitch = 1.15;
      let klaarMet = false, gestart = false;
      const begin = performance.now();
      const door = () => {
        lopend.delete(u);
        if (klaarMet || gestopt) return;
        klaarMet = true; clearTimeout(nood);
        // klaar in een flits zonder te beginnen = er klonk niets: één keer opnieuw proberen, daarna alleen ondertitels
        if (!gestart && performance.now() - begin < leesduur(zin) * 250) {
          if (++mislukt <= 1) { i--; later(0.4, volgende); return; }
          ondertitels(undefined, i - 1); return;
        }
        later(0.25, volgende);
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
    stopBron = () => synth.cancel();
    volgende();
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
