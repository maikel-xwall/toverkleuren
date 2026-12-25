// Objecten voor het kleurenspel ("Maak de ananas geel!"): de delen die het kind kleurt hebben
// fill="var(--vul)". Alle andere delen hebben een vaste, realistische kleur.
export interface KleurObject { id: string; naam: string; kleur: string; svg: string }

const V = 'fill="var(--vul)"';
const LICHT = 'fill="#fff" opacity=".35" stroke="none"';
const DONKER = 'fill="#000" opacity=".14" stroke="none"';
const OOG = (x: number, y: number, r = 6) =>
  `<circle cx="${x}" cy="${y}" r="${r + 2.5}" fill="#fff" stroke-width="2.5"/><circle cx="${x + 1}" cy="${y + 1}" r="${r - 1}" fill="#2b2233" stroke="none"/><circle cx="${x + 2.5}" cy="${y - 1.5}" r="${r / 3}" fill="#fff" stroke="none"/>`;
const w = (inner: string) =>
  `<svg viewBox="0 0 120 120"><g stroke="#2b2233" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round">${inner}</g></svg>`;

export const KLEUR_OBJECTEN: KleurObject[] = [
  { id: 'ananas', naam: 'de ananas', kleur: 'geel', svg: w(
    `<path d="M60 50C48 40 40 28 36 12 50 20 56 30 60 42 64 30 70 20 84 12 80 28 72 40 60 50Z" fill="#3cb043"/>` +
    `<path d="M60 44C54 32 54 18 60 6 66 18 66 32 60 44Z" fill="#5fd35c"/>` +
    `<ellipse cx="60" cy="80" rx="30" ry="34" ${V}/>` +
    `<path d="M40 60 78 102M34 78 62 110M52 49 88 86M80 60 42 102M86 78 58 110M68 49 32 86" fill="none" stroke-width="2" opacity=".5"/>` +
    `<ellipse cx="60" cy="80" rx="30" ry="34" fill="none"/>` +
    `<path d="M42 66C44 58 48 54 54 52" fill="none" stroke="#fff" stroke-width="4" opacity=".6"/>`) },
  { id: 'banaan', naam: 'de banaan', kleur: 'geel', svg: w(
    `<path d="M24 34C18 80 60 108 106 78 108 72 104 68 98 70 66 84 38 68 36 32Z" ${V}/>` +
    `<path d="M30 50C34 70 52 84 78 84" fill="none" stroke="#fff" stroke-width="4" opacity=".55"/>` +
    `<path d="M24 34 22 20 34 18 36 32Z" fill="#7a5230"/>` +
    `<path d="M100 70 108 72 106 78 100 78Z" fill="#4a3426" stroke-width="2.5"/>`) },
  { id: 'zon', naam: 'de zon', kleur: 'geel', svg: w(
    `<path d="M112 60 91 53 91 67ZM8 60 29 53 29 67ZM60 112 53 91 67 91ZM60 8 53 29 67 29ZM97 97 87 77 77 87ZM23 97 43 87 33 77ZM23 23 33 43 43 33ZM97 23 77 33 87 43Z" ${V}/>` +
    `<circle cx="60" cy="60" r="30" ${V}/>` +
    `<path d="M42 50C44 42 50 38 56 36" fill="none" stroke="#fff" stroke-width="4" opacity=".6"/>` +
    `<circle cx="50" cy="56" r="4" fill="#2b2233" stroke="none"/><circle cx="70" cy="56" r="4" fill="#2b2233" stroke="none"/>` +
    `<circle cx="44" cy="66" r="5" fill="#ff7b9c" opacity=".6" stroke="none"/><circle cx="76" cy="66" r="5" fill="#ff7b9c" opacity=".6" stroke="none"/>` +
    `<path d="M50 68C55 74 65 74 70 68" fill="none" stroke-width="3"/>`) },
  { id: 'citroen', naam: 'de citroen', kleur: 'geel', svg: w(
    `<path d="M70 34C76 20 92 14 104 16 100 30 86 38 70 34Z" fill="#3cb043"/>` +
    `<path d="M10 64C16 60 18 58 22 52 34 30 86 30 98 52 102 58 104 60 110 64 104 68 102 70 98 76 86 98 34 98 22 76 18 70 16 68 10 64Z" ${V}/>` +
    `<path d="M32 54C38 44 50 40 62 40" fill="none" stroke="#fff" stroke-width="4" opacity=".6"/>` +
    `<g fill="#000" opacity=".18" stroke="none"><circle cx="46" cy="70" r="2"/><circle cx="62" cy="78" r="2"/><circle cx="78" cy="66" r="2"/><circle cx="70" cy="56" r="2"/><circle cx="54" cy="60" r="2"/></g>`) },
  { id: 'kuiken', naam: 'het kuiken', kleur: 'geel', svg: w(
    `<path d="M46 106 42 114M46 106 50 114M74 106 70 114M74 106 78 114" fill="none" stroke="#f08a24" stroke-width="4"/>` +
    `<path d="M56 30C52 18 58 12 62 20 64 12 72 14 66 28Z" ${V}/>` +
    `<ellipse cx="60" cy="68" rx="38" ry="40" ${V}/>` +
    `<path d="M80 68C96 64 102 80 92 92 86 86 80 80 80 68Z" ${V}/><path d="M84 74C92 74 94 82 90 86" fill="none" stroke-width="2"/>` +
    `<path d="M34 46C38 38 44 34 50 32" fill="none" stroke="#fff" stroke-width="4" opacity=".6"/>` +
    OOG(46, 56) + OOG(72, 56) +
    `<path d="M52 68H68L60 80Z" fill="#f7931e"/>` +
    `<circle cx="38" cy="72" r="5" fill="#ff7b9c" opacity=".5" stroke="none"/>`) },
  { id: 'gras', naam: 'het gras', kleur: 'groen', svg: w(
    `<path d="M78 30V82" fill="none" stroke="#2e7d32" stroke-width="4"/>` +
    `<g fill="#fff"><circle cx="78" cy="16" r="8"/><circle cx="90" cy="26" r="8"/><circle cx="66" cy="26" r="8"/><circle cx="72" cy="38" r="8"/><circle cx="84" cy="38" r="8"/></g>` +
    `<circle cx="78" cy="29" r="7" fill="#ffd23f"/>` +
    `<path d="M8 110C12 90 12 70 6 50 18 62 24 78 26 96 28 74 24 54 18 32 34 48 40 72 40 94 44 70 46 52 54 30 58 56 56 76 54 94 62 76 70 66 86 58 78 74 72 90 72 100 80 82 90 74 104 66 96 82 92 96 94 104 98 94 104 88 114 82 110 96 110 110Z" ${V}/>` +
    `<path d="M24 100 22 80M48 100V82M86 100 88 86" fill="none" stroke-width="2" opacity=".4"/>` +
    `<path d="M14 92C15 80 14 70 12 62M44 84C46 70 48 60 52 46" fill="none" stroke="#fff" stroke-width="3" opacity=".55"/>`) },
  { id: 'kikker', naam: 'de kikker', kleur: 'groen', svg: w(
    `<ellipse cx="30" cy="104" rx="16" ry="8" ${V}/><ellipse cx="90" cy="104" rx="16" ry="8" ${V}/>` +
    `<circle cx="36" cy="42" r="17" ${V}/><circle cx="84" cy="42" r="17" ${V}/>` +
    `<ellipse cx="60" cy="74" rx="46" ry="32" ${V}/>` +
    `<path d="M22 42C24 34 28 30 34 28" fill="none" stroke="#fff" stroke-width="3" opacity=".6"/>` +
    `<ellipse cx="60" cy="88" rx="28" ry="16" ${LICHT}/>` +
    OOG(36, 42, 8) + OOG(84, 42, 8) +
    `<path d="M38 70C50 80 70 80 82 70" fill="none" stroke-width="3"/>` +
    `<circle cx="28" cy="70" r="6" fill="#ff7b9c" opacity=".5" stroke="none"/><circle cx="92" cy="70" r="6" fill="#ff7b9c" opacity=".5" stroke="none"/>`) },
  { id: 'blad', naam: 'het blad', kleur: 'groen', svg: w(
    `<path d="M24 98 10 112" fill="none" stroke-width="4"/>` +
    `<path d="M24 98C14 56 44 16 106 12 110 70 70 108 24 98Z" ${V}/>` +
    `<path d="M24 98C46 74 70 46 98 20M44 76 40 52M44 76 70 80M60 58 58 36M60 58 86 60M76 42 76 26M76 42 94 44" fill="none" stroke-width="2.5"/>` +
    `<path d="M30 70C32 52 42 36 58 26" fill="none" stroke="#fff" stroke-width="4" opacity=".55"/>`) },
  { id: 'boom', naam: 'de boom', kleur: 'groen', svg: w(
    `<path d="M52 70 48 112H72L68 70Z" fill="#8b5a3c"/><path d="M58 86V104" fill="none" stroke-width="2" opacity=".5"/>` +
    `<path d="M28 78C8 78 6 50 22 44 18 22 42 8 58 18 70 4 98 10 98 32 114 38 114 66 98 74 94 88 74 90 64 82 52 92 32 90 28 78Z" ${V}/>` +
    `<path d="M26 44C34 40 40 42 44 46M60 30C70 26 78 30 80 36M38 66C46 62 54 66 56 70M80 58C88 54 94 58 96 62" fill="none" stroke-width="2.5" opacity=".5"/>` +
    `<path d="M24 40C26 28 34 20 44 18" fill="none" stroke="#fff" stroke-width="4" opacity=".55"/>` +
    `<g fill="#ff4d4d" stroke-width="2"><circle cx="40" cy="54" r="5"/><circle cx="76" cy="44" r="5"/><circle cx="66" cy="68" r="5"/></g>`) },
  { id: 'aardbei', naam: 'de aardbei', kleur: 'rood', svg: w(
    `<path d="M60 112C30 100 14 70 20 48 26 30 46 30 60 36 74 30 94 30 100 48 106 70 90 100 60 112Z" ${V}/>` +
    `<path d="M30 54C30 46 34 42 40 40" fill="none" stroke="#fff" stroke-width="4" opacity=".55"/>` +
    `<g fill="#ffe066" stroke-width="1.5"><ellipse cx="44" cy="58" rx="2.5" ry="3.5"/><ellipse cx="62" cy="56" rx="2.5" ry="3.5"/><ellipse cx="80" cy="58" rx="2.5" ry="3.5"/><ellipse cx="36" cy="74" rx="2.5" ry="3.5"/><ellipse cx="54" cy="74" rx="2.5" ry="3.5"/><ellipse cx="72" cy="74" rx="2.5" ry="3.5"/><ellipse cx="88" cy="72" rx="2.5" ry="3.5"/><ellipse cx="46" cy="90" rx="2.5" ry="3.5"/><ellipse cx="64" cy="92" rx="2.5" ry="3.5"/><ellipse cx="78" cy="88" rx="2.5" ry="3.5"/></g>` +
    `<path d="M60 42 40 38 50 30 38 20 56 26 60 14 64 26 82 20 70 30 80 38Z" fill="#3cb043"/>` +
    `<path d="M60 18V6" fill="none" stroke="#2e7d32" stroke-width="4"/>`) },
  { id: 'tomaat', naam: 'de tomaat', kleur: 'rood', svg: w(
    `<path d="M60 26C30 20 12 40 12 64 12 92 36 108 60 108 84 108 108 92 108 64 108 40 90 20 60 26Z" ${V}/>` +
    `<path d="M24 58C26 46 34 38 44 34" fill="none" stroke="#fff" stroke-width="5" opacity=".6"/>` +
    `<path d="M60 26C56 40 54 60 56 80" fill="none" stroke-width="2" opacity=".3"/>` +
    `<path d="M60 34 44 40 48 30 34 24 52 22 60 12 68 22 86 24 72 30 76 40Z" fill="#3cb043"/>` +
    `<path d="M60 20 64 6" fill="none" stroke="#2e7d32" stroke-width="4"/>`) },
  { id: 'brandweerauto', naam: 'de brandweerauto', kleur: 'rood', svg: w(
    `<rect x="82" y="30" width="12" height="8" rx="3" fill="#4fc3f7"/>` +
    `<path d="M8 92V52H74V38H96L110 62V92Z" ${V}/>` +
    `<path d="M10 72H108V80H10Z" fill="#fff" opacity=".55" stroke="none"/>` +
    `<path d="M80 44H94L104 62H80Z" fill="#bfe6ff"/>` +
    `<path d="M14 36H70V46H14ZM24 36V46M34 36V46M44 36V46M54 36V46M64 36V46" fill="#d5d9de" stroke-width="2.5"/>` +
    `<rect x="16" y="56" width="20" height="12" rx="2" fill="#bfe6ff" stroke-width="2.5"/><rect x="44" y="56" width="20" height="12" rx="2" fill="#bfe6ff" stroke-width="2.5"/>` +
    `<path d="M74 52V90" fill="none" stroke-width="2.5"/>` +
    `<rect x="104" y="80" width="6" height="6" fill="#ffd23f" stroke-width="2"/>` +
    `<circle cx="30" cy="94" r="13" fill="#3a3440"/><circle cx="30" cy="94" r="5" fill="#c9ced3" stroke-width="2"/>` +
    `<circle cx="88" cy="94" r="13" fill="#3a3440"/><circle cx="88" cy="94" r="5" fill="#c9ced3" stroke-width="2"/>`) },
  { id: 'lieveheersbeestje', naam: 'het lieveheersbeestje', kleur: 'rood', svg: w(
    `<path d="M50 20C46 10 40 8 34 10M70 20C74 10 80 8 86 10" fill="none" stroke-width="3"/><circle cx="34" cy="10" r="3" fill="#2b2233"/><circle cx="86" cy="10" r="3" fill="#2b2233"/>` +
    `<path d="M22 60H12M22 80H10M30 98 20 106M98 60H108M98 80H110M90 98 100 106" fill="none" stroke-width="3"/>` +
    `<ellipse cx="60" cy="30" rx="22" ry="16" fill="#2b2233"/>` +
    `<circle cx="60" cy="68" r="42" ${V}/>` +
    `<path d="M60 28V110" fill="none" stroke-width="3"/>` +
    `<g fill="#2b2233" stroke="none"><circle cx="40" cy="52" r="8"/><circle cx="80" cy="52" r="8"/><circle cx="34" cy="78" r="7"/><circle cx="86" cy="78" r="7"/><circle cx="48" cy="96" r="6"/><circle cx="72" cy="96" r="6"/></g>` +
    `<path d="M28 44C32 38 38 34 44 32" fill="none" stroke="#fff" stroke-width="4" opacity=".55"/>` +
    `<circle cx="51" cy="22" r="4" fill="#fff" stroke="none"/><circle cx="69" cy="22" r="4" fill="#fff" stroke="none"/>`) },
  { id: 'wortel', naam: 'de wortel', kleur: 'oranje', svg: w(
    `<path d="M84 34C86 20 82 10 76 6 76 20 78 28 84 34ZM86 34C98 26 108 26 114 30 104 36 96 38 86 34ZM84 34C96 18 102 8 102 4 92 8 86 20 84 34Z" fill="#3cb043"/>` +
    `<path d="M68 34C82 26 98 40 88 52L24 108C18 112 12 106 16 100Z" ${V}/>` +
    `<path d="M58 50 66 56M44 68 52 74M32 86 38 90M72 46 76 50" fill="none" stroke-width="2.5"/>` +
    `<path d="M66 40C58 50 44 66 30 86" fill="none" stroke="#fff" stroke-width="4" opacity=".5"/>`) },
  { id: 'sinaasappel', naam: 'de sinaasappel', kleur: 'oranje', svg: w(
    `<circle cx="60" cy="66" r="44" ${V}/>` +
    `<path d="M28 54C32 42 40 34 50 30" fill="none" stroke="#fff" stroke-width="5" opacity=".55"/>` +
    `<g fill="#000" opacity=".16" stroke="none"><circle cx="50" cy="60" r="2"/><circle cx="66" cy="54" r="2"/><circle cx="78" cy="70" r="2"/><circle cx="58" cy="78" r="2"/><circle cx="42" cy="80" r="2"/><circle cx="74" cy="90" r="2"/><circle cx="88" cy="52" r="2"/><circle cx="56" cy="96" r="2"/></g>` +
    `<path d="M60 24 58 14" fill="none" stroke="#6b4a2b" stroke-width="4"/>` +
    `<path d="M62 18C68 6 86 4 96 10 88 22 72 24 62 18Z" fill="#3cb043"/><path d="M64 18C74 14 82 12 90 11" fill="none" stroke-width="2"/>`) },
  { id: 'pompoen', naam: 'de pompoen', kleur: 'oranje', svg: w(
    `<path d="M58 34C56 24 58 16 64 10L72 14C66 18 64 26 66 34Z" fill="#6b8e23"/>` +
    `<path d="M70 18C80 10 92 12 96 20" fill="none" stroke="#3cb043" stroke-width="3"/>` +
    `<ellipse cx="60" cy="70" rx="50" ry="38" ${V}/>` +
    `<ellipse cx="60" cy="70" rx="30" ry="38" ${V}/>` +
    `<ellipse cx="60" cy="70" rx="12" ry="38" ${V}/>` +
    `<path d="M24 56C28 46 34 40 40 38M48 50C50 44 52 40 54 38" fill="none" stroke="#fff" stroke-width="4" opacity=".5"/>`) },
  { id: 'walvis', naam: 'de walvis', kleur: 'blauw', svg: w(
    `<path d="M40 34C40 24 36 18 30 14M40 34C40 24 44 18 50 14M40 34V18" fill="none" stroke="#5bc0f5" stroke-width="4"/>` +
    `<path d="M10 70C10 46 38 36 66 40 84 44 92 54 96 62L108 46C112 42 118 46 114 54L106 70 114 84C116 90 110 94 106 88L96 78C88 94 66 100 44 98 22 96 10 86 10 70Z" ${V}/>` +
    `<path d="M14 80C26 92 60 96 86 84 76 98 30 100 14 80Z" fill="#fff" opacity=".45" stroke="none"/>` +
    `<path d="M24 52C30 46 38 44 46 44" fill="none" stroke="#fff" stroke-width="4" opacity=".55"/>` +
    OOG(32, 64) +
    `<path d="M14 76C22 80 30 80 36 76" fill="none" stroke-width="3"/>`) },
  { id: 'zee', naam: 'de zee', kleur: 'blauw', svg: w(
    `<path d="M60 14V64" fill="none" stroke="#7a5230" stroke-width="4"/>` +
    `<path d="M64 18 90 58H64Z" fill="#fff"/><path d="M56 24 36 58H56Z" fill="#fff"/>` +
    `<path d="M60 14 72 18 60 22" fill="#ff4d4d" stroke-width="2.5"/>` +
    `<path d="M28 62H92L82 80H38Z" fill="#c0703a"/>` +
    `<path d="M6 112V74C16 64 26 64 36 74 46 64 56 64 66 74 76 64 86 64 96 74 104 66 110 66 114 70V112Z" ${V}/>` +
    `<path d="M14 90C20 84 26 84 32 90M44 100C50 94 56 94 62 100M78 90C84 84 90 84 96 90" fill="none" stroke="#fff" stroke-width="3.5" opacity=".7"/>`) },
  { id: 'bosbes', naam: 'de bosbessen', kleur: 'blauw', svg: w(
    `<path d="M70 34C78 16 98 10 112 12 104 28 86 38 70 34Z" fill="#3cb043"/><path d="M72 32C84 24 96 18 106 16" fill="none" stroke-width="2"/>` +
    `<circle cx="60" cy="52" r="24" ${V}/>` +
    `<circle cx="36" cy="84" r="25" ${V}/><circle cx="84" cy="84" r="25" ${V}/>` +
    `<path d="M44 46C46 40 50 36 56 34M20 78C22 72 26 68 32 66M68 78C70 72 74 68 80 66" fill="none" stroke="#fff" stroke-width="4" opacity=".55"/>` +
    `<path d="M55 47 65 57M65 47 55 57M60 45V59M31 79 41 89M41 79 31 89M36 77V91M79 79 89 89M89 79 79 89M84 77V91" fill="none" stroke-width="2.5"/>`) },
  { id: 'druiven', naam: 'de druiven', kleur: 'paars', svg: w(
    `<path d="M60 30V8" fill="none" stroke="#7a5230" stroke-width="4"/>` +
    `<path d="M62 18C70 4 94 4 102 12 92 26 74 28 62 18Z" fill="#3cb043"/>` +
    `<g ${V}><circle cx="32" cy="42" r="14"/><circle cx="60" cy="40" r="14"/><circle cx="88" cy="42" r="14"/><circle cx="46" cy="64" r="14"/><circle cx="74" cy="64" r="14"/><circle cx="60" cy="86" r="14"/></g>` +
    `<g fill="#fff" opacity=".6" stroke="none"><circle cx="27" cy="37" r="3.5"/><circle cx="55" cy="35" r="3.5"/><circle cx="83" cy="37" r="3.5"/><circle cx="41" cy="59" r="3.5"/><circle cx="69" cy="59" r="3.5"/><circle cx="55" cy="81" r="3.5"/></g>`) },
  { id: 'aubergine', naam: 'de aubergine', kleur: 'paars', svg: w(
    `<path d="M72 34C92 34 104 54 100 80 96 104 70 116 46 106 26 98 20 76 34 62 46 50 50 34 72 34Z" ${V}/>` +
    `<path d="M38 74C40 68 44 64 50 60" fill="none" stroke="#fff" stroke-width="5" opacity=".5"/>` +
    `<path d="M76 30 80 10" fill="none" stroke="#4e7d2a" stroke-width="6"/>` +
    `<path d="M54 42C56 26 86 22 94 40 86 38 82 46 76 40 70 50 62 40 54 42Z" fill="#3cb043"/>`) },
  { id: 'varken', naam: 'het varken', kleur: 'roze', svg: w(
    `<path d="M24 44 20 12 48 28ZM96 44 100 12 72 28Z" ${V}/><path d="M26 34 24 20 38 28ZM94 34 96 20 82 28Z" ${DONKER}/>` +
    `<circle cx="60" cy="66" r="44" ${V}/>` +
    `<path d="M26 54C30 42 38 34 48 30" fill="none" stroke="#fff" stroke-width="4" opacity=".55"/>` +
    OOG(42, 54) + OOG(78, 54) +
    `<ellipse cx="60" cy="80" rx="20" ry="14" ${V}/><ellipse cx="60" cy="80" rx="20" ry="14" ${DONKER}/>` +
    `<ellipse cx="53" cy="80" rx="3.5" ry="5" fill="#2b2233" stroke="none"/><ellipse cx="67" cy="80" rx="3.5" ry="5" fill="#2b2233" stroke="none"/>` +
    `<path d="M50 98C56 102 64 102 70 98" fill="none" stroke-width="3"/>`) },
  { id: 'flamingo', naam: 'de flamingo', kleur: 'roze', svg: w(
    `<path d="M74 62V114M66 62 58 82 72 86" fill="none" stroke-width="3"/>` +
    `<path d="M50 50C28 50 18 36 24 24L36 24C32 34 38 42 56 40Z" ${V}/>` +
    `<path d="M44 46C52 32 86 30 98 40 108 50 96 64 74 64 56 64 42 58 44 46Z" ${V}/>` +
    `<path d="M62 46C70 38 86 40 92 48 84 56 70 56 62 46Z" ${DONKER}/><path d="M62 46C70 38 86 40 92 48 84 56 70 56 62 46Z" fill="none" stroke-width="2.5"/>` +
    `<path d="M98 42 110 52 100 54Z" ${V}/>` +
    `<path d="M22 20 10 30 14 36 26 28Z" fill="#fff"/><path d="M12 28 10 30 14 36 18 32Z" fill="#2b2233"/>` +
    `<circle cx="32" cy="20" r="11" ${V}/>` +
    `<circle cx="34" cy="18" r="3" fill="#2b2233" stroke="none"/><circle cx="35" cy="17" r="1" fill="#fff" stroke="none"/>`) },
  { id: 'beer', naam: 'de beer', kleur: 'bruin', svg: w(
    `<circle cx="26" cy="30" r="16" ${V}/><circle cx="94" cy="30" r="16" ${V}/>` +
    `<circle cx="26" cy="30" r="8" ${DONKER}/><circle cx="94" cy="30" r="8" ${DONKER}/>` +
    `<circle cx="60" cy="66" r="44" ${V}/>` +
    `<path d="M26 56C28 46 36 36 46 32" fill="none" stroke="#fff" stroke-width="4" opacity=".45"/>` +
    OOG(42, 56) + OOG(78, 56) +
    `<ellipse cx="60" cy="84" rx="20" ry="15" fill="#f3dcc0"/>` +
    `<ellipse cx="60" cy="77" rx="8" ry="5.5" fill="#2b2233"/>` +
    `<path d="M60 82V88M52 90C56 94 64 94 68 90" fill="none" stroke-width="3"/>`) },
  { id: 'chocola', naam: 'de chocola', kleur: 'bruin', svg: w(
    `<rect x="24" y="10" width="72" height="70" rx="6" ${V}/>` +
    `<path d="M24 34H96M24 58H96M48 10V80M72 10V80" fill="none" stroke-width="2.5"/>` +
    `<path d="M30 30V16H44M54 30V16H68M78 30V16H90M30 54V40H44M54 54V40H68M78 54V40H90" fill="none" stroke="#fff" stroke-width="2.5" opacity=".5"/>` +
    `<path d="M20 62 30 56 40 64 50 56 60 64 70 56 80 64 90 56 100 62V96H20Z" fill="#cfd6dc"/>` +
    `<path d="M18 70H102V112H18Z" fill="#e84a5f"/>` +
    `<path d="M18 82H102M18 100H102" fill="none" stroke="#ffd23f" stroke-width="4"/>` +
    `<circle cx="60" cy="91" r="7" fill="#fff" stroke-width="2.5"/>`) },
  { id: 'kraai', naam: 'de kraai', kleur: 'zwart', svg: w(
    `<path d="M58 88 54 108M72 88 76 108M48 108H60M70 108H82" fill="none" stroke="#f08a24" stroke-width="4"/>` +
    `<path d="M88 64 116 82 112 90 104 88 106 96 80 84Z" ${V}/>` +
    `<ellipse cx="64" cy="70" rx="32" ry="22" ${V}/>` +
    `<path d="M54 64C66 54 90 60 98 76 84 84 64 82 54 64Z" fill="#fff" opacity=".18" stroke="#fff" stroke-width="2"/>` +
    `<circle cx="38" cy="44" r="20" ${V}/>` +
    `<path d="M26 36C28 32 32 28 36 26" fill="none" stroke="#fff" stroke-width="3" opacity=".4"/>` +
    `<path d="M20 40 4 50 20 54Z" fill="#ffb020"/>` +
    `<circle cx="34" cy="40" r="7.5" fill="#fff" stroke="#fff" stroke-width="1.5"/><circle cx="33" cy="41" r="4" fill="#2b2233" stroke="none"/><circle cx="35" cy="39" r="1.6" fill="#fff" stroke="none"/>`) },
  { id: 'olifant', naam: 'de olifant', kleur: 'grijs', svg: w(
    `<path d="M104 60C110 66 112 74 110 80" fill="none" stroke-width="3"/>` +
    `<rect x="44" y="76" width="16" height="32" rx="5" ${V}/><rect x="84" y="76" width="16" height="32" rx="5" ${V}/>` +
    `<ellipse cx="72" cy="64" rx="36" ry="30" ${V}/>` +
    `<path d="M20 58C12 74 12 92 22 106 26 108 32 106 30 100 24 88 24 76 32 66Z" ${V}/>` +
    `<circle cx="36" cy="50" r="22" ${V}/>` +
    `<path d="M28 64C32 72 40 74 44 70" fill="#fff"/>` +
    `<ellipse cx="54" cy="54" rx="14" ry="20" ${V}/><ellipse cx="54" cy="56" rx="8" ry="13" ${DONKER}/>` +
    `<path d="M70 40C80 36 92 38 100 44" fill="none" stroke="#fff" stroke-width="4" opacity=".5"/>` +
    OOG(30, 46, 5)) },
  { id: 'muis', naam: 'de muis', kleur: 'grijs', svg: w(
    `<path d="M92 92C112 92 116 70 104 66 96 64 94 74 102 76" fill="none" stroke="#e98aa5" stroke-width="4"/>` +
    `<path d="M12 76C20 54 46 42 72 48 96 54 102 82 92 98H34C20 98 8 90 12 76Z" ${V}/>` +
    `<path d="M48 54C58 50 70 50 80 56" fill="none" stroke="#fff" stroke-width="4" opacity=".5"/>` +
    `<circle cx="60" cy="38" r="18" ${V}/><circle cx="60" cy="38" r="10" fill="#ffb3c7" stroke-width="2"/>` +
    `<ellipse cx="40" cy="100" rx="9" ry="5" fill="#ffb3c7"/><ellipse cx="76" cy="100" rx="9" ry="5" fill="#ffb3c7"/>` +
    OOG(36, 66, 5) +
    `<circle cx="12" cy="76" r="5" fill="#ff6f91"/>` +
    `<path d="M20 80 4 86M22 84 8 94M20 76 4 74" fill="none" stroke-width="2"/>`) },
];
