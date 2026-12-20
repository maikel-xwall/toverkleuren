// Gegevens van de spelletjes (zonder schermcode), ook gebruikt om alle gesproken zinnen op te sommen.
export const hoofd = (s: string) => s[0].toUpperCase() + s.slice(1);
export const een = (naam: string) => naam.replace(/^(de|het) /, 'een ');
export const GETAL = ['nul', 'één', 'twee', 'drie', 'vier', 'vijf', 'zes', 'zeven', 'acht', 'negen', 'tien'];
export const DOELKLEUREN = [
  { naam: 'rood', c: '#ff4d4d' }, { naam: 'oranje', c: '#ff8a3d' }, { naam: 'geel', c: '#ffd23f' }, { naam: 'groen', c: '#2fb36b' },
  { naam: 'blauw', c: '#2f7fe0' }, { naam: 'paars', c: '#7b5cff' }, { naam: 'roze', c: '#ff6fb5' }, { naam: 'bruin', c: '#8b5a3c' }
];
export const KLEUR_DINGEN = ['ster', 'hart', 'bloem', 'vlinder', 'ballon', 'vis', 'appel', 'auto', 'kroon', 'cupcake', 'wolk', 'diamant'];
export const TEL_DINGEN = ['ster', 'hart', 'appel', 'vis', 'ballon', 'bloem', 'vlinder', 'auto'];
export const TEL_RONDES = [{ n: 2, afl: 0 }, { n: 3, afl: 0 }, { n: 4, afl: 2 }, { n: 3, afl: 3 }, { n: 5, afl: 3 }];
export const DIEREN = [
  { id: 'koe', naam: 'de koe', geluid: 'boe' }, { id: 'varken', naam: 'het varken', geluid: 'knor knor' },
  { id: 'schaap', naam: 'het schaap', geluid: 'mèèè' }, { id: 'kip', naam: 'de kip', geluid: 'tok tok tok' },
  { id: 'haan', naam: 'de haan', geluid: 'kukeleku' }, { id: 'eend', naam: 'de eend', geluid: 'kwak kwak' },
  { id: 'ezel', naam: 'de ezel', geluid: 'ia ia' }, { id: 'hond', naam: 'de hond', geluid: 'woef woef' },
  { id: 'kat', naam: 'de kat', geluid: 'miauw' }, { id: 'leeuw', naam: 'de leeuw', geluid: 'roaar' },
  { id: 'olifant', naam: 'de olifant', geluid: 'toeteroe' }, { id: 'aap', naam: 'de aap', geluid: 'oe oe aa aa' },
  { id: 'slang', naam: 'de slang', geluid: 'sssss' }
];
