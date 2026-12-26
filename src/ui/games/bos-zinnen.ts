// Sentences of the "bos" game. No DOM code here: tools/stem/maak.mjs also loads this file (outside the browser).

export const WELKOM = 'Welkom in het bos! Tik op de dieren.';
export const TIK = 'Tik op de dieren.';
export const SLEEP = 'Je kunt de dieren ook verslepen.';

/** What each animal "says" when tapped (spoken by the voice when there is no real recorded sound). */
export const GELUID = {
  hert: 'Kijk mij springen!',
  vos: 'Kef kef!',
  konijn: 'Hop hop hop!',
  eekhoorn: 'Ik klim omhoog!',
  uil: 'Oehoe!',
  egel: 'Snuf snuf!',
  beer: 'Brom brom!',
  das: 'Grom grom!',
  specht: 'Tok tok tok!',
  mila: 'Hallo!'
} as const;

export const Z = {
  ritsel: 'Ritsel ritsel!',
  kegel: 'Een dennenappel!',
  kiekeboe: 'Kiekeboe!',
  plons: 'Plons!',
  zoem: 'Zoem zoem!',
  warm: 'Lekker warm!',
  tent: 'Een knuffelbeer!',
  boing: 'Boing boing!',
  mjam: 'Mjam mjam!',
  honing: 'Mjam, honing!'
} as const;

export const zinnen: string[] = [...new Set([WELKOM, TIK, SLEEP, ...Object.values(GELUID), ...Object.values(Z)])];
