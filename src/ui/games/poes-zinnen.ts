// Sentences of the "poes" game (Pratende poes). No DOM code here: tools/stem/maak.mjs also loads this file (outside the browser).
// The recordings are an ElevenLabs voice turned into the voice of the cat (verdraai() in poes/stem.ts), not the reading voice of the app.
// GELUID_UIT has no recording: it is only shown, when the sound is off.

export const HOI = 'Hoi, ik ben Noedel! Tik op de microfoon!';
export const PRAAT = 'Zeg maar iets, dan zeg ik je na!';
export const MIC_UIT = 'Ik kan je niet horen. Vraag een groot mens om de microfoon aan te zetten.';
export const GELUID_UIT = 'Het geluid staat uit. Vraag een groot mens om het aan te zetten.';
/* brushing, clothes, food */
export const KAM = 'Mijn haar zit in de war. Kam jij mij?';
export const MOOI = 'Wat ben ik mooi!';
export const KLEREN = 'Wat zal ik aantrekken?';
export const HONGER = 'Ik heb honger! Wat krijg ik?';
export const LEKKER = 'Mmm, lekker!';
export const OEPS = 'Oeps! Sorry!';
/* doctor */
export const ZIEK = 'Ik ben ziek. Maak jij mij beter?';
export const KOORTS = 'Ik heb koorts. Geef mij maar een drankje.';
export const JEUK = 'Ik heb jeuk! Smeer zalf op de rode plekjes.';
export const KRAS = 'Au! Plak een pleister op de krasjes.';
export const SNOT = 'Ik heb een snotneus. Pak de zakdoek!';
export const BETER = 'Hoera, ik ben weer beter! Dank je wel!';

export const zinnen: string[] = [HOI, PRAAT, MIC_UIT, GELUID_UIT, KAM, MOOI, KLEREN, HONGER, LEKKER, OEPS, ZIEK, KOORTS, JEUK, KRAS, SNOT, BETER];
