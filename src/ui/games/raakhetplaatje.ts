// Game "Raak het plaatje": the X-Wall word game (14 themes, 1925 Dutch words, 1 to 4 players) inside Mila's Speelparadijs.
// It runs as its own page (public/spel/raakhetplaatje) in a frame. Each theme is one .bin file with its photos and voices.
import './raakhetplaatje.css';
import type { Veld } from '../spellen';
import { h } from '../dom';
import { navigate } from '../router';
import { icons } from '../icons';
import { geefStempel } from '../beloning';
import { settings } from '../../store/save';

export function start(v: Veld) {
  const s = settings.get();
  const frame = h('iframe', { title: 'Raak het plaatje', allow: 'autoplay', src: `spel/raakhetplaatje/index.html#geluid=${s.geluid ? 1 : 0}&stem=${s.verhaal ? 1 : 0}` });
  const terug = h('button', { class: 'btn rond raak-terug', type: 'button', 'aria-label': 'Terug', html: icons.back });
  terug.addEventListener('click', () => navigate('#/spelletjes'));
  v.el.append(h('div', { class: 'raak' }, frame, terug));

  const bericht = (e: MessageEvent) => {
    if (v.weg) { removeEventListener('message', bericht); return; }
    if (e.origin !== location.origin || e.source !== frame.contentWindow) return;
    const wat = (e.data as { raak?: string } | null)?.raak;
    // during a round the game has its own stop button; ours would cover player 1's word
    if (wat === 'spel' || wat === 'menu') terug.style.display = wat === 'spel' ? 'none' : '';
    if (wat === 'klaar') setTimeout(() => { if (!v.weg) void geefStempel('spel', 'raakhetplaatje'); }, 3500);
  };
  addEventListener('message', bericht);
}
