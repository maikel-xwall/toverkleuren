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

const RONDES = 5;
const hoofd = (s: string) => s[0].toUpperCase() + s.slice(1);
const een = (naam: string) => naam.replace(/^(de|het) /, 'een ');
const schud = <T>(a: T[]) => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const kies = <T>(a: T[]) => a[Math.floor(Math.random() * a.length)];
const GETAL = ['nul', 'één', 'twee', 'drie', 'vier', 'vijf', 'zes', 'zeven', 'acht', 'negen', 'tien'];

/* ---------- menu ---------- */
export function spellenScreen(): Screen {
  const tegel = (soort: string, plaatje: string, label: string, kleur: string) => {
    const b = button('tegel spel-tegel', `<div class="spel-plaatje">${plaatje}</div><span>${label}</span>`, () => navigate(`#/spel/${soort}`), { label, sound: 'kies' });
    b.style.setProperty('--kleur', kleur);
    return b;
  };
  const potjes = `<svg viewBox="0 0 120 100">${['#ff4d4d', '#ffd23f', '#2f7fe0'].map((c, i) => `<g transform="translate(${8 + i * 36} ${i === 1 ? 14 : 30})">${pot(c)}</g>`).join('')}</svg>`;
  const tellen = `<div class="tel-plaatje"><b>1</b><b>2</b><b>3</b>${stickerSvg('ster', undefined, 46)}${stickerSvg('ster', undefined, 46)}${stickerSvg('ster', undefined, 46)}</div>`;
  const grid = h('div', { class: 'tegels spel-tegels' },
    tegel('kleuren', potjes, t.spelKleuren, '#ffe4f1'),
    tegel('tellen', tellen, t.spelTellen, '#fff4c2'),
    tegel('dieren', `<img src="dieren/koe.svg" alt="" draggable="false">`, t.spelDieren, '#dff5e3'));
  const el = h('div', { class: 'screen kies spellen' },
    h('div', { class: 'kop' }, button('rond', icons.home, () => navigate('#/'), { label: t.thuis })),
    grid);
  grid.querySelectorAll<HTMLElement>('.tegel').forEach((b, i) => { b.classList.add('uitnodig'); b.style.animationDelay = (i * 0.45) + 's'; });
  const hint = menuHint(el, () => grid.querySelector('.tegel'), 4000);
  return { el, destroy: () => hint.destroy() };
}

/** Verfpotje (in een vak van 40×60). */
function pot(c: string) {
  return `<path d="M4 18 H36 V50 Q36 58 28 58 H12 Q4 58 4 50 Z" fill="#fff" stroke="#2b2233" stroke-width="4"/>
    <path d="M4 22 H36 V34 Q28 40 20 34 Q12 28 4 34 Z" fill="${c}" stroke="#2b2233" stroke-width="3"/>
    <path d="M6 18 Q8 4 20 6 Q32 4 34 18" fill="${c}" stroke="#2b2233" stroke-width="4"/>`;
}

/* ---------- gedeeld speelveld ---------- */
interface Veld {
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

function maakVeld(kleur: string): Veld {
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
        h('div', { class: 'eind-klein' }, button('eind-verder', icons.back, () => navigate('#/spelletjes'), { label: t.terug }))));
    }
  };
  v.el.style.setProperty('--spel', kleur);
  v.el.append(
    h('div', { class: 'spel-kop' },
      button('rond', icons.back, () => navigate('#/spelletjes'), { label: t.terug }),
      stippen,
      button('rond', icons.speaker, () => v.opdracht(), { label: t.nogEens })),
    veld, bubbel);
  return v;
}

export function spelScreen(soort: string): Screen {
  const spellen: Record<string, (v: Veld) => void> = { kleuren: kleurenSpel, tellen: telSpel, dieren: dierenSpel };
  const start = spellen[soort];
  if (!start) { queueMicrotask(() => navigate('#/spelletjes')); return { el: h('div', { class: 'screen' }) }; }
  const v = maakVeld(soort);
  v.veld.classList.add('veld-' + soort);
  setTimeout(() => !v.weg && start(v), 450);
  return { el: v.el, destroy() { v.weg = true; stilte(); } };
}

/* ---------- 1. kleuren ---------- */
const DOELKLEUREN = [
  { naam: 'rood', c: '#ff4d4d' }, { naam: 'oranje', c: '#ff8a3d' }, { naam: 'geel', c: '#ffd23f' }, { naam: 'groen', c: '#2fb36b' },
  { naam: 'blauw', c: '#2f7fe0' }, { naam: 'paars', c: '#7b5cff' }, { naam: 'roze', c: '#ff6fb5' }, { naam: 'bruin', c: '#8b5a3c' }
];
const KLEUR_DINGEN = ['ster', 'hart', 'bloem', 'vlinder', 'ballon', 'vis', 'appel', 'auto', 'kroon', 'cupcake', 'wolk', 'diamant'];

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
const TEL_DINGEN = ['ster', 'hart', 'appel', 'vis', 'ballon', 'bloem', 'vlinder', 'auto'];
const TEL_RONDES = [{ n: 2, afl: 0 }, { n: 3, afl: 0 }, { n: 4, afl: 2 }, { n: 3, afl: 3 }, { n: 5, afl: 3 }];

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
const DIEREN = [
  { id: 'koe', naam: 'de koe', geluid: 'boe' }, { id: 'varken', naam: 'het varken', geluid: 'knor knor' },
  { id: 'schaap', naam: 'het schaap', geluid: 'mèèè' }, { id: 'kip', naam: 'de kip', geluid: 'tok tok tok' },
  { id: 'haan', naam: 'de haan', geluid: 'kukeleku' }, { id: 'eend', naam: 'de eend', geluid: 'kwak kwak' },
  { id: 'ezel', naam: 'de ezel', geluid: 'ia ia' }, { id: 'hond', naam: 'de hond', geluid: 'woef woef' },
  { id: 'kat', naam: 'de kat', geluid: 'miauw' }, { id: 'leeuw', naam: 'de leeuw', geluid: 'roaar' },
  { id: 'olifant', naam: 'de olifant', geluid: 'toeteroe' }, { id: 'aap', naam: 'de aap', geluid: 'oe oe aa aa' },
  { id: 'slang', naam: 'de slang', geluid: 'sssss' }
];

function dierenSpel(v: Veld) {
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
