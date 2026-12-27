// Fruit Crush V6 for the website: the events of the Construct project.
// The rules and effects are in game.js, effects.js and settings.js (unchanged).
import { Motor, meld } from '../xwall/motor.js';
import Game from './game.js';
import Effects from './effects.js';
import Settings from './settings.js';
import Players from './player.js';
import U from './utilities.js';

const data = await (await fetch('spel.json')).json();
const m = new Motor(data, '');
const O = m.objects, rnd = (a, b) => a + Math.random() * (b - a);
globalThis.rn = m;
U.setRuntime(m);
m.eenRegel = true;
m.globalVars.TIME_PER_LEVEL = 60;
const MUZIEK = ['muziek_basis', 'muziek_congas', 'muziek_trommels'], RONDE = 17.15;     // exact length of one round of the music
const KLEUR = [[185, 107, 6], [252, 188, 19], [217, 23, 23], [145, 40, 230], [252, 211, 37], [116, 172, 16]];
let fx = null, stil = 0, vliegjes = null;

const heen = (i, wat, naar_, sec, ease = 'in-out-sine', lus = true) => m.tween(i, wat, naar_, sec, ease, { pingPong: true, loop: lus });
const vak = (px, py, player) => O.inst.getAllInstances().find(i => i.instVars.px === px && i.instVars.py === py && i.instVars.player === player);
const blok = (id, player) => O.blocks.getAllInstances().find(i => i.instVars.id === id && i.instVars.player === player);

// ---- what the scripts ask of the events
m.functies = {
  delays: t => m.wacht(t),
  fall(nx, ny, player, id) { const b = blok(id, player); if (b) m.tween(b, 'y', vak(nx, ny, player).y, 0.3, 'out-back'); },
  createBlock(nx, ny, fr, player, id, bonus) {
    const p = vak(nx, ny, player), b = O.blocks.createInstance('game', p.x, -200);
    Object.assign(b.instVars, { px: nx, py: ny, player, id });
    m.tween(b, 'y', p.y, 0.3, 'out-back');
    b.setAnimation(bonus ? 'bonus' : 'Default'); b.animationFrame = fr;
    heen(b, 'size', [b.width + 32, b.height + 32], rnd(0.3, 0.5));
    if (bonus) { b.setSize(125, 125); heen(b, 'size', [137.5, 137.5], 0.6); } else m.tween(b, 'scale', 0.5, 0.3, 'out-back');
  },
  deleteElement(id, player, punten) {
    const b = blok(id, player);
    if (!b) return;
    const kleur = (KLEUR[b.animationName === 'bonus' ? b.animationFrame : b.animationFrame - 1] ?? [255, 255, 255]).map(k => k / 255);
    const s = O.sJuice.createInstance('inst', b.x, b.y);
    s.animationFrame = Math.floor(rnd(0, 6)); s.schaal(rnd(1.1, 1.5)); s.colorRgb = kleur;
    m.tween(s, 'opacity', 0, 1, 'linear', { destroyOnComplete: true }); m.tween(s, 'size', [s.width * 2, s.height * 2], 1);
    b.moveToTop();
    m.tween(b, 'size', [0, 0], 0.2, 'in-circular', { destroyOnComplete: true });
    m.tween(b, 'angle', Math.PI / 2, 0.2);
    const t = O.SpriteFont.createInstance('UI', b.x, b.y);
    t.text = `[outlineback=#ffffff][lineThickness=2]${punten}[/lineThickness][/outlineback]`; t.fontColor = kleur;
    m.tween(t, 'y', t.y - 64, 1, 'out-circular', { destroyOnComplete: true }); m.tween(t, 'opacity', 0, 1);
  },
  updateScore() {},
  make_white(id, player) { const b = blok(id, player); if (b) { b.wit = true; void m.wacht(0.1).then(() => { b.wit = false; }); } },
  create_horizontal_wave(py, player) { const p = vak(0, py, player); streep('sLine', p.x - 80, p.y, 'height'); },
  create_vertical_wave(px, player) { const p = vak(px, 0, player); streep('sLine2', p.x, p.y - 80, 'width'); },
  shock_wave(id, x, y, player) {
    const b = blok(id, player);
    if (!b) return;
    const s = O.sShock.createInstance('game', b.x, b.y);
    s.angle = Math.atan2(y - b.y, x - b.x); s.width = Math.max(1, Math.hypot(x - b.x, y - b.y));
    s.moveToBottom();
    m.tween(s, 'opacity', 0, 0.3, 'out-sine', { destroyOnComplete: true });
  },
  fxGeluid: (naam, db) => { void m.geluid.speel(naam, db); },
  fxMuziek: () => { void m.geluid.muziek('spel', MUZIEK, [-5, -60, -60], RONDE); },
  fxVolume: (laag, db, sec) => m.geluid.volume('spel', MUZIEK.indexOf('muziek_' + laag), db, sec),
  fxTempo: r => m.geluid.tempo('spel', r)
};
function streep(type, x, y, wat) {
  void m.geluid.speel('clock');
  const s = O[type].createInstance('game', x, y);
  // the beam is as long as the field
  if (Settings.players === 1 && type === 'sLine') s.width = 1360;
  s.moveToBottom();
  m.tween(s, wat, 0, 0.3, 'linear', { destroyOnComplete: true });
}

// ---- best scores, kept on this device
const SLEUTEL = 'toverkleuren.fruitcrush.scores', dag = () => new Date().toLocaleDateString('sv');
async function scores() {
  const r = { best_today: 0, best_ever: 0, day: dag(), ...await m.storage.getItem(SLEUTEL) }, s = Players.score[0];
  if (r.day !== dag()) { r.day = dag(); r.best_today = 0; }
  r.best_today = Math.max(r.best_today, s); r.best_ever = Math.max(r.best_ever, s);
  void m.storage.setItem(SLEUTEL, r);
  for (const t of O.Text.instances()) { const w = { score: s, score_today: r.best_today, score_best: r.best_ever }[t.instVars.type]; if (w !== undefined) t.text = String(w); }
}
function winnaar() {
  const [a, b] = Players.score, n = a > b ? 0 : a < b ? 1 : 2;
  const wie = O.Text.getAllInstances().find(t => t.instVars.type === 'who');
  wie.text = data.tekst[['Blue', 'pink', 'draw'][n]];
  if (n === 2) { for (const t of O.Text.instances()) if (t.instVars.types === 'winner') t.isVisible = false; wie.y += 60; }
  m.passend(wie, 1);
}

// ---- between two screens the old picture splits in two halves
function naar(scherm) {
  if (m.veeg) return;
  const oud = document.createElement('canvas'); oud.width = m.el.width; oud.height = m.el.height;
  oud.getContext('2d').drawImage(m.el, 0, 0);
  m.goToLayout(scherm);
  m.veeg = {
    t: 0, dicht: true, zoom: 1.1,
    stap(dt) { this.t += dt; const q = 1 - (1 - Math.min(1, this.t)) ** 3; this.q = q; this.zoom = 1.1 - 0.1 * q; if (this.t > 0.6) this.dicht = false; if (this.t >= 1) m.veeg = null; },
    teken(c) {
      const d = 560 * (this.q ?? 0), h = oud.height / 2;
      c.drawImage(oud, 0, 0, oud.width, h, 0, -d, 1920, 540); c.drawImage(oud, 0, h, oud.width, h, 0, 540 + d, 1920, 540);
    }
  };
}

/** Fireflies on the title screen. */
function vuurvliegjes() {
  vliegjes = [];
  m.verderTekenen.push(c => {
    const img = m.beelden['Particles.webp'];
    for (const p of vliegjes) { c.globalAlpha = Math.max(0, 1 - p.t / p.leven); const b = 17 * p.maat; c.drawImage(img, p.x - b / 2, p.y - b / 2, b, b); }
    c.globalAlpha = 1;
  });
}
function tikVliegjes(dt) {
  if (Math.random() < dt * 40) { const a = rnd(0, 6.28); vliegjes.push({ x: rnd(0, 1920), y: rnd(0, 1080), vx: Math.cos(a) * 60, vy: Math.sin(a) * 60, t: 0, leven: rnd(1, 2), maat: rnd(0.8, 2.2) }); }
  for (const p of vliegjes) { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; }
  vliegjes = vliegjes.filter(p => p.t < p.leven);
}

// ---- every screen
m.naScherm = naam => {
  fx = null; stil = 0; vliegjes = null;
  const speelt = naam.startsWith('Game') && !naam.startsWith('GameOver');
  meld(speelt || naam === 'Countdown' ? 'spel' : 'menu');
  if (!speelt) m.geluid.stop('spel');
  for (const l of O.sLiaan.instances()) heen(l, 'angle', 3 * Math.PI / 180, rnd(2, 2.8));
  if (naam === 'MainMenu') {
    Settings.players = 2;
    const p = O.promo.getFirstInstance();
    p.zElevation = 1300;                                              // flies in from the front
    void m.wacht(0.3).then(() => m.tween(p, 'zElevation', 0, 3, 'out-circular').finished).then(() => heen(p, 'size', [p.width * 0.9, p.height * 0.9], 1));
    vuurvliegjes();
  }
  if (naam === 'Players') kiesSpelers();
  if (naam === 'Countdown') {
    const bg = O.main_menu_bg.getFirstInstance(), c = O.countdown_nums.getFirstInstance();
    m.tween(bg, 'scale', 1.2, 5);
    void (async () => {
      for (let n = 0; n < 3; n++) {
        c.animationFrame = n; void m.geluid.speel('clock');
        heen(c, 'size', [c.width * 1.1, c.height * 1.1], 0.25, 'in-out-sine', false);
        await m.wacht(1);
      }
      naar(`Game${Settings.players}p`);
    })();
  }
  if (speelt) begin();
  if (naam.startsWith('GameOver')) {
    heen(O.main_menu_bg.getFirstInstance(), 'scale', 1.1, 5);
    if (Settings.players === 2) winnaar(); else void scores();
    void m.geluid.speel('combo_4', -2);
    meld('klaar');
  }
};
function kiesSpelers() { for (const b of O.bSetting.instances()) b.animationFrame = b.instVars.num === Settings.players ? 1 : 0; }
function begin() {
  Players.score[0] = Players.score[1] = 0;
  fx = new Effects(m);
  const spellen = Array.from({ length: Settings.players }, (_, p) => { const q = new Game(m, fx); q.player = p; q.generateGrid(); return q; });
  fx.start(spellen);
  globalThis.fcSpel = spellen;
  // where the X-Wall logo was
  O.xWall_SVG.getFirstInstance().isVisible = false;
  if (Settings.players === 2) m.terugknop(960, 1010, 38, () => naar('MainMenu')); else m.terugknop(1738, 1012, 38, () => naar('MainMenu'));
  void m.wacht(m.globalVars.TIME_PER_LEVEL + 0.4).then(() => naar(Settings.players === 2 ? 'GameOver2' : 'GameOver'));
}

m.addEventListener('tick', () => {
  if (vliegjes) tikVliegjes(m.dt);
  for (const c of O.sConfetti.instances()) c.schuifY += 100 * m.dt;
  if (m.layout.name === 'Players' || m.layout.name.startsWith('GameOver')) { stil += m.dt; if (stil > 180) { stil = 0; naar('MainMenu'); } }
});

// ---- touch
m.raak = (x, y) => {
  const naam = m.layout.name, eerder = stil;
  stil = 0;
  if (naam === 'MainMenu') naar('Players');
  else if (naam === 'Players') {
    if (O.bPlay.getFirstInstance().bevat(x, y)) { void m.geluid.speel('marimba_7', -3); naar('Countdown'); return; }
    const b = O.bSetting.getAllInstances().find(i => i.bevat(x, y));
    if (!b) return;
    Settings.players = b.instVars.num; kiesSpelers();
    void m.geluid.speel('marimba_' + (b.instVars.num * 2), -3);
    if (!b.bezig) { b.bezig = true; void heen(b, 'size', [b.width * 1.1, b.height * 1.1], 0.1, 'in-out-sine', false).finished.then(() => { b.bezig = false; }); }
  } else if (fx) fx.aanraking(x, y);
  else if (naam.startsWith('GameOver')) { if (eerder > 2) naar('MainMenu'); else stil = eerder; }
};

m.geluid.vooraf = [...Array.from({ length: 10 }, (_, i) => 'marimba_' + i), 'clock', 'sap', 'aap', 'goud', 'schil', 'papegaai', 'koorts', 'combo_2', 'combo_3', 'combo_4', ...MUZIEK];
await m.laad(['Rubik-Black', 'Rubik-Medium', 'Rubik-Bold']);
m.goToLayout('MainMenu');
m.start();
document.getElementById('l').remove();
globalThis.motor = m;
