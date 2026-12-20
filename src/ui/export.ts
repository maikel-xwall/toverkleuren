// Een tekening opslaan als PNG-afbeelding (delen-menu op telefoons, anders downloaden).
import { PageView } from '../engine/page';
import { defsMarkup } from '../engine/paint';
import { loadSvg, type PageInfo } from '../content/catalog';
import type { PageState } from '../engine/types';

export async function exportImage(page: PageInfo, state: PageState, size = 1600) {
  const view = new PageView(await loadSvg(page));
  view.setState(state); // maakt ook de benodigde glitter/patroon-defs aan
  const svg = view.svg.cloneNode(true) as SVGSVGElement;
  svg.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  svg.setAttribute('width', String(size));
  svg.setAttribute('height', String(size));
  const defs = svg.querySelector('defs')!;
  defs.insertAdjacentHTML('beforeend', defsMarkup());
  const text = new XMLSerializer().serializeToString(svg);
  const url = URL.createObjectURL(new Blob([text], { type: 'image/svg+xml' }));
  try {
    const img = new Image();
    img.decoding = 'async';
    await new Promise<void>((res, rej) => { img.onload = () => res(); img.onerror = () => rej(new Error('afbeelding')); img.src = url; });
    const c = document.createElement('canvas');
    c.width = c.height = size;
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, size, size);
    ctx.drawImage(img, 0, 0, size, size);
    const blob = await new Promise<Blob>((res, rej) => c.toBlob(b => b ? res(b) : rej(new Error('png')), 'image/png'));
    const name = `toverkleuren-${page.theme}-${page.id}.png`;
    const file = new File([blob], name, { type: 'image/png' });
    const nav = navigator as Navigator & { canShare?: (d: ShareData) => boolean };
    if (nav.canShare?.({ files: [file] })) {
      try { await nav.share({ files: [file] }); return; } catch (e) { if ((e as Error).name === 'AbortError') return; }
    }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = name;
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  } finally {
    URL.revokeObjectURL(url);
  }
}
