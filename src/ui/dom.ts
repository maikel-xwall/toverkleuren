// Kleine DOM-hulpjes en de 'veer'-feedback voor knoppen.
import { sound } from '../audio/sound';

export function h<K extends keyof HTMLElementTagNameMap>(tag: K, attrs: Record<string, string | boolean | undefined> = {}, ...kids: (Node | string)[]): HTMLElementTagNameMap[K] {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === undefined || v === false) continue;
    if (k === 'html') el.innerHTML = String(v);
    else el.setAttribute(k, v === true ? '' : v);
  }
  for (const k of kids) el.append(k);
  return el;
}

/** Knop met veer-animatie en tikgeluid. Reageert direct op pointerdown-up (snel op touch). */
export function button(cls: string, content: string | Node, onTap: (e: Event) => void, opts: { label?: string; sound?: string | null } = {}) {
  const b = h('button', { class: 'btn ' + cls, type: 'button', 'aria-label': opts.label });
  if (typeof content === 'string') b.innerHTML = content; else b.append(content);
  b.addEventListener('click', e => {
    sound.unlock();
    if (opts.sound !== null) sound.play(opts.sound ?? 'knop');
    bounce(b);
    onTap(e);
  });
  return b;
}
export function bounce(el: Element) {
  el.classList.remove('boing');
  void (el as HTMLElement).offsetWidth;
  el.classList.add('boing');
}
export const wait = (ms: number) => new Promise(r => setTimeout(r, ms));
