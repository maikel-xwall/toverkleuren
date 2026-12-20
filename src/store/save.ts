// Lokale opslag (localStorage): voortgang per kleurplaat en instellingen. Geen account, niets online.
import type { PageState } from '../engine/types';

const KEY = 'toverkleuren:v1:';
export interface SavedPage { state: PageState; klaar: boolean; t: number }
export interface Settings { muziek: boolean; geluid: boolean; verhaal: boolean; /** gekozen voorleesstem (voiceURI) */ stem?: string }

function read<T>(k: string): T | null {
  try { const v = localStorage.getItem(KEY + k); return v ? JSON.parse(v) as T : null; } catch { return null; }
}
function write(k: string, v: unknown) {
  try { localStorage.setItem(KEY + k, JSON.stringify(v)); } catch (e) { console.warn('Opslaan mislukt', e); }
}

export const pages = {
  get: (key: string) => read<SavedPage>('page:' + key),
  set: (key: string, v: SavedPage) => write('page:' + key, v),
  remove: (key: string) => localStorage.removeItem(KEY + 'page:' + key),
  all(): Array<{ key: string; data: SavedPage }> {
    const out: Array<{ key: string; data: SavedPage }> = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i)!;
      if (k.startsWith(KEY + 'page:')) { const d = read<SavedPage>(k.slice(KEY.length)); if (d) out.push({ key: k.slice(KEY.length + 5), data: d }); }
    }
    return out.sort((a, b) => b.data.t - a.data.t);
  }
};

let cached: Settings | null = null;
export const settings = {
  get(): Settings { return cached ??= { muziek: true, geluid: true, verhaal: true, ...(read<Settings>('settings') ?? {}) }; },
  set(s: Partial<Settings>) { cached = { ...settings.get(), ...s }; write('settings', cached); }
};

/* ---------- beloningen: stempels in het verzamelboekje ---------- */
// Een stempel voor elke kleurplaat die voor het eerst af is, en voor elk uitgespeeld spelletje.
export interface Stempel { soort: 'plaat' | 'spel'; key: string; t: number }
export const beloning = {
  stempels(): Stempel[] {
    let s = read<Stempel[]>('stempels');
    if (!s) { // eerste keer: tekeningen die al af waren tellen mee
      s = pages.all().filter(p => p.data.klaar).map(p => ({ soort: 'plaat' as const, key: p.key, t: p.data.t })).reverse();
      write('stempels', s);
    }
    return s;
  },
  /** Geeft het nieuwe aantal stempels terug. */
  geef(soort: Stempel['soort'], key: string): number {
    const s = beloning.stempels();
    s.push({ soort, key, t: Date.now() });
    write('stempels', s);
    return s.length;
  },
  aantal: () => beloning.stempels().length,
  /** Hoeveel cadeautjes al geopend zijn (om de opening niet te herhalen). */
  geopend: () => read<number>('cadeaus') ?? 0,
  zetGeopend: (n: number) => write('cadeaus', n),
  wis() { localStorage.removeItem(KEY + 'stempels'); localStorage.removeItem(KEY + 'cadeaus'); }
};
