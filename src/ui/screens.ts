// Startscherm, themakeuze en kleurplaatkeuze.
import { allThemes, getTheme } from '../content/catalog';
import { pages } from '../store/save';
import { sound } from '../audio/sound';
import { t } from '../i18n/nl';
import { icons } from './icons';
import { button, h } from './dom';
import { thumbnail } from './thumb';
import { navigate, type Screen } from './router';

export function homeScreen(): Screen {
  const letters = [...t.appNaam].map((ch, i) => `<span style="--i:${i}">${ch}</span>`).join('');
  const el = h('div', { class: 'screen home' },
    h('div', { class: 'home-deco', html: '<i></i><i></i><i></i><i></i><i></i><i></i>' }),
    h('h1', { class: 'logo', html: letters, 'aria-label': t.appNaam }),
    button('spelen', `${icons.play}<span>${t.spelen}</span>`, () => { sound.applySettings(); navigate('#/themas'); }, { label: t.spelen })
  );
  return { el };
}

export function themesScreen(): Screen {
  const grid = h('div', { class: 'tegels' });
  for (const th of allThemes()) {
    const b = button('tegel', `<img src="${th.tile}" alt="" draggable="false"><span>${th.spec.titel}</span>`, () => navigate(`#/thema/${th.id}`), { label: th.spec.titel, sound: 'kies' });
    b.style.setProperty('--kleur', th.spec.kleur ?? '#fff');
    grid.append(b);
  }
  const el = h('div', { class: 'screen kies' },
    h('div', { class: 'kop' }, button('rond', icons.home, () => navigate('#/'), { label: t.thuis })),
    grid);
  return { el };
}

export function pagesScreen(themeId: string): Screen {
  const th = getTheme(themeId);
  const el = h('div', { class: 'screen kies' });
  if (!th) { queueMicrotask(() => navigate('#/themas')); return { el }; }
  el.style.setProperty('--thema', th.spec.kleur ?? '#fff');
  const grid = h('div', { class: 'platen' });
  for (const p of th.pages) {
    const saved = pages.get(p.key);
    const card = button('plaat', thumbnail(p), () => navigate(`#/kleur/${p.theme}/${p.id}`), { label: p.anim.titel ?? p.id, sound: 'kies' });
    if (saved?.klaar) card.append(h('span', { class: 'ster', html: icons.star }));
    grid.append(card);
  }
  el.append(h('div', { class: 'kop' }, button('rond', icons.back, () => navigate('#/themas'), { label: t.terug }),
    h('img', { class: 'kop-tegel', src: th.tile, alt: '' })), grid);
  return { el };
}
