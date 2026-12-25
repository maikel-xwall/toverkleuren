// Sentences of the "boerderij" game. No DOM code here: tools/stem/maak.mjs also loads this file (outside the browser).

export const WELKOM = 'Welkom op de boerderij! Tik op de dieren.';
export const TIK = 'Tik op de dieren.';
export const SLEEP = 'Je kunt de dieren ook verslepen.';

/** What each animal / thing "says" when tapped (spoken by the voice when there is no real recorded sound). */
export const GELUID = {
  koe: 'Boe!',
  varken: 'Knor knor!',
  schaap: 'Mèèè!',
  kip: 'Tok tok tok!',
  haan: 'Kukeleku!',
  eend: 'Kwak kwak!',
  pony: 'Hihihi!',
  ezel: 'Ia ia!',
  geit: 'Mèh!',
  hond: 'Woef woef!',
  kat: 'Miauw!',
  kuiken: 'Piep piep!',
  mila: 'Hallo!',
  trekker: 'Vroem vroem!',
  kruiwagen: 'Hoepla!'
} as const;

export const Z = {
  groeit: 'Kijk, het groeit!',
  bloemen: 'Mooie bloemen!',
  water: 'Geef de plantjes water!',
  mandje: 'In het mandje!',
  piep: 'Piep piep!',
  mjam: 'Mjam mjam!',
  molen: 'Draai, molen, draai!',
  zon: 'Hallo zon!',
  regen: 'Het regent!',
  vogel: 'Vlieg maar, vogeltje!',
  plons: 'Plons!',
  klop: 'Klop klop!'
} as const;

export const zinnen: string[] = [...new Set([WELKOM, TIK, SLEEP, ...Object.values(GELUID), ...Object.values(Z)])];
