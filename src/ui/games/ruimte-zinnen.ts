// Sentences of the "ruimte" game. No DOM code here: tools/stem/maak.mjs also loads this file (outside the browser).

export const WELKOM = 'Welkom in de ruimte! Tik op alles.';
export const TIK = 'Tik op alles.';
export const SLEEP = 'Je kunt alles ook verslepen.';

/** What each character / thing "says" when tapped. */
export const GELUID = {
  raket: 'Drie, twee, een, vlieg!',
  astronaut: 'Hallo!',
  ufo: 'Bliep bliep!',
  alien: 'Hoi hoi!',
  satelliet: 'Piep piep!',
  rover: 'Vroem vroem!',
  meteoriet: 'Boem!',
  'meteoriet-2': 'Boem!',
  planeetje: 'Ik draai rond!',
  ster: 'Twinkel twinkel!'
} as const;

export const Z = {
  zon: 'Hallo zon!',
  aarde: 'Daar wonen wij!',
  maan: 'Hallo maan!',
  slaap: 'Slaap lekker, maan.',
  ring: 'Wat een mooie ring!',
  sterren: 'Twinkel twinkel!',
  kiekeboe: 'Kiekeboe!',
  vlag: 'Hoera!',
  lichtjes: 'Lichtjes aan!',
  komeet: 'Zoef!',
  instappen: 'Klaar voor de start!'
} as const;

export const zinnen: string[] = [...new Set([WELKOM, TIK, SLEEP, ...Object.values(GELUID), ...Object.values(Z)])];
