// Ouderpoort en 'vasthouden'-knoppen (3 seconden ingedrukt houden).
import { t } from '../i18n/nl';
import { icons } from './icons';
import { button, h } from './dom';
import { sound } from '../audio/sound';

/** Knop die pas na `ms` vasthouden afgaat; toont een vollopende ring. */
export function holdButton(cls: string, content: string, ms: number, onDone: () => void, label: string) {
  const ring = `<svg class="ring" viewBox="0 0 100 100"><circle cx="50" cy="50" r="46" pathLength="100"/></svg>`;
  const b = h('button', { class: 'btn hou ' + cls, type: 'button', 'aria-label': label, html: ring + content });
  let timer = 0;
  const start = (e: PointerEvent) => {
    e.preventDefault();
    sound.unlock();
    b.setPointerCapture?.(e.pointerId);
    b.classList.add('bezig');
    b.style.setProperty('--duur', ms + 'ms');
    sound.play('hou');
    timer = window.setTimeout(() => { b.classList.remove('bezig'); b.classList.add('gelukt'); sound.play('vinkje'); onDone(); }, ms);
  };
  const stop = () => { clearTimeout(timer); b.classList.remove('bezig'); };
  b.addEventListener('pointerdown', start);
  b.addEventListener('pointerup', stop);
  b.addEventListener('pointercancel', stop);
  b.addEventListener('lostpointercapture', stop);
  return b;
}

/** Laat een ouder 3 seconden vasthouden. Resolvet true bij succes, false bij sluiten. */
export function parentGate(): Promise<boolean> {
  return new Promise(resolve => {
    const done = (ok: boolean) => { overlay.classList.add('weg'); setTimeout(() => overlay.remove(), 250); resolve(ok); };
    const overlay = h('div', { class: 'overlay' },
      h('div', { class: 'kaart poort' },
        button('rond sluit', icons.close, () => done(false), { label: t.sluiten }),
        h('div', { class: 'poort-icoon', html: icons.lock }),
        h('h2', {}, t.ouderpoort),
        h('p', {}, t.ouderUitleg),
        holdButton('poort-knop', icons.hand, 3000, () => setTimeout(() => done(true), 250), t.ouderUitleg)));
    overlay.addEventListener('pointerdown', e => { if (e.target === overlay) done(false); });
    document.body.append(overlay);
  });
}
