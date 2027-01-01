// Sentences of the "poes" game (Pratende poes). No DOM code here: tools/stem/maak.mjs also loads this file (outside the browser).
// The recordings are an ElevenLabs voice turned into the voice of the cat (verdraai() in poes/stem.ts), not the reading voice of the app.
// GELUID_UIT has no recording: it is only shown, when the sound is off.

export const HOI = 'Hoi, ik ben Noedel! Tik op de microfoon!';
export const PRAAT = 'Zeg maar iets, dan zeg ik je na!';
export const MIC_UIT = 'Ik kan je niet horen. Vraag een groot mens om de microfoon aan te zetten.';
export const GELUID_UIT = 'Het geluid staat uit. Vraag een groot mens om het aan te zetten.';

export const zinnen: string[] = [HOI, PRAAT, MIC_UIT, GELUID_UIT];
