// Sentences of the "dokter" game. No DOM code here: tools/stem/maak.mjs also loads this file (outside the browser).

/** Kinds of treatment steps. */
export type Stap = 'spray' | 'zalf' | 'pleister' | 'verband' | 'ijs' | 'luister' | 'sticker' | 'lolly';

export const EERSTE = 'Hier is je eerste patiënt.';
export const VOLGENDE = 'Daar is de volgende patiënt.';
export const LAATSTE = 'Daar is je laatste patiënt.';
export const DRUK = 'Druk maar goed aan!';
export const DANK = 'Dank je wel, dokter Mila!';

/** "Au!" sentence per patient (index = patient). */
export const PIJN = [
  'Au! Daan heeft pijn aan zijn knie.',
  'Au! Lotte heeft een bult op haar hoofd.',
  'Au! Beer heeft een gaatje in zijn arm.',
  'Au! Opa heeft pijn aan zijn vinger.',
  'Au! Sam heeft een schaafwond op zijn arm.'
];

/** What to do in a step. */
export const OPDRACHT: Record<Stap, string> = {
  spray: 'Maak de wond schoon.',
  zalf: 'Doe er een zalfje op.',
  pleister: 'Plak er een pleister op.',
  verband: 'Doe er een verband om.',
  ijs: 'Leg het koude zakje op de bult.',
  luister: 'Luister naar het hartje.',
  sticker: 'Geef een mooie sticker.',
  lolly: 'Geef een lekkere lolly.'
};

/** Extra hint once the tool is picked up (how to use it). */
export const HOE: Record<Stap, string> = {
  spray: 'Spuit maar op de wond.',
  zalf: 'Wrijf maar over de wond.',
  pleister: 'Sleep de pleister naar de wond.',
  verband: 'Wrijf maar over de wond.',
  ijs: 'Hou het zakje op de bult.',
  luister: 'Hou het op de buik.',
  sticker: 'Sleep de sticker naar je patiënt.',
  lolly: 'Sleep de lolly naar je patiënt.'
};

/** When the wrong tool was tapped. */
export const OEI: Record<Stap, string> = {
  spray: 'Oei! Eerst ontsmetten!',
  zalf: 'Oei! Eerst het zalfje!',
  pleister: 'Oei! Nu de pleister!',
  verband: 'Oei! Nu het verband!',
  ijs: 'Oei! Nu het koude zakje!',
  luister: 'Oei! Eerst luisteren!',
  sticker: 'Oei! Nu de sticker!',
  lolly: 'Oei! Nu de lolly!'
};

/** Praise when a step is done. */
export const GEDAAN: Record<Stap, string> = {
  spray: 'Pssst! Mooi schoon!',
  zalf: 'Fijn zalfje!',
  pleister: 'Goed zo!',
  verband: 'Wat een mooi verband!',
  ijs: 'De bult is weg!',
  luister: 'Boem, boem! Het hartje klopt.',
  sticker: 'Wat ben je dapper!',
  lolly: 'Wat ben je dapper!'
};

export const zinnen: string[] = [...new Set([
  EERSTE, VOLGENDE, LAATSTE, DRUK, DANK, ...PIJN,
  ...Object.values(OPDRACHT), ...Object.values(HOE), ...Object.values(OEI), ...Object.values(GEDAAN)
])];
