// Vindt automatisch alle thema's en kleurplaten in /assets/pages/<thema>/.
// Een kleurplaat = <id>.svg + <id>.json (animatie). Een thema = theme.json + tegel.svg + achtergrond.svg.
import type { AnimSpec, ThemeSpec } from '../engine/types';

const svgRaw = import.meta.glob(['/assets/pages/*/*.svg', '!**/tegel.svg', '!**/achtergrond.svg'], { query: '?raw', import: 'default' }) as Record<string, () => Promise<string>>;
const svgUrl = import.meta.glob('/assets/pages/*/*.svg', { query: '?url', import: 'default', eager: true }) as Record<string, string>;
const json = import.meta.glob('/assets/pages/*/*.json', { import: 'default', eager: true }) as Record<string, unknown>;

export interface PageInfo {
  key: string; // "zee/vis"
  theme: string;
  id: string;
  anim: AnimSpec;
  load: () => Promise<string>;
}
export interface ThemeInfo {
  id: string;
  spec: ThemeSpec;
  tile: string;
  background?: string;
  pages: PageInfo[];
}

const themes = new Map<string, ThemeInfo>();
for (const [p, data] of Object.entries(json)) {
  const m = p.match(/\/assets\/pages\/([^/]+)\/([^/]+)\.json$/);
  if (!m || m[2] !== 'theme') continue;
  const spec = data as ThemeSpec;
  themes.set(m[1], {
    id: m[1], spec,
    tile: svgUrl[`/assets/pages/${m[1]}/${spec.tegel ?? 'tegel.svg'}`],
    background: svgUrl[`/assets/pages/${m[1]}/${spec.achtergrond ?? 'achtergrond.svg'}`],
    pages: []
  });
}
for (const [p, data] of Object.entries(json)) {
  const m = p.match(/\/assets\/pages\/([^/]+)\/([^/]+)\.json$/);
  if (!m || m[2] === 'theme') continue;
  const th = themes.get(m[1]);
  const svgPath = `/assets/pages/${m[1]}/${m[2]}.svg`;
  if (!th || !svgRaw[svgPath]) { console.warn('Kleurplaat zonder thema of SVG:', p); continue; }
  th.pages.push({ key: `${m[1]}/${m[2]}`, theme: m[1], id: m[2], anim: data as AnimSpec, load: svgRaw[svgPath] });
}
for (const th of themes.values()) th.pages.sort((a, b) => (a.anim.volgorde ?? 99) - (b.anim.volgorde ?? 99) || a.id.localeCompare(b.id));

export const allThemes = (): ThemeInfo[] => [...themes.values()].sort((a, b) => (a.spec.volgorde ?? 99) - (b.spec.volgorde ?? 99));
export const getTheme = (id: string) => themes.get(id);
export const getPage = (key: string) => { const [th] = key.split('/'); return themes.get(th)?.pages.find(p => p.key === key); };

const cache = new Map<string, Promise<string>>();
export function loadSvg(page: PageInfo): Promise<string> {
  let c = cache.get(page.key);
  if (!c) { c = page.load(); cache.set(page.key, c); }
  return c;
}
