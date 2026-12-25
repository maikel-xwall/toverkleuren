// Game "prinses" (Prinses Mila): a dress-up game without rounds. Dress Mila up (dress, hair + hair colour, crown, earrings,
// necklace, shoes and something in her hand: at least 10 options each). "Klaar!" starts a show: a stage with curtains and
// lights, music, and Mila dances, twirls and talks about what she is wearing. After the show you're back to dressing up
// (the first show of a visit gives a stamp). The outfit is remembered in localStorage.
// The art comes from public/spel/prinses/kast.json (made by tools/art/spel-prinses.mjs): svg markup per layer, all in
// one coordinate system (viewBox 0 0 600 900), so the layers fit exactly on top of each other.
import type { Veld } from '../spellen';
import { fx } from '../../engine/fx';
import { sound } from '../../audio/sound';
import { h, button, bounce, wait } from '../dom';
import { geefStempel } from '../beloning';
import { stilte } from '../../audio/verhaal';
import {
  BEGIN, DOBBEL, HAARKLEUREN, JURK_ZIN, KIES, KLAAR_HINT, KROON_ZIN, MOOI, MOOI_ALGEMEEN, SCHOEN_ZIN, SHOW_1, SHOW_2, SHOW_DANK,
  SHOW_DANS, SHOW_RONDJE, STAF_ZIN, STRIK_ZIN, TERUG, type Soort
} from './prinses-zinnen';
import './prinses.css';
export { zinnen } from './prinses-zinnen';

interface Deel { id: string; achter?: string; voor?: string; rok?: string; lijf?: string; mouwL?: string; mouwR?: string; duim?: string; vb?: string }
interface Kast {
  vb: string;
  pivot: Record<'armL' | 'armR' | 'nek' | 'taille' | 'voeten', [number, number]>;
  basis: Record<'benen' | 'armL' | 'armR' | 'oren' | 'hoofd' | 'mond' | 'ogen', string>;
  haarVb: string;
  delen: Record<Soort, Deel[]>;
}
type Outfit = Record<Soort, string> & { kleur: string };

const HAAR = '#fbe08c';                // sentinel hair colour in the art
const SOORTEN: Soort[] = ['jurk', 'haar', 'kroon', 'oorbel', 'ketting', 'schoen', 'staf'];
const TAB_ICOON: Record<Soort, string> = { jurk: 'roze', haar: 'golven', kroon: 'goud', oorbel: 'hartjes', ketting: 'hart', schoen: 'goud', staf: 'ster' };
const STANDAARD: Outfit = { jurk: 'roze', haar: 'eigen', kroon: 'strik', oorbel: 'parels', ketting: 'geen', schoen: 'eigen', staf: 'geen', kleur: 'blond' };
/** Where the sparkles appear on Mila (viewBox units). */
const PLEK: Record<Soort, [number, number]> = { jurk: [300, 660], haar: [300, 330], kroon: [300, 190], oorbel: [300, 420], ketting: [300, 560], schoen: [300, 850], staf: [500, 600] };
const OPSLAG = 'toverkleuren:v1:prinses';
const INK = '#2b2233';

let kastP: Promise<Kast> | null = null;
function laadKast(): Promise<Kast> {
  kastP ??= fetch('spel/prinses/kast.json').then(r => { if (!r.ok) throw new Error('kast ' + r.status); return r.json() as Promise<Kast>; });
  kastP.catch(() => { kastP = null; });
  return kastP;
}
function laadOutfit(k: Kast): Outfit {
  let o: Partial<Outfit> = {};
  try { o = JSON.parse(localStorage.getItem(OPSLAG) || '{}'); } catch { /* ignore */ }
  const uit = { ...STANDAARD };
  for (const s of SOORTEN) if (o[s] && k.delen[s].some(d => d.id === o[s])) uit[s] = o[s]!;
  if (o.kleur && HAARKLEUREN.some(c => c[0] === o.kleur)) uit.kleur = o.kleur;
  return uit;
}
const bewaar = (o: Outfit) => { try { localStorage.setItem(OPSLAG, JSON.stringify(o)); } catch { /* ignore */ } };
const kies = <T>(a: readonly T[]) => a[Math.floor(Math.random() * a.length)];

/* ---------- small icons ---------- */
const DOBBELSTEEN = `<svg viewBox="0 0 100 100"><g transform="rotate(-12 50 50)"><rect x="16" y="16" width="68" height="68" rx="16" fill="#fff" stroke="${INK}" stroke-width="6"/>
  ${[[34, 34], [66, 34], [50, 50], [34, 66], [66, 66]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="7" fill="#ff6fae"/>`).join('')}</g>
  <path d="M86 8 l3 8 8 3 -8 3 -3 8 -3 -8 -8 -3 8 -3z" fill="#ffd23f" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
  <path d="M12 76 l2 6 6 2 -6 2 -2 6 -2 -6 -6 -2 6 -2z" fill="#7fd3ff" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/></svg>`;
const KROON = `<svg viewBox="0 0 100 80"><path d="M14 66 L8 22 L30 42 L50 10 L70 42 L92 22 L86 66 Z" fill="#ffd23f" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>
  <path d="M14 66 H86 V56 H14 Z" fill="#f2b82a" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
  <circle cx="8" cy="20" r="6" fill="#ff4d6d" stroke="${INK}" stroke-width="3.5"/><circle cx="50" cy="9" r="7" fill="#4aa8ff" stroke="${INK}" stroke-width="3.5"/><circle cx="92" cy="20" r="6" fill="#2fbf62" stroke="${INK}" stroke-width="3.5"/>
  <path d="M50 34 l6 10 -6 10 -6 -10z" fill="#ff6fae" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/></svg>`;
const GEEN = `<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="30" fill="none" stroke="#d8cde6" stroke-width="7" stroke-dasharray="10 9"/></svg>`;

/* ---------- the game ---------- */
export function start(v: Veld) {
  const root = h('div', { class: 'prinses-spel' });
  v.veld.replaceChildren(root);
  laadKast().then(k => { if (!v.weg) spel(v, root, k); }).catch(() => {
    if (v.weg) return;
    root.append(button('prinses-opnieuw', KROON, () => start(v), { label: 'Opnieuw' }));
  });
}

function spel(v: Veld, root: HTMLElement, k: Kast) {
  const outfit = laadOutfit(k);
  const deel = (s: Soort, id = outfit[s]) => k.delen[s].find(d => d.id === id) ?? k.delen[s][0];
  const kleur = () => (HAARKLEUREN.find(c => c[0] === outfit.kleur) ?? HAARKLEUREN[0])[1];
  const verf = (svg: string) => svg.replaceAll(HAAR, kleur());
  const B = k.basis, pv = k.pivot;
  let tab: Soort = 'jurk', show = false, gestempeld = false, wissels = 0, laatsteMooi = 0, laatsteTik = performance.now();
  let hintNiveau = 0;

  /* --- Mila (one inline svg with a group per layer) --- */
  const org = (p: [number, number]) => `transform-origin:${p[0]}px ${p[1]}px`;
  const pop = h('div', { class: 'prinses-pop' });
  pop.innerHTML = `<svg viewBox="${k.vb}" preserveAspectRatio="xMidYMax meet" class="prinses-svg" aria-hidden="true">
    <g class="pp-fig" style="${org(pv.voeten)}">
      <g class="pp-kop-a" style="${org(pv.nek)}"><g data-s="kroonA"></g><g class="pp-haar-a" style="${org(pv.nek)}" data-s="haarA"></g></g>
      <g>${B.benen}</g><g data-s="schoen"></g>
      <g class="pp-rok" style="${org(pv.taille)}" data-s="rok"></g>
      <g class="pp-arm pp-armL" style="${org(pv.armL)}">${B.armL}<g data-s="mouwL"></g></g>
      <g class="pp-arm pp-armR" style="${org(pv.armR)}"><g data-s="stafA"></g>${B.armR}<g data-s="mouwR"></g><g data-s="stafV"></g></g>
      <g data-s="lijf"></g><g data-s="ketting"></g>
      <g class="pp-kop" style="${org(pv.nek)}"><g data-s="haarV"></g>${B.oren}<g data-s="hoofd"></g><g data-s="kroonV"></g><g data-s="oorbel"></g>
        <g class="pp-ogen">${B.ogen}</g><g class="pp-mond">${B.mond}</g></g>
    </g></svg>`;
  const svg = pop.querySelector('svg')!;
  const slot = (n: string) => svg.querySelector<SVGGElement>(`[data-s="${n}"]`)!;
  const zet = (n: string, m = '') => { slot(n).innerHTML = m; };
  function teken(s: Soort | 'kleur') {
    const d = s === 'kleur' ? deel('haar') : deel(s);
    switch (s) {
      case 'jurk': zet('rok', d.rok); zet('lijf', d.lijf); zet('mouwL', d.mouwL); zet('mouwR', d.mouwR); break;
      case 'haar': case 'kleur': zet('haarA', verf(d.achter ?? '')); zet('haarV', verf(d.voor ?? '')); zet('hoofd', verf(B.hoofd)); break;
      case 'kroon': zet('kroonA', d.achter); zet('kroonV', d.voor); break;
      case 'staf': zet('stafA', d.achter); zet('stafV', d.voor); break;
      default: zet(s, d.voor);
    }
  }
  for (const s of SOORTEN) teken(s);

  /* --- tabs & options --- */
  const duim = (s: Soort, d: Deel) => {
    if (s === 'haar') return `<svg viewBox="${k.haarVb}">${verf((d.achter ?? '') + B.oren + B.hoofd + (d.voor ?? ''))}</svg>`;
    const m = s === 'jurk' ? `${d.rok}${d.mouwL}${d.mouwR}${d.lijf}` : (d.duim ?? `${d.achter ?? ''}${d.voor ?? ''}`);
    return m ? `<svg viewBox="${d.vb}">${m}</svg>` : GEEN;
  };
  const tabs = h('div', { class: 'prinses-tabs', role: 'tablist' });
  const tabKnop = new Map<Soort, HTMLButtonElement>();
  for (const s of SOORTEN) {
    const b = button('prinses-tab', duim(s, deel(s, TAB_ICOON[s])), () => { tik(); toonTab(s, true); }, { label: KIES[s], sound: 'kies' });
    tabKnop.set(s, b);
    tabs.append(b);
  }
  const dobbel = button('prinses-tab prinses-dobbel', DOBBELSTEEN, () => { tik(); willekeurig(); }, { label: 'Verras me', sound: null });
  tabs.append(dobbel);
  const lijst = h('div', { class: 'prinses-lijst' });
  const opties = h('div', { class: 'prinses-opties' }, lijst);

  function toonTab(s: Soort, spreek = false) {
    tab = s;
    for (const [t, b] of tabKnop) { b.classList.toggle('prinses-aan', t === s); b.classList.remove('prinses-wenkt'); }
    lijst.replaceChildren();
    lijst.dataset.soort = s;
    if (s === 'haar') {
      const rij = h('div', { class: 'prinses-kleuren' });
      for (const [id, c] of HAARKLEUREN) {
        const b = button('prinses-kleur' + (id === outfit.kleur ? ' prinses-aan' : ''), '', () => { tik(); kiesKleur(id, b); }, { label: id, sound: null });
        b.style.setProperty('--c', c);
        rij.append(b);
      }
      lijst.append(rij);
    }
    for (const d of k.delen[s]) {
      const b = button('prinses-optie' + (d.id === outfit[s] ? ' prinses-aan' : ''), duim(s, d), () => { tik(); kiesDeel(s, d.id, b); }, { label: d.id, sound: null });
      b.dataset.id = d.id;
      lijst.append(b);
    }
    opties.scrollTop = 0; opties.scrollLeft = 0;
    if (spreek) v.zeg(KIES[s]);
  }
  const markeer = (b: HTMLElement) => { for (const x of b.parentElement?.children ?? []) x.classList.toggle('prinses-aan', x === b); };

  function fonkel(s: Soort, n = 14) {
    const r = svg.getBoundingClientRect(), sc = Math.min(r.width / 600, r.height / 900);
    const [x, y] = PLEK[s];
    fx.spawn('toverstof', r.left + (r.width - 600 * sc) / 2 + x * sc, r.top + (r.height - 900 * sc) + y * sc, n, 0.8);
  }
  function mooi(s: Soort) {
    const nu = performance.now();
    if (nu - laatsteMooi < 4000 || Math.random() < 0.45) return;
    laatsteMooi = nu;
    v.zeg(Math.random() < 0.6 ? MOOI[s] : kies(MOOI_ALGEMEEN));
  }
  function gewisseld(s: Soort) {
    bewaar(outfit);
    wissels++;
    sound.play('glitter');
    fonkel(s);
    svg.classList.remove('pp-wip'); void svg.getBoundingClientRect(); svg.classList.add('pp-wip');
    mooi(s);
  }
  function kiesDeel(s: Soort, id: string, b: HTMLElement) {
    markeer(b);
    if (outfit[s] === id) { sound.play('glitter'); fonkel(s, 8); return; }
    outfit[s] = id;
    teken(s);
    gewisseld(s);
  }
  function kiesKleur(id: string, b: HTMLElement) {
    markeer(b);
    outfit.kleur = id;
    teken('kleur');
    // the hairstyle thumbnails show the new colour
    lijst.querySelectorAll<HTMLElement>('.prinses-optie').forEach(o => { o.innerHTML = duim('haar', deel('haar', o.dataset.id)); });
    tabKnop.get('haar')!.innerHTML = duim('haar', deel('haar', TAB_ICOON.haar));
    gewisseld('haar');
  }
  function willekeurig() {
    for (const s of SOORTEN) {
      const keuze = k.delen[s].filter(d => d.id !== 'geen' && d.id !== outfit[s]);
      outfit[s] = kies(keuze).id;
      teken(s);
    }
    outfit.kleur = Math.random() < 0.4 ? 'blond' : kies(HAARKLEUREN)[0];
    teken('kleur');
    tabKnop.get('haar')!.innerHTML = duim('haar', deel('haar', TAB_ICOON.haar));
    bewaar(outfit);
    wissels += 3;
    sound.play('tover');
    for (const s of ['kroon', 'jurk', 'schoen'] as Soort[]) fonkel(s, 10);
    svg.classList.remove('pp-draai'); void svg.getBoundingClientRect(); svg.classList.add('pp-draai');
    toonTab(tab);
    v.zeg(DOBBEL);
  }

  const klaar = button('prinses-klaar', `${KROON}<span>Klaar!</span>`, () => { tik(); startShow(); }, { label: 'Klaar', sound: null });
  const knoppen = h('div', { class: 'prinses-knoppen' }, klaar);

  /* --- the stage (only visible during the show) --- */
  const lampjes = h('div', { class: 'prinses-lampjes' });
  for (let i = 0; i < 9; i++) { const l = h('span'); l.style.setProperty('--i', String(i)); lampjes.append(l); }
  const podium = h('div', { class: 'prinses-podium' }, h('div', { class: 'prinses-gordijn prinses-gordijn-l' }), h('div', { class: 'prinses-gordijn prinses-gordijn-r' }), h('div', { class: 'prinses-valk' }), lampjes, h('div', { class: 'prinses-vloer' }));
  const terug = button('prinses-terug', duim('jurk', deel('jurk', 'roze')), () => { tik(); stopShow(); }, { label: 'Terug naar aankleden', sound: 'knop' });

  root.append(podium, h('div', { class: 'prinses-mila' }, pop), tabs, opties, knoppen, terug);
  toonTab('jurk');

  /* --- show --- */
  let showId = 0, muziek: { stop: () => void } | null = null, praat = 0;
  const praten = (aan: boolean) => {
    clearInterval(praat);
    svg.classList.remove('pp-praat');
    if (aan) praat = window.setInterval(() => svg.classList.toggle('pp-praat'), 140);
  };
  async function zegShow(tekst: string, min = 1200) {
    praten(true);
    // wait for the sentence (but not forever: a slow device voice must not make the show drag on)
    await Promise.all([Promise.race([v.zeg(tekst), wait(3600)]), wait(min)]);
    praten(false);
  }
  function dans(stap: string) { root.dataset.dans = stap; }
  async function startShow() {
    if (show) return;
    show = true;
    const id = ++showId;
    const nog = () => !v.weg && show && id === showId;
    sound.play('tover');
    flip(() => root.classList.add('prinses-show'));
    dans('wieg');
    const W = innerWidth, H = innerHeight;
    fx.spawn('sterren', W * 0.5, H * 0.45, 18, 0.9);
    await wait(700);
    if (!nog()) return;
    // music (loops: the synthesised tune is ~7 s)
    let tot = performance.now() + 22000;
    const speel = async () => {
      while (nog() && performance.now() < tot) {
        const l = await sound.liedje('prinses');
        if (!nog()) { l.stop(); return; }
        muziek = l;
        root.style.setProperty('--beat', `${60 / l.bpm}s`);
        await wait(Math.max(2000, l.duur * 1000 - 50));
      }
    };
    speel();
    const feest = window.setInterval(() => {
      if (!nog()) return clearInterval(feest);
      const r = svg.getBoundingClientRect();
      fx.spawn(kies(['hartjes', 'sterren', 'confetti', 'noten'] as const), r.left + Math.random() * r.width, r.top + r.height * (0.2 + Math.random() * 0.4), 5, 0.7);
    }, 900);
    const stap = async (fn: () => Promise<unknown>) => { if (nog()) await fn(); };
    await stap(() => zegShow(SHOW_1));
    await stap(async () => { dans('huppel'); await zegShow(SHOW_2, 2200); });
    await stap(() => zegShow(JURK_ZIN[outfit.jurk] ?? SHOW_2, 1800));
    if (Math.random() < 0.6) await stap(() => zegShow(extraZin(), 1500));
    await stap(async () => { dans('armen'); await zegShow(SHOW_DANS, 1500); });
    await stap(() => wait(2000));
    await stap(async () => { dans('draai'); await zegShow(SHOW_RONDJE, 1700); });
    await stap(async () => { dans('armen'); await wait(1200); });
    await stap(async () => { dans('huppel'); await zegShow(SHOW_DANK, 2000); });
    await stap(() => wait(600));
    clearInterval(feest);
    tot = 0;
    if (!nog()) return;
    const W2 = innerWidth;
    for (const [x, d] of [[W2 * 0.2, 0.7], [W2 * 0.5, 1], [W2 * 0.8, 0.7]]) fx.spawn('confetti', x, innerHeight * 0.7, 35, 1, undefined, d);
    sound.play('wauw');
    await wait(900);
    if (!nog()) return;
    if (!gestempeld) { gestempeld = true; await geefStempel('spel', 'prinses'); }
    if (!nog()) return;
    stopShow(true);
  }
  function extraZin() {
    const opties = [HAARKLEUREN.find(c => c[0] === outfit.kleur)?.[2] ?? STRIK_ZIN, outfit.kroon === 'strik' ? STRIK_ZIN : KROON_ZIN, SCHOEN_ZIN];
    if (outfit.staf !== 'geen' && /ster|hart|scepter|maan/.test(outfit.staf)) opties.push(STAF_ZIN, STAF_ZIN);
    return kies(opties);
  }
  function stopShow(vanzelf = false) {
    if (!show) return;
    show = false;
    showId++;
    muziek?.stop(); muziek = null;
    praten(false);
    delete root.dataset.dans;
    flip(() => root.classList.remove('prinses-show'));
    laatsteTik = performance.now();
    hintNiveau = 0;
    if (vanzelf) v.zeg(TERUG); else stilte();
  }
  /** Smoothly move Mila between the dress-up spot and the stage (FLIP). */
  function flip(wissel: () => void) {
    const a = pop.getBoundingClientRect();
    wissel();
    const b = pop.getBoundingClientRect();
    if (!a.width || !b.width) return;
    const s = a.height / b.height;
    pop.style.transition = 'none';
    pop.style.transform = `translate(${a.left + a.width / 2 - (b.left + b.width / 2)}px, ${a.bottom - b.bottom}px) scale(${s})`;
    void pop.offsetWidth;
    pop.style.transition = '';
    pop.style.transform = '';
  }

  /* --- idle hints & blinking --- */
  function tik() { laatsteTik = performance.now(); hintNiveau = 0; root.querySelectorAll('.prinses-wenkt').forEach(x => x.classList.remove('prinses-wenkt')); }
  const klok = window.setInterval(() => {
    if (v.weg) { clearInterval(klok); praten(false); muziek?.stop(); return; }
    // blink now and then
    if (Math.random() < 0.3) { svg.classList.add('pp-knip'); setTimeout(() => svg.classList.remove('pp-knip'), 160); }
    if (show) return;
    const stil = performance.now() - laatsteTik;
    if (stil > 8000 && hintNiveau === 0) {
      hintNiveau = 1;
      if (wissels >= 4) { klaar.classList.add('prinses-wenkt'); v.zeg(KLAAR_HINT); } else {
        const opt = lijst.querySelectorAll<HTMLElement>('.prinses-optie');
        kies([...opt].filter(o => !o.classList.contains('prinses-aan')))?.classList.add('prinses-wenkt');
        if (tab !== 'jurk' && wissels === 0) tabKnop.get('jurk')!.classList.add('prinses-wenkt');
        v.zeg(KIES[tab]);
      }
    } else if (stil > 20000 && hintNiveau === 1) {
      hintNiveau = 2;
      klaar.classList.add('prinses-wenkt');
    }
  }, 1000);

  v.opdracht = () => { if (show) return; v.zeg(wissels >= 4 ? KLAAR_HINT : KIES[tab]); };
  (async () => {
    await v.zeg(BEGIN);
    if (v.weg || show) return;
    await v.zeg(KIES.jurk);
    laatsteTik = performance.now();
  })();
  bounce(pop);
}
