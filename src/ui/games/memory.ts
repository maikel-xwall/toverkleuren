// Game "Memory": the X-Wall Memory game (29 themes, 3 ways to play) inside Mila's Speelparadijs.
// It runs as its own page (public/spel/memory: memory.js + themas.js are copies of the Construct project) in a frame.
import './memory.css';
import type { Veld } from '../spellen';
import { h } from '../dom';
import { navigate } from '../router';
import { icons } from '../icons';
import { geefStempel } from '../beloning';
import { settings } from '../../store/save';

export function start(v: Veld) {
  const s = settings.get();
  const frame = h('iframe', { title: 'Memory', allow: 'autoplay', src: `spel/memory/index.html#geluid=${s.geluid ? 1 : 0}&stem=${s.verhaal ? 1 : 0}` });
  const terug = h('button', { class: 'btn rond memory-terug', type: 'button', 'aria-label': 'Terug', html: icons.back });
  terug.addEventListener('click', () => navigate('#/spelletjes'));
  v.el.append(h('div', { class: 'memory' }, frame, terug));

  const bericht = (e: MessageEvent) => {
    if (v.weg) { removeEventListener('message', bericht); return; }
    if (e.origin !== location.origin || e.source !== frame.contentWindow) return;
    const wat = (e.data as { memory?: string } | null)?.memory;
    if (wat === 'weg') navigate('#/spelletjes');
    if (wat === 'klaar') setTimeout(() => { if (!v.weg) void geefStempel('spel', 'memory'); }, 3500);
  };
  addEventListener('message', bericht);
}
