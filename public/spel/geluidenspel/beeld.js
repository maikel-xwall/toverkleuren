// Beeld van het spel: kleuren, pictogrammen, foto's per woord en de plaatjes op de themakaarten.
export const KLEUR = {
 inkt: '#14213D', wit: '#FFFFFF',
 geel: { vlak: '#FFC629', licht: '#FFDC7A', tekst: '#14213D' },
 blauw: { vlak: '#2D74E0', licht: '#5D97F0', tekst: '#FFFFFF' },
 rood: { vlak: '#F2583A', licht: '#F88F78', tekst: '#FFFFFF' },
 groen: { vlak: '#2C9C5E', licht: '#73C095', tekst: '#FFFFFF' }
};
export const SPELERS = [KLEUR.blauw, KLEUR.geel, KLEUR.rood, KLEUR.groen];

const lijn = (d, b = 3.4) => '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="' + b + '" stroke-linecap="round" stroke-linejoin="round">' + d + '</svg>';
export const ICOON = {
 terug: lijn('<path d="M20 12H5M11 5l-7 7 7 7"/>'),
 verder: lijn('<path d="M4 12h15M13 5l7 7-7 7"/>'),
 goed: lijn('<path d="M4 13l5.500 5.500L20 6.500"/>', 4.4),
 fout: lijn('<path d="M5 5l14 14M19 5L5 19"/>', 4.6),
 opnieuw: lijn('<path d="M19.500 12a7.500 7.500 0 1 1-2.400-5.500M19.500 3v4.500H15"/>', 3),
 raster: '<svg class="ic" viewBox="0 0 20 20" aria-hidden="true" fill="currentColor"><rect x="1" y="1" width="8" height="8" rx="1.500"/><rect x="11" y="1" width="8" height="8" rx="1.500"/><rect x="1" y="11" width="8" height="8" rx="1.500"/><rect x="11" y="11" width="8" height="8" rx="1.500"/></svg>',
 geluid: '<svg class="ic" viewBox="0 0 48 48" aria-hidden="true"><path d="M6 18h8L27 7v34L14 30H6z" fill="currentColor"/><path d="M33 16c4 4.500 4 11.500 0 16M39 10c8 8 8 20 0 28" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/></svg>',
 beker: '<svg class="ic" viewBox="0 0 48 48" aria-hidden="true"><path d="M14 5h20v4h9c0 10-4 15-11 16-1.500 3-3.500 5-6 5.500V37h8v6H14v-6h8v-6.500c-2.500-.5-4.500-2.500-6-5.500C9 24 5 19 5 9h9zm0 8.500H9.500c.6 3.500 2.200 5.500 4.900 6.500zm20 0V20c2.700-1 4.300-3 4.900-6.500z" fill="currentColor"/></svg>',
 speler: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><circle cx="12" cy="6.500" r="5"/><path d="M2.500 23c0-6.500 4-9.500 9.500-9.500s9.500 3 9.500 9.500z"/></svg>'
};
export const medaille = soort => {
 const [a, b] = { gold: ['#FFC629', '#D99A00'], silver: ['#D5DBE3', '#98A3B2'], bronze: ['#D9925A', '#A8622E'] }[soort];
 return '<svg class="medaille" viewBox="0 0 80 100" aria-hidden="true"><path d="M16 0h20l12 34H30zM64 0H44L32 34h18z" fill="#14213D"/><circle cx="40" cy="62" r="34" fill="' + b + '"/><circle cx="40" cy="62" r="26" fill="' + a + '"/><path d="M40 44l5.300 11.600 12.700 1.500-9.400 8.600 2.500 12.500L40 72l-11.100 6.200 2.500-12.500-9.400-8.600 12.700-1.500z" fill="' + b + '"/></svg>';
};
export const LOGO = '<svg class="logo" role="img" aria-label="X-Wall" viewBox="0 0 450.66 141.73" fill="currentColor"><g><g><path d="M132.82,34,82.33,35A4.61,4.61,0,0,1,79,27.11L104.73,1.35a4.61,4.61,0,0,1,6.53,0L136,26.08A4.61,4.61,0,0,1,132.82,34"/><path d="M106.52,70.87l-22-22L37,1.35a4.61,4.61,0,0,0-6.53,0L1.35,30.48a4.61,4.61,0,0,0,0,6.53l21,21a18.23,18.23,0,0,1,0,25.78l-21,21a4.61,4.61,0,0,0,0,6.53l29.12,29.13a4.61,4.61,0,0,0,6.53,0l33.86-33.86.08.08L88.81,88.73l-9.51,22.1a4.62,4.62,0,0,0,1,5.09l24.46,24.46a4.61,4.61,0,0,0,6.53,0l29.12-29.12a4.61,4.61,0,0,0,0-6.53Z"/><path d="M339.14,93.54H327l-5.54-13.61-3.7-9.07-9.15-24.18-9.32,24.18h17.27a.84.84,0,0,1,.78,1.16l-3,7.39a.84.84,0,0,1-.78.52H295.72l-5.37,13.61H278.51l5.92-13.6,3.95-9.07,16-36.78h9.16Z"/><polygon points="358.45 34.08 369.03 34.08 369.03 84.13 394.31 84.13 394.31 93.54 358.45 93.54 358.45 34.08"/><polygon points="414.8 34.08 425.38 34.08 425.38 84.13 450.66 84.13 450.66 93.54 414.8 93.54 414.8 34.08"/><polygon points="204.13 70.54 193.6 70.54 182.94 34.09 194.53 34.09 204.13 70.54"/><polygon points="266.25 34.09 248.87 93.54 238.62 93.54 224.68 48.95 224.51 48.95 210.57 93.54 200.33 93.54 196.25 79.61 205.29 79.61 205.99 77.56 205.99 77.55 208.25 70.87 208.27 70.87 219.3 34.09 230.22 34.09 241.04 70.87 245.09 70.87 254.99 34.09 266.25 34.09"/><path d="M183,70.54l-3.7,9.07H158.57a.84.84,0,0,1-.78-1.16l3-7.39a.84.84,0,0,1,.78-.52Z"/></g></g></svg>';

// ---- foto's: files/v4_<naam>.webp. Een foto vervangen? Zet een bestand met dezelfde naam terug.
export const SCENES = new Set('badmeester berg buik buschauffeur dierenarts elleboog fluisteren hagel kapper knie metro nek roepen rug slager storm strand tandarts tanden_poetsen verkoper dokter douche lachen leraar lezen man meer mist onweer regen regenboog rennen slapen sneeuw wind'.split(' ')); // deze vullen het hele vak
export const TOT_ONDER = new Set('clown haar kin kok tekenen zwaaien astronaut bakker bouwer drinken eten fluiten_mond gapen hand hoesten hoofd huilen klappen kunstenaar niezen piloot politieagent praten schrijven vinger wetenschapper zingen'.split(' ')); // onderaan afgesneden: staan op de rand van het vak
const ANDERS = { 'pinguïn': 'pinguin', 'maïs': 'mais', 'fluiten': 'fluiten_mond', 'zangeres': 'zanger', 'föhn': 'fohn', 'skiën': 'skien', 'tanden poetsen': 'tanden_poetsen' };
const FOTO_THEMAS = new Set('animals farm wild instruments transport weather home human birds rhyme food body emotions jobs verbs'.split(' '));
export function fotoVan(cat, item) {
 if (cat.id === 'quantity') return 'appel';
 if (!FOTO_THEMAS.has(cat.id)) return null;
 const n = (cat.id === 'rhyme' ? item.answer : item.nl).toLowerCase();
 if (cat.id === 'emotions') return 'emo_' + n;
 return ANDERS[n] || n;
}
export const bestand = naam => 'v4_' + naam + '.webp';

const VORMEN = {
 Vierkant: '<rect x="14" y="14" width="72" height="72" rx="3"/>', Driehoek: '<path d="M50 12L92 86H8z"/>', Cirkel: '<circle cx="50" cy="50" r="39"/>',
 Ster: '<path d="M50 7l12.500 28.500 31 3.200-23.200 20.700 6.600 30.400L50 74.200 23.100 89.800l6.600-30.400L6.500 38.700l31-3.200z"/>', Zeshoek: '<path d="M50 9l36 20.500v41L50 91 14 70.500v-41z"/>',
 Ovaal: '<ellipse cx="50" cy="50" rx="44" ry="27"/>', Rechthoek: '<rect x="6" y="27" width="88" height="46" rx="3"/>', Kruis: '<path d="M36 10h28v26h26v28H64v26H36V64H10V36h26z"/>',
 Hart: '<path d="M50 88C18 66 8 50 8 34C8 20 18 11 30 11C39 11 46 16 50 24C54 16 61 11 70 11C82 11 92 20 92 34C92 50 82 66 50 88z"/>', Ruit: '<path d="M50 6L84 50 50 94 16 50z"/>',
 Pijl: '<path d="M8 38H54V16L92 50 54 84V62H8z"/>', Vijfhoek: '<path d="M50 9L91 39 75.500 87H24.500L9 39z"/>', 'Halve cirkel': '<path d="M8 70A42 42 0 0 1 92 70z"/>'
};
export const vorm = naam => '<svg class="tekening" viewBox="0 0 100 100" aria-hidden="true" fill="currentColor">' + VORMEN[naam] + '</svg>';
export function klok(uur) {
 const p = (h, r) => [50 + r * Math.sin(h * Math.PI / 6), 50 - r * Math.cos(h * Math.PI / 6)].map(x => x.toFixed(1));
 let s = '<svg class="tekening" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="46" fill="#14213D"/><circle cx="50" cy="50" r="41" fill="#fff"/>';
 for (let h = 1; h <= 12; h++) { const [x, y] = p(h, 32); s += '<text x="' + x + '" y="' + (+y + 3.6) + '" font-size="10.500" font-weight="700" text-anchor="middle" fill="#14213D">' + h + '</text>'; }
 const [a, b] = p(uur, 17.500); // bij een half uur wijst de grote wijzer naar de 6
 return s + '<path d="M50 50V' + (uur % 1 ? 78 : 22) + '" stroke="#14213D" stroke-width="3.400" stroke-linecap="round"/><path d="M50 50L' + a + ' ' + b + '" stroke="#F2583A" stroke-width="5" stroke-linecap="round"/><circle cx="50" cy="50" r="3.600" fill="#14213D"/></svg>';
}
// Plaatje op de themakaart: een foto, of een tekening bij letters, cijfers, kleuren, vormen en tijd.
export const KAART = {
 animals: 'hond', farm: 'koe', wild: 'leeuw', instruments: 'gitaar', transport: 'brandweerwagen', weather: 'zon', home: 'wekker', human: 'zingen', birds: 'papegaai', food: 'aardbei', body: 'hand', emotions: 'emo_blij', jobs: 'bakker', verbs: 'springen',
 numbers: '<b class="groot">123</b>', numbers20: '<b class="groot">20</b>', letters: '<b class="groot">ABC</b>', arithmetic: '<b class="groot">1+2</b>',
 colors: '<span class="stalen">' + ['#e84e55', '#2484e0', '#ffdf39', '#34b865', '#fc8c28', '#9251cb'].map(k => '<i style="background:' + k + '"></i>').join('') + '</span>',
 shapes: '<span class="vormen">' + vorm('Driehoek') + vorm('Cirkel') + vorm('Vierkant') + '</span>', time: klok(3),
 initial: ['<b class="groot">A</b>', 'appel'], rhyme: ['muis', 'huis'], quantity: ['appel', 'appel', 'appel']
};
