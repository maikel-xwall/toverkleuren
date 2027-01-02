// Spelletjes om spelenderwijs te leren: kleuren herkennen, tellen en dierengeluiden.
// Alles wordt voorgelezen (met ondertitel), zodat ook kinderen die nog niet lezen het kunnen spelen.
import { stickerById, stickerSvg } from '../engine/stickers';
import { fx } from '../engine/fx';
import { sound } from '../audio/sound';
import { zeg, stilte } from '../audio/verhaal';
import { t } from '../i18n/nl';
import { icons } from './icons';
import { button, bounce, h } from './dom';
import { navigate, type Screen } from './router';
import { geefStempel } from './beloning';
import { menuHint } from './hint';
import * as oversteken from './games/oversteken';
import * as tanden from './games/tanden';
import * as dokter from './games/dokter';
import * as dierenarts from './games/dierenarts';
import * as boerderij from './games/boerderij';
import * as prinses from './games/prinses';
import * as restaurant from './games/restaurant';
import * as oceaan from './games/oceaan';
import * as ruimte from './games/ruimte';
import * as bos from './games/bos';
import * as jungle from './games/jungle';
import * as milan from './games/milan';
import * as tekentalent from './games/tekentalent';
import * as memory from './games/memory';
import * as raakhetplaatje from './games/raakhetplaatje';
import * as poes from './games/poes';
import { xwallSpel } from './games/xwall';
import { DIEREN, DOELKLEUREN, GETAL, KLEUR_DINGEN, TEL_DINGEN, TEL_RONDES, een, hoofd } from './spelData';

export const RONDES = 5;
export const schud = <T>(a: T[]) => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
export const kies = <T>(a: T[]) => a[Math.floor(Math.random() * a.length)];

/* ---------- menu: the Mila games + "Levende kleurplaten" (living worlds as a sub-menu) ---------- */
type SpelInfo = { id: string; naam: string; kleur: string; start: (v: Veld) => void };
export const SPELLEN: SpelInfo[] = [
  { id: 'oversteken', naam: 'Mila steekt over', kleur: '#dff3ff', start: oversteken.start },
  { id: 'tanden', naam: 'Tanden\u00adpoetsen', kleur: '#e3f7e6', start: tanden.start },
  { id: 'dokter', naam: 'Dokter Mila', kleur: '#ffe4ec', start: dokter.start },
  { id: 'dierenarts', naam: 'Dierenarts Mila', kleur: '#fff1c9', start: dierenarts.start },
  { id: 'prinses', naam: 'Prinses Mila', kleur: '#f6e1ff', start: prinses.start },
  { id: 'restaurant', naam: "Mila's restaurant", kleur: '#ffe2cc', start: restaurant.start },
  { id: 'milan', naam: 'Super Milan', kleur: '#d9ecff', start: milan.start },
  { id: 'poes', naam: 'Pratende poes', kleur: '#ffe6c7', start: poes.start },
  { id: 'tekentalent', naam: 'Tekentalent', kleur: '#e4e6ff', start: tekentalent.start },
  { id: 'memory', naam: 'Memory', kleur: '#d3f2dc', start: memory.start },
  { id: 'raakhetplaatje', naam: 'Raak het plaatje', kleur: '#ffe0d1', start: raakhetplaatje.start },
  { id: 'fruitcrush', naam: 'Fruit Crush', kleur: '#d9f3c4', start: xwallSpel('fruitcrush', 'Fruit Crush') },
  { id: 'whackamole', naam: 'Whack a Mole', kleur: '#fbf3b8', start: xwallSpel('whackamole', 'Whack a Mole') },
  { id: 'geluidenspel', naam: 'Geluidenspel', kleur: '#d8e4ff', start: xwallSpel('geluidenspel', 'Geluidenspel') },
  { id: 'bananabash', naam: 'Banana Bash', kleur: '#fff0b3', start: xwallSpel('bananabash', 'Banana Bash') },
  { id: 'candycatch', naam: 'Candy Catch', kleur: '#ffdcea', start: xwallSpel('candycatch', 'Candy Catch') },
  { id: 'colorsplash', naam: 'Color Splash', kleur: '#e9e0ff', start: xwallSpel('colorsplash', 'Color Splash') },
  { id: 'junglerescue', naam: 'Jungle Rescue', kleur: '#d2f0c8', start: xwallSpel('junglerescue', 'Jungle Rescue') },
  { id: 'tijdrace', naam: 'Tijdrace', kleur: '#dcebc8', start: xwallSpel('tijdrace', 'Tijdrace') },
  { id: 'gianttrouble', naam: 'Giant Trouble', kleur: '#cfd8f5', start: xwallSpel('gianttrouble', 'Giant Trouble') },
  { id: 'spacebounce', naam: 'Space Bounce', kleur: '#d9dcff', start: xwallSpel('spacebounce', 'Space Bounce') },
  { id: 'zonequiz', naam: 'Zone Quiz', kleur: '#d6ecf7', start: xwallSpel('zonequiz', 'Zone Quiz') },
  { id: 'duckshooters', naam: 'Duck Shooters', kleur: '#f7d9c4', start: xwallSpel('duckshooters', 'Duck Shooters') },
  { id: 'musicmagic', naam: 'Music Magic', kleur: '#f6cfd2', start: xwallSpel('musicmagic', 'Music Magic') },
  { id: 'trafficjam', naam: 'Traffic Jam', kleur: '#cfe0fa', start: xwallSpel('trafficjam', 'Traffic Jam') },
  { id: 'fish', naam: 'Fish', kleur: '#bfe9ef', start: xwallSpel('fish', 'Fish') },
  { id: 'puzzel', naam: 'Puzzel', kleur: '#f3dcb8', start: xwallSpel('puzzel', 'Puzzel') },
  { id: 'dokternando', naam: 'Dokter Nando', kleur: '#c9f2df', start: xwallSpel('dokternando', 'Dokter Nando') },
  { id: 'icefall', naam: 'Icefall', kleur: '#d3e9f2', start: xwallSpel('icefall', 'Icefall') }
];
/** The living worlds (sandbox scenes to explore): sub-menu #/levend. */
export const WERELDEN: SpelInfo[] = [
  { id: 'boerderij', naam: 'De boerderij', kleur: '#e6f5d0', start: boerderij.start },
  { id: 'oceaan', naam: 'De oceaan', kleur: '#d4f1ff', start: oceaan.start },
  { id: 'ruimte', naam: 'De ruimte', kleur: '#e2ddff', start: ruimte.start },
  { id: 'bos', naam: 'Het bos', kleur: '#e3f0d6', start: bos.start },
  { id: 'jungle', naam: 'De jungle', kleur: '#d6f5df', start: jungle.start }
];
export const LEVEND = 'Levende kleurplaten';

function spelTegel(id: string, naam: string, kleur: string, doel: string) {
  const b = button('tegel spel-tegel', `<div class="spel-plaatje"><img src="spel/${id}/tegel.svg" alt="" draggable="false"></div><span>${naam}</span>`,
    () => navigate(doel), { label: naam, sound: 'kies' });
  b.style.setProperty('--kleur', kleur);
  return b;
}

function tegelMenu(tegels: HTMLElement[], terug: string, terugIcoon: string, terugLabel: string, extra = ''): Screen {
  const grid = h('div', { class: 'tegels spel-tegels mila-spellen ' + extra }, ...tegels);
  const el = h('div', { class: 'screen kies spellen' },
    h('div', { class: 'kop' }, button('rond', terugIcoon, () => navigate(terug), { label: terugLabel })),
    grid);
  grid.querySelectorAll<HTMLElement>('.tegel').forEach((b, i) => { b.classList.add('uitnodig'); b.style.animationDelay = (i * 0.45) + 's'; });
  const hint = menuHint(el, () => grid.querySelector('.tegel'), 4000);
  return { el, destroy: () => hint.destroy() };
}

const PER_PAGINA = 12;                                       // 3 x 4 upright, 6 x 2 on its side
/** The page that is open; after a game you come back to the same page. */
let spelPagina = 0;
export function spellenScreen(): Screen {
  const tegels = SPELLEN.map(s => spelTegel(s.id, s.naam, s.kleur, `#/spel/${s.id}`));
  tegels.splice(4, 0, spelTegel('levend', LEVEND, '#fff3c4', '#/levend'));
  const menu = tegelMenu(tegels, '#/', icons.home, t.thuis, 'spelletjes-tegels');
  // pages: a new game in SPELLEN gets its place by itself, and after PER_PAGINA tiles a new page starts
  const paginas = Math.ceil(tegels.length / PER_PAGINA);
  const grid = menu.el.querySelector<HTMLElement>('.tegels')!;
  const stippen = h('div', { class: 'pagina-stippen' }, ...Array.from({ length: paginas }, () => h('i')));
  const toon = (p: number, kant = 0) => {
    spelPagina = Math.max(0, Math.min(paginas - 1, p));
    grid.replaceChildren(...tegels.slice(spelPagina * PER_PAGINA, (spelPagina + 1) * PER_PAGINA));
    vorige.classList.toggle('leeg', spelPagina === 0); vorige.disabled = spelPagina === 0;
    volgende.classList.toggle('leeg', spelPagina === paginas - 1); volgende.disabled = spelPagina === paginas - 1;
    [...stippen.children].forEach((s, i) => s.classList.toggle('nu', i === spelPagina));
    stippen.setAttribute('aria-label', `Pagina ${spelPagina + 1} van ${paginas}`);
    if (kant) grid.animate([{ transform: `translateX(${kant * 60}px)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 260, easing: 'ease-out' });
  };
  const vorige = button('rond pagina-knop', icons.back, () => toon(spelPagina - 1, -1), { label: 'Vorige pagina' });
  const volgende = button('rond pagina-knop volgende', icons.back, () => toon(spelPagina + 1, 1), { label: 'Volgende pagina' });
  if (paginas > 1) menu.el.append(h('div', { class: 'pagina-balk' }, vorige, stippen, volgende));
  toon(spelPagina);
  return menu;
}

export function levendScreen(): Screen {
  return tegelMenu(WERELDEN.map(s => spelTegel(s.id, s.naam, s.kleur, `#/spel/${s.id}`)), '#/spelletjes', icons.back, t.terug, 'levend-tegels');
}

/** Verfpotje (in een vak van 40×60). */
export function pot(c: string) {
  return `<path d="M4 18 H36 V50 Q36 58 28 58 H12 Q4 58 4 50 Z" fill="#fff" stroke="#2b2233" stroke-width="4"/>
    <path d="M4 22 H36 V34 Q28 40 20 34 Q12 28 4 34 Z" fill="${c}" stroke="#2b2233" stroke-width="3"/>
    <path d="M6 18 Q8 4 20 6 Q32 4 34 18" fill="${c}" stroke="#2b2233" stroke-width="4"/>`;
}

/* ---------- gedeeld speelveld ---------- */
export interface Veld {
  el: HTMLElement;
  veld: HTMLElement;
  /** Zeg iets (met ondertitel); geeft een promise die klaar is als de zin klaar is. */
  zeg(tekst: string): Promise<void>;
  /** De opdracht van deze ronde (voor de herhaalknop). */
  opdracht: () => void;
  ronde(i: number): void;
  einde(soort: string, opnieuw: () => void): Promise<void>;
  weg: boolean;
}

export function maakVeld(kleur: string, terug = '#/spelletjes'): Veld {
  const zin = h('div', { class: 'ondertitel' });
  const bubbel = h('div', { class: 'verhaal spel-zin' }, h('span', { class: 'verhaal-icoon', html: icons.speaker }), zin);
  const stippen = h('div', { class: 'rondes' });
  for (let i = 0; i < RONDES; i++) stippen.append(h('span', { html: icons.sterLeeg }));
  const veld = h('div', { class: 'speelveld' });
  const v: Veld = {
    el: h('div', { class: 'screen spel' }),
    veld,
    weg: false,
    zeg(tekst) {
      return zeg(tekst, z => {
        if (z) { zin.textContent = z; bubbel.classList.add('aan'); bounce(zin); } else bubbel.classList.remove('aan');
      });
    },
    opdracht: () => {},
    ronde(i) { stippen.querySelectorAll('span').forEach((s, k) => { s.classList.toggle('vol', k < i); s.classList.toggle('nu', k === i); }); },
    async einde(soort, opnieuw) {
      v.ronde(RONDES);
      sound.play('wauw');
      const W = innerWidth, H = innerHeight;
      for (const [x, d] of [[W * 0.15, 0.7], [W * 0.5, 1], [W * 0.85, 0.7]]) fx.spawn('confetti', x, H * 0.75, 45, 1, undefined, d);
      veld.replaceChildren(h('div', { class: 'spel-wauw' }, t.wauw));
      await v.zeg(t.spelKlaar);
      if (v.weg) return;
      await geefStempel('spel', soort);
      if (v.weg) return;
      veld.append(h('div', { class: 'eind spel-eind' },
        button('eind-nieuw', `${icons.replay}<span>${t.nogEenKeer}</span>`, opnieuw, { label: t.nogEenKeer }),
        h('div', { class: 'eind-klein' }, button('eind-verder', icons.back, () => navigate(terug), { label: t.terug }))));
    }
  };
  v.el.style.setProperty('--spel', kleur);
  v.el.append(
    h('div', { class: 'spel-kop' },
      button('rond', icons.back, () => navigate(terug), { label: t.terug }),
      stippen,
      button('rond', icons.speaker, () => v.opdracht(), { label: t.nogEens })),
    veld, bubbel);
  return v;
}

export function spelScreen(soort: string): Screen {
  const spellen: Record<string, (v: Veld) => void> = { kleuren: kleurenSpel, tellen: telSpel, dieren: dierenSpel, ...Object.fromEntries([...SPELLEN, ...WERELDEN].map(s => [s.id, s.start])) };
  const start = spellen[soort];
  if (!start) { queueMicrotask(() => navigate('#/spelletjes')); return { el: h('div', { class: 'screen' }) }; }
  const v = maakVeld(soort, WERELDEN.some(w => w.id === soort) ? '#/levend' : '#/spelletjes');
  v.veld.classList.add('veld-' + soort);
  setTimeout(() => !v.weg && start(v), 450);
  return { el: v.el, destroy() { v.weg = true; stilte(); } };
}

/* ---------- 1. kleuren ---------- */

function kleurenSpel(v: Veld) {
  const dingen = schud(KLEUR_DINGEN);
  let ronde = 0;
  const volgende = async () => {
    if (v.weg) return;
    if (ronde >= RONDES) return v.einde('kleuren', () => kleurenSpel(v));
    v.ronde(ronde);
    const ding = stickerById.get(dingen[ronde % dingen.length])!;
    const potten = schud(DOELKLEUREN).slice(0, ronde < 2 ? 2 : 3);
    const doel = kies(potten);
    let bezig = false, fout = 0;
    const plaat = h('div', { class: 'kleur-ding plop-in', html: stickerSvg(ding.id, '#ffffff', 260) });
    const rij = h('div', { class: 'potten' });
    for (const k of potten) {
      const b = button('pot', `<svg viewBox="0 0 40 62">${pot(k.c)}</svg>`, async () => {
        if (bezig) return;
        bezig = true;
        plaat.innerHTML = stickerSvg(ding.id, k.c, 260);
        bounce(plaat);
        if (k === doel) {
          sound.play('goed');
          const r = plaat.getBoundingClientRect();
          fx.spawn('sterren', r.left + r.width / 2, r.top + r.height / 2, 10, 0.8);
          await v.zeg(`Ja! ${hoofd(ding.naam)} is ${k.naam}!`);
          ronde++;
          volgende();
        } else {
          sound.play('fout');
          if (++fout >= 2) rij.querySelectorAll('.pot')[potten.indexOf(doel)]?.classList.add('wenkt');
          await v.zeg(`Dat is ${k.naam}. Kies ${doel.naam}!`);
          plaat.innerHTML = stickerSvg(ding.id, '#ffffff', 260);
          bezig = false;
        }
      }, { label: k.naam, sound: null });
      b.style.setProperty('--pot', k.c);
      rij.append(b);
    }
    v.veld.replaceChildren(plaat, rij);
    v.opdracht = () => { v.zeg(`Maak ${ding.naam} ${doel.naam}!`); };
    v.opdracht();
  };
  ronde = 0;
  volgende();
}

/* ---------- 2. tellen ---------- */

function telSpel(v: Veld) {
  let ronde = 0;
  const volgende = () => {
    if (v.weg) return;
    if (ronde >= RONDES) return v.einde('tellen', () => telSpel(v));
    v.ronde(ronde);
    const { n, afl } = TEL_RONDES[ronde];
    const [doelId, andId] = schud(TEL_DINGEN);
    const doel = stickerById.get(doelId)!, ander = stickerById.get(andId)!;
    let geteld = 0, klaar = false;
    const teller = h('div', { class: 'teller' }, h('b', {}, '0'));
    const vak = h('div', { class: 'tel-vak' });
    v.veld.replaceChildren(teller, vak);
    // plekken op een rooster met wat speling, zodat niets overlapt
    const totaal = n + afl;
    const kol = totaal <= 4 ? totaal : Math.ceil(totaal / 2), rij = Math.ceil(totaal / kol);
    const cellen = schud(Array.from({ length: kol * rij }, (_, i) => i)).slice(0, totaal);
    const items = schud([...Array(n).fill(doel), ...Array(afl).fill(ander)]);
    items.forEach((d, i) => {
      const c = cellen[i], cx = (c % kol + 0.5) / kol, cy = (Math.floor(c / kol) + 0.5) / rij;
      const b = button('tel-ding plop-in', stickerSvg(d.id, undefined, 120), async () => {
        if (klaar || b.classList.contains('geteld')) return;
        if (d === doel) {
          b.classList.add('geteld');
          geteld++;
          sound.play('pop');
          (teller.firstChild as HTMLElement).textContent = String(geteld);
          bounce(teller);
          teller.append(h('span', { class: 'teller-ding', html: stickerSvg(d.id, undefined, 40) }));
          const r = b.getBoundingClientRect();
          fx.spawn('sterren', r.left + r.width / 2, r.top + r.height / 2, 4, 0.5);
          if (geteld === n) {
            klaar = true;
            await v.zeg(`${hoofd(GETAL[geteld])}!`);
            sound.play('goed');
            await v.zeg(`${hoofd(GETAL[n])} ${n === 1 ? doel.naam.replace(/^(de|het) /, '') : doel.meer}! Goed zo!`);
            ronde++;
            volgende();
          } else v.zeg(`${hoofd(GETAL[geteld])}!`);
        } else {
          sound.play('fout');
          b.classList.remove('schud'); void b.offsetWidth; b.classList.add('schud');
          v.zeg(`Dat is ${een(d.naam)}.`);
        }
      }, { label: d.naam, sound: null });
      b.style.left = `${(cx + (Math.random() - 0.5) * 0.25 / kol) * 100}%`;
      b.style.top = `${(cy + (Math.random() - 0.5) * 0.25 / rij) * 100}%`;
      b.style.animationDelay = (i * 0.08) + 's';
      b.style.setProperty('--r', `${Math.round(Math.random() * 30 - 15)}deg`);
      vak.append(b);
    });
    v.opdracht = () => { v.zeg(`Tik op alle ${doel.meer}! Tel je mee?`); };
    v.opdracht();
  };
  volgende();
}

/* ---------- 3. dierengeluiden ---------- */

export function dierenSpel(v: Veld) {
  const volgorde = schud(DIEREN);
  let ronde = 0;
  const volgende = () => {
    if (v.weg) return;
    if (ronde >= RONDES) return v.einde('dieren', () => dierenSpel(v));
    v.ronde(ronde);
    const doel = volgorde[ronde];
    const anderen = schud(DIEREN.filter(d => d !== doel && d.geluid !== doel.geluid && !(doel.id === 'kip' && d.id === 'haan') && !(doel.id === 'haan' && d.id === 'kip'))).slice(0, 2);
    let bezig = false;
    const rij = h('div', { class: 'dieren' });
    for (const d of schud([doel, ...anderen])) {
      const b = button('dier-kaart plop-in', `<img src="dieren/${d.id}.svg" alt="" draggable="false">`, async () => {
        if (bezig) return;
        bezig = true;
        if (d === doel) {
          b.classList.add('goed');
          sound.play('goed');
          const r = b.getBoundingClientRect();
          fx.spawn('sterren', r.left + r.width / 2, r.top + r.height / 2, 10, 0.8);
          await v.zeg(`Ja! ${hoofd(d.naam)} zegt ${d.geluid}!`);
          ronde++;
          volgende();
        } else {
          sound.play('fout');
          b.classList.remove('schud'); void b.offsetWidth; b.classList.add('schud');
          await v.zeg(`Dat is ${d.naam}. ${hoofd(d.naam)} zegt ${d.geluid}.`);
          bezig = false;
          v.opdracht();
        }
      }, { label: d.naam, sound: null });
      rij.append(b);
    }
    v.veld.replaceChildren(rij);
    v.opdracht = () => {
      const bestand = `dier-${doel.id}`;
      if (sound.heeft(bestand)) { sound.play(bestand); setTimeout(() => v.zeg('Welk dier hoor je?'), 900); }
      else v.zeg(`Wie zegt: ${doel.geluid}?`);
    };
    v.opdracht();
  };
  volgende();
}
