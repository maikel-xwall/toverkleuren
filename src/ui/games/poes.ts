// Game "Pratende poes": Minoes the cat (3D, or a drawing on a device without WebGL) repeats what you say in a funny voice. You can also stroke, tickle and feed her.
// At the bottom: talk, brush, dress, feed and make better. On a device without WebGL there is only talking and the fish.
// The microphone is only on while the game is on screen; the sound stays in memory on the device and is never stored or sent.
import './poes.css';
import type { Veld } from '../spellen';
import { h, button } from '../dom';
import { fx } from '../../engine/fx';
import { sound } from '../../audio/sound';
import { stilte } from '../../audio/verhaal';
import { settings } from '../../store/save';
import { geefStempel } from '../beloning';
import { RONDES } from '../spellen';
import { Figuur, KNOP, TEKENING, type Poes, type Raak, type Stand } from './poes/figuur';
import { Stem, verdraai, type StemSoort } from './poes/stem';
import type { Poes3D } from './poes/poes3d';
import type { Hap, Kleding } from './poes/spullen';
import { icons } from '../icons';
import { BETER, GELUID_UIT, HOI, HONGER, JEUK, KAM, KLEREN, KOORTS, KRAS, LEKKER, MIC_UIT, MOOI, OEPS, PRAAT, SNOT, ZIEK } from './poes-zinnen';

type Modus = 'praat' | 'kam' | 'kleren' | 'eten' | 'dokter';
const HOOFD: Kleding[] = ['strik', 'muts', 'kroon'];
const KLEDING: Kleding[] = ['strik', 'muts', 'kroon', 'bril', 'sjaal', 'tutu', 'laarzen'];
const HAPJES: Hap[] = ['vis', 'kaas', 'aardbei', 'koek', 'melk', 'water'];
const BEWAAR = 'toverkleuren:v1:poes';

const wacht = (ms: number) => new Promise<void>(r => setTimeout(r, ms));

export function start(v: Veld) {
  const podium = h('div', { class: 'poes-podium laadt' });
  v.veld.classList.add('poes-veld');
  v.veld.replaceChildren(podium);
  void (async () => {
    let poes: Poes;
    try { poes = await (await import('./poes/poes3d')).maakPoes3D(podium); }
    catch (e) { console.warn('Pratende poes: no 3D, so the drawing', e); podium.innerHTML = TEKENING; poes = new Figuur(podium.querySelector('svg') as SVGSVGElement); }
    if (v.weg) { poes.sluit(); return; }
    speel(v, podium, poes);
    podium.classList.remove('laadt');
  })();
}

function speel(v: Veld, podium: HTMLElement, poes: Poes) {
  const p3 = 'trek' in poes ? poes as Poes3D : null;
  let modus: Modus = 'praat';
  let soort: StemSoort = 'poes', laatste: Float32Array | null = null, sterren = 0, beurt = 0, bezig = false, wilMic = false, openen = false;
  const nu = () => performance.now() / 1000;

  sound.duck('uit');                                         // otherwise the cat would repeat the background music
  const stem = new Stem({
    begin: () => { poes.zet('luister', nu()); podium.classList.add('hoort'); },
    niets: () => { poes.zet('rust', nu()); podium.classList.remove('hoort'); },
    zin: x => { laatste = x; void zegNa(true); },
    weg: () => toonMic()
  });

  /* one thing at a time: a new action stops the previous one, and the ear is closed meanwhile */
  const doe = async (wat: (geldig: () => boolean) => Promise<void>) => {
    const ik = ++beurt, geldig = () => ik === beurt && !v.weg;
    bezig = true; stem.doof = true; stem.stop(); stilte(); stem.oor?.wis(); podium.classList.remove('hoort', 'oor-open');
    await wat(geldig);
    if (!geldig()) return;
    poes.zet('rust', nu());
    await wacht(300);                                        // let the echo of the room fade
    if (!geldig()) return;
    bezig = false; hoor();
  };
  const hoor = () => { const aan = modus === 'praat' && stem.aan && !bezig && !document.hidden; stem.doof = !aan; podium.classList.toggle('oor-open', aan); };

  const zegNa = (telt: boolean) => doe(async geldig => {
    const x = laatste;
    if (!x) return;
    if (!settings.get().geluid) { await babbelt(GELUID_UIT); return; }
    poes.zet('praat', nu());
    await wacht(60);                                         // show the pose before the voice is calculated
    if (!geldig()) return;
    await stem.speel(verdraai(x, stem.sr, soort));
    if (!geldig() || !telt) return;
    await ster();
  });
  /** A star for something well done; the fifth one gives a stamp. */
  const ster = async () => {
    if (sterren >= RONDES) return;
    v.ronde(++sterren);
    if (sterren < RONDES) return;
    poes.zet('kietel', nu());
    const [a, b] = poes.plek('kop');
    fx.spawn('sterren', a, b, 14, 0.9);
    await geefStempel('spel', 'poes');
  };

  const spreek = (tekst: string, stand: Stand = 'praat') => doe(async () => { poes.zet(stand, nu()); await babbelt(tekst); });
  // the mouth also moves while a sentence of the game itself is read aloud
  let babbel = 0, teller = 0;
  const babbelt = async (tekst: string) => { const b = babbel = ++teller; await v.zeg(tekst); if (babbel === b) babbel = 0; };

  const reactie = (stand: Stand, duur: number, geluid: () => void) => doe(async geldig => { poes.zet(stand, nu()); geluid(); await wacht(duur); if (!geldig()) return; });
  const hartjes = (s: Raak, n = 5) => { const [x, y] = poes.plek(s); fx.spawn('hartjes', x, y - 40, n, 0.6); };
  const giechel = () => { for (let i = 0; i < 4; i++) setTimeout(() => { if (!v.weg && poes.stand === 'kietel') void sound.play('pop'); }, i * 190); };
  const raak: Record<Raak, () => void> = {
    kop: () => void reactie('aai', 1700, () => { spin(); hartjes('kop'); }),
    buik: () => void reactie('kietel', 1100, giechel),
    staart: () => void reactie('schrik', 1100, () => void sound.play('dier-kat')),
    poot: () => void reactie('zwaai', 1300, () => void sound.play('kies'))
  };
  /** Purring: low noise that swells about 24 times per second. */
  const spin = () => { void sound.speelSpin(1.5); };
  podium.addEventListener('pointerdown', e => {
    if ((e.target as Element).closest('button, .poes-balk')) return;
    poes.kijkNaar(e.clientX, e.clientY, nu());
    if (modus === 'kam' && !geborsteld) { borstelt = true; podium.setPointerCapture(e.pointerId); borstel(e); return; }
    if (modus === 'dokter' && tikPlek(e.clientX, e.clientY)) return;
    const deel = poes.raak(e.clientX, e.clientY);
    if (deel && !openen) raak[deel]();
  });
  podium.addEventListener('pointermove', e => { if (borstelt) borstel(e); });
  for (const n of ['pointerup', 'pointercancel'] as const) podium.addEventListener(n, () => { if (!borstelt) return; borstelt = false; p3?.borstel(modus === 'kam' && !geborsteld, null); if (poes.stand === 'kam') poes.zet('rust', nu()); });

  /* food: every third bite a star, every fourth a burp */
  let happen = 0;
  const voer = (wat: Hap = 'vis') => void doe(async geldig => {
    const stand = p3?.geef(wat) ?? 'eet', na = (ms: number, f: () => void) => setTimeout(() => { if (geldig()) f(); }, ms);
    poes.zet(stand, nu()); void sound.play('plop');
    if (stand === 'drink') for (const ms of [500, 900, 1300, 1700]) na(ms, () => void sound.play('slok'));
    else na(800, () => void sound.play('hap'));
    na(stand === 'drink' ? 2000 : 1300, () => hartjes('kop', 3));
    await wacht(stand === 'drink' ? 2300 : 2000);
    if (!geldig()) return;
    happen++;
    if (happen % 4 === 0 && p3) { poes.zet('boer', nu()); await wacht(350); if (!geldig()) return; void sound.play('boer'); await wacht(900); if (!geldig()) return; poes.zet('kietel', nu()); await babbelt(OEPS); }
    else if (happen % 3 === 0) { poes.zet('trots', nu()); await babbelt(LEKKER); if (geldig()) await ster(); }
  });

  /* brushing: all hair is tangled until the brush has been there */
  let borstelt = false, geborsteld = true, vorigGeluid = 0;
  const meter = h('i'), meterBalk = h('div', { class: 'poes-meter', 'aria-hidden': 'true' }, meter);
  const war = () => { geborsteld = false; meter.style.width = '0%'; p3!.maakWar(); p3!.borstel(true); vulLade(); };
  const borstel = (e: PointerEvent) => {
    if (bezig) { ++beurt; bezig = false; stilte(); babbel = 0; }
    poes.zet('kam', nu()); p3!.borstel(true, [e.clientX, e.clientY]);
    const deel = p3!.kam(e.clientX, e.clientY); meter.style.width = Math.max(0, Math.min(100, deel / 0.66 * 100)) + '%';
    if (nu() - vorigGeluid > 0.17) { vorigGeluid = nu(); void sound.play('borstel'); if (Math.random() < 0.12) spin(); }
    if (deel < 0.66) return;
    borstelt = false; geborsteld = true; p3!.gladjes(); p3!.borstel(false);
    void doe(async geldig => { poes.zet('trots', nu()); void sound.play('goed'); const [x, y] = poes.plek('kop'); fx.spawn('sterren', x, y, 12, 0.8); await babbelt(MOOI); await wacht(500); if (!geldig()) return; await ster(); if (geldig()) vulLade(); });
  };

  /* clothes: what she wears is kept for the next time */
  const draagt = new Set<Kleding>(); let trui = 0, gewisseld = 0;
  const bewaar = () => { try { localStorage.setItem(BEWAAR, JSON.stringify({ aan: [...draagt], trui })); } catch { /* then not */ } };
  if (p3) try { const b = JSON.parse(localStorage.getItem(BEWAAR) ?? '{}') as { aan?: Kleding[]; trui?: number }; for (const k of b.aan ?? []) if (KLEDING.includes(k)) draagt.add(k); trui = p3.zetTrui(b.trui ?? 0); } catch { /* nothing kept */ }
  /** A hat or glasses are in the way of the brush and the doctor. */
  const kleed = () => { for (const k of KLEDING) p3?.trek(k, draagt.has(k) && !((modus === 'kam' || modus === 'dokter') && (HOOFD.includes(k) || k === 'bril')) && !(modus === 'dokter' && (k === 'laarzen' || k === 'tutu'))); };
  const wissel = (k: Kleding | 'trui') => {
    if (k === 'trui') trui = p3!.zetTrui(trui + 1);
    else if (draagt.has(k)) draagt.delete(k);
    else { if (HOOFD.includes(k)) HOOFD.forEach(x => draagt.delete(x)); draagt.add(k); }
    kleed(); bewaar(); vulLade();
    const mooi = ++gewisseld % 4 === 0;
    void doe(async geldig => { poes.zet(mooi ? 'trots' : 'zwaai', nu()); void sound.play('plop'); const [x, y] = poes.plek(k === 'trui' || k === 'sjaal' || k === 'tutu' ? 'buik' : 'kop'); fx.spawn('sterren', x, y, 5, 0.5); if (!mooi) { await wacht(700); return; } await babbelt(MOOI); if (geldig()) await ster(); });
  };

  /* doctor: first measure, then what is needed; another order is fine as well */
  type Spul = 'thermometer' | 'drankje' | 'zalf' | 'pleister' | 'zakdoek';
  let gemeten = true, koorts = false, snot = false, beter = true; let jeuk = [false, false, false], kras = [false, false, false]; let inHand: 'zalf' | 'pleister' | null = null;
  const ringen = [0, 1, 2].map(() => h('div', { class: 'poes-ring', 'aria-hidden': 'true' }));
  const nodig = (): Spul | null => beter ? null : !gemeten ? 'thermometer' : koorts ? 'drankje' : jeuk.some(Boolean) ? 'zalf' : kras.some(Boolean) ? 'pleister' : snot ? 'zakdoek' : null;
  const wordZiek = () => { gemeten = beter = false; koorts = snot = true; jeuk = [true, true, true]; kras = [true, true, true]; inHand = null; p3!.maakZiek(); vulLade(); };
  const plekken = () => inHand === 'zalf' ? jeuk : inHand === 'pleister' ? kras : [];
  const verder = async (geldig: () => boolean) => {                    // what does she need now?
    vulLade();
    const n = nodig();
    if (n === 'zalf' && inHand === 'zalf' || n === 'pleister' && inHand === 'pleister') return;
    if (n) { poes.zet('rust', nu()); await babbelt({ thermometer: ZIEK, drankje: KOORTS, zalf: JEUK, pleister: KRAS, zakdoek: SNOT }[n]); return; }
    if (beter) return;
    beter = true; inHand = null; p3!.maakBeter(); poes.zet('trots', nu()); void sound.play('wauw');
    for (const x of [0.2, 0.5, 0.8]) fx.spawn('confetti', innerWidth * x, innerHeight * 0.7, 30, 1);
    await babbelt(BETER); if (!geldig()) return; await wacht(400); if (!geldig()) return; await ster(); if (geldig()) vulLade();
  };
  const behandel = (i: number) => {
    const wat = inHand!; plekken()[i] = false; if (!plekken().some(Boolean)) inHand = null;
    vulLade();
    void doe(async geldig => {
      const [x, y] = p3!.plekOpScherm(wat === 'zalf' ? 'jeuk' : 'kras', i);
      if (wat === 'zalf') { p3!.smeer(i, nu()); poes.zet('smeer', nu()); void sound.play('gum'); await wacht(1000); } else { p3!.plak(i, nu()); poes.zet('plak', nu()); void sound.play('stempel'); await wacht(750); }
      if (!geldig()) return;
      fx.spawn('hartjes', x, y, 3, 0.5); await verder(geldig);
    });
  };
  const tikPlek = (x: number, y: number) => {
    const ps = plekken(); let beste = -1, af = Math.max(54, innerWidth * 0.11);
    ps.forEach((open, i) => { if (!open) return; const [a, b] = p3!.plekOpScherm(inHand === 'zalf' ? 'jeuk' : 'kras', i), d = Math.hypot(a - x, b - y); if (d < af) { af = d; beste = i; } });
    if (beste < 0) return false;
    behandel(beste); return true;
  };
  const gebruik = (wat: Spul) => {
    if (wat === 'zalf' || wat === 'pleister') {
      const open = (wat === 'zalf' ? jeuk : kras).indexOf(true);
      if (open < 0) { void sound.play('tik'); return; }
      if (inHand === wat) { behandel(open); return; }                  // a second tap on the button helps the next spot
      inHand = wat; void sound.play('kies'); vulLade(); return;
    }
    inHand = null;
    void doe(async geldig => {
      if (wat === 'thermometer') { poes.zet('meet', nu()); void sound.play('tik'); await wacht(1900); if (!geldig()) return; void sound.play(koorts ? 'fout' : 'goed'); await wacht(600); gemeten = true; }
      if (wat === 'drankje') { p3!.geef('drankje'); poes.zet('drink', nu()); for (const ms of [500, 900, 1300, 1700]) setTimeout(() => { if (geldig()) void sound.play('slok'); }, ms); await wacht(2250); if (!geldig()) return; koorts = false; gemeten = true; p3!.zetKoorts(0); hartjes('kop', 3); }
      if (wat === 'zakdoek') { if (snot) { poes.zet('nies', nu()); void sound.play('nies'); await wacht(1350); if (!geldig()) return; } poes.zet('snuit', nu()); void sound.play('snuit'); await wacht(1450); if (!geldig()) return; snot = false; p3!.veegNeus(); }
      if (geldig()) await verder(geldig);
    });
  };

  /* microphone */
  const mic = button('poes-mic', KNOP.mic, () => void zetAan(), { label: 'Microfoon aanzetten', sound: null });
  const toonMic = () => { podium.classList.remove('oor-open', 'hoort'); mic.hidden = false; };
  const zetAan = async () => {
    if (openen) return;
    openen = true; wilMic = true; mic.classList.add('wacht');
    await doe(async () => {
      const gelukt = await stem.open();
      if (v.weg) return;
      mic.classList.remove('wacht'); openen = false;
      mic.hidden = gelukt;
      if (!gelukt) wilMic = false;
      poes.zet(gelukt ? 'zwaai' : 'rust', nu());
      await babbelt(gelukt ? PRAAT : MIC_UIT);
    });
  };
  const verborgen = () => {
    if (v.weg) return;
    if (document.hidden) { ++beurt; bezig = false; stem.stop(); stem.dicht(); poes.zet('rust', nu()); hoor(); }
    else if (wilMic && !openen) void stem.open().then(ok => { if (v.weg) return; if (ok) hoor(); else toonMic(); });
  };
  document.addEventListener('visibilitychange', verborgen);

  /* voices and food */
  const knoppen = (['poes', 'muis', 'beer'] as StemSoort[]).map(k => {
    const b = button('poes-knop' + (k === soort ? ' nu' : ''), KNOP[k], () => {
      if (openen) return;
      soort = k;
      knoppen.forEach(x => { x.classList.toggle('nu', x === b); x.setAttribute('aria-pressed', String(x === b)); });
      if (laatste) void zegNa(false);                        // hear the same words in the new voice right away
    }, { label: `Stem van de ${k}`, sound: null });
    b.setAttribute('aria-pressed', String(k === soort));
    return b;
  });

  /* the tray above the bar shows what belongs to the chosen button */
  const plaat = (n: string) => `<img src="spel/poes/iconen/${n}.webp" alt="" draggable="false">`;
  const ding = (n: string, label: string, doen: () => void, klas = '') => button('poes-knop ' + klas, plaat(n), () => { if (!openen) doen(); }, { label, sound: null });
  const lade = h('div', { class: 'poes-lade' });
  const opnieuw = (doen: () => void) => button('poes-knop poes-opnieuw', icons.replay, doen, { label: 'Nog een keer' });
  const vulLade = () => {
    const n = nodig();
    lade.replaceChildren(...(
      modus === 'praat' ? knoppen :
      modus === 'kam' ? (geborsteld ? [opnieuw(() => { war(); void spreek(KAM); })] : [h('span', { class: 'poes-plaatje', html: plaat('borstel') }), meterBalk]) :
      modus === 'kleren' ? [ding('trui', 'Andere trui', () => wissel('trui')), ...KLEDING.map(k => ding(k, k, () => wissel(k), draagt.has(k) ? 'nu' : ''))] :
      modus === 'eten' ? HAPJES.map(k => ding(k, k, () => voer(k))) :
      beter ? [opnieuw(() => { wordZiek(); void spreek(ZIEK, 'rust'); })] :
        (['thermometer', 'drankje', 'zalf', 'pleister', 'zakdoek'] as Spul[]).map(k => ding(k, k, () => gebruik(k), (inHand === k ? 'nu ' : '') + (n === k && inHand !== k ? 'wenkt ' : '') + (k === 'thermometer' && gemeten || k === 'drankje' && !koorts || k === 'zalf' && !jeuk.some(Boolean) || k === 'pleister' && !kras.some(Boolean) || k === 'zakdoek' && !snot ? 'klaar' : '')))));
  };
  const kiesModus = (m: Modus) => {
    if (openen || m === modus) return;
    if (modus === 'kam') { borstelt = false; p3!.borstel(false); p3!.gladjes(); geborsteld = true; }
    if (modus === 'dokter' && !beter) { beter = true; inHand = null; p3!.maakBeter(true); }
    modus = m; podium.dataset.modus = m;
    modi.forEach((b, i) => { b.classList.toggle('nu', MODI[i][0] === m); b.setAttribute('aria-pressed', String(MODI[i][0] === m)); });
    if (m === 'kam') war(); else if (m === 'dokter') wordZiek(); else vulLade();
    kleed();
    void spreek({ praat: stem.aan ? PRAAT : HOI, kam: KAM, kleren: KLEREN, eten: HONGER, dokter: ZIEK }[m], m === 'dokter' ? 'rust' : 'praat');
  };
  const MODI: [Modus, string, string][] = [['praat', 'Praten', KNOP.mic], ['kam', 'Haren kammen', plaat('borstel')], ['kleren', 'Aankleden', plaat('trui')], ['eten', 'Eten en drinken', plaat('aardbei')], ['dokter', 'Beter maken', KNOP.koffer]];
  const modi = MODI.map(([m, label, beeld]) => { const b = button('poes-modus poes-modus-' + m + (m === modus ? ' nu' : ''), beeld, () => kiesModus(m), { label, sound: 'kies' }); b.setAttribute('aria-pressed', String(m === modus)); return b; });
  vulLade();
  const visje = button('poes-knop poes-eten', KNOP.vis, () => { if (!openen) voer(); }, { label: 'Geef een visje', sound: null });
  const balk = h('div', { class: 'poes-onder' }, h('div', { class: 'poes-rij' }, lade, ...(p3 ? [] : [visje])), ...(p3 ? [h('div', { class: 'poes-modi' }, ...modi)] : []));
  podium.dataset.modus = modus; kleed();
  const golf = h('div', { class: 'poes-golf', 'aria-hidden': 'true' }, ...Array.from({ length: 5 }, () => h('i')));
  const staafjes = [...golf.children] as HTMLElement[];
  const boven = h('div', { class: 'poes-boven' }, golf, mic);
  podium.append(...ringen, balk); balk.prepend(boven);
  const maten = new ResizeObserver(() => p3?.ruimte(balk.offsetHeight - boven.offsetHeight + 6)); maten.observe(balk);

  v.ronde(0);
  v.opdracht = () => { if (openen) return; if (modus !== 'praat') { const n = nodig(); void spreek(modus === 'kam' ? (geborsteld ? MOOI : KAM) : modus === 'kleren' ? KLEREN : modus === 'eten' ? HONGER : n ? { thermometer: ZIEK, drankje: KOORTS, zalf: JEUK, pleister: KRAS, zakdoek: SNOT }[n] : BETER, modus === 'dokter' ? 'rust' : 'praat'); return; }
    if (laatste) void zegNa(false); else void spreek(stem.aan ? PRAAT : HOI); };

  let vorig = nu(), niveau = 0;
  const beeld = () => {
    if (v.weg) {
      document.removeEventListener('visibilitychange', verborgen);
      stem.sluit(); maten.disconnect(); poes.sluit(); laatste = null; sound.duck(false);
      return;
    }
    const t = nu(), dt = Math.min(0.05, t - vorig); vorig = t;
    const hard = stem.doof ? 0 : stem.oor?.niveau ?? 0;
    niveau += (hard - niveau) * 0.3;
    if (!stem.doof) staafjes.forEach((s, i) => { s.style.transform = `scaleY(${0.25 + Math.min(1, Math.sqrt(niveau) * 2.4) * (0.55 + 0.45 * Math.sin(t * 9 + i * 1.3))})`; });
    poes.beeld(t, dt, stem.mond() ?? (babbel ? { open: Math.max(0, Math.sin(t * 15) * 0.5 + Math.sin(t * 6.3) * 0.25), rond: 0.4 } : null), niveau);
    const ps = plekken(); ringen.forEach((r, i) => { const aan = !!ps[i] && poes.stand !== 'smeer' && poes.stand !== 'plak'; r.classList.toggle('aan', aan); if (!aan) return; const [x, y] = p3!.plekOpScherm(inHand === 'zalf' ? 'jeuk' : 'kras', i), q = podium.getBoundingClientRect(); r.style.translate = `${x - q.left}px ${y - q.top}px`; });
    requestAnimationFrame(beeld);
  };
  beeld();
  void spreek(HOI, 'zwaai');
}
