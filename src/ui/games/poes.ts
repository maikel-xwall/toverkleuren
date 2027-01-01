// Game "Pratende poes": Minoes the cat (3D, or a drawing on a device without WebGL) repeats what you say in a funny voice. You can also stroke, tickle and feed her.
// At the bottom, in two pages: talk, brush, dress, feed, make better, bath, sleep, dance, play and other rooms. Stars give presents with new clothes. On a device without WebGL there is only talking and the fish.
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
import type { Kamer, Poes3D } from './poes/poes3d';
import type { Hulp, Prijs } from './poes/speelgoed';
import { Muziek, toonsoort, type Lied } from './poes/muziek';
import type { Hap, Kleding } from './poes/spullen';
import { icons } from '../icons';
import { CADEAU, DANS, KAMERS, KLAP, LICHTJE, MOE, MORGEN, NAT, SCHOON, SPEEL, SPOEL, VIES, VRIEND, WAKKER, ZING, BETER, GELUID_UIT, HOI, HONGER, JEUK, KAM, KLEREN, KOORTS, KRAS, LEKKER, MIC_UIT, MOOI, OEPS, PRAAT, SNOT, ZIEK } from './poes-zinnen';

type Modus = 'praat' | 'kam' | 'kleren' | 'eten' | 'dokter' | 'bad' | 'slaap' | 'dans' | 'spel' | 'kamers';
type Dracht = Kleding | Prijs;
/** Of these she wears one at a time. */
const SOORTEN: Dracht[][] = [['strik', 'muts', 'kroon', 'piraat', 'krans', 'feest'], ['tutu', 'jurk'], ['vleugels', 'cape']];
const HOOFD = SOORTEN[0];
const PRIJZEN: Prijs[] = ['vleugels', 'piraat', 'jurk', 'cape', 'krans', 'feest'];
const KAMER: Kamer[] = ['kamer', 'tuin', 'strand', 'sneeuw', 'slaapkamer'];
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
    begin: () => { if (modus !== 'praat') return; poes.zet('luister', nu()); podium.classList.add('hoort'); },
    niets: () => { if (modus !== 'praat') return; poes.zet('rust', nu()); podium.classList.remove('hoort'); },
    zin: x => { if (modus !== 'praat') return; if (neemtOp) { zingNa(x); return; } laatste = x; void zegNa(true); },
    weg: () => toonMic()
  });

  /* one thing at a time: a new action stops the previous one, and the ear is closed meanwhile */
  let slaapt = false, danst = false;
  const rustig = (): Stand => slaapt ? 'slaap' : danst ? 'dans' : 'rust';
  const doe = async (wat: (geldig: () => boolean) => Promise<void>) => {
    const ik = ++beurt, geldig = () => ik === beurt && !v.weg;
    bezig = true; stem.doof = true; stem.stop(); stilte(); stem.oor?.wis(); podium.classList.remove('hoort', 'oor-open');
    await wat(geldig);
    if (!geldig()) return;
    poes.zet(rustig(), nu());
    await wacht(300);                                        // let the echo of the room fade
    if (!geldig()) return;
    bezig = false; hoor();
  };
  const hoor = () => { const aan = (modus === 'praat' || slaapt || klapt) && stem.aan && !bezig && !document.hidden; if (aan && stem.doof) stem.oor?.wis(); stem.doof = !aan; podium.classList.toggle('oor-open', aan); };

  const zegNa = (telt: boolean) => doe(async geldig => {
    const x = laatste;
    if (!x) return;
    if (!settings.get().geluid) { await babbelt(GELUID_UIT); return; }
    poes.zet('praat', nu());
    await wacht(60);                                         // show the pose before the voice is calculated
    if (!geldig()) return;
    await stem.speel(verdraai(x, stem.sr, soort));
    if (!geldig()) return;
    if (vriend && p3) {                                      // and then the mouse says it too
      poes.zet('rust', nu()); await wacht(250); if (!geldig()) return;
      p3.muisSpring(nu()); wie = 'muis'; await stem.speel(verdraai(x, stem.sr, 'muis')); wie = 'poes'; if (!geldig()) return;
      poes.zet('kietel', nu()); giechel(); await wacht(800); if (!geldig()) return;
    }
    if (telt) await ster();
  });
  let wie: 'poes' | 'muis' = 'poes', vriend = false, neemtOp = false;
  /** A song: the same voice, with soft music in its own key. */
  const zing = async () => {
    if (neemtOp) { neemtOp = false; if (stem.oor) stem.oor.rust = 0.7; vulLade(); return; }
    if (!stem.aan) { await zetAan(); if (!stem.aan) return; }
    neemtOp = true; vulLade(); await spreek(ZING); if (neemtOp && stem.oor) { stem.oor.rust = 1.7; stem.oor.langst = 16; }
  };
  const zingNa = (x: Float32Array) => {
    neemtOp = false; if (stem.oor) { stem.oor.rust = 0.7; stem.oor.langst = 10; } vulLade();
    void doe(async geldig => {
      if (!settings.get().geluid) { await babbelt(GELUID_UIT); return; }
      poes.zet('zing', nu()); await wacht(60); if (!geldig()) return;
      const y = verdraai(x, stem.sr, 'poes'); muziek.begeleid(toonsoort(x, stem.sr) + 7, y.length / stem.sr);
      await wacht(500); if (!geldig()) { muziek.stop(); return; }
      await stem.speel(y); if (!geldig()) { muziek.stop(); return; }
      const [a, b] = poes.plek('kop'); fx.spawn('sterren', a, b, 14, 0.9); poes.zet('trots', nu()); void sound.play('wauw'); await wacht(1500); if (geldig()) await ster();
    });
  };
  /** A star for something well done; the fifth one gives a stamp. */
  const ster = async () => {
    if (sterren >= RONDES) return;
    v.ronde(++sterren); void sound.play('glitter');
    if (sterren < RONDES) return;
    poes.zet('kietel', nu());
    const [a, b] = poes.plek('kop');
    fx.spawn('sterren', a, b, 14, 0.9);
    if (!gestempeld) { gestempeld = true; await geefStempel('spel', 'poes'); }
    if (p3) { sterren = 0; if (gewonnen.length + tegoed < PRIJZEN.length) { tegoed++; bewaar(); } v.ronde(0); await toonCadeau(); }
  };
  let gestempeld = false, tegoed = 0, cadeauStaat = false, dag = ''; const gewonnen: Prijs[] = [];
  const toonCadeau = async () => { if (!p3 || cadeauStaat || !tegoed) return; cadeauStaat = true; p3.geefCadeau(nu()); void sound.play('cadeau'); poes.zet('wacht', nu()); await babbelt(CADEAU); };
  const openCadeau = () => {
    cadeauStaat = false; tegoed = Math.max(0, tegoed - 1);
    const nieuw = PRIJZEN.find(k => !gewonnen.includes(k)); p3!.openCadeau(nu()); void sound.play('wauw');
    const [x, y] = p3!.cadeauPlek(); fx.spawn('confetti', x, y, 40, 1); if (nieuw) gewonnen.push(nieuw); bewaar();
    void doe(async geldig => {
      poes.zet('wacht', nu()); let beeld: HTMLElement | null = null;
      if (nieuw) { const q = podium.getBoundingClientRect(); beeld = h('div', { class: 'poes-prijs', html: plaat(nieuw), style: `--x:${x - q.left - q.width / 2}px;--y:${y - q.top - q.height * 0.4}px` }); podium.append(beeld); setTimeout(() => beeld?.remove(), 2600); }
      await wacht(2300); p3!.cadeauWeg(); if (!geldig()) return;
      if (nieuw && modus !== 'bad' && modus !== 'slaap') { trekAan(nieuw); kleed(); bewaar(); } vulLade();
      poes.zet(slaapt ? 'slaap' : 'trots', nu()); if (!slaapt) await babbelt(MOOI);
    });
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
    if (cadeauStaat && !openen) { const [a, b] = p3!.cadeauPlek(); if (Math.hypot(a - e.clientX, b - e.clientY) < Math.max(80, innerWidth * 0.17)) { openCadeau(); return; } }
    if (p3?.raakMuis(e.clientX, e.clientY)) { p3.muisSpring(nu()); void sound.play('piep'); return; }
    if (modus === 'bad' && fase < 3) { borstelt = true; podium.setPointerCapture(e.pointerId); borstel(e); return; }
    if (modus === 'slaap') { if (slaapt) maakWakker(); return; }
    if (modus === 'dans') { if (danst) klap(e.clientX, e.clientY); return; }
    if (modus === 'spel') { if (speelgoed === 'wol') rol(e.clientX, e.clientY); else { jaagt = true; podium.setPointerCapture(e.pointerId); jaag(e); } return; }
    if (modus === 'kam' && !geborsteld) { borstelt = true; podium.setPointerCapture(e.pointerId); borstel(e); return; }
    if (modus === 'dokter' && tikPlek(e.clientX, e.clientY)) return;
    const deel = poes.raak(e.clientX, e.clientY);
    if (deel && !openen) raak[deel]();
  });
  podium.addEventListener('pointermove', e => { if (borstelt) borstel(e); if (jaagt) jaag(e); });
  for (const n of ['pointerup', 'pointercancel'] as const) podium.addEventListener(n, () => { if (jaagt) { jaagt = false; p3?.licht(null); poes.zet('rust', nu()); } if (!borstelt) return; borstelt = false; p3?.borstel(modus === 'bad' ? fase < 3 : modus === 'kam' && !geborsteld, null, modus === 'bad' ? HULP[fase] : 'borstel'); if (poes.stand === 'kam' || poes.stand === 'bad') poes.zet('rust', nu()); });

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
    if (modus === 'bad') { was(e); return; }
    poes.zet('kam', nu()); p3!.borstel(true, [e.clientX, e.clientY]);
    const deel = p3!.kam(e.clientX, e.clientY); meter.style.width = Math.max(0, Math.min(100, deel / 0.66 * 100)) + '%';
    if (nu() - vorigGeluid > 0.17) { vorigGeluid = nu(); void sound.play('borstel'); if (Math.random() < 0.12) spin(); }
    if (deel < 0.66) return;
    borstelt = false; geborsteld = true; p3!.gladjes(); p3!.borstel(false);
    void doe(async geldig => { poes.zet('trots', nu()); void sound.play('goed'); const [x, y] = poes.plek('kop'); fx.spawn('sterren', x, y, 12, 0.8); await babbelt(MOOI); await wacht(500); if (!geldig()) return; await ster(); if (geldig()) vulLade(); });
  };

  /* bath: sponge, shower, dryer */
  const HULP: Hulp[] = ['spons', 'douche', 'fohn', 'fohn']; let fase = 3;
  const inBad = () => { fase = 0; meter.style.width = '0%'; p3!.bad(true); p3!.borstel(true, null, 'spons'); vulLade(); };
  const was = (e: PointerEvent) => {
    poes.zet('bad', nu()); p3!.borstel(true, [e.clientX, e.clientY], HULP[fase]);
    const deel = p3!.was(e.clientX, e.clientY, fase as 0 | 1 | 2); meter.style.width = Math.max(0, Math.min(100, deel / 0.72 * 100)) + '%';
    if (nu() - vorigGeluid > (fase ? 0.2 : 0.17)) { vorigGeluid = nu(); void sound.play(['spons', 'water', 'fohn'][fase]); }
    if (deel < 0.72) return;
    p3!.wasKlaar(fase as 0 | 1 | 2); fase++; void sound.play('goed'); borstelt = false; meter.style.width = '0%';
    if (fase < 3) { p3!.borstel(true, null, HULP[fase]); vulLade(); void spreek(fase === 1 ? SPOEL : NAT, 'rust'); return; }
    p3!.borstel(false); vulLade();
    void doe(async geldig => { poes.zet('trots', nu()); void sound.play('wauw'); const [x, y] = poes.plek('kop'); fx.spawn('sterren', x, y, 16, 1); await babbelt(SCHOON); await wacht(500); if (geldig()) await ster(); });
  };

  /* sleeping: light off and she snores; noise or a tap wakes her */
  let sliep = 0, volgendeSnurk = 0, oorDicht = 0;
  const zzz = h('div', { class: 'poes-zzz', 'aria-hidden': 'true' }, h('i', {}, 'Z'), h('i', {}, 'z'), h('i', {}, 'z'));
  const lamp = () => {
    void sound.play('tik');
    if (!slaapt) { slaapt = true; sliep = nu(); volgendeSnurk = nu() + 2; p3!.nacht(1); vulLade(); void doe(async () => { poes.zet('slaap', nu()); await wacht(600); }); return; }
    slaapt = false; p3!.nacht(0); vulLade(); const lang = nu() - sliep > 5;
    void doe(async geldig => { poes.zet('gaap', nu()); void sound.play('gaap'); await wacht(1700); if (!geldig()) return; poes.zet('praat', nu()); await babbelt(MORGEN); if (geldig() && lang) await ster(); });
  };
  const maakWakker = () => void doe(async geldig => { poes.zet('schrik', nu()); void sound.play('dier-kat'); await wacht(900); if (!geldig()) return; poes.zet('rust', nu()); await babbelt(WAKKER); await wacht(700); if (!geldig()) return; poes.zet('gaap', nu()); void sound.play('gaap'); await wacht(1700); volgendeSnurk = nu() + 2; });

  /* dancing: to a song, or to your own clapping */
  const muziek = new Muziek(); let lied: Lied | 'klap' | null = null, klapt = false, klappen = 0, danstSinds = 0, vorigeKlap = 0, stilNiveau = 0.02;
  const stopDans = () => { muziek.stop(); lied = null; klapt = danst = false; p3!.disco(false); };
  const dansOp = (l: Lied | 'klap') => {
    const uit = lied === l; stopDans();
    if (uit) { vulLade(); ++beurt; bezig = false; poes.zet('rust', nu()); return; }
    lied = l; danst = true; klapt = l === 'klap'; danstSinds = nu(); klappen = 0; p3!.dansStijl = ['disco', 'samba', 'twist', 'klap'].indexOf(l); p3!.disco(true); p3!.tel = 0; vulLade();
    void doe(async geldig => { poes.zet('dans', nu()); if (l === 'klap') { await babbelt(KLAP); if (geldig() && !stem.aan && !openen) { const ok = await stem.open(); if (!v.weg) { wilMic = ok; mic.hidden = ok; } } } else muziek.speel(l); });
  };
  const klap = (x?: number, y?: number) => {
    const t = nu(); if (t - vorigeKlap < 0.2) return; vorigeKlap = t; p3!.klap(); klappen++; if (klapt) p3!.tel++;
    if (x !== undefined) { void sound.play('klap'); fx.spawn('sterren', x, y!, 4, 0.5); } else { const [a, b] = poes.plek('kop'); fx.spawn('sterren', a, b, 4, 0.6); }
    if (klapt && klappen % 14 === 0) void doe(async geldig => { poes.zet('trots', nu()); void sound.play('goed'); await wacht(1100); if (geldig()) await ster(); });
  };

  /* playing: a ball of wool, or a light that runs away */
  let speelgoed: 'wol' | 'licht' = 'wol', jaagt = false, gevangen = 0;
  const rol = (x: number, y: number) => {
    if (bezig && poes.stand !== 'praat' && poes.stand !== 'rust') return;
    void doe(async geldig => {
      p3!.gooi(x, y); poes.zet('loer', nu()); void sound.play('pop'); await wacht(1000); if (!geldig()) { p3!.loslaten(); return; }
      p3!.spring(nu()); void sound.play('plop'); await wacht(430); p3!.vang(nu()); void sound.play('dier-kat'); hartjes('kop', 3); await wacht(1300); p3!.loslaten(); if (!geldig()) return;
      poes.zet('rust', nu()); await wacht(700); if (geldig() && ++gevangen % 3 === 0) await ster();
    });
  };
  const jaag = (e: PointerEvent) => {
    if (bezig) { ++beurt; bezig = false; stilte(); babbel = 0; }
    poes.zet('tikt', nu()); if (!p3!.licht(e.clientX, e.clientY)) return;
    void sound.play('pop'); fx.spawn('sterren', e.clientX, e.clientY, 8, 0.7); if (++gevangen % 5 === 0) { jaagt = false; p3!.licht(null); void doe(async geldig => { poes.zet('trots', nu()); void sound.play('goed'); await wacht(1200); if (geldig()) await ster(); }); }
  };

  /* rooms */
  let plaatsNu: Kamer = 'kamer';
  const naar = (k: Kamer) => { plaatsNu = k; bewaar(); void p3!.kamer(k); vulLade(); void reactie('trots', 1000, () => void sound.play('tover')); };

  /* clothes: what she wears is kept for the next time */
  let ladeBlad = 0;
  const trekAan = (k: Dracht) => { for (const s of SOORTEN) if (s.includes(k)) s.forEach(x => draagt.delete(x)); draagt.add(k); };
  const draagt = new Set<Dracht>(); let trui = 0, gewisseld = 0;
  const bewaar = () => { try { localStorage.setItem(BEWAAR, JSON.stringify({ aan: [...draagt], trui, kamer: plaatsNu, gewonnen, tegoed, dag })); } catch { /* then not */ } };
  if (p3) try { const b = JSON.parse(localStorage.getItem(BEWAAR) ?? '{}') as { aan?: Dracht[]; trui?: number; kamer?: Kamer; gewonnen?: Prijs[]; tegoed?: number; dag?: string }; for (const k of PRIJZEN) if (b.gewonnen?.includes(k)) gewonnen.push(k); for (const k of b.aan ?? []) if (KLEDING.includes(k as Kleding) || gewonnen.includes(k as Prijs)) draagt.add(k); tegoed = Math.min(PRIJZEN.length - gewonnen.length, Math.max(0, Number(b.tegoed) || 0)); dag = b.dag ?? ''; if (b.kamer && KAMER.includes(b.kamer) && b.kamer !== 'kamer') { plaatsNu = b.kamer; p3.kamer(b.kamer).catch(() => { /* then the living room */ }); } trui = p3.zetTrui(b.trui ?? 0); } catch { /* nothing kept */ }
  /** A hat or glasses are in the way of the brush and the doctor. */
  const kleed = () => { for (const k of [...KLEDING, ...PRIJZEN]) p3?.trek(k, draagt.has(k) && modus !== 'bad' && modus !== 'slaap' && !((modus === 'kam' || modus === 'dokter') && (HOOFD.includes(k) || k === 'bril')) && !(modus === 'dokter' && (k === 'laarzen' || k === 'tutu' || k === 'jurk'))); };
  const wissel = (k: Dracht | 'trui') => {
    if (k === 'trui') trui = p3!.zetTrui(trui + 1);
    else if (draagt.has(k)) draagt.delete(k);
    else trekAan(k);
    kleed(); bewaar(); vulLade();
    const mooi = ++gewisseld % 4 === 0;
    void doe(async geldig => { poes.zet(mooi ? 'trots' : 'zwaai', nu()); void sound.play('plop'); const [x, y] = poes.plek(!(k === 'bril' || HOOFD.includes(k as Dracht)) ? 'buik' : 'kop'); fx.spawn('sterren', x, y, 5, 0.5); if (!mooi) { await wacht(700); return; } await babbelt(MOOI); if (geldig()) await ster(); });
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
      modus === 'praat' ? [...knoppen, ...(p3 ? [ding('zangmic', 'Liedje opnemen', () => void zing(), neemtOp ? 'nu wenkt' : ''), ding('muis', 'Vriendje Piep', () => { vriend = !vriend; p3.vriend(vriend, nu()); vulLade(); void sound.play('piep'); if (vriend) void spreek(VRIEND); }, vriend ? 'nu' : '')] : [])] :
      modus === 'bad' ? (fase > 2 ? [opnieuw(() => { inBad(); void spreek(VIES, 'rust'); })] : [h('span', { class: 'poes-plaatje', html: plaat(HULP[fase]) }), meterBalk]) :
      modus === 'slaap' ? [button('poes-knop ' + (slaapt ? '' : 'wenkt'), slaapt ? KNOP.lamp : KNOP.maan, lamp, { label: slaapt ? 'Licht aan' : 'Licht uit', sound: null })] :
      modus === 'dans' ? (['disco', 'samba', 'twist', 'klap'] as const).map(k => button('poes-knop ' + (lied === k ? 'nu' : ''), KNOP[k], () => { if (!openen) dansOp(k); }, { label: k === 'klap' ? 'Dans op klappen' : 'Muziek ' + k, sound: null })) :
      modus === 'spel' ? [ding('wolbol', 'Bolletje wol', () => kiesSpel('wol'), speelgoed === 'wol' ? 'nu' : ''), button('poes-knop ' + (speelgoed === 'licht' ? 'nu' : ''), KNOP.lichtje, () => kiesSpel('licht'), { label: 'Lichtje', sound: null })] :
      modus === 'kamers' ? KAMER.map(k => ding('k-' + k, k, () => naar(k), 'poes-kamer ' + (plaatsNu === k ? 'nu' : ''))) :
      modus === 'kam' ? (geborsteld ? [opnieuw(() => { war(); void spreek(KAM); })] : [h('span', { class: 'poes-plaatje', html: plaat('borstel') }), meterBalk]) :
      modus === 'kleren' ? kleerkast() :
      modus === 'eten' ? HAPJES.map(k => ding(k, k, () => voer(k))) :
      beter ? [opnieuw(() => { wordZiek(); void spreek(ZIEK, 'rust'); })] :
        (['thermometer', 'drankje', 'zalf', 'pleister', 'zakdoek'] as Spul[]).map(k => ding(k, k, () => gebruik(k), (inHand === k ? 'nu ' : '') + (n === k && inHand !== k ? 'wenkt ' : '') + (k === 'thermometer' && gemeten || k === 'drankje' && !koorts || k === 'zalf' && !jeuk.some(Boolean) || k === 'pleister' && !kras.some(Boolean) || k === 'zakdoek' && !snot ? 'klaar' : '')))));
  };
  const kleerkast = () => {
    const alles = [ding('trui', 'Andere trui', () => wissel('trui')), ...[...gewonnen, ...KLEDING].map(k => ding(k, k, () => wissel(k), draagt.has(k) ? 'nu' : '')), ...(gewonnen.length < PRIJZEN.length ? [ding('cadeau', 'Verdien een cadeautje met sterren', () => void sound.play('tik'), 'klaar')] : [])];
    if (alles.length <= 8) return alles;
    const n = Math.ceil(alles.length / 7); ladeBlad %= n;
    return [...alles.slice(ladeBlad * 7, ladeBlad * 7 + 7), button('poes-knop poes-opnieuw poes-blader', icons.back, () => { ladeBlad++; vulLade(); }, { label: 'Meer kleren', sound: 'kies' })];
  };
  const kiesSpel = (s: 'wol' | 'licht') => { speelgoed = s; p3!.wol(s === 'wol'); vulLade(); void spreek(s === 'wol' ? SPEEL : LICHTJE); };
  const ZEG = (): string => ({ praat: stem.aan ? PRAAT : HOI, kam: geborsteld ? MOOI : KAM, kleren: KLEREN, eten: HONGER, dokter: (n => n ? { thermometer: ZIEK, drankje: KOORTS, zalf: JEUK, pleister: KRAS, zakdoek: SNOT }[n] : BETER)(nodig()), bad: [VIES, SPOEL, NAT, SCHOON][fase], slaap: MOE, dans: lied === 'klap' ? KLAP : DANS, spel: speelgoed === 'wol' ? SPEEL : LICHTJE, kamers: KAMERS })[modus];
  const kiesModus = (m: Modus) => {
    if (openen || m === modus) return;
    if (neemtOp) { neemtOp = false; if (stem.oor) { stem.oor.rust = 0.7; stem.oor.langst = 10; } }
    if (modus === 'bad') { borstelt = false; fase = 3; p3!.borstel(false); p3!.bad(false); }
    if (modus === 'slaap') { slaapt = false; p3!.nacht(0); p3!.bed(false); void p3!.kamer(plaatsNu); }
    if (modus === 'dans') stopDans();
    if (modus === 'spel') { jaagt = false; p3!.licht(null); p3!.wol(false); }
    if (modus === 'kam') { borstelt = false; p3!.borstel(false); p3!.gladjes(); geborsteld = true; }
    if (modus === 'dokter' && !beter) { beter = true; inHand = null; p3!.maakBeter(true); }
    modus = m; podium.dataset.modus = m;
    modi.forEach((b, i) => { b.classList.toggle('nu', MODI[i][0] === m); b.setAttribute('aria-pressed', String(MODI[i][0] === m)); });
    if (m === 'kam') war(); else if (m === 'dokter') wordZiek(); else if (m === 'bad') inBad(); else { if (m === 'slaap') { p3!.bed(true); p3!.kamer('slaapkamer').catch(() => undefined); } if (m === 'spel') p3!.wol(speelgoed === 'wol'); vulLade(); }
    kleed();
    if (m === 'slaap') void doe(async geldig => { poes.zet('gaap', nu()); void sound.play('gaap'); await wacht(1500); if (!geldig()) return; poes.zet('praat', nu()); await babbelt(MOE); });
    else void spreek(ZEG(), m === 'dokter' || m === 'bad' ? 'rust' : 'praat');
  };
  const MODI: [Modus, string, string][] = [['praat', 'Praten', KNOP.mic], ['kam', 'Haren kammen', plaat('borstel')], ['kleren', 'Aankleden', plaat('trui')], ['eten', 'Eten en drinken', plaat('aardbei')], ['dokter', 'Beter maken', KNOP.koffer],
    ['bad', 'In bad', plaat('bad')], ['slaap', 'Slapen', KNOP.maan], ['dans', 'Dansen', plaat('disco')], ['spel', 'Spelen', plaat('wolbol')], ['kamers', 'Andere kamer', plaat('k-strand')]];
  const modi = MODI.map(([m, label, beeld]) => { const b = button('poes-modus poes-modus-' + m + (m === modus ? ' nu' : ''), beeld, () => kiesModus(m), { label, sound: 'kies' }); b.setAttribute('aria-pressed', String(m === modus)); return b; });
  let modusBlad = 0;
  const verderKnop = button('poes-modus poes-verder', icons.back, () => blader(1 - modusBlad), { label: 'Meer knoppen', sound: 'kies' });
  const blader = (n: number) => { modusBlad = n; modi.forEach((b, i) => { b.hidden = Math.floor(i / 5) !== n; }); verderKnop.classList.toggle('terug', n === 1); };
  blader(0);
  vulLade();
  const visje = button('poes-knop poes-eten', KNOP.vis, () => { if (!openen) voer(); }, { label: 'Geef een visje', sound: null });
  const balk = h('div', { class: 'poes-onder' }, h('div', { class: 'poes-rij' }, lade, ...(p3 ? [] : [visje])), ...(p3 ? [h('div', { class: 'poes-modi' }, ...modi, verderKnop)] : []));
  podium.dataset.modus = modus; kleed();
  const golf = h('div', { class: 'poes-golf', 'aria-hidden': 'true' }, ...Array.from({ length: 5 }, () => h('i')));
  const staafjes = [...golf.children] as HTMLElement[];
  const boven = h('div', { class: 'poes-boven' }, golf, mic);
  podium.append(...ringen, zzz, balk); balk.prepend(boven);
  const maten = new ResizeObserver(() => p3?.ruimte(balk.offsetHeight - boven.offsetHeight + 6)); maten.observe(balk);

  v.ronde(0);
  v.opdracht = () => { if (openen || slaapt || (danst && !klapt)) return; if (modus !== 'praat') { void spreek(ZEG(), modus === 'dokter' || modus === 'bad' ? 'rust' : 'praat'); return; }
    if (laatste) void zegNa(false); else void spreek(stem.aan ? PRAAT : HOI); };

  let vorig = nu(), niveau = 0;
  const beeld = () => {
    if (v.weg) {
      document.removeEventListener('visibilitychange', verborgen);
      stem.sluit(); maten.disconnect(); muziek.sluit(); poes.sluit(); laatste = null; sound.duck(false);
      return;
    }
    const t = nu(), dt = Math.min(0.05, t - vorig); vorig = t;
    const hard = stem.doof ? 0 : stem.oor?.niveau ?? 0;
    niveau += (hard - niveau) * 0.3;
    if (!stem.doof) staafjes.forEach((s, i) => { s.style.transform = `scaleY(${0.25 + Math.min(1, Math.sqrt(niveau) * 2.4) * (0.55 + 0.45 * Math.sin(t * 9 + i * 1.3))})`; });
    if (p3) {
      const m = stem.mond(); p3.muisPraat = wie === 'muis' && m ? Math.min(1, m.open * 1.2) : 0;
      muziek.tik(); if (danst && !klapt) { p3.tel = muziek.tel; if (t - danstSinds > 24) { danstSinds = t; void doe(async geldig => { poes.zet('dans', nu()); const [x, y] = poes.plek('kop'); fx.spawn('sterren', x, y, 10, 0.8); if (geldig()) await ster(); }); } }
      // clapping stands out above the sound of the room
      if (klapt && !stem.doof) { if (hard > Math.max(0.05, stilNiveau * 3)) klap(); stilNiveau += (hard - stilNiveau) * 0.04; }
      const snurkt = slaapt && poes.stand === 'slaap'; zzz.classList.toggle('aan', snurkt);
      if (snurkt) { const [x, y] = poes.plek('kop'), q = podium.getBoundingClientRect(); zzz.style.translate = `${x - q.left + 40}px ${y - q.top - 60}px`; if (t > volgendeSnurk && !bezig) { volgendeSnurk = t + 4.4; oorDicht = t + 2.1; void sound.play('snurk'); } if (!stem.doof && t > oorDicht && hard > 0.05) maakWakker(); }
    }
    poes.beeld(t, dt, (wie === 'muis' ? null : stem.mond()) ?? (babbel ? { open: Math.max(0, Math.sin(t * 15) * 0.5 + Math.sin(t * 6.3) * 0.25), rond: 0.4 } : null), niveau);
    const ps = plekken(); ringen.forEach((r, i) => { const aan = !!ps[i] && poes.stand !== 'smeer' && poes.stand !== 'plak'; r.classList.toggle('aan', aan); if (!aan) return; const [x, y] = p3!.plekOpScherm(inHand === 'zalf' ? 'jeuk' : 'kras', i), q = podium.getBoundingClientRect(); r.style.translate = `${x - q.left}px ${y - q.top}px`; });
    requestAnimationFrame(beeld);
  };
  beeld();
  // once a day there is a present, and one that was not opened yet stays
  const vandaag = new Date().toDateString(); if (p3 && dag !== vandaag) { dag = vandaag; if (gewonnen.length + tegoed < PRIJZEN.length) tegoed++; bewaar(); }
  void doe(async geldig => { poes.zet('zwaai', nu()); await babbelt(HOI); if (geldig()) await toonCadeau(); });
}
