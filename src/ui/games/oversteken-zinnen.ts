// Sentences of the "oversteken" game. No DOM code here: tools/stem/maak.mjs also loads this file (outside the browser).

export const START = 'Help Mila veilig oversteken!';
export const KIJK = 'Kijk naar links. Kijk naar rechts.';
export const TIK = 'Tik om een stapje te doen.';
export const OEI = 'Oei! Pas op voor de auto. Wacht maar even.';
export const WACHT_AUTO = 'Wacht tot de auto weg is.';
export const ZEBRA = "Een zebrapad! Hier stoppen de auto's.";
export const LICHT = 'Een stoplicht. Wacht op groen.';
export const ROOD = 'Wacht! Het licht is rood.';
export const GROEN = 'Groen! Nu mag je lopen.';
export const DRUK = "Veel auto's! Kijk goed uit.";
export const VERDER = 'Nog een stapje!';

/** The five things Mila wants to reach (one per round, shuffled). */
export const DOELEN = [
  { id: 'speeltuin', src: 'woorden/glijbaan.svg', wil: 'Mila wil naar de speeltuin.', lof: 'Hoera! Mila is in de speeltuin!' },
  { id: 'ijsje', src: 'woorden/ijsje.svg', wil: 'Mila wil een ijsje.', lof: 'Joepie! Een lekker ijsje!' },
  { id: 'mama', src: 'spel/oversteken/mama.svg', wil: 'Mila wil naar mama.', lof: 'Hoera! Mila is bij mama!' },
  { id: 'ballon', src: 'woorden/ballon.svg', wil: 'Mila wil de ballon pakken.', lof: 'Joepie! Mila heeft de ballon!' },
  { id: 'hond', src: 'woorden/hond.svg', wil: 'Mila wil naar het hondje.', lof: 'Hoera! Mila is bij het hondje!' }
];

export const zinnen: string[] = [
  START, KIJK, TIK, OEI, WACHT_AUTO, ZEBRA, LICHT, ROOD, GROEN, DRUK, VERDER,
  ...DOELEN.flatMap(d => [d.wil, d.lof])
];
