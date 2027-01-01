// Alle zinnen die de app hardop kan zeggen. Alleen voor tools/stem/maak.mjs (niet in de app zelf geladen):
// die neemt ze vooraf op met een natuurlijke stem. Pas je een zin in de app aan? Draai dan het script opnieuw;
// zinnen zonder opname leest de stem van het apparaat voor, dus er gaat niets stuk.
import { t } from '../i18n/nl';
import { STICKERS } from '../engine/stickers';
import { KLEUREN, PATRONEN } from '../ui/palette';
import { DIEREN, DOELKLEUREN, GETAL, KLEUR_DINGEN, TEL_DINGEN, TEL_RONDES, een, hoofd } from '../ui/spelData';
import { stickerById } from '../engine/stickers';
import { TESTZIN, zinnen } from './zinnen';
import { ALFABET, LEER_KLEUREN, LOF, MAX_GETAL, WOORDEN, zin } from '../ui/leerData';
import { KLEUR_OBJECTEN } from '../ui/kleurObjecten';
import * as oversteken from '../ui/games/oversteken-zinnen';
import * as tanden from '../ui/games/tanden-zinnen';
import * as dokter from '../ui/games/dokter-zinnen';
import * as dierenarts from '../ui/games/dierenarts-zinnen';
import * as boerderij from '../ui/games/boerderij-zinnen';
import * as prinses from '../ui/games/prinses-zinnen';
import * as restaurant from '../ui/games/restaurant-zinnen';
import * as oceaan from '../ui/games/oceaan-zinnen';
import * as ruimte from '../ui/games/ruimte-zinnen';
import * as bos from '../ui/games/bos-zinnen';
import * as jungle from '../ui/games/jungle-zinnen';
import * as milan from '../ui/games/milan-zinnen';
import * as poes from '../ui/games/poes-zinnen';

export function alleZinnen(): string[] {
  const out = new Set<string>();
  const add = (tekst: string) => { for (const z of zinnen(tekst)) out.add(z); };

  add(TESTZIN);
  // verhaaltjes
  const paginas = import.meta.glob('/assets/pages/*/*.json', { eager: true, import: 'default' }) as Record<string, { verhaal?: string }>;
  for (const [p, d] of Object.entries(paginas)) if (!p.endsWith('theme.json') && d.verhaal) add(d.verhaal);
  // "Wauw, jij koos veel rood!"
  for (const k of KLEUREN) if (k.naam !== 'wit' && !k.naam.startsWith('huidskleur')) add(t.kleurZin(k.naam));
  for (const n of ['glitter', 'regenboogkleuren', ...PATRONEN]) add(t.kleurZin(n));

  // beloningen en stickers
  add(t.stickerOpSlot); add(t.cadeauZin); add(t.nieuweStickers); add(t.spelKlaar);
  for (let n = 1; n <= 150; n++) add(t.boekjeZin(n));
  for (const s of STICKERS) add(s.naam.replace(/^./, c => c.toUpperCase()) + '!');

  // kleurenspel
  for (const id of KLEUR_DINGEN) {
    const ding = stickerById.get(id)!;
    for (const k of DOELKLEUREN) {
      add(`Maak ${ding.naam} ${k.naam}!`);
      add(`Ja! ${hoofd(ding.naam)} is ${k.naam}!`);
      add(`Dat is ${k.naam}. Kies ${k.naam}!`);
    }
  }
  // telspel
  const maxN = Math.max(...TEL_RONDES.map(r => r.n + r.afl));
  for (let i = 1; i <= maxN; i++) add(`${hoofd(GETAL[i])}!`);
  for (const id of TEL_DINGEN) {
    const d = stickerById.get(id)!;
    add(`Tik op alle ${d.meer}! Tel je mee?`);
    add(`Dat is ${een(d.naam)}.`);
    for (const r of TEL_RONDES) add(`${hoofd(GETAL[r.n])} ${r.n === 1 ? d.naam.replace(/^(de|het) /, '') : d.meer}! Goed zo!`);
  }
  // dierenspel
  add('Welk dier hoor je?');
  for (const d of DIEREN) {
    add(`Wie zegt: ${d.geluid}?`);
    add(`Ja! ${hoofd(d.naam)} zegt ${d.geluid}!`);
    add(`Dat is ${d.naam}. ${hoofd(d.naam)} zegt ${d.geluid}.`);
  }
  // leren
  for (const l of LOF) add(l);
  add(zin.telMee); add(zin.telStart); add(zin.telVerder);
  for (let n = 1; n <= MAX_GETAL; n++) { add(zin.getal(n)); add(zin.raakGetal(n)); add(zin.ditIsGetal(n)); }
  for (let n = 1; n <= 10; n++) add(zin.telEind(n));
  for (const a of ALFABET) { add(zin.letter(a.letter, a.woord)); add(zin.raakLetter(a.letter)); add(zin.ditIsLetter(a.letter)); }
  for (const k of LEER_KLEUREN) { add(zin.ditIsKleur(k.naam)); add(zin.kiesKleur(k.naam)); }
  for (const o of KLEUR_OBJECTEN) { add(zin.maak(o.naam, o.kleur)); add(zin.gemaakt(o.naam, o.kleur)); }
  for (const w of WOORDEN) { add(zin.raakWoord(w.naam)); add(zin.ditIsWoord(w.naam)); }
  // Mila games
  for (const g of [oversteken, tanden, dokter, dierenarts, boerderij, prinses, restaurant, oceaan, ruimte, bos, jungle, milan, poes]) for (const z of g.zinnen) add(z);
  return [...out];
}
