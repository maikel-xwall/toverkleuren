// Eenvoudige hash-router (werkt met de terugknop van Android en op GitHub Pages).
export interface Screen { el: HTMLElement; mounted?: () => void; destroy?: () => void }
type Factory = (...args: string[]) => Screen;

const routes: [RegExp, Factory][] = [];
let current: Screen | null = null;
let host: HTMLElement;

export function route(re: RegExp, f: Factory) { routes.push([re, f]); }
export function navigate(hash: string) {
  if (location.hash === hash) render(); else location.hash = hash;
}
export function startRouter(el: HTMLElement) {
  host = el;
  addEventListener('hashchange', render);
  render();
}
function render() {
  const path = location.hash.replace(/^#\/?/, '');
  for (const [re, f] of routes) {
    const m = path.match(re);
    if (!m) continue;
    const next = f(...m.slice(1).map(decodeURIComponent));
    const old = current;
    current = next;
    old?.destroy?.();
    if (old) {
      old.el.classList.add('weg');
      setTimeout(() => old.el.remove(), 250);
    }
    next.el.classList.add('nieuw');
    host.append(next.el);
    requestAnimationFrame(() => { next.el.classList.remove('nieuw'); next.mounted?.(); });
    return;
  }
  location.hash = '#/';
}
