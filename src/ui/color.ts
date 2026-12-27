// Kleurscherm: inkleuren (vullen met kleur of effect), ongedaan maken, en het tot leven komen.
import { PageView, emptyState, strokeEl, strokeD } from '../engine/page';
import type { Paint, PageState, Stroke } from '../engine/types';
import { paintValue, samePaint } from '../engine/paint';
import { fx } from '../engine/fx';
import { Animator } from '../engine/animator';
import { sound } from '../audio/sound';
import { vertel, ontgrendelSpraak, type Verteller } from '../audio/verhaal';
import { getPage, getTheme, loadSvg } from '../content/catalog';
import { pages, settings } from '../store/save';
import { t } from '../i18n/nl';
import { icons } from './icons';
import { button, bounce, h, wait } from './dom';
import { KLEUREN, GLITTERS, PATRONEN } from './palette';
import { navigate, type Screen } from './router';
import { Hint } from './hint';
import { STICKERS, stickerSvg } from '../engine/stickers';
import { geefStempel, stickerOpen } from './beloning';
import { zeg } from '../audio/verhaal';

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
  let verteller: Verteller | null = null;
  let alive = false;
  let destroyed = false;
  let dirty = false;

  /* ---------- opbouw ---------- */
  const bg = h('img', { class: 'leef-achtergrond', alt: '', src: theme.background ?? '', draggable: 'false' });
  const stage = h('div', { class: 'stage' });
  const stageCell = h('div', { class: 'stage-cell' }, stage);

  const undoBtn = button('tool undo', icons.undo, () => doUndo(), { label: t.ongedaan, sound: null });
  type Tool = 'vullen' | 'penseel' | 'gum';
  let tool: Tool = 'vullen';
  const toolBtns = {} as Record<Tool, HTMLButtonElement>;
  const toolBtn = (tl: Tool, icon: string, label: string) => {
    const b = button('tool' + (tl === tool ? ' actief' : ''), icon, () => {
      tool = tl;
      for (const [k, el] of Object.entries(toolBtns)) el.classList.toggle('actief', k === tl);
    }, { label, sound: 'kies' });
    toolBtns[tl] = b;
    return b;
  };
  const tools = h('div', { class: 'tools' },
    button('tool terug', icons.back, () => navigate(`#/thema/${themeId}`), { label: t.terug }),
    h('div', { class: 'tools-spacer' }),
    toolBtn('vullen', icons.bucket, t.vullen),
    toolBtn('penseel', icons.brush, t.penseel),
    toolBtn('gum', icons.eraser, t.gum)
  );

  // palet
  const swatches = h('div', { class: 'swatches' });
  const tabColors = button('tab actief', icons.palette, () => showTab('kleuren'), { label: t.kleuren, sound: 'kies' });
  const tabFx = button('tab', icons.sparkle, () => showTab('effecten'), { label: t.effecten, sound: 'kies' });
  const tabStk = button('tab', icons.sticker, () => showTab('stickers'), { label: t.stickers, sound: 'kies' });
  const panel = h('div', { class: 'panel' }, h('div', { class: 'tabs' }, tabColors, tabFx, tabStk, undoBtn), swatches);
  type Tab = 'kleuren' | 'effecten' | 'stickers';
  let tab: Tab = 'kleuren';
  let liedjeStop: (() => void) | null = null;
  let wasKlaar = false;
  let beloond = false;

  const check = button('check', icons.check, () => comeAlive(), { label: t.klaar, sound: null });
  check.addEventListener('pointerdown', ontgrendelSpraak);

  // eindknoppen
  const endBar = h('div', { class: 'eind' },
    button('eind-nieuw', `${icons.plus}<span>${t.nieuweTekening}</span>`, () => navigate(`#/thema/${themeId}`), { label: t.nieuweTekening }),
    h('div', { class: 'eind-klein' },
      button('eind-opnieuw', icons.replay, () => replay(), { label: t.nogEenKeer }),
      button('eind-verder', icons.brush, () => backToColoring(), { label: t.verderKleuren }))
  );
  const wauw = h('div', { class: 'wauw' }, t.wauw);
  const flash = h('div', { class: 'flits' });
  const ondertitel = h('div', { class: 'ondertitel' });
  const verhaalKader = h('div', { class: 'verhaal', 'aria-live': 'polite' }, h('span', { class: 'verhaal-icoon', html: icons.book }), ondertitel);

  root.append(bg, tools, stageCell, panel, check, endBar, verhaalKader, wauw, flash);

  /* ---------- hulp voor kleine kinderen ---------- */
  const hint = new Hint(root);
  const paintedCount = () => view ? Object.keys(view.state.r).length : 0;
  /** Midden van het grootste nog witte vlak (op het scherm). */
  function emptyRegionPoint(): [number, number] | null {
    if (!view) return null;
    const empty = view.regionList.filter(r => !view!.state.r[r.id]).map(r => ({ r, b: r.path.getBoundingClientRect() }))
      .sort((a, b) => b.b.width * b.b.height - a.b.width * a.b.height);
    for (const { r, b } of empty.slice(0, 4)) {
      const tries: [number, number][] = [[b.left + b.width / 2, b.top + b.height / 2]];
      for (let i = 0; i < 40; i++) tries.push([b.left + b.width * (0.2 + Math.random() * 0.6), b.top + b.height * (0.2 + Math.random() * 0.6)]);
      for (const [x, y] of tries) if (document.elementFromPoint(x, y) === r.path) return [x, y];
    }
    return null;
  }
  function showHint() {
    if (alive && root.classList.contains('eind-zichtbaar')) { hint.play([endBar.querySelector<HTMLElement>('.eind-nieuw')!]); return; }
    if (!view || alive || stroke) return;
    if (paintedCount() < 3) {
      const sw = swatches.querySelector<HTMLElement>('.gekozen') ?? swatches.querySelector<HTMLElement>('.swatch');
      if (sw) { sw.scrollIntoView({ block: 'nearest', inline: 'nearest' }); hint.play([sw, emptyRegionPoint], 'stem-kleur'); }
    } else hint.play([check], 'stem-vinkje');
  }
  const restartHint = () => { hint.stop(); hint.whenIdle(paintedCount() ? 10000 : 3000, showHint); };
  root.addEventListener('pointerdown', restartHint, true);
  restartHint();
  const updateCheck = () => check.classList.toggle('wenkt', paintedCount() >= 3 && !alive);

  function showTab(which: Tab) {
    tab = which;
    tabColors.classList.toggle('actief', which === 'kleuren');
    tabFx.classList.toggle('actief', which === 'effecten');
    tabStk.classList.toggle('actief', which === 'stickers');
    swatches.classList.toggle('met-stickers', which === 'stickers');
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
    } else if (tab === 'stickers') {
      for (const st of STICKERS) {
        const open = stickerOpen(st.pak);
        const b = button('swatch sticker-knop' + (open ? '' : ' op-slot'), stickerSvg(st.id, open ? undefined : '#d9d2e0', 64) + (open ? '' : `<span class="slotje">${icons.lock}</span>`),
          () => open ? plakSticker(st.id) : zeg(t.stickerOpSlot), { label: st.naam, sound: open ? null : 'tik' });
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
    view.svg.addEventListener('pointermove', onPointerMove);
    view.svg.addEventListener('pointerup', onPointerUp);
    view.svg.addEventListener('pointercancel', onPointerUp);
    updateUndo();
    updateCheck();
    layout();
  });

  /* ---------- afmetingen ---------- */
  function layout() {
    const r = stageCell.getBoundingClientRect();
    let size: number, x: number, y: number;
    if (alive) {
      // tijdens een verhaaltje blijft onderin ruimte voor de ondertitel
      const onder = root.classList.contains('vertelt') ? Math.min(150, Math.max(84, innerHeight * 0.22)) : 0;
      const hoog = innerHeight - onder;
      size = Math.min(innerWidth * 0.9, hoog * 0.94, Math.min(innerWidth, innerHeight) * 0.9);
      x = (innerWidth - size) / 2; y = (hoog - size) / 2;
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
  // actieve penseelstreek
  let stroke: { id: string; s: Stroke; el: SVGPathElement; pointer: number; moved: number; sx: number; sy: number } | null = null;

  function onPointerDown(e: PointerEvent) {
    if (!view || alive || stroke || sleep) return;
    e.preventDefault();
    sound.unlock();
    const stEl = (e.target as Element | null)?.closest?.('.sticker') as SVGGElement | null;
    if (stEl && view.svg.contains(stEl)) return stickerDown(e, stEl);
    const region = view.regionFromTarget(e.target);
    if (!region) return;
    const [x, y] = view.toPage(e.clientX, e.clientY);
    if (tool === 'vullen') return fill(region.id, x, y, e);
    // penseel of gum: streek blijft binnen het vlak waar hij begint
    pushUndo();
    const s: Stroke = { p: tool === 'gum' ? { k: 'gum' } : paint, w: tool === 'gum' ? 64 : 46, pts: [Math.round(x), Math.round(y)] };
    const el = strokeEl(s);
    region.paintLayer.appendChild(el);
    stroke = { id: region.id, s, el, pointer: e.pointerId, moved: 0, sx: e.clientX, sy: e.clientY };
    view.svg.setPointerCapture?.(e.pointerId);
    sound.play(tool === 'gum' ? 'gum' : paint.k === 'glitter' ? 'glitter' : 'penseel');
  }
  function onPointerMove(e: PointerEvent) {
    if (sleep) return stickerMove(e);
    if (!stroke || !view || e.pointerId !== stroke.pointer) return;
    e.preventDefault();
    const evs = (e as PointerEvent & { getCoalescedEvents?: () => PointerEvent[] }).getCoalescedEvents?.() ?? [e];
    const pts = stroke.s.pts;
    for (const ev of evs.length ? evs : [e]) {
      const [x, y] = view.toPage(ev.clientX, ev.clientY);
      const lx = pts[pts.length - 2], ly = pts[pts.length - 1];
      if (Math.hypot(x - lx, y - ly) < 5 || pts.length >= 2400) continue;
      pts.push(Math.round(x), Math.round(y));
    }
    stroke.moved = Math.max(stroke.moved, Math.hypot(e.clientX - stroke.sx, e.clientY - stroke.sy));
    stroke.el.setAttribute('d', strokeD(pts));
    if (stroke.s.p.k === 'glitter' && Math.random() < 0.3) fx.spawn('toverstof', e.clientX, e.clientY, 1, 0.5);
  }
  function onPointerUp(e: PointerEvent) {
    if (sleep) return stickerUp(e);
    if (!stroke || !view || e.pointerId !== stroke.pointer) return;
    const { id, s, moved, el } = stroke;
    stroke = null;
    // one click with the brush (mouse on the X-Wall, or a tap) colours the whole area; dragging still draws
    if (s.p.k !== 'gum' && moved < (e.pointerType === 'mouse' ? 30 : 12)) {
      el.remove();
      undo.pop(); updateUndo();                         // fill() makes its own undo step
      fill(id, s.pts[0], s.pts[1], e);
      return;
    }
    const st = view.state.r[id] ?? (view.state.r[id] = {});
    if (s.p.k === 'gum' && moved < 12) {
      // gum: een tik maakt het hele vlak weer wit
      delete view.state.r[id];
      sound.play('gum');
      fx.spawn('wolkjes', e.clientX, e.clientY, 4, 0.5);
    } else {
      (st.s ??= []).push(s);
    }
    view.renderRegion(id);
    fx.refreshView(view);
    scheduleSave();
  }

  function fill(id: string, x: number, y: number, e: PointerEvent) {
    if (!view) return;
    const cur = view.state.r[id];
    if (samePaint(cur?.f, paint) && !(cur?.s?.length)) { sound.play('tik'); return; }
    pushUndo();
    view.state.r[id] = { f: paint };
    plop(id, x, y);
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

  /* ---------- stickers ---------- */
  function plakSticker(id: string) {
    if (!view || alive) return;
    pushUndo();
    const lijst = view.state.st ??= [];
    // een plekje zoeken dat niet bovenop een andere sticker ligt
    let best: [number, number] = [500, 500], bestD = -1;
    for (let i = 0; i < 24; i++) {
      const x = 220 + Math.random() * 560, y = 220 + Math.random() * 560;
      const d = Math.min(1e9, ...lijst.map(o => Math.hypot(o.x - x, o.y - y)));
      if (d > bestD) { bestD = d; best = [x, y]; }
    }
    lijst.push({ s: id, x: Math.round(best[0]), y: Math.round(best[1]), sc: 1.35, r: Math.round(Math.random() * 30 - 15) });
    view.renderStickers();
    const el = view.stickerLayer.lastElementChild as SVGGElement | null;
    el?.classList.add('plop-in');
    sound.play('pop');
    if (el) { const b = el.getBoundingClientRect(); fx.spawn('sterren', b.left + b.width / 2, b.top + b.height / 2, 5, 0.5); }
    scheduleSave();
  }
  let sleep: { i: number; pointer: number; dx: number; dy: number; el: SVGGElement; bewogen: boolean } | null = null;
  function stickerDown(e: PointerEvent, el: SVGGElement) {
    if (!view) return;
    const i = Number(el.dataset.i), st = view.state.st?.[i];
    if (!st) return;
    pushUndo();
    if (tool === 'gum') {
      view.state.st!.splice(i, 1);
      view.renderStickers();
      sound.play('gum');
      fx.spawn('wolkjes', e.clientX, e.clientY, 4, 0.5);
      scheduleSave();
      return;
    }
    const [x, y] = view.toPage(e.clientX, e.clientY);
    sleep = { i, pointer: e.pointerId, dx: st.x - x, dy: st.y - y, el, bewogen: false };
    el.classList.add('pakt');
    view.svg.setPointerCapture?.(e.pointerId);
    sound.play('kies');
  }
  function stickerMove(e: PointerEvent) {
    if (!sleep || !view || e.pointerId !== sleep.pointer) return;
    const st = view.state.st![sleep.i];
    const [x, y] = view.toPage(e.clientX, e.clientY);
    st.x = Math.round(x + sleep.dx); st.y = Math.round(y + sleep.dy);
    sleep.bewogen = true;
    sleep.el.setAttribute('transform', `translate(${st.x} ${st.y}) rotate(${st.r}) scale(${st.sc})`);
  }
  function stickerUp(e: PointerEvent) {
    if (!sleep || !view || e.pointerId !== sleep.pointer) return;
    const { i, bewogen } = sleep;
    sleep = null;
    const st = view.state.st![i];
    if (!bewogen) { undo.pop(); updateUndo(); }
    if (st.x < -40 || st.x > 1040 || st.y < -40 || st.y > 1040) {
      // van de tekening af gesleept = weg
      view.state.st!.splice(i, 1);
      sound.play('gum');
      fx.spawn('wolkjes', e.clientX, e.clientY, 4, 0.5);
    } else sound.play('plop');
    view.renderStickers();
    scheduleSave();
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
  function scheduleSave() { updateCheck(); dirty = true; clearTimeout(saveTimer); saveTimer = window.setTimeout(() => save(), 400); }

  /* ---------- tot leven komen ---------- */
  async function comeAlive() {
    if (!view || alive) return;
    alive = true;
    hint.stop();
    check.classList.remove('wenkt');
    clearTimeout(saveTimer);
    wasKlaar = !!pages.get(page!.key)?.klaar;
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
    const anim = animator;
    anim.houdVast();
    anim.opTel = () => {
      const r = stage.getBoundingClientRect();
      fx.spawn('noten', r.left + r.width * (0.15 + Math.random() * 0.7), r.top + r.height * 0.3, 1, Math.max(0.6, r.width / 700));
    };
    const tekst = page!.anim.verhaal;
    if (!(tekst && settings.get().verhaal)) setTimeout(() => dans(anim), 3500);
    else {
      root.classList.add('vertelt');
      layout();
      // eerst het diergeluid, dan het verhaaltje
      setTimeout(() => {
        if (destroyed || animator !== anim) return;
        sound.duck('stil');
        const kz = kleurZin();
        verteller = vertel((kz ? kz + ' ' : '') + tekst, `verhaal-${themeId}-${pageId}`, zin => {
          if (zin) { ondertitel.textContent = zin; verhaalKader.classList.add('aan'); bounce(ondertitel); }
          else verhaalKader.classList.remove('aan');
        });
        verteller.klaar.then(() => {
          if (animator !== anim) return;
          sound.duck(true);
          root.classList.remove('vertelt');
          layout();
          dans(anim);
        });
      }, 1300);
    }
  }
  /** Na het verhaaltje: een vrolijk liedje en de tekening danst op de maat. */
  async function dans(anim: Animator) {
    if (destroyed || animator !== anim) return;
    const l = await sound.liedje(themeId);
    if (destroyed || animator !== anim) { l.stop(); return; }
    liedjeStop = l.stop;
    sound.duck('stil');
    anim.dans(l.bpm);
    setTimeout(() => { if (animator === anim) { liedjeStop = null; anim.eindig(); } }, l.duur * 1000);
  }
  function stopVerhaal() {
    liedjeStop?.(); liedjeStop = null;
    verteller?.stop(); verteller = null;
    verhaalKader.classList.remove('aan');
    root.classList.remove('vertelt');
  }
  /** "Wauw, jij koos veel rood!": de kleur die het meest is gebruikt, om kleuren te leren benoemen. */
  function kleurZin(): string {
    if (!view) return '';
    const tel = new Map<string, number>();
    for (const rs of Object.values(view.state.r)) {
      const f = rs.f; if (!f) continue;
      const naam = f.k === 'kleur' ? KLEUREN.find(k => k.c === f.c)?.naam
        : f.k === 'glitter' ? 'glitter' : f.k === 'regenboog' ? 'regenboogkleuren' : f.k === 'patroon' ? f.p : undefined;
      if (naam && naam !== 'wit' && !naam.startsWith('huidskleur')) tel.set(naam, (tel.get(naam) ?? 0) + 1);
    }
    const best = [...tel.entries()].sort((a, b) => b[1] - a[1])[0];
    return best ? t.kleurZin(best[0]) : '';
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
    if (!wasKlaar && !beloond) {
      beloond = true;
      await wait(500);
      if (!destroyed) await geefStempel('plaat', page!.key);
    }
    if (!destroyed && alive) hint.whenIdle(6000, showHint);
  }
  function replay() {
    root.classList.remove('eind-zichtbaar');
    stopVerhaal();
    fx.clearParticles();
    setTimeout(play, 300);
  }
  function backToColoring() {
    animator?.stop();
    animator = null;
    stopVerhaal();
    alive = false;
    fx.clearParticles();
    root.classList.remove('eind-zichtbaar', 'leven', 'tover');
    layout();
    updateCheck();
    restartHint();
    sound.duck(false);
  }

  return {
    el: root,
    mounted: layout,
    destroy() {
      destroyed = true;
      hint.destroy();
      animator?.stop();
      animator = null;
      stopVerhaal();
      if (view) { fx.untrackView(view); if (dirty) save(); }
      clearTimeout(saveTimer);
      fx.clearParticles();
      ro.disconnect();
      removeEventListener('resize', layout);
      sound.duck(false);
    }
  };
}
