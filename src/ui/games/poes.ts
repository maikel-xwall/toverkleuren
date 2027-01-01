// Game "Pratende poes": Noedel the cat (3D, or a drawing on a device without WebGL) repeats what you say in a funny voice. You can also stroke, tickle and feed her.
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
import { GELUID_UIT, HOI, MIC_UIT, PRAAT } from './poes-zinnen';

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
  const hoor = () => { const aan = stem.aan && !bezig && !document.hidden; stem.doof = !aan; podium.classList.toggle('oor-open', aan); };

  const zegNa = (telt: boolean) => doe(async geldig => {
    const x = laatste;
    if (!x) return;
    if (!settings.get().geluid) { await babbelt(GELUID_UIT); return; }
    poes.zet('praat', nu());
    await wacht(60);                                         // show the pose before the voice is calculated
    if (!geldig()) return;
    await stem.speel(verdraai(x, stem.sr, soort));
    if (!geldig() || !telt || sterren >= RONDES) return;
    v.ronde(++sterren);
    if (sterren === RONDES) {
      poes.zet('kietel', nu());
      const [a, b] = poes.plek('kop');
      fx.spawn('sterren', a, b, 14, 0.9);
      await geefStempel('spel', 'poes');
    }
  });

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
    const deel = poes.raak(e.clientX, e.clientY);
    if (deel && !openen) raak[deel]();
  });
  const voer = () => void reactie('eet', 2000, () => { void sound.play('plop'); setTimeout(() => { if (!v.weg && poes.stand === 'eet') { void sound.play('bubbels'); hartjes('kop', 3); } }, 800); });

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
  const eten = button('poes-knop poes-eten', KNOP.vis, () => { if (!openen) voer(); }, { label: 'Geef een visje', sound: null });
  const balk = h('div', { class: 'poes-balk' }, h('div', { class: 'poes-stemmen' }, ...knoppen), eten);
  const golf = h('div', { class: 'poes-golf', 'aria-hidden': 'true' }, ...Array.from({ length: 5 }, () => h('i')));
  const staafjes = [...golf.children] as HTMLElement[];
  podium.append(golf, mic, balk);

  v.ronde(0);
  v.opdracht = () => { if (openen) return; if (laatste) void zegNa(false); else void spreek(stem.aan ? PRAAT : HOI); };

  let vorig = nu(), niveau = 0;
  const beeld = () => {
    if (v.weg) {
      document.removeEventListener('visibilitychange', verborgen);
      stem.sluit(); poes.sluit(); laatste = null; sound.duck(false);
      return;
    }
    const t = nu(), dt = Math.min(0.05, t - vorig); vorig = t;
    const hard = stem.doof ? 0 : stem.oor?.niveau ?? 0;
    niveau += (hard - niveau) * 0.3;
    if (!stem.doof) staafjes.forEach((s, i) => { s.style.transform = `scaleY(${0.25 + Math.min(1, Math.sqrt(niveau) * 2.4) * (0.55 + 0.45 * Math.sin(t * 9 + i * 1.3))})`; });
    poes.beeld(t, dt, stem.mond() ?? (babbel ? { open: Math.max(0, Math.sin(t * 15) * 0.5 + Math.sin(t * 6.3) * 0.25), rond: 0.4 } : null), niveau);
    requestAnimationFrame(beeld);
  };
  beeld();
  void spreek(HOI, 'zwaai');
}
