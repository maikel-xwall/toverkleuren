// Beloningen: een stempel na elke afgemaakte kleurplaat of elk spelletje,
// en na elke 5 stempels een cadeautje met nieuwe stickers.
import { beloning } from '../store/save';
import { STICKERS, PAKKEN, PER_CADEAU, stickerSvg } from '../engine/stickers';
import { fx } from '../engine/fx';
import { sound } from '../audio/sound';
import { zeg } from '../audio/verhaal';
import { t } from '../i18n/nl';
import { icons } from './icons';
import { button, h, wait } from './dom';

/** Welke stickerpakken al open zijn (0 = het begin-pakje). */
export const pakkenOpen = () => Math.min(PAKKEN - 1, Math.floor(beloning.aantal() / PER_CADEAU));
export const stickerOpen = (pak: number) => pak <= pakkenOpen();

/** Rijtje van 5 rondjes: zoveel stempels heb je al voor het volgende cadeautje. */
export function voortgang(n = beloning.aantal()) {
  const vol = n > 0 && n % PER_CADEAU === 0 ? PER_CADEAU : n % PER_CADEAU;
  const rij = h('div', { class: 'voortgang' });
  for (let i = 0; i < PER_CADEAU; i++) rij.append(h('span', { class: i < vol ? 'vol' : '', html: icons.sterLeeg }));
  rij.append(h('span', { class: 'voortgang-kado', html: stickerSvg('kado', '#ff6fb5', 60) }));
  return rij;
}

function bovenFx(aan: boolean) { document.querySelector('.fx-canvas')?.classList.toggle('boven', aan); }

/** Geeft een stempel (met animatie) en opent zo nodig een cadeautje. */
export async function geefStempel(soort: 'plaat' | 'spel', key: string) {
  const voor = pakkenOpen();
  const n = beloning.geef(soort, key);
  const laag = h('div', { class: 'stempel-laag' },
    h('div', { class: 'stempel' }, h('span', { html: icons.sterLeeg })),
    voortgang(n));
  document.body.append(laag);
  sound.play('stempel');
  requestAnimationFrame(() => laag.classList.add('aan'));
  await wait(1700);
  laag.classList.add('weg');
  await wait(350);
  laag.remove();
  const pak = Math.floor(n / PER_CADEAU);
  if (pak > beloning.geopend()) {
    beloning.zetGeopend(pak);
    if (pakkenOpen() > voor) await openCadeau(pakkenOpen());
  }
}

/** Cadeautje: tikken om open te maken, dan verschijnen de nieuwe stickers. */
export function openCadeau(pak: number): Promise<void> {
  return new Promise(klaar => {
    const kado = button('cadeau-doos wiebelt', stickerSvg('kado', '#ff6fb5', 260), () => open(), { label: t.cadeau, sound: null });
    const nieuw = h('div', { class: 'cadeau-nieuw' });
    const sluit = button('cadeau-sluit', icons.check, () => { bovenFx(false); laag.classList.add('weg'); setTimeout(() => laag.remove(), 300); klaar(); }, { label: t.sluiten });
    const laag = h('div', { class: 'cadeau-laag' }, kado, nieuw, sluit);
    document.body.append(laag);
    bovenFx(true);
    requestAnimationFrame(() => laag.classList.add('aan'));
    sound.play('cadeau');
    zeg(t.cadeauZin);
    let geopend = false;
    async function open() {
      if (geopend) return;
      geopend = true;
      sound.play('wauw');
      const r = kado.getBoundingClientRect();
      fx.spawn('confetti', r.left + r.width / 2, r.top + r.height / 2, 70, 1);
      fx.spawn('sterren', r.left + r.width / 2, r.top + r.height / 2, 10, 1);
      kado.classList.add('open');
      await wait(450);
      kado.remove();
      STICKERS.filter(s => s.pak === pak).forEach((s, i) => {
        const el = h('div', { class: 'cadeau-sticker', html: stickerSvg(s.id, undefined, 140) });
        el.style.animationDelay = (i * 0.18) + 's';
        nieuw.append(el);
      });
      zeg(t.nieuweStickers);
      await wait(1400);
      laag.classList.add('kan-sluiten');
    }
  });
}
