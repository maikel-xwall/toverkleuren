// Lokale opslag (localStorage): voortgang per kleurplaat en instellingen. Geen account, niets online.
import type { PageState } from '../engine/types';

const KEY = 'toverkleuren:v1:';
export interface SavedPage { state: PageState; klaar: boolean; t: number }
export interface Settings { muziek: boolean; geluid: boolean; verhaal: boolean }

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
