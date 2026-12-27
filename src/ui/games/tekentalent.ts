// Game "Tekentalent": the X-Wall drawing game (18 pictures, 7 ways to play) inside Mila's Speelparadijs.
// The game logic (tekentalent/tekenen.js + platen.js) is a copy of the Construct project; motor.ts runs it on a canvas.
import './tekentalent.css';
import type { Veld } from '../spellen';
import { h } from '../dom';
import { navigate } from '../router';
import { icons } from '../icons';
import { geefStempel } from '../beloning';
import { sound } from '../../audio/sound';
import { settings } from '../../store/save';
import { BASIS, Motor, type SpelData } from './tekentalent/motor';

export function start(v: Veld) {
  // The game draws its own texts; Dutch ones are built in
  (globalThis as unknown as Record<string, unknown>).cTranslate = { lang: 'NL', getTranslate: () => '' };
  const doek = h('canvas', { class: 'tekentalent-doek', 'aria-label': 'Tekentalent' });
  const terug = h('button', { class: 'btn rond tekentalent-terug', type: 'button', 'aria-label': 'Terug', html: icons.back });
  terug.addEventListener('click', () => navigate('#/spelletjes'));
  const laag = h('div', { class: 'tekentalent' }, doek, terug);
  v.el.append(laag);
  let motor: Motor | null = null;
  const url = (n: string) => `${BASIS}snd/${n.replace(/ /g, '_')}.mp3`;

  (async () => {
    const letter = new FontFace('TekentalentRubik', `url(${BASIS}rubik-bold.woff2)`, { weight: '700' });
    const [data] = await Promise.all([
      fetch(BASIS + 'spel.json').then(r => r.json() as Promise<SpelData>),
      letter.load().then(f => { document.fonts.add(f); }).catch(() => undefined)
    ]);
    if (v.weg) return;
    motor = new Motor(doek, data, {
      geluid: naam => { if (/^(nl|en)_/.test(naam) && !settings.get().verhaal) return; void sound.speelUrl(url(naam)); },
      klok: () => void sound.speelUrl(url('Clock')),
      weg: () => navigate('#/spelletjes'),
      gewonnen: () => geefStempel('spel', 'tekentalent')
    });
    terug.remove();                                   // from here the game has its own home button
    await motor.laad('LO_Kies');
    for (const n of ['Pop', 'Swoosh', 'clickSettings', 'fout', 'Donation Received', 'Reward Game Cartoon']) sound.laadUrl(url(n));
  })().catch(e => console.warn('Tekentalent', e));    // the back button stays, so you can always leave

  const kijk = setInterval(() => { if (v.weg) { clearInterval(kijk); motor?.sluit(); } }, 200);
}
