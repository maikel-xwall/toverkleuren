// Sentences of the "prinses" game. No DOM code here: tools/stem/maak.mjs also loads this file (outside the browser).

/** The categories you can dress Mila up with (same keys as in public/spel/prinses/kast.json). */
export type Soort = 'jurk' | 'haar' | 'kroon' | 'oorbel' | 'ketting' | 'schoen' | 'staf';

export const BEGIN = 'Help Mila om een prinses te worden!';
export const KLAAR_HINT = 'Klaar? Tik op de gouden kroon!';
export const DOBBEL = 'Hocus pocus! Alles nieuw!';
export const TERUG = 'Nog mooier maken? Kies maar!';

/** What to do per category (said when you open a tab, and as a reminder). */
export const KIES: Record<Soort, string> = {
  jurk: 'Kies een mooie jurk.',
  haar: 'Kies mooi haar.',
  kroon: 'Kies een kroon.',
  oorbel: 'Kies mooie oorbellen.',
  ketting: 'Kies een ketting.',
  schoen: 'Kies mooie schoentjes.',
  staf: 'Wat neemt Mila mee?'
};

/** Short compliments while dressing up (never more than one per ~4 s). */
export const MOOI_ALGEMEEN = ['Mooi!', 'Prachtig!', 'Zo mooi!'];
export const MOOI: Record<Soort, string> = {
  jurk: 'Wat een mooie jurk!',
  haar: 'Wat mooi haar!',
  kroon: 'Wat een mooie kroon!',
  oorbel: 'Wat glinstert dat!',
  ketting: 'Wat een mooie ketting!',
  schoen: 'Wat leuke schoentjes!',
  staf: 'Wat leuk!'
};

/* ---------- the show ---------- */
export const SHOW_1 = 'Ik ben prinses Mila!';
export const SHOW_2 = 'Kijk eens hoe mooi ik ben!';
export const SHOW_DANS = 'Zullen we samen dansen?';
export const SHOW_RONDJE = 'Ik draai een rondje!';
export const SHOW_DANK = 'Dank je wel voor mijn mooie jurk!';

/** What Mila says about her dress (key = dress id). */
export const JURK_ZIN: Record<string, string> = {
  roze: 'Ik heb een roze jurk aan!',
  lila: 'Ik heb een paarse sterrenjurk aan!',
  ijs: 'Ik heb een blauwe ijsjurk aan!',
  geel: 'Ik heb een gele jurk aan!',
  rood: 'Ik heb een rode jurk met stippen aan!',
  groen: 'Ik heb een groene bloemenjurk aan!',
  regenboog: 'Ik heb een regenboogjurk aan!',
  wit: 'Ik heb een witte jurk aan!',
  zeemeermin: 'Ik ben een zeemeermin-prinses!',
  tutu: 'Ik heb een balletjurk aan!',
  nacht: 'Ik heb een sterrennacht-jurk aan!',
  oranje: 'Ik heb een oranje jurk aan!'
};

/** Hair colours: [id, colour, sentence]. The first one is Mila's own blond. */
export const HAARKLEUREN: [string, string, string][] = [
  ['blond', '#fbe08c', 'Ik heb blond haar!'],
  ['goud', '#f2b84b', 'Ik heb gouden haar!'],
  ['bruin', '#a8693a', 'Ik heb bruin haar!'],
  ['donker', '#6b4126', 'Ik heb donkerbruin haar!'],
  ['rood', '#e8743b', 'Ik heb rood haar!'],
  ['zwart', '#3d3346', 'Ik heb zwart haar!'],
  ['roze', '#ff9fd0', 'Ik heb roze haar!'],
  ['lila', '#c9a6ff', 'Ik heb paars haar!'],
  ['blauw', '#8fd0ff', 'Ik heb blauw haar!'],
  ['mint', '#9be8c8', 'Ik heb groen haar!'],
  ['zilver', '#e6e9f2', 'Ik heb zilveren haar!']
];

/** Something about the other things she wears (one is picked per show). */
export const KROON_ZIN = 'Kijk, mijn mooie kroon!';
export const STRIK_ZIN = 'Kijk, mijn mooie strik!';
export const SCHOEN_ZIN = 'Kijk, mijn mooie schoentjes!';
export const STAF_ZIN = 'Ik kan toveren!';

export const zinnen: string[] = [
  BEGIN, KLAAR_HINT, DOBBEL, TERUG,
  ...Object.values(KIES), ...MOOI_ALGEMEEN, ...Object.values(MOOI),
  SHOW_1, SHOW_2, SHOW_DANS, SHOW_RONDJE, SHOW_DANK,
  ...Object.values(JURK_ZIN), ...HAARKLEUREN.map(k => k[2]),
  KROON_ZIN, STRIK_ZIN, SCHOEN_ZIN, STAF_ZIN
];
