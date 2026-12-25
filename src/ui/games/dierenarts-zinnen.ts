// Sentences of the "dierenarts" game. No DOM code here: tools/stem/maak.mjs also loads this file (outside the browser).

export const WELKOM = 'Ik ben dierenarts Mila. Help je mee?';
export const DANK = 'Dank je wel, dierenarts Mila!';
export const WRIJF = 'Wrijf maar heen en weer!';

/** Gereedschap: naam met lidwoord (voor "Oei! Pak de spons."). */
export const GEREEDSCHAP = {
  spons: 'de spons',
  douche: 'de douche',
  handdoek: 'de handdoek',
  pincet: 'het pincet',
  zalf: 'de zalf',
  verband: 'het verband',
  wortel: 'de wortel',
  gieter: 'de gieter',
  hand: 'de hand',
  thermometer: 'de thermometer',
  lepel: 'de lepel',
  deken: 'het dekentje',
  borstel: 'de borstel',
  strik: 'de strik',
  appel: 'de appel'
} as const;
export type Gereedschap = keyof typeof GEREEDSCHAP;

export const oeiPak = (g: Gereedschap) => `Oei! Pak ${GEREEDSCHAP[g]}.`;

/** Alle zinnen per dier: binnenkomst, opdrachten (per stap), tussendoor, en blij aan het eind. */
export const Z = {
  hond: {
    komt: 'Hier komt een vies hondje!',
    stap: ['Was hem met de spons.', 'Spoel het schuim eraf met de douche.', 'Droog hem met de handdoek.'],
    blij: 'Wat een blij hondje!'
  },
  kat: {
    komt: 'Au! Het poesje heeft een doorn in zijn pootje.',
    stap: ['Haal de doorn eruit met het pincet.', 'Smeer er zalf op.', 'Doe er een verband om.'],
    blij: 'Wat een blij poesje!'
  },
  konijn: {
    komt: 'Hier komt een konijn. Hij heeft honger!',
    stap: ['Geef het konijn een wortel.', 'Geef hem water in het bakje.', 'Aai het konijn maar.'],
    blij: 'Wat een blij konijn!'
  },
  varken: {
    komt: 'Hier komt een ziek biggetje.',
    stap: ['Meet of hij warm is met de thermometer.', 'Geef hem een lepel medicijn.', 'Leg het dekentje over hem heen.'],
    warm: 'Oei, hij is warm. Hij is ziek.',
    blij: 'Slaap lekker, biggetje!'
  },
  pony: {
    komt: 'Hier komt een pony. Wat een klitten!',
    stap: ['Borstel zijn haren.', 'Doe een strik in zijn haar.', 'Geef de pony een appel.'],
    blij: 'Wat een mooie pony!'
  }
} as const;

/** Korte complimentjes na elke goede stap. */
export const GOED = ['Goed zo!', 'Knap gedaan!', 'Super!', 'Heel goed!'];

export const zinnen: string[] = [
  WELKOM, DANK, WRIJF,
  ...Object.values(Z).flatMap(d => Object.values(d).flatMap(x => (typeof x === 'string' ? [x] : [...x]))),
  ...GOED,
  ...(Object.keys(GEREEDSCHAP) as Gereedschap[]).map(oeiPak)
];
