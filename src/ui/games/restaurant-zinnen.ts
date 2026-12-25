// Sentences of the "restaurant" game. No DOM code here: tools/stem/maak.mjs also loads this file (outside the browser).
// An order is built from short separate sentences ("Ik wil graag een pizza." + "Met ui." + "En paprika."),
// so every part is recorded only once.

export type Gerecht = 'pizza' | 'burger' | 'ijs' | 'pannenkoek';

/** Ingredients with how they are said: `naam` in "Met …", "En …" and "Oei, er moet nog … op!", `geen` in "Hmm, ik wil geen …". */
export const DINGEN = {
  ui: { naam: 'ui', geen: 'ui' },
  paprika: { naam: 'paprika', geen: 'paprika' },
  tomaat: { naam: 'tomaat', geen: 'tomaat' },
  champignon: { naam: 'champignons', geen: 'champignons' },
  ananas: { naam: 'ananas', geen: 'ananas' },
  mais: { naam: 'maïs', geen: 'maïs' },
  olijf: { naam: 'olijven', geen: 'olijven' },
  salami: { naam: 'salami', geen: 'salami' },
  kaas: { naam: 'kaas', geen: 'kaas' },
  sla: { naam: 'sla', geen: 'sla' },
  augurk: { naam: 'augurk', geen: 'augurk' },
  ketchup: { naam: 'ketchup', geen: 'ketchup' },
  aardbei: { naam: 'aardbei', geen: 'aardbei' },
  vanille: { naam: 'vanille', geen: 'vanille' },
  chocola: { naam: 'chocola', geen: 'chocola' },
  pistache: { naam: 'pistache', geen: 'pistache' },
  bosbes: { naam: 'bosbes', geen: 'bosbes' },
  spikkels: { naam: 'spikkels', geen: 'spikkels' },
  kers: { naam: 'een kers', geen: 'kers' },
  slagroom: { naam: 'slagroom', geen: 'slagroom' },
  stroop: { naam: 'stroop', geen: 'stroop' },
  suiker: { naam: 'poedersuiker', geen: 'poedersuiker' },
  aardbeien: { naam: 'aardbeien', geen: 'aardbeien' },
  banaan: { naam: 'banaan', geen: 'banaan' }
} as const;
export type Ding = keyof typeof DINGEN;

/** Which ingredients belong to which dish. */
export const MENU: Record<Gerecht, Ding[]> = {
  pizza: ['ui', 'paprika', 'tomaat', 'champignon', 'ananas', 'mais', 'olijf', 'salami'],
  burger: ['kaas', 'sla', 'tomaat', 'ui', 'augurk', 'ketchup'],
  ijs: ['aardbei', 'vanille', 'chocola', 'pistache', 'bosbes', 'spikkels', 'kers', 'slagroom'],
  pannenkoek: ['stroop', 'suiker', 'aardbeien', 'banaan', 'slagroom', 'chocola']
};

export const WELKOM = 'Welkom in het restaurant van Mila!';
export const UITLEG = 'Tik op wat de gast wil.';
export const DAAR = 'Daar komt een gast!';
export const HALLO = 'Hallo Mila!';
export const GROEN = 'Klaar? Druk op de groene knop!';
export const AF = 'Tik erop, dan gaat het eraf.';
export const VOL = 'Het ijsje is vol!';
export const LEKKER = 'Mmm, lekker!';
export const DAG = 'Dag Mila!';

export const WIL: Record<Gerecht, string> = {
  pizza: 'Ik wil graag een pizza.',
  burger: 'Ik wil graag een hamburger.',
  ijs: 'Ik wil graag een ijsje.',
  pannenkoek: 'Ik wil graag een pannenkoek.'
};

/** Said when the green button is pressed and the dish is correct. */
export const MAKEN: Record<Gerecht, string> = {
  pizza: 'De pizza gaat in de oven!',
  burger: 'Het broodje gaat erop!',
  ijs: 'Wat een mooi ijsje!',
  pannenkoek: 'Hup, omdraaien!'
};

export const DANK: Record<Gerecht, string> = {
  pizza: 'Dank je wel, Mila, voor de lekkere pizza!',
  burger: 'Dank je wel, Mila, voor de lekkere hamburger!',
  ijs: 'Dank je wel, Mila, voor het lekkere ijsje!',
  pannenkoek: 'Dank je wel, Mila, voor de lekkere pannenkoek!'
};

export const met = (d: Ding) => `Met ${DINGEN[d].naam}.`;
export const en = (d: Ding) => `En ${DINGEN[d].naam}.`;
export const nogOp = (d: Ding) => `Oei, er moet nog ${DINGEN[d].naam} op!`;
export const geen = (d: Ding) => `Hmm, ik wil geen ${DINGEN[d].geen}.`;

const alle = Object.keys(DINGEN) as Ding[];
export const zinnen: string[] = [...new Set([
  WELKOM, UITLEG, DAAR, HALLO, GROEN, AF, VOL, LEKKER, DAG,
  ...Object.values(WIL), ...Object.values(MAKEN), ...Object.values(DANK),
  ...alle.map(met), ...alle.map(en), ...alle.map(nogOp), ...alle.map(geen)
])];
