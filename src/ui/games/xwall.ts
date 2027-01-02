// Games of the X-Wall (Construct projects) inside Mila's Speelparadijs: Fruit Crush, Whack a Mole and Geluidenspel.
// Each runs as its own page (public/spel/<id>) in a frame: the first two on the small engine in public/spel/xwall/motor.js,
// Geluidenspel on its own page code with web.js in place of Construct. The four Monkey Town games (Banana Bash, Candy Catch,
// Color Splash, Jungle Rescue) run their Construct scripts on public/spel/monkeytown/motor.js.
// Tijdrace, Giant Trouble, Space Bounce, Zone Quiz and Icefall are Unity web builds that read body movement with the camera of the device; the pictures never leave the device.
// Duck Shooters, Music Magic, Traffic Jam, Fish, Puzzel and Dokter Nando are Unity web builds too, without a camera: every tap is a ball.
import './xwall.css';
import type { Veld } from '../spellen';
import { h } from '../dom';
import { navigate } from '../router';
import { icons } from '../icons';
import { geefStempel } from '../beloning';
import { settings } from '../../store/save';

export const xwallSpel = (id: string, naam: string) => (v: Veld) => {
  const s = settings.get();
  const frame = h('iframe', { title: naam, allow: id === 'tijdrace' || id === 'gianttrouble' || id === 'spacebounce' || id === 'zonequiz' || id === 'icefall' ? 'autoplay; camera; fullscreen; screen-wake-lock' : 'autoplay', src: `spel/${id}/index.html#geluid=${s.geluid ? 1 : 0}&stem=${s.verhaal ? 1 : 0}` });
  const terug = h('button', { class: 'btn rond xwall-terug', type: 'button', 'aria-label': 'Terug', html: icons.back });
  terug.addEventListener('click', () => navigate('#/spelletjes'));
  v.el.append(h('div', { class: `xwall ${id}` }, frame, terug));

  const bericht = (e: MessageEvent) => {
    if (v.weg) { removeEventListener('message', bericht); return; }
    if (e.origin !== location.origin || e.source !== frame.contentWindow) return;
    const wat = (e.data as { xwall?: string } | null)?.xwall;
    // during a round the game has its own small stop button; ours would cover the score
    if (wat === 'spel' || wat === 'menu') terug.style.display = wat === 'spel' ? 'none' : '';
    if (wat === 'weg') navigate('#/spelletjes');
    if (wat === 'klaar') setTimeout(() => { if (!v.weg) void geefStempel('spel', id); }, 3500);
  };
  addEventListener('message', bericht);
};
