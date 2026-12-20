// Miniatuur van een kleurplaat (met de opgeslagen kleuren), voor menu's en de galerij.
import { PageView } from '../engine/page';
import { loadSvg, type PageInfo } from '../content/catalog';
import { pages } from '../store/save';

export function thumbnail(page: PageInfo): HTMLElement {
  const box = document.createElement('div');
  box.className = 'thumb';
  loadSvg(page).then(txt => {
    const v = new PageView(txt, { thumb: true });
    const saved = pages.get(page.key);
    if (saved) v.setState(saved.state);
    box.append(v.svg);
  });
  return box;
}
