// Games of the X-Wall (Construct projects) inside Mila's Speelparadijs: Fruit Crush and Whack a Mole.
// Each runs as its own page (public/spel/<id>) in a frame, on the small engine in public/spel/xwall/motor.js.
import './xwall.css';
import type { Veld } from '../spellen';
import { h } from '../dom';
import { navigate } from '../router';
import { icons } from '../icons';
import { geefStempel } from '../beloning';
import { settings } from '../../store/save';

export const xwallSpel = (id: string, naam: string) => (v: Veld) => {
  const frame = h('iframe', { title: naam, allow: 'autoplay', src: `spel/${id}/index.html#geluid=${settings.get().geluid ? 1 : 0}` });
  const terug = h('button', { class: 'btn rond xwall-terug', type: 'button', 'aria-label': 'Terug', html: icons.back });
  terug.addEventListener('click', () => navigate('#/spelletjes'));
  v.el.append(h('div', { class: `xwall ${id}` }, frame, terug));

  const bericht = (e: MessageEvent) => {
    if (v.weg) { removeEventListener('message', bericht); return; }
    if (e.origin !== location.origin || e.source !== frame.contentWindow) return;
    const wat = (e.data as { xwall?: string } | null)?.xwall;
    // during a round the game has its own small stop button; ours would cover the score
    if (wat === 'spel' || wat === 'menu') terug.style.display = wat === 'spel' ? 'none' : '';
    if (wat === 'klaar') setTimeout(() => { if (!v.weg) void geefStempel('spel', id); }, 3500);
  };
  addEventListener('message', bericht);
};
