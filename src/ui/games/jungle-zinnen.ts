// Sentences of the "jungle" game. No DOM code here: tools/stem/maak.mjs also loads this file (outside the browser).

export const WELKOM = 'Welkom in de jungle! Tik op de dieren.';
export const TIK = 'Tik op de dieren.';
export const SLEEP = 'Je kunt de dieren ook verslepen.';

/** What each animal "says" when tapped (spoken by the voice when there is no real recorded sound). */
export const GELUID = {
  aap: 'Oe oe aa aa!',
  papegaai: 'Hallo Mila!',
  olifant: 'Toeteroe!',
  leeuw: 'Brul!',
  tijger: 'Grrr!',
  giraf: 'Mjam, blaadjes!',
  krokodil: 'Hap hap!',
  slang: 'Ssss!',
  toekan: 'Kra kra!',
  kikker: 'Kwaak kwaak!',
  gorilla: 'Oe oe oe!',
  mila: 'Hallo!'
} as const;

export const Z = {
  praten: 'Ik kan praten!',
  banaan: 'Een banaan!',
  mjam: 'Mjam mjam!',
  regenboog: 'Een regenboog!',
  slinger: 'Slinger slinger!',
  vlinder: 'Een vlinder!',
  ritsel: 'Ritsel ritsel!',
  plons: 'Plons!'
} as const;

export const zinnen: string[] = [...new Set([WELKOM, TIK, SLEEP, ...Object.values(GELUID), ...Object.values(Z)])];
