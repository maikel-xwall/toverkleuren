// Kleurscherm: inkleuren (vullen met kleur of effect), ongedaan maken, en het tot leven komen.
import { PageView, emptyState } from '../engine/page';
import type { Paint, PageState } from '../engine/types';
import { paintValue, samePaint } from '../engine/paint';
import { fx } from '../engine/fx';
import { Animator } from '../engine/animator';
import { sound } from '../audio/sound';
import { getPage, getTheme, loadSvg } from '../content/catalog';
import { pages } from '../store/save';
import { t } from '../i18n/nl';
import { icons } from './icons';
import { button, bounce, h, wait } from './dom';
import { KLEUREN, GLITTERS, PATRONEN } from './palette';
import { navigate, type Screen } from './router';

const NS = 'http://www.w3.org/2000/svg';
const UNDO_MAX = 50;

export function colorScreen(themeId: string, pageId: string): Screen {
  const page = getPage(`${themeId}/${pageId}`);
  const theme = getTheme(themeId);
  const root = h('div', { class: 'screen kleur' });
  if (!page || !theme) { queueMicrotask(() => navigate('#/themas')); return { el: root }; }

  let view: PageView | null = null;
  let paint: Paint = { k: 'kleur', c: KLEUREN[0].c };
  let lastColor = KLEUREN[0].c;
  let undo: string[] = [];
  let saveTimer = 0;
  let animator: Animator | null = null;
  let alive = false;
  let destroyed = false;
  let dirty = false;

  /* ---------- opbouw ---------- */
  const bg = h('img', { class: 'leef-achtergrond', alt: '', src: theme.background ?? '', draggable: 'false' });
  const stage = h('div', { class: 'stage' });
  const stageCell = h('div', { class: 'stage-cell' }, stage);

  const undoBtn = button('tool undo', icons.undo, () => doUndo(), { label: t.ongedaan, sound: null });
  const fillBtn = button('tool actief', icons.bucket, () => {}, { label: t.vullen });
  const tools = h('div', { class: 'tools' },
    button('tool terug', icons.back, () => navigate(`#/thema/${themeId}`), { label: t.terug }),
    h('div', { class: 'tools-spacer' }),
    fillBtn,
    undoBtn
  );

  // palet
  const swatches = h('div', { class: 'swatches' });
  const tabColors = button('tab actief', icons.palette, () => showTab('kleuren'), { label: t.kleuren, sound: 'kies' });
  const tabFx = button('tab', icons.sparkle, () => showTab('effecten'), { label: t.effecten, sound: 'kies' });
  const panel = h('div', { class: 'panel' }, h('div', { class: 'tabs' }, tabColors, tabFx), swatches);
  let tab: 'kleuren' | 'effecten' = 'kleuren';

  const check = button('check', icons.check, () => comeAlive(), { label: t.klaar, sound: null });

  // eindknoppen
  const endBar = h('div', { class: 'eind' },
    button('eind-nieuw', `${icons.plus}<span>${t.nieuweTekening}</span>`, () => navigate(`#/thema/${themeId}`), { label: t.nieuweTekening }),
    h('div', { class: 'eind-klein' },
      button('eind-opnieuw', icons.replay, () => replay(), { label: t.nogEenKeer }),
      button('eind-verder', icons.brush, () => backToColoring(), { label: t.verderKleuren }))
  );
  const wauw = h('div', { class: 'wauw' }, t.wauw);
  const flash = h('div', { class: 'flits' });

  root.append(bg, tools, stageCell, panel, check, endBar, wauw, flash);

  function showTab(which: 'kleuren' | 'effecten') {
    tab = which;
    tabColors.classList.toggle('actief', which === 'kleuren');
    tabFx.classList.toggle('actief', which === 'effecten');
    renderSwatches();
  }

  function swatch(p: Paint, label: string, inner?: string) {
    const b = button('swatch', inner ?? '', () => {
      paint = p;
      if (p.k === 'kleur') lastColor = p.c;
      if (p.k === 'glitter') sound.play('glitter');
      swatches.querySelectorAll('.gekozen').forEach(e => e.classList.remove('gekozen'));
      b.classList.add('gekozen');
    }, { label, sound: p.k === 'glitter' ? null : 'kies' });
    if (samePaint(p, paint)) b.classList.add('gekozen');
    return b;
  }
  const preview = (p: Paint) => `<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="50" fill="${paintValue(p)}"/></svg>`;

  function renderSwatches() {
    swatches.replaceChildren();
    if (tab === 'kleuren') {
      for (const k of KLEUREN) {
        const b = swatch({ k: 'kleur', c: k.c }, `${t.kleur} ${k.naam}`);
        b.style.setProperty('--sw', k.c);
        if (k.c === '#ffffff') b.classList.add('wit');
        swatches.append(b);
      }
    } else {
      for (const g of GLITTERS) swatches.append(swatch({ k: 'glitter', v: g }, t.glitter[g], preview({ k: 'glitter', v: g })));
      swatches.append(swatch({ k: 'regenboog' }, t.regenboog, preview({ k: 'regenboog' })));
      for (const p of PATRONEN) swatches.append(swatch({ k: 'patroon', p, c: lastColor }, t.patroon[p], preview({ k: 'patroon', p, c: lastColor })));
    }
  }
  renderSwatches();

  /* ---------- tekening laden ---------- */
  loadSvg(page).then(txt => {
    if (destroyed) return;
    view = new PageView(txt);
    const saved = pages.get(page.key);
    view.setState(saved?.state ?? emptyState());
    stage.append(view.svg);
    fx.trackView(view);
    view.svg.addEventListener('pointerdown', onPointerDown);
    updateUndo();
    layout();
  });

  /* ---------- afmetingen ---------- */
  function layout() {
    const r = stageCell.getBoundingClientRect();
    let size: number, x: number, y: number;
    if (alive) {
      size = Math.min(innerWidth, innerHeight) * 0.9;
      x = (innerWidth - size) / 2; y = (innerHeight - size) / 2;
    } else {
      size = Math.max(100, Math.min(r.width, r.height) - 12);
      x = r.left + (r.width - size) / 2; y = r.top + (r.height - size) / 2;
    }
    stage.style.width = stage.style.height = size + 'px';
    stage.style.transform = `translate(${x}px, ${y}px)`;
  }
  const ro = new ResizeObserver(() => layout());
  ro.observe(stageCell);
  addEventListener('resize', layout);

  /* ---------- kleuren ---------- */
  function onPointerDown(e: PointerEvent) {
    if (!view || alive) return;
    e.preventDefault();
    sound.unlock();
    const region = view.regionFromTarget(e.target);
    if (!region) return;
    const [x, y] = view.toPage(e.clientX, e.clientY);
    const cur = view.state.r[region.id];
    if (samePaint(cur?.f, paint) && !(cur?.s?.length)) { sound.play('tik'); return; }
    pushUndo();
    view.state.r[region.id] = { f: paint };
    plop(region.id, x, y);
    if (paint.k === 'glitter') {
      sound.play('glitter');
      fx.spawn('toverstof', e.clientX, e.clientY, 14, 0.7);
    } else {
      sound.play('plop');
      fx.spawn('sterren', e.clientX, e.clientY, 4, 0.45);
    }
    scheduleSave();
  }

  /** Plop: de nieuwe kleur groeit als een cirkel vanaf de tik. */
  function plop(id: string, x: number, y: number) {
    if (!view) return;
    const r = view.regions.get(id)!;
    const circle = document.createElementNS(NS, 'circle');
    circle.setAttribute('cx', String(x)); circle.setAttribute('cy', String(y)); circle.setAttribute('r', '0');
    circle.setAttribute('fill', paintValue(paint));
    r.paintLayer.replaceChildren(circle);
    const bb = r.path.getBBox();
    const R = Math.max(...[[bb.x, bb.y], [bb.x + bb.width, bb.y], [bb.x, bb.y + bb.height], [bb.x + bb.width, bb.y + bb.height]].map(([px, py]) => Math.hypot(px - x, py - y)));
    const start = performance.now(), dur = 260;
    const v = view;
    const step = (now: number) => {
      const k = Math.min(1, (now - start) / dur);
      circle.setAttribute('r', String(R * (1 - Math.pow(1 - k, 3))));
      if (k < 1 && circle.isConnected) requestAnimationFrame(step);
      else { v.renderRegion(id); fx.refreshView(v); }
    };
    requestAnimationFrame(step);
  }

  function pushUndo() {
    if (!view) return;
    undo.push(JSON.stringify(view.state));
    if (undo.length > UNDO_MAX) undo.shift();
    updateUndo();
  }
  function doUndo() {
    if (!view || !undo.length || alive) { bounce(undoBtn); return; }
    sound.play('ongedaan');
    view.setState(JSON.parse(undo.pop()!) as PageState);
    fx.refreshView(view);
    updateUndo();
    scheduleSave();
  }
  function updateUndo() { undoBtn.classList.toggle('leeg', undo.length === 0); }

  function save(klaar?: boolean) {
    if (!view) return;
    const prev = pages.get(page!.key);
    pages.set(page!.key, { state: view.state, klaar: klaar ?? prev?.klaar ?? false, t: Date.now() });
  }
  function scheduleSave() { dirty = true; clearTimeout(saveTimer); saveTimer = window.setTimeout(() => save(), 400); }

  /* ---------- tot leven komen ---------- */
  async function comeAlive() {
    if (!view || alive) return;
    alive = true;
    clearTimeout(saveTimer);
    save(true);
    sound.play('vinkje');
    bounce(check);
    root.classList.add('tover');
    await wait(250);
    // toverwolk: glitter-swoosh over de tekening
    sound.play('tover');
    const sr = stage.getBoundingClientRect();
    for (let i = 0; i <= 12; i++) {
      setTimeout(() => {
        const k = i / 12;
        const x = sr.left + sr.width * k, y = sr.top + sr.height * (0.5 + 0.35 * Math.sin(k * Math.PI * 2));
        fx.spawn('toverstof', x, y, 10, 1.2);
        fx.spawn('sterren', x, y, 2, 0.8);
      }, i * 45);
    }
    await wait(600);
    flash.classList.add('aan');
    root.classList.add('leven');
    layout();
    await wait(450);
    flash.classList.remove('aan');
    await wait(250);
    play();
  }
  function play() {
    if (!view || destroyed) return;
    sound.duck(true);
    sound.play(page!.anim.geluid ?? 'dier');
    animator = new Animator(view, page!.anim, theme!.spec);
    animator.onDone = () => finale();
    animator.start();
  }
  async function finale() {
    if (destroyed) return;
    sound.play('wauw');
    const W = innerWidth, H = innerHeight;
    for (const [x, d] of [[W * 0.15, 0.7], [W * 0.5, 1], [W * 0.85, 0.7]]) fx.spawn('confetti', x, H * 0.75, 45, 1, undefined, d);
    fx.spawn('sterren', W * 0.3, H * 0.3, 6, 1); fx.spawn('sterren', W * 0.7, H * 0.3, 6, 1);
    wauw.classList.add('aan');
    await wait(1400);
    if (destroyed || !alive) return;
    wauw.classList.remove('aan');
    root.classList.add('eind-zichtbaar');
    sound.duck(false);
  }
  function replay() {
    root.classList.remove('eind-zichtbaar');
    fx.clearParticles();
    setTimeout(play, 300);
  }
  function backToColoring() {
    animator?.stop();
    alive = false;
    fx.clearParticles();
    root.classList.remove('eind-zichtbaar', 'leven', 'tover');
    layout();
    sound.duck(false);
  }

  return {
    el: root,
    mounted: layout,
    destroy() {
      destroyed = true;
      animator?.stop();
      if (view) { fx.untrackView(view); if (dirty) save(); }
      clearTimeout(saveTimer);
      fx.clearParticles();
      ro.disconnect();
      removeEventListener('resize', layout);
      sound.duck(false);
    }
  };
}
