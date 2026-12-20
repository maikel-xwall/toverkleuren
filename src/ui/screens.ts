// Startscherm, themakeuze en kleurplaatkeuze.
import { allThemes, getTheme } from '../content/catalog';
import { pages } from '../store/save';
import { sound } from '../audio/sound';
import { t } from '../i18n/nl';
import { icons } from './icons';
import { button, h } from './dom';
import { thumbnail } from './thumb';
import { navigate, type Screen } from './router';
import { parentGate, holdButton } from './gate';
import { menuHint } from './hint';
import { getPage } from '../content/catalog';
import { isPainted } from '../engine/page';
import { exportImage } from './export';
import { settings } from '../store/save';
import { testStem, volgendeStem, zeg } from '../audio/verhaal';
import { beloning } from '../store/save';
import { STICKERS, stickerSvg } from '../engine/stickers';
import { stickerOpen, voortgang } from './beloning';

export function homeScreen(): Screen {
  const letters = [...t.appNaam].map((ch, i) => `<span style="--i:${i}">${ch}</span>`).join('');
  const el = h('div', { class: 'screen home' },
    h('div', { class: 'home-deco', html: '<i></i><i></i><i></i><i></i><i></i><i></i>' }),
    h('h1', { class: 'logo', html: letters, 'aria-label': t.appNaam }),
    button('spelen', `${icons.play}<span>${t.spelen}</span>`, () => { sound.applySettings(); navigate('#/themas'); }, { label: t.spelen }),
    button('spelletjes-knop', `${icons.spel}<span>${t.spelletjes}</span>`, () => { sound.applySettings(); navigate('#/spelletjes'); }, { label: t.spelletjes }),
    button('rond galerij-knop', icons.images, () => navigate('#/tekeningen'), { label: t.mijnTekeningen }),
    button('rond boekje-knop', icons.medaille, () => navigate('#/boekje'), { label: t.boekje }),
    button('rond klein instel-knop', icons.gear, async () => { if (await parentGate()) navigate('#/instellingen'); }, { label: t.instellingen })
  );
  const hint = menuHint(el, () => el.querySelector('.spelen'), 2500, 'stem-spelen');
  return { el, destroy: () => hint.destroy() };
}

export function themesScreen(): Screen {
  const grid = h('div', { class: 'tegels' });
  for (const th of allThemes()) {
    const b = button('tegel', `<img src="${th.tile}" alt="" draggable="false"><span>${th.spec.titel}</span>`, () => navigate(`#/thema/${th.id}`), { label: th.spec.titel, sound: 'kies' });
    b.style.setProperty('--kleur', th.spec.kleur ?? '#fff');
    grid.append(b);
  }
  // altijd 3 naast elkaar; zoveel rijen als nodig (bij 9 thema's: 3 × 3)
  grid.style.setProperty('--rijen', String(Math.ceil(allThemes().length / 3)));
  const el = h('div', { class: 'screen kies' },
    h('div', { class: 'kop' }, button('rond', icons.home, () => navigate('#/'), { label: t.thuis })),
    grid);
  grid.querySelectorAll<HTMLElement>('.tegel').forEach((b, i) => { b.classList.add('uitnodig'); b.style.animationDelay = (i * 0.45) + 's'; });
  const hint = menuHint(el, () => grid.querySelector('.tegel'), 4000, 'stem-thema');
  return { el, destroy: () => hint.destroy() };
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
  grid.querySelectorAll<HTMLElement>('.plaat').forEach((b, i) => { b.classList.add('uitnodig'); b.style.animationDelay = (i * 0.3) + 's'; });
  const hint = menuHint(el, () => grid.querySelector('.plaat:not(:has(.ster))') ?? grid.querySelector('.plaat'), 4000, 'stem-plaat');
  return { el, destroy: () => hint.destroy() };
}

/** Mijn tekeningen: alle tekeningen waar al in gekleurd is. In oudermodus: opslaan als afbeelding en wissen. */
export function galleryScreen(mode?: string): Screen {
  const ouder = mode === 'ouder';
  const grid = h('div', { class: 'platen galerij' });
  const items = pages.all().filter(it => isPainted(it.data.state) && getPage(it.key));
  for (const it of items) {
    const p = getPage(it.key)!;
    const card = button('plaat', thumbnail(p), () => { if (!ouder) navigate(`#/kleur/${p.theme}/${p.id}`); }, { label: p.anim.titel ?? p.id, sound: ouder ? null : 'kies' });
    if (it.data.klaar) card.append(h('span', { class: 'ster', html: icons.star }));
    if (ouder) {
      const wrap = h('div', { class: 'galerij-item' });
      const acties = h('div', { class: 'acties' },
        button('rond mini', icons.download, async ev => { ev.stopPropagation(); await exportImage(p, it.data.state); }, { label: t.opslaanAlsAfbeelding }),
        button('rond mini rood', icons.trash, ev => { ev.stopPropagation(); pages.remove(it.key); wrap.remove(); }, { label: t.wissen }));
      wrap.append(card, acties);
      grid.append(wrap);
    } else grid.append(card);
  }
  if (!items.length) grid.append(h('div', { class: 'leeg-bericht', html: `${icons.images}<span>${t.nogGeenTekeningen}</span>` }));
  const kop = h('div', { class: 'kop' },
    button('rond', icons.home, () => navigate('#/'), { label: t.thuis }),
    h('div', { class: 'kop-icoon', html: icons.images }),
    h('div', { class: 'tools-spacer' }));
  if (ouder) kop.append(button('rond', icons.close, () => navigate('#/tekeningen'), { label: t.sluiten }));
  else kop.append(button('rond klein', icons.lock, async () => { if (await parentGate()) navigate('#/tekeningen/ouder'); }, { label: t.beheren }));
  const el = h('div', { class: 'screen kies' + (ouder ? ' oudermodus' : '') }, kop, grid);
  return { el };
}

/** Mijn boekje: stempels, voortgang naar het volgende cadeautje en de verzamelde stickers. */
export function boekjeScreen(): Screen {
  const n = beloning.aantal();
  const stk = h('div', { class: 'boekje-stickers' });
  for (const s of STICKERS) {
    const open = stickerOpen(s.pak);
    const b = button('boekje-sticker' + (open ? '' : ' op-slot'), stickerSvg(s.id, open ? undefined : '#d9d2e0', 80) + (open ? '' : `<span class="slotje">${icons.lock}</span>`),
      () => zeg(open ? s.naam.replace(/^./, c => c.toUpperCase()) + '!' : t.stickerOpSlot), { label: s.naam, sound: 'kies' });
    stk.append(b);
  }
  const el = h('div', { class: 'screen kies boekje' },
    h('div', { class: 'kop' }, button('rond', icons.home, () => navigate('#/'), { label: t.thuis }), h('div', { class: 'kop-icoon', html: icons.medaille })),
    h('div', { class: 'boekje-inhoud' },
      h('div', { class: 'boekje-stempels' },
        button('grote-stempel', `${icons.star}<b>${n}</b>`, () => zeg(t.boekjeZin(n)), { label: t.boekjeZin(n), sound: 'stempel' }),
        voortgang(n)),
      stk));
  return { el };
}

/** Instellingen (alleen na de ouderpoort). */
export function settingsScreen(): Screen {
  const toggle = (key: 'muziek' | 'geluid' | 'verhaal', icon: string, label: string) => {
    const b = button('schakel', '', () => {
      settings.set({ [key]: !settings.get()[key] });
      sound.applySettings();
      render();
    }, { label });
    const render = () => {
      const on = settings.get()[key];
      b.classList.toggle('aan', on);
      b.innerHTML = `<span class="schakel-icoon">${icon}${on ? '' : icons.off}</span><span>${label}: ${on ? t.aan : t.uit}</span>`;
    };
    render();
    return b;
  };
  const melding = h('p', { class: 'melding' });
  const stemInfo = h('p', { class: 'melding' });
  const el = h('div', { class: 'screen kies instellingen' },
    h('div', { class: 'kop' }, button('rond', icons.home, () => navigate('#/'), { label: t.thuis }), h('h2', {}, t.instellingen)),
    h('div', { class: 'instel-lijst' },
      toggle('muziek', icons.music, t.muziek),
      toggle('geluid', icons.speaker, t.geluid),
      toggle('verhaal', icons.book, t.verhaal),
      h('div', { class: 'stem-test' },
        button('schakel', `<span class="schakel-icoon">${icons.speaker}</span><span>${t.testStem}</span>`, async () => {
          stemInfo.textContent = '…';
          stemInfo.textContent = await testStem();
        }, { label: t.testStem }),
        button('schakel', `<span class="schakel-icoon">${icons.speaker}</span><span>${t.andereStem}</span>`, async () => {
          stemInfo.textContent = '…';
          stemInfo.textContent = await volgendeStem();
        }, { label: t.andereStem }),
        stemInfo),
      button('schakel', `<span class="schakel-icoon">${icons.images}</span><span>${t.beheren}</span>`, () => navigate('#/tekeningen/ouder'), { label: t.beheren }),
      h('div', { class: 'wis-blok' },
        holdButton('wis-knop', icons.trash, 3000, () => {
          for (const it of pages.all()) pages.remove(it.key);
          beloning.wis();
          melding.textContent = t.gewist;
        }, t.allesWissen),
        h('div', {}, h('strong', {}, t.allesWissen), h('p', {}, t.allesWissenUitleg))),
      melding,
      h('p', { class: 'klein-tekst' }, t.privacy)));
  return { el };
}
