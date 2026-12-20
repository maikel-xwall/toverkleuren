// Wijzende hand die jonge kinderen laat zien wat ze kunnen doen (verschijnt als er even niets gebeurt).
import { sound } from '../audio/sound';

const HAND = `<svg viewBox="0 0 64 64"><path d="M24 36 V12 a5 5 0 0 1 10 0 V30 V26 a5 5 0 0 1 10 0 V31 a5 5 0 0 1 10 0 V42 C54 53 47 60 37 60 C29 60 25 56 21 50 L13 40 a5 5 0 0 1 8 -6 Z" fill="#fff" stroke="#2b2233" stroke-width="4" stroke-linejoin="round"/></svg>`;

export type Target = HTMLElement | (() => [number, number] | null);

export class Hint {
  private el: HTMLDivElement;
  private timers: number[] = [];
  private idleTimer = 0;
  private active = false;
  constructor(host: HTMLElement) {
    this.el = document.createElement('div');
    this.el.className = 'hint-hand';
    this.el.innerHTML = HAND;
    host.append(this.el);
  }
  private pos(t: Target): [number, number] | null {
    if (typeof t === 'function') return t();
    if (!t.isConnected) return null;
    const r = t.getBoundingClientRect();
    if (!r.width) return null;
    return [r.left + r.width / 2, r.top + r.height / 2];
  }
  /** Speelt een reeks tikjes af (hand beweegt van doel naar doel). */
  play(targets: Target[], voice?: string) {
    this.stop();
    this.active = true;
    if (voice) sound.play(voice);
    let t = 0;
    const first = this.pos(targets[0]);
    if (!first) return;
    this.place(first, false);
    this.el.classList.add('zichtbaar');
    targets.forEach((tg, i) => {
      this.later(() => { const p = this.pos(tg); if (p) this.place(p, i > 0); }, t);
      this.later(() => this.el.classList.add('tik'), t + 750);
      this.later(() => this.el.classList.remove('tik'), t + 1150);
      t += 1500;
    });
    this.later(() => this.el.classList.remove('zichtbaar'), t + 200);
  }
  private place([x, y]: [number, number], animate: boolean) {
    this.el.style.transition = animate ? '' : 'none';
    // de vingertop (± 30% van links, 8% van boven) komt op het doel
    this.el.style.transform = `translate(${x - 34}px, ${y - 9}px)`;
    if (!animate) void this.el.offsetWidth;
    this.el.style.transition = '';
  }
  private later(f: () => void, ms: number) { this.timers.push(window.setTimeout(f, ms)); }
  stop() {
    this.timers.forEach(clearTimeout);
    this.timers = [];
    if (this.active) this.el.classList.remove('zichtbaar', 'tik');
    this.active = false;
  }
  /** Laat de hint zien na `ms` zonder aanraking; elke aanraking stopt en herstart de wachttijd. */
  whenIdle(ms: number, show: () => void) {
    clearTimeout(this.idleTimer);
    this.idleTimer = window.setTimeout(() => { show(); this.whenIdle(ms + 2000, show); }, ms);
  }
  destroy() { this.stop(); clearTimeout(this.idleTimer); this.el.remove(); }
}

/** Eenvoudige hint voor menu's: wijs naar één knop als er een tijdje niets gebeurt. */
export function menuHint(screen: HTMLElement, target: () => HTMLElement | null, delay = 3000, voice?: string) {
  const hint = new Hint(screen);
  const restart = () => { hint.stop(); hint.whenIdle(delay, () => { const el = target(); if (el) hint.play([el], voice); }); };
  screen.addEventListener('pointerdown', restart, true);
  restart();
  return hint;
}
