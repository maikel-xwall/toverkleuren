// Sentences of the "milan" game (Super Milan). No DOM code here: tools/stem/maak.mjs also loads this file (outside the browser).

/** Mila calls from the castle (start). */
export const HELP = 'Help! Milan, help mij!';
export const TIK = 'Tik om te springen!';
export const SPRING = 'Spring!';
export const GOED = 'Goed zo!';
export const HOERA = 'Hoera!';
export const SUPER = 'Super gesprongen!';
export const OEPS = 'Oeps!';
export const OEPS_NAT = 'Oeps! Natte voeten!';
export const STERREN = 'Pak de sterren!';
export const BIJNA = 'Bijna bij het kasteel!';
export const KASTEEL = 'Daar is het kasteel!';
export const KNOP = 'Spring op de knop!';
export const POORT = 'De poort gaat open!';
/** Mila, when Milan has rescued her. */
export const DANK = 'Dank je wel, Milan! Jij bent mijn held!';

/** Praise after a good jump (in turn). */
export const LOF = [GOED, SUPER, HOERA];
/** What is said at the four flags along the way (the castle is the fifth star). */
export const VLAGGEN = [GOED, HOERA, BIJNA, KASTEEL];

export const zinnen: string[] = [HELP, TIK, SPRING, GOED, HOERA, SUPER, OEPS, OEPS_NAT, STERREN, BIJNA, KASTEEL, KNOP, POORT, DANK];
