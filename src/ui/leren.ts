// Leren: numbers, colours, alphabet, counting, words and animal sounds.
// Every category has a "look" screen (tap = hear it) and/or a game of 5 rounds.
import { fx } from '../engine/fx';
import { sound } from '../audio/sound';
import { zeg, stilte } from '../audio/verhaal';
import { t } from '../i18n/nl';
import { icons } from './icons';
import { button, bounce, h, wait } from './dom';
import { navigate, type Screen } from './router';
import { menuHint } from './hint';
import { RONDES, dierenSpel, kies, maakVeld, pot, schud, type Veld } from './spellen';
import { ALFABET, LEER_KLEUREN, LOF, MAX_GETAL, TEL_AANTALLEN, TEL_WOORDEN, WOORDEN, woordById, woordSrc, zin, type Woord } from './leerData';
import { KLEUR_OBJECTEN, type KleurObject } from './kleurObjecten';

type Cat = 'getallen' | 'kleuren' | 'alfabet' | 'tellen' | 'woorden' | 'dieren';
const KLEUR: Record<Cat, string> = { getallen: '#fff1b8', kleuren: '#ffe0ef', alfabet: '#dcefff', tellen: '#ffe6cc', woorden: '#e3f7e6', dieren: '#efe4ff' };
const BLANCO = '#f4efe8';
const img = (id: string) => `<img src="${woordSrc(id)}" alt="" draggable="false">`;
const vrolijk = (i: number) => `hsl(${(i * 47) % 360} 85% 60%)`;

/* ---------- menu ---------- */
export function lerenScreen(): Screen {
  const blok = (tekst: string, kleuren: string[]) => `<div class="leer-blokjes">${[...tekst].map((c, i) => `<b style="--c:${kleuren[i]}">${c}</b>`).join('')}</div>`;
  const vlekken = `<svg viewBox="0 0 120 90">${['#ff4d4d', '#ffd23f', '#2f7fe0', '#2fb36b'].map((c, i) => `<path transform="translate(${8 + i * 26} ${i % 2 ? 34 : 14})" d="M18 2 C30 0 36 10 34 20 C32 32 22 36 12 34 C2 32 -2 22 2 12 C4 6 10 3 18 2 Z" fill="${c}" stroke="#2b2233" stroke-width="3"/>`).join('')}</svg>`;
  const tellen = `<div class="leer-tel">${img('appel')}${img('appel')}${img('appel')}<b>3</b></div>`;
  const items: [Cat, string, string][] = [
    ['getallen', blok('123', ['#ff6f91', '#ffb02e', '#4aa8ff']), t.leerGetallen],
    ['kleuren', vlekken, t.leerKleuren],
    ['alfabet', blok('ABC', ['#2fbf62', '#a66bff', '#ff8a3d']), t.leerAlfabet],
    ['tellen', tellen, t.leerTellen],
    ['woorden', `<div class="leer-drie">${img('huis')}${img('koelkast')}${img('fiets')}</div>`, t.leerWoorden],
    ['dieren', `<img src="dieren/koe.svg" alt="" draggable="false">`, t.spelDieren]
  ];
  const grid = h('div', { class: 'tegels spel-tegels leer-tegels' });
  for (const [cat, plaatje, label] of items) {
    const doel = cat === 'tellen' || cat === 'dieren' ? `#/leer/${cat}` : `#/leren/${cat}`;
    const b = button('tegel spel-tegel', `<div class="spel-plaatje">${plaatje}</div><span>${label}</span>`, () => { sound.applySettings(); navigate(doel); }, { label, sound: 'kies' });
    b.style.setProperty('--kleur', KLEUR[cat]);
    grid.append(b);
  }
  const el = h('div', { class: 'screen kies leren' },
    h('div', { class: 'kop' }, button('rond', icons.home, () => navigate('#/'), { label: t.thuis })),
    grid);
  grid.querySelectorAll<HTMLElement>('.tegel').forEach((b, i) => { b.classList.add('uitnodig'); b.style.animationDelay = (i * 0.45) + 's'; });
  const hint = menuHint(el, () => grid.querySelector('.tegel'), 4000);
  return { el, destroy: () => hint.destroy() };
}

/* ---------- look screens ---------- */
interface Kijk { tegel: string; kaart: string; tekst: string; kleur?: string }

export function categorieScreen(cat: string): Screen {
  const lijsten: Partial<Record<Cat, () => Kijk[]>> = {
    getallen: () => Array.from({ length: MAX_GETAL }, (_, i) => i + 1).map(n => ({
      tegel: `<b class="cijfer">${n}</b>`,
      kaart: `<b class="groot-cijfer">${n}</b><div class="stippen">${'<i></i>'.repeat(n)}</div>`,
      tekst: zin.getal(n), kleur: vrolijk(n)
    })),
    alfabet: () => ALFABET.map((a, i) => ({
      tegel: `<b class="cijfer">${a.letter}${a.letter.toLowerCase()}</b>`,
      kaart: `<b class="groot-cijfer">${a.letter}${a.letter.toLowerCase()}</b><div class="kaart-plaatje">${img(a.woord)}</div>`,
      tekst: zin.letter(a.letter, a.woord), kleur: vrolijk(i * 3 + 1)
    })),
    kleuren: () => LEER_KLEUREN.map(k => ({
      tegel: `<svg viewBox="0 0 40 40"><path d="M21 3 C33 2 38 12 37 21 C36 33 25 38 15 36 C5 34 1 25 3 15 C5 7 12 4 21 3 Z" fill="${k.c}" stroke="#2b2233" stroke-width="2.5"/></svg>`,
      kaart: `<div class="kaart-objecten">${KLEUR_OBJECTEN.filter(o => o.kleur === k.naam).slice(0, 3).map(o => kleurObj(o, k.c)).join('') ||
        `<svg viewBox="0 0 40 40" class="kaart-vlek"><path d="M21 3 C33 2 38 12 37 21 C36 33 25 38 15 36 C5 34 1 25 3 15 C5 7 12 4 21 3 Z" fill="${k.c}" stroke="#2b2233" stroke-width="1.5"/></svg>`}</div>`,
      tekst: zin.ditIsKleur(k.naam)
    })),
    woorden: () => WOORDEN.map(w => ({ tegel: img(w.id), kaart: `<div class="kaart-plaatje groot">${img(w.id)}</div>`, tekst: zin.ditIsWoord(w.naam) }))
  };
  const maak = lijsten[cat as Cat];
  const el = h('div', { class: `screen kies leer-kijk kijk-${cat}` });
  if (!maak) { queueMicrotask(() => navigate('#/leren')); return { el }; }
  el.style.setProperty('--thema', KLEUR[cat as Cat]);
  let weg = false, telt = false;
  const grid = h('div', { class: 'kijk-raster' });
  const kaartLaag = h('div', { class: 'kijk-laag' });
  const ondertitel = h('div', { class: 'kijk-zin' });
  const toon = (k: Kijk) => {
    kaartLaag.innerHTML = `<div class="kijk-kaart plop-in">${k.kaart}</div>`;
    kaartLaag.append(ondertitel);
    ondertitel.textContent = k.tekst;
    kaartLaag.classList.add('aan');
    zeg(k.tekst).then(() => { if (!weg && !telt) setTimeout(() => kaartLaag.classList.remove('aan'), 900); });
  };
  kaartLaag.addEventListener('click', () => { telt = false; stilte(); kaartLaag.classList.remove('aan'); });
  const lijst = maak();
  lijst.forEach(k => {
    const b = button('kijk-tegel', k.tegel, () => toon(k), { label: k.tekst, sound: 'kies' });
    if (k.kleur) b.style.setProperty('--c', k.kleur);
    grid.append(b);
  });
  const acties = h('div', { class: 'kijk-acties' });
  if (cat === 'getallen') {
    acties.append(button('kijk-knop tel-knop', `${icons.speaker}<span>${t.telMee}</span>`, async () => {
      if (telt) return;
      telt = true;
      await zeg(zin.telMee);
      const tegels = grid.querySelectorAll<HTMLElement>('.kijk-tegel');
      for (let i = 0; i < lijst.length && telt && !weg; i++) {
        tegels[i].classList.add('licht'); tegels[i].scrollIntoView({ block: 'nearest', behavior: 'smooth' }); bounce(tegels[i]);
        await zeg(lijst[i].tekst);
        await wait(150);
      }
      telt = false;
      tegels.forEach(x => x.classList.remove('licht'));
    }, { label: t.telMee }));
  }
  acties.append(button('kijk-knop speel-knop', `${icons.play}<span>${t.speel}</span>`, () => { telt = false; navigate(`#/leer/${cat}`); }, { label: t.speel }));
  el.append(h('div', { class: 'kop' }, button('rond', icons.back, () => navigate('#/leren'), { label: t.terug }), acties), grid, kaartLaag);
  return { el, destroy() { weg = true; telt = false; stilte(); } };
}

function kleurObj(o: KleurObject, c: string) {
  return `<div class="kleur-obj" style="--vul:${c}">${o.svg}</div>`;
}

/* ---------- games ---------- */
export function leerSpelScreen(cat: string): Screen {
  const spellen: Partial<Record<Cat, (v: Veld) => void>> = {
    getallen: getallenSpel, alfabet: alfabetSpel, woorden: woordenSpel, kleuren: kleurenSpel, tellen: telSpel, dieren: dierenSpel
  };
  const start = spellen[cat as Cat];
  if (!start) { queueMicrotask(() => navigate('#/leren')); return { el: h('div', { class: 'screen' }) }; }
  const terug = cat === 'tellen' || cat === 'dieren' ? '#/leren' : `#/leren/${cat}`;
  const v = maakVeld(cat, terug);
  v.veld.classList.add('veld-' + (cat === 'dieren' ? 'dieren' : cat));
  v.el.style.setProperty('--spel-bg', KLEUR[cat as Cat]);
  v.el.classList.add('leer-spel');
  setTimeout(() => !v.weg && start(v), 450);
  return { el: v.el, destroy() { v.weg = true; stilte(); } };
}

function goedFx(el: Element, n = 10) {
  const r = el.getBoundingClientRect();
  fx.spawn('sterren', r.left + r.width / 2, r.top + r.height / 2, n, 0.8);
}
function schudEl(el: HTMLElement) { el.classList.remove('schud'); void el.offsetWidth; el.classList.add('schud'); }

/** Generic "tap the right one of 9" game. */
function kiesSpel<T>(v: Veld, soort: string, o: {
  rondes: () => { doel: T; keuzes: T[] }[];
  tegel: (x: T) => string; kleur?: (x: T) => string;
  raak: (x: T) => string; ditIs: (x: T) => string;
}) {
  const rondes = o.rondes();
  let ronde = 0;
  const volgende = () => {
    if (v.weg) return;
    if (ronde >= RONDES) return v.einde(soort, () => kiesSpel(v, soort, o));
    v.ronde(ronde);
    const { doel, keuzes } = rondes[ronde];
    let bezig = false, fout = 0;
    const raster = h('div', { class: 'negen' });
    keuzes.forEach((x, i) => {
      const b = button('negen-kaart plop-in', o.tegel(x), async () => {
        if (bezig) return;
        if (x === doel) {
          bezig = true;
          b.classList.add('goed');
          sound.play('goed');
          goedFx(b);
          await v.zeg(kies(LOF));
          await wait(250);
          ronde++;
          volgende();
        } else {
          sound.play('fout');
          schudEl(b);
          bezig = true;
          await v.zeg(o.ditIs(x));
          bezig = false;
          if (v.weg) return;
          if (++fout >= 2) raster.children[keuzes.indexOf(doel)]?.classList.add('wenkt');
          v.opdracht();
        }
      }, { label: o.ditIs(x), sound: null });
      b.style.animationDelay = (i * 0.05) + 's';
      if (o.kleur) b.style.setProperty('--c', o.kleur(x));
      raster.append(b);
    });
    v.veld.replaceChildren(raster);
    v.opdracht = () => { v.zeg(o.raak(doel)); };
    v.opdracht();
  };
  volgende();
}

function negenUit<T>(alles: T[], doel: T, filter: (x: T) => boolean = () => true) {
  return schud([doel, ...schud(alles.filter(x => x !== doel && filter(x))).slice(0, 8)]);
}

function getallenSpel(v: Veld) {
  const bereik = [10, 10, 20, 30, 30];
  kiesSpel<number>(v, 'getallen', {
    rondes: () => bereik.map(max => {
      const alles = Array.from({ length: max }, (_, i) => i + 1);
      const doel = kies(alles);
      return { doel, keuzes: negenUit(alles, doel) };
    }),
    tegel: n => `<b class="cijfer">${n}</b>`, kleur: n => vrolijk(n),
    raak: n => zin.raakGetal(n), ditIs: n => zin.ditIsGetal(n)
  });
}

function alfabetSpel(v: Veld) {
  kiesSpel<string>(v, 'alfabet', {
    rondes: () => schud(ALFABET.map(a => a.letter)).slice(0, RONDES).map(doel => ({ doel, keuzes: negenUit(ALFABET.map(a => a.letter), doel) })),
    tegel: l => `<b class="cijfer">${l}</b>`, kleur: l => vrolijk((l.charCodeAt(0) - 64) * 3 + 1),
    raak: l => zin.raakLetter(l), ditIs: l => zin.ditIsLetter(l)
  });
}

function woordenSpel(v: Veld) {
  kiesSpel<Woord>(v, 'woorden', {
    rondes: () => schud(WOORDEN).slice(0, RONDES).map(doel => ({ doel, keuzes: negenUit(WOORDEN, doel) })),
    tegel: w => img(w.id),
    raak: w => zin.raakWoord(w.naam), ditIs: w => zin.ditIsWoord(w.naam)
  });
}

/* colours: "Maak de ananas geel!" */
function kleurenSpel(v: Veld) {
  const objecten = schud(KLEUR_OBJECTEN);
  let ronde = 0;
  const volgende = () => {
    if (v.weg) return;
    if (ronde >= RONDES) return v.einde('kleuren', () => kleurenSpel(v));
    v.ronde(ronde);
    const obj = objecten[ronde];
    const doel = LEER_KLEUREN.find(k => k.naam === obj.kleur)!;
    const aantal = ronde < 2 ? 2 : ronde < 4 ? 3 : 4;
    const potten = schud([doel, ...schud(LEER_KLEUREN.filter(k => k !== doel && k.naam !== 'wit')).slice(0, aantal - 1)]);
    let bezig = false, fout = 0;
    const plaat = h('div', { class: 'kleur-ding kleur-obj plop-in', html: obj.svg });
    plaat.style.setProperty('--vul', BLANCO);
    const rij = h('div', { class: 'potten' });
    for (const k of potten) {
      const b = button('pot', `<svg viewBox="0 0 40 62">${pot(k.c)}</svg>`, async () => {
        if (bezig) return;
        bezig = true;
        plaat.style.setProperty('--vul', k.c);
        bounce(plaat);
        if (k === doel) {
          sound.play('goed');
          goedFx(plaat);
          await v.zeg(zin.gemaakt(obj.naam, k.naam));
          await wait(200);
          ronde++;
          volgende();
        } else {
          sound.play('fout');
          if (++fout >= 2) rij.querySelectorAll('.pot')[potten.indexOf(doel)]?.classList.add('wenkt');
          await v.zeg(`${zin.ditIsKleur(k.naam)} ${zin.kiesKleur(doel.naam)}`);
          plaat.style.setProperty('--vul', BLANCO);
          bezig = false;
        }
      }, { label: k.naam, sound: null });
      b.style.setProperty('--pot', k.c);
      rij.append(b);
    }
    v.veld.replaceChildren(plaat, rij);
    v.opdracht = () => { v.zeg(zin.maak(obj.naam, doel.naam)); };
    v.opdracht();
  };
  volgende();
}

/* counting together: every tap, the voice counts one further */
function telSpel(v: Veld) {
  const dingen = schud(TEL_WOORDEN);
  let ronde = 0;
  const volgende = () => {
    if (v.weg) return;
    if (ronde >= RONDES) return v.einde('tellen', () => telSpel(v));
    v.ronde(ronde);
    const n = TEL_AANTALLEN[ronde];
    const ding = woordById.get(dingen[ronde])!;
    let geteld = 0, klaar = false, wachter = 0;
    const vak = h('div', { class: 'samen-tel' });
    vak.style.setProperty('--kol', String(n <= 5 ? n : Math.ceil(n / 2)));
    const wenk = () => {
      clearTimeout(wachter);
      wachter = window.setTimeout(() => {
        if (v.weg || klaar) return;
        const volgendeDing = vak.querySelector<HTMLElement>('.samen-ding:not(.geteld)');
        if (volgendeDing) { volgendeDing.classList.remove('wenkt'); void volgendeDing.offsetWidth; volgendeDing.classList.add('wenkt'); }
        wenk();
      }, 5000);
    };
    for (let i = 0; i < n; i++) {
      const b = button('samen-ding plop-in', img(ding.id), async () => {
        if (klaar || b.classList.contains('geteld')) return;
        b.classList.remove('wenkt');
        b.classList.add('geteld');
        geteld++;
        b.append(h('span', { class: 'tel-nummer' }, String(geteld)));
        sound.play('pop');
        goedFx(b, 4);
        wenk();
        if (geteld === n) {
          klaar = true;
          clearTimeout(wachter);
          await v.zeg(zin.getal(geteld));
          if (v.weg) return;
          sound.play('goed');
          await v.zeg(`${zin.telEind(n)} ${kies(LOF)}`);
          await wait(300);
          ronde++;
          volgende();
        } else v.zeg(zin.getal(geteld));
      }, { label: ding.naam, sound: null });
      b.style.animationDelay = (i * 0.07) + 's';
      vak.append(b);
    }
    v.veld.replaceChildren(vak);
    v.opdracht = () => { v.zeg(zin.telStart); };
    v.opdracht();
    wenk();
  };
  volgende();
}
