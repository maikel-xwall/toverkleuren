// Data for "Leren" (no screen code). Also used to list all spoken sentences (alleZinnen.ts),
// so the sentences in the app and the recordings always match.
import { hoofd } from './spelData';

/* ---------- numbers ---------- */
const TOT_TWINTIG = ['nul', 'één', 'twee', 'drie', 'vier', 'vijf', 'zes', 'zeven', 'acht', 'negen', 'tien',
  'elf', 'twaalf', 'dertien', 'veertien', 'vijftien', 'zestien', 'zeventien', 'achttien', 'negentien', 'twintig'];
export function getalWoord(n: number): string {
  if (n <= 20) return TOT_TWINTIG[n];
  if (n === 30) return 'dertig';
  const e = TOT_TWINTIG[n - 20].replace('één', 'een');
  return e + (/e$/.test(e) ? 'ën' : 'en') + 'twintig';   // tweeëntwintig, drieëntwintig, vierentwintig
}
export const MAX_GETAL = 30;

/* ---------- vocabulary: 200 pictures in public/woorden/<id>.svg ---------- */
export interface Woord { id: string; naam: string }
const lijst = (s: string) => s.trim().split(/\s*,\s*/).map(x => {
  const [lidw, ...rest] = x.split(' ');
  const naam = rest.join(' ');
  return { id: naam.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z]/g, ''), naam: `${lidw} ${naam}` };
});
export const WOORDEN: Woord[] = [
  // food
  ...lijst(`de appel, de banaan, de peer, de citroen, de sinaasappel, de aardbei, de druiven, de kers, de watermeloen, de ananas,
    de wortel, de tomaat, de komkommer, de maïs, de broccoli, de paprika, de ui, de aardappel, de champignon, het brood,
    de kaas, het ei, de melk, het ijsje, de taart, het koekje, de pizza, de friet, de pannenkoek, het snoepje,
    de lolly, de cupcake, de donut, de yoghurt, de chocola, de hamburger, de pompoen, de aubergine, de kokosnoot, het glas`),
  // animals
  ...lijst(`de aap, de beer, de giraf, de leeuw, de olifant, de zebra, de tijger, de kat, de hond, de koe,
    het varken, het schaap, de kip, de eend, het paard, het konijn, de muis, de vis, de uil, de vogel,
    de vlinder, de bij, het lieveheersbeestje, de slak, de kikker, de schildpad, de krokodil, de slang, de pinguïn, de walvis,
    de dolfijn, de octopus, de krab, de egel, de vos, het hert, de ijsbeer, de papegaai, de flamingo, de spin`),
  // house
  ...lijst(`het huis, de deur, het raam, de stoel, de tafel, het bed, de bank, de lamp, de koelkast, het fornuis,
    de kast, de klok, de tv, de telefoon, de sleutel, de beker, het bord, de vork, de lepel, de pan,
    de theepot, het bad, de douche, de wc, de tandenborstel, de zeep, de handdoek, de kam, de spiegel, de emmer,
    de bezem, de schaar, het kussen, de wasmachine, de vaas, de plant, de kaars, de paraplu, de tas, de laptop`),
  // outside and vehicles
  ...lijst(`de zon, de maan, de ster, de wolk, de regenboog, de sneeuwpop, de boom, de bloem, het blad, de paddenstoel,
    de berg, de schelp, de steen, het vuur, de auto, de bus, de fiets, de trein, het vliegtuig, de boot,
    de tractor, de brandweerauto, de politieauto, de ambulance, de helikopter, de raket, de vrachtwagen, de motor, de quad, de step,
    de luchtballon, de graafmachine, het stoplicht, de brug, de tent, de iglo, het kasteel, de vuurtoren, de molen, het zandkasteel`),
  // body, clothes, toys, school
  ...lijst(`de neus, het oog, het oor, de mond, de hand, de voet, de tand, de jas, de broek, de trui,
    de jurk, de sok, de schoen, de laars, de muts, de pet, de sjaal, de handschoen, de bril, de bal,
    de pop, de teddybeer, de blokken, de vlieger, de ballon, de trommel, de gitaar, de xylofoon, de puzzel, de glijbaan,
    de schommel, de schep, de kroon, de toverstaf, het cadeau, het boek, het potlood, de rugzak, de krijtjes, de hoed`)
];
export const woordById = new Map(WOORDEN.map(w => [w.id, w]));
export const woordSrc = (id: string) => `woorden/${id}.svg`;

/* ---------- alphabet ---------- */
export const ALFABET: { letter: string; woord: string }[] = [
  ['A', 'aap'], ['B', 'bal'], ['C', 'citroen'], ['D', 'deur'], ['E', 'eend'], ['F', 'fiets'], ['G', 'giraf'],
  ['H', 'huis'], ['I', 'iglo'], ['J', 'jas'], ['K', 'kat'], ['L', 'leeuw'], ['M', 'maan'], ['N', 'neus'],
  ['O', 'olifant'], ['P', 'peer'], ['Q', 'quad'], ['R', 'raket'], ['S', 'sok'], ['T', 'tafel'], ['U', 'uil'],
  ['V', 'vis'], ['W', 'wolk'], ['X', 'xylofoon'], ['Y', 'yoghurt'], ['Z', 'zon']
].map(([letter, woord]) => ({ letter, woord }));

/* ---------- colours ---------- */
export const LEER_KLEUREN = [
  { naam: 'rood', c: '#ff4d4d' }, { naam: 'oranje', c: '#ff8a3d' }, { naam: 'geel', c: '#ffd23f' }, { naam: 'groen', c: '#2fb36b' },
  { naam: 'blauw', c: '#2f7fe0' }, { naam: 'paars', c: '#7b5cff' }, { naam: 'roze', c: '#ff6fb5' }, { naam: 'bruin', c: '#8b5a3c' },
  { naam: 'zwart', c: '#2b2233' }, { naam: 'grijs', c: '#9aa0a6' }, { naam: 'wit', c: '#ffffff' }
];

/* ---------- counting ---------- */
export const TEL_WOORDEN = ['appel', 'bal', 'eend', 'ster', 'bloem', 'auto', 'vis', 'ballon', 'aardbei', 'vlinder', 'kers', 'cupcake'];
export const TEL_AANTALLEN = [3, 4, 5, 7, 10];

/* ---------- all sentences (shared by the games and alleZinnen) ---------- */
export const LOF = ['Goed zo!', 'Super!', 'Knap hoor!', 'Helemaal goed!', 'Jij bent slim!'];
export const zin = {
  getal: (n: number) => `${hoofd(getalWoord(n))}!`,
  raakGetal: (n: number) => `Raak de ${n}!`,
  ditIsGetal: (n: number) => `Dat is ${n}.`,
  telMee: 'Tel je mee tot dertig?',
  letter: (l: string, woord: string) => `${l} van ${woord}.`,
  raakLetter: (l: string) => `Raak de ${l}!`,
  ditIsLetter: (l: string) => `Dat is de ${l}.`,
  ditIsKleur: (k: string) => `Dat is ${k}.`,
  kiesKleur: (k: string) => `Kies ${k}!`,
  maak: (naam: string, k: string) => `Maak ${naam} ${k}!`,
  gemaakt: (naam: string, k: string) => `Ja! ${hoofd(naam)} is ${k}!`,
  raakWoord: (naam: string) => `Raak ${naam}!`,
  ditIsWoord: (naam: string) => `Dat is ${naam}.`,
  telStart: 'Laten we samen tellen! Tik op elk plaatje.',
  telEind: (n: number) => `Het zijn er ${getalWoord(n)}!`,
  telVerder: 'Tik maar op de volgende.'
};
