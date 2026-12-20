// Stickers: kleine vrolijke plaatjes in een vak van 100×100.
// Ze worden ook gebruikt in de spelletjes (daar met een andere hoofdkleur, of wit om in te kleuren).
// `pak` = welk cadeautje ze vrijspeelt: pak 0 heb je meteen, pak 1 na 5 stempels, pak 2 na 10, enz.

const O = 'stroke="#2b2233" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"';
const W = 'fill="#fff" opacity=".55"';

export interface StickerDef {
  id: string;
  /** met lidwoord, voor zinnen als "Maak de ster geel!" */
  naam: string;
  /** meervoud, voor "Tik op alle sterren!" */
  meer: string;
  kleur: string;
  pak: number;
  svg: (c: string) => string;
}

const ster = (c: string) => `<path d="M50 6 L62 36 L94 38 L69 58 L77 90 L50 72 L23 90 L31 58 L6 38 L38 36 Z" fill="${c}" ${O}/><path d="M42 30 L50 14 L53 30 Z" ${W}/>`;
const hart = (c: string) => `<path d="M50 88 C20 66 6 50 8 32 C10 14 32 8 50 26 C68 8 90 14 92 32 C94 50 80 66 50 88 Z" fill="${c}" ${O}/><ellipse cx="28" cy="30" rx="8" ry="5" ${W} transform="rotate(-35 28 30)"/>`;

export const STICKERS: StickerDef[] = [
  { id: 'ster', naam: 'de ster', meer: 'sterren', kleur: '#ffd23f', pak: 0, svg: ster },
  { id: 'hart', naam: 'het hart', meer: 'hartjes', kleur: '#ff4d6d', pak: 0, svg: hart },
  {
    id: 'kroon', naam: 'de kroon', meer: 'kronen', kleur: '#ffc53d', pak: 0,
    svg: c => `<path d="M12 78 L8 30 L30 50 L50 16 L70 50 L92 30 L88 78 Z" fill="${c}" ${O}/><path d="M12 78 H88 V90 H12 Z" fill="${c}" ${O}/><circle cx="50" cy="62" r="7" fill="#ff6fb5" ${O}/><circle cx="28" cy="66" r="5" fill="#4fc3f7" ${O}/><circle cx="72" cy="66" r="5" fill="#4fc3f7" ${O}/>`
  },
  {
    id: 'bloem', naam: 'de bloem', meer: 'bloemen', kleur: '#ff8ac6', pak: 0,
    svg: c => [0, 72, 144, 216, 288].map(a => `<ellipse cx="50" cy="26" rx="15" ry="20" fill="${c}" ${O} transform="rotate(${a} 50 50)"/>`).join('') + `<circle cx="50" cy="50" r="14" fill="#ffd23f" ${O}/>`
  },
  {
    id: 'vlinder', naam: 'de vlinder', meer: 'vlinders', kleur: '#7b5cff', pak: 0,
    svg: c => `<path d="M50 48 C30 10 4 14 10 40 C14 56 34 54 50 52 Z" fill="${c}" ${O}/><path d="M50 48 C70 10 96 14 90 40 C86 56 66 54 50 52 Z" fill="${c}" ${O}/><path d="M50 54 C34 58 16 66 24 84 C32 94 46 76 50 62 Z" fill="${c}" ${O}/><path d="M50 54 C66 58 84 66 76 84 C68 94 54 76 50 62 Z" fill="${c}" ${O}/><ellipse cx="50" cy="56" rx="6" ry="24" fill="#2b2233"/><path d="M48 34 Q40 18 34 14 M52 34 Q60 18 66 14" fill="none" ${O}/><circle cx="26" cy="36" r="6" ${W}/><circle cx="74" cy="36" r="6" ${W}/>`
  },
  {
    id: 'zon', naam: 'de zon', meer: 'zonnetjes', kleur: '#ffd23f', pak: 0,
    svg: c => Array.from({ length: 8 }, (_, i) => `<path d="M50 4 L57 20 H43 Z" fill="#ff8a3d" ${O} transform="rotate(${i * 45} 50 50)"/>`).join('') + `<circle cx="50" cy="50" r="27" fill="${c}" ${O}/><circle cx="41" cy="46" r="4" fill="#2b2233"/><circle cx="59" cy="46" r="4" fill="#2b2233"/><path d="M40 58 Q50 67 60 58" fill="none" ${O}/>`
  },
  {
    id: 'regenboog', naam: 'de regenboog', meer: 'regenbogen', kleur: '#ff4d4d', pak: 0,
    svg: c => [[c, 42], ['#ffd23f', 33], ['#2fb36b', 24], ['#2f7fe0', 15]].map(([k, r]) => `<path d="M${50 - +r} 74 A${r} ${r} 0 0 1 ${50 + +r} 74" fill="none" stroke="#2b2233" stroke-width="14"/><path d="M${50 - +r} 74 A${r} ${r} 0 0 1 ${50 + +r} 74" fill="none" stroke="${k}" stroke-width="8"/>`).join('') + `<ellipse cx="14" cy="78" rx="13" ry="9" fill="#fff" ${O}/><ellipse cx="86" cy="78" rx="13" ry="9" fill="#fff" ${O}/>`
  },
  {
    id: 'ballon', naam: 'de ballon', meer: 'ballonnen', kleur: '#4fc3f7', pak: 0,
    svg: c => `<path d="M50 72 Q46 84 54 96" fill="none" ${O}/><ellipse cx="50" cy="38" rx="28" ry="33" fill="${c}" ${O}/><path d="M45 71 H55 L50 77 Z" fill="${c}" ${O}/><ellipse cx="38" cy="26" rx="6" ry="10" ${W} transform="rotate(20 38 26)"/>`
  },
  // pak 1
  {
    id: 'vis', naam: 'de vis', meer: 'visjes', kleur: '#ff8a3d', pak: 1,
    svg: c => `<path d="M70 50 L94 30 L94 70 Z" fill="${c}" ${O}/><ellipse cx="44" cy="50" rx="34" ry="24" fill="${c}" ${O}/><circle cx="26" cy="44" r="5" fill="#2b2233"/><path d="M48 32 Q56 50 48 68" fill="none" ${O}/><ellipse cx="34" cy="36" rx="7" ry="4" ${W}/>`
  },
  {
    id: 'ijsje', naam: 'het ijsje', meer: 'ijsjes', kleur: '#ffb3d1', pak: 1,
    svg: c => `<path d="M30 46 L50 96 L70 46 Z" fill="#f1c27d" ${O}/><path d="M38 56 L62 70 M36 66 L58 80" fill="none" stroke="#2b2233" stroke-width="3"/><circle cx="50" cy="34" r="24" fill="${c}" ${O}/><circle cx="50" cy="10" r="7" fill="#ff4d4d" ${O}/><circle cx="40" cy="26" r="5" ${W}/>`
  },
  {
    id: 'appel', naam: 'de appel', meer: 'appels', kleur: '#ff4d4d', pak: 1,
    svg: c => `<path d="M50 28 C36 16 10 22 12 50 C14 78 34 94 50 86 C66 94 86 78 88 50 C90 22 64 16 50 28 Z" fill="${c}" ${O}/><path d="M50 28 Q50 14 56 6" fill="none" ${O}/><path d="M54 18 Q70 6 80 16 Q68 26 54 18 Z" fill="#2fb36b" ${O}/><ellipse cx="30" cy="42" rx="6" ry="10" ${W} transform="rotate(25 30 42)"/>`
  },
  {
    id: 'lieveheersbeestje', naam: 'het lieveheersbeestje', meer: 'lieveheersbeestjes', kleur: '#ff4d4d', pak: 1,
    svg: c => `<circle cx="50" cy="24" r="14" fill="#2b2233"/><ellipse cx="50" cy="56" rx="34" ry="32" fill="${c}" ${O}/><path d="M50 26 V88" ${O}/><circle cx="34" cy="50" r="6" fill="#2b2233"/><circle cx="66" cy="50" r="6" fill="#2b2233"/><circle cx="36" cy="72" r="5" fill="#2b2233"/><circle cx="64" cy="72" r="5" fill="#2b2233"/><circle cx="44" cy="20" r="4" fill="#fff"/><circle cx="56" cy="20" r="4" fill="#fff"/>`
  },
  // pak 2
  {
    id: 'cupcake', naam: 'de cupcake', meer: 'cupcakes', kleur: '#c084fc', pak: 2,
    svg: c => `<path d="M22 54 L30 92 H70 L78 54 Z" fill="#ffd6a5" ${O}/><path d="M38 56 L40 92 M50 56 V92 M62 56 L60 92" fill="none" stroke="#2b2233" stroke-width="3"/><path d="M16 56 C14 40 28 36 32 38 C34 22 66 22 68 38 C72 36 86 40 84 56 Z" fill="${c}" ${O}/><circle cx="50" cy="20" r="8" fill="#ff4d4d" ${O}/>`
  },
  {
    id: 'auto', naam: 'de auto', meer: 'autootjes', kleur: '#2f7fe0', pak: 2,
    svg: c => `<path d="M8 66 V52 Q8 46 16 44 L28 42 L38 26 H66 L78 42 L88 46 Q94 48 94 56 V66 Z" fill="${c}" ${O}/><path d="M42 32 H62 L70 42 H36 Z" fill="#bfe3ff" ${O}/><circle cx="28" cy="68" r="11" fill="#2b2233"/><circle cx="74" cy="68" r="11" fill="#2b2233"/><circle cx="28" cy="68" r="4" fill="#fff"/><circle cx="74" cy="68" r="4" fill="#fff"/>`
  },
  {
    id: 'maan', naam: 'de maan', meer: 'maantjes', kleur: '#fff1a8', pak: 2,
    svg: c => `<path d="M62 10 C30 12 14 40 22 64 C30 86 60 96 82 80 C56 80 40 60 44 38 C46 26 52 16 62 10 Z" fill="${c}" ${O}/><circle cx="36" cy="54" r="3" fill="#2b2233"/><path d="M34 66 Q40 70 46 66" fill="none" stroke="#2b2233" stroke-width="3" stroke-linecap="round"/><path d="M78 24 L80 30 L86 32 L80 34 L78 40 L76 34 L70 32 L76 30 Z" fill="#ffd23f" ${O}/>`
  },
  {
    id: 'kers', naam: 'de kersen', meer: 'kersen', kleur: '#e0283c', pak: 2,
    svg: c => `<path d="M30 64 Q40 30 62 10 Q62 40 70 60" fill="none" ${O}/><path d="M62 10 Q80 6 86 18 Q72 24 62 10 Z" fill="#2fb36b" ${O}/><circle cx="30" cy="70" r="18" fill="${c}" ${O}/><circle cx="70" cy="68" r="18" fill="${c}" ${O}/><circle cx="24" cy="64" r="5" ${W}/><circle cx="64" cy="62" r="5" ${W}/>`
  },
  // pak 3
  {
    id: 'eenhoorn', naam: 'de eenhoorn', meer: 'eenhoorns', kleur: '#ffffff', pak: 3,
    svg: c => `<path d="M58 30 L74 4 L68 34 Z" fill="#ffd23f" ${O}/><path d="M30 34 C40 20 70 24 74 42 L88 64 Q92 74 82 76 Q72 76 64 70 L56 84 H30 C22 70 22 46 30 34 Z" fill="${c}" ${O}/><path d="M30 34 C20 40 14 54 18 70 C24 60 26 48 34 44 C34 54 38 62 42 66 C44 52 46 40 40 30 Z" fill="#ff8ac6" ${O}/><circle cx="62" cy="48" r="4" fill="#2b2233"/><circle cx="80" cy="68" r="2.5" fill="#2b2233"/>`
  },
  {
    id: 'raket', naam: 'de raket', meer: 'raketten', kleur: '#ff4d4d', pak: 3,
    svg: c => `<path d="M38 74 Q50 98 62 74 Z" fill="#ffd23f" ${O}/><path d="M34 60 L18 78 L36 74 Z M66 60 L82 78 L64 74 Z" fill="${c}" ${O}/><path d="M50 4 C70 20 72 50 64 74 H36 C28 50 30 20 50 4 Z" fill="#fff" ${O}/><circle cx="50" cy="40" r="10" fill="#4fc3f7" ${O}/><path d="M42 16 Q50 8 58 16 Z" fill="${c}" ${O}/>`
  },
  {
    id: 'schelp', naam: 'de schelp', meer: 'schelpen', kleur: '#ffb3a7', pak: 3,
    svg: c => `<path d="M50 88 L14 40 C20 14 80 14 86 40 Z" fill="${c}" ${O}/><path d="M50 88 L30 26 M50 88 L50 20 M50 88 L70 26" fill="none" stroke="#2b2233" stroke-width="4"/><path d="M40 86 H60 L56 94 H44 Z" fill="${c}" ${O}/>`
  },
  {
    id: 'diamant', naam: 'de diamant', meer: 'diamanten', kleur: '#4fc3f7', pak: 3,
    svg: c => `<path d="M24 14 H76 L94 38 L50 92 L6 38 Z" fill="${c}" ${O}/><path d="M6 38 H94 M30 38 L50 92 L70 38 M24 14 L36 38 L50 14 L64 38 L76 14" fill="none" stroke="#2b2233" stroke-width="3.5" stroke-linejoin="round"/><path d="M30 20 L36 32 L40 20 Z" ${W}/>`
  },
  // pak 4
  {
    id: 'noot', naam: 'de muzieknoot', meer: 'muzieknoten', kleur: '#7b5cff', pak: 4,
    svg: c => `<path d="M36 74 V20 L82 10 V62" fill="none" stroke="#2b2233" stroke-width="9" stroke-linecap="round"/><path d="M36 20 L82 10" stroke="#2b2233" stroke-width="12"/><ellipse cx="26" cy="76" rx="14" ry="11" fill="${c}" ${O}/><ellipse cx="72" cy="64" rx="14" ry="11" fill="${c}" ${O}/>`
  },
  {
    id: 'pootje', naam: 'het pootje', meer: 'pootjes', kleur: '#c89466', pak: 4,
    svg: c => `<ellipse cx="50" cy="66" rx="22" ry="19" fill="${c}" ${O}/><ellipse cx="22" cy="42" rx="9" ry="12" fill="${c}" ${O}/><ellipse cx="40" cy="26" rx="9" ry="12" fill="${c}" ${O}/><ellipse cx="60" cy="26" rx="9" ry="12" fill="${c}" ${O}/><ellipse cx="78" cy="42" rx="9" ry="12" fill="${c}" ${O}/>`
  },
  {
    id: 'wolk', naam: 'de wolk', meer: 'wolkjes', kleur: '#bfe3ff', pak: 4,
    svg: c => `<path d="M22 76 C6 76 6 52 22 52 C20 34 42 28 50 40 C56 24 82 28 80 48 C96 48 96 76 80 76 Z" fill="${c}" ${O}/><circle cx="40" cy="60" r="3.5" fill="#2b2233"/><circle cx="62" cy="60" r="3.5" fill="#2b2233"/><path d="M45 68 Q51 73 57 68" fill="none" stroke="#2b2233" stroke-width="3" stroke-linecap="round"/>`
  },
  {
    id: 'kado', naam: 'het cadeautje', meer: 'cadeautjes', kleur: '#2fb36b', pak: 4,
    svg: c => `<rect x="14" y="40" width="72" height="50" rx="4" fill="${c}" ${O}/><rect x="8" y="28" width="84" height="16" rx="4" fill="${c}" ${O}/><path d="M44 28 H56 V90 H44 Z" fill="#ffd23f" ${O}/><path d="M50 28 C36 6 18 14 30 26 Z M50 28 C64 6 82 14 70 26 Z" fill="#ffd23f" ${O}/>`
  }
];

export const stickerById = new Map(STICKERS.map(s => [s.id, s]));
export const PAKKEN = Math.max(...STICKERS.map(s => s.pak)) + 1;
/** Elke 5 stempels gaat er een cadeautje open. */
export const PER_CADEAU = 5;

export function stickerSvg(id: string, kleur?: string, size = 100): string {
  const d = stickerById.get(id);
  if (!d) return '';
  return `<svg viewBox="-4 -4 108 108" width="${size}" height="${size}" aria-hidden="true">${d.svg(kleur ?? d.kleur)}</svg>`;
}
