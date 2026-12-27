// Whack a Mole V6 for the website: the events of the Construct project. The rules of the game are in spel.js (unchanged).
import { Motor, meld } from '../xwall/motor.js';
import Spel from './spel.js';

const data = await (await fetch('spel.json')).json();
const m = new Motor(data, '');
const g = m.globalVars, O = m.objects;
const BEGIN = { red_score: 0, blue_score: 0, MAX_TIME: 60, players: 2, moeilijkheid: 2, time_now: 0 };
Object.assign(g, BEGIN);
const rnd = (a, b) => a + Math.random() * (b - a);
let spel = null, stil = 0;

globalThis.cTranslate = { getTranslate: k => data.tekst[k] ?? k };

// ---- what spel.js asks of the events
m.functies = {
  /** A layer of its own per hole: the mole is rubbed out below the edge of the hole. */
  maakLaag(uid) {
    const gat = O.Holes.getAllInstances().find(i => i.uid === uid), naam = 'h_' + uid;
    m.nieuweLaag(naam, 'Game', true);
    O.sMask.createInstance(naam, gat.x + 1, gat.y + 93).setSize(130.95, 214);
  },
  fxGeluid: (naam, db) => { void m.geluid.speel(naam, db); },
  fxTempo: r => m.geluid.tempo('spel', r),
  naarScore: () => naar(g.players < 2 ? 'LO_Completed1' : 'LO_Completed2')
};

// ---- dark panel with the X-Wall logo that slides over the picture between two screens
function naar(scherm) {
  if (m.veeg) return;
  void m.geluid.speel('whoosh_swish_med_05');
  const v = m.veeg = {
    t: 0, dicht: true, gewisseld: false,
    stap(dt) {
      this.t += dt;
      if (!this.gewisseld && this.t >= 0.5) { this.gewisseld = true; this.t = 0.5; m.goToLayout(scherm); }
      if (this.t >= 0.75) this.dicht = false;
      if (this.t >= 1) m.veeg = null;
    },
    teken(c) {
      const p = this.t * 2, x = p < 1 ? 960 * (1 - Math.sqrt(1 - (p - 1) ** 2)) : -960 * (1 - Math.sqrt(1 - (p - 1) ** 2));
      c.fillStyle = '#212121'; c.fillRect(x, 0, 960, 540);
      const s = p < 1 ? Math.min(1, p * 1.2) : Math.max(0, 1 - (p - 1) * 1.6);
      if (s > 0) c.drawImage(m.logo, 480 - 160 * s, 270 - 50 * s, 320 * s, 100 * s);
    }
  };
  return v;
}

/** Little stars that twinkle on the title and score screens. */
function sterren(y1, y2) {
  const i = O.FXWaterStars.createInstance('FX', rnd(0, 960), rnd(y1, y2));
  i.schaal(rnd(0.3, 1));
  m.tween(i, 'opacity', 0, 1, 'linear', { destroyOnComplete: true });
  void m.wacht(0.1).then(() => sterren(y1, y2));
}
const veer = (i, wat, naar_, sec, ease = 'in-out-sine', lus = false) => m.tween(i, wat, naar_, sec, ease, { pingPong: true, loop: lus });

// ---- every screen
m.naScherm = naam => {
  spel = null; stil = 0;
  meld(naam === 'LO_Game1' || naam === 'LO_Game2' || naam === 'LO_CountDown' ? 'spel' : 'menu');
  if (naam === 'LO_MainMenu') {
    Object.assign(g, BEGIN);
    m.geluid.stop('spel');
    if (!m.geluid.wil.menu) void m.geluid.muziek('menu', ['menu_music'], [-6]);
    sterren(400, 500);
  }
  if (naam === 'LO_CountDown') {
    const c = O.counter.getFirstInstance();
    const tel = n => { if (n) { c.animationFrame = n; veer(c, 'y', c.y - 32, 0.1); } void m.geluid.speel('tick'); };
    m.geluid.stop('menu');
    void (async () => { await m.wacht(0.4); tel(0); await m.wacht(1); tel(1); await m.wacht(1); tel(2); await m.wacht(1); naar(g.players < 2 ? 'LO_Game1' : 'LO_Game2'); })();
  }
  if (naam === 'LO_Game1' || naam === 'LO_Game2') {
    void m.geluid.muziek('spel', ['game_music'], [-3]);
    spel = globalThis.wamSpel = new Spel(m, (t, r) => m.passend(t, r));
    m.terugknop(480, 512, 18, () => naar('LO_MainMenu'));
  }
  if (naam.startsWith('LO_Completed')) {
    m.geluid.stop('spel');
    void m.geluid.speel('Won_2');
    for (const t of O.SpriteFont.getAllInstances()) if (t.instVars.type === 'scoreBlue') t.text = String(g.blue_score); else if (t.instVars.type === 'scoreRed') t.text = String(g.red_score);
    toonWinnaar(g.red_score > g.blue_score ? 'redWon' : g.red_score < g.blue_score ? 'blueWon' : 'wam_gelijk');
    sterren(100, 450);
    meld('klaar');
  }
};
function toonWinnaar(naam) {
  const t = O.Text.getAllInstances().find(i => i.instVars.type === 'winner');
  if (!t) return;
  t.text = data.tekst[naam];
  m.passend(t, 2);
  // the mole of the loser looks sad
  const sip = { redWon: 'blauw', blueWon: 'rood' }[naam];
  for (const i of O.sMol.instances()) if (i.animationName === sip) i.animationFrame = 3;
}

m.addEventListener('tick', () => {
  if (spel) {
    if (spel.weg) spel = null; else spel.tick();
    for (const t of O.Text.getAllInstances()) if (t.instVars.type === 'koorts' && !t.basisMaat) m.passend(t, 2);
    return;
  }
  // nobody there any more: back to the title
  if (m.layout.name === 'LO_Settings' || m.layout.name.startsWith('LO_Completed')) { stil += m.dt; if (stil > 60) { stil = 0; naar('LO_MainMenu'); } }
});

// ---- touch
m.raak = (x, y) => {
  const naam = m.layout.name;
  const eerder = stil; stil = 0;
  if (naam === 'LO_MainMenu') naar('LO_Settings');
  else if (naam === 'LO_Settings') {
    if (O.bGO.getFirstInstance().bevat(x, y)) { naar('LO_CountDown'); return; }
    const b = O.bMode.getAllInstances().find(i => i.bevat(x, y, 5));
    if (!b) return;
    const { type, val } = b.instVars, f = O.bFrame.getAllInstances().find(i => i.instVars.type === type);
    f.x = b.x; f.y = b.y;
    if (!f.bezig) { f.bezig = true; void veer(f, 'size', [f.width * 1.05, f.height * 1.05], 0.1).finished.then(() => { f.bezig = false; }); }
    if (!b.bezig) { b.bezig = true; void veer(b, 'size', [b.width * 0.9, b.height * 0.9], 0.1).finished.then(() => { b.bezig = false; }); }
    g[{ mode: 'players', time: 'MAX_TIME', niveau: 'moeilijkheid' }[type]] = val;
    void m.geluid.speel('tick', -6);
  } else if (spel) spel.raak(x, y);
  else if (naam.startsWith('LO_Completed')) { if (eerder > 1) naar('LO_MainMenu'); else stil = eerder; }
};

m.geluid.vooraf = ['bonk', 'Miss_2', 'mol_op', 'giechel', 'klang', 'tick', 'konijn', 'knal', 'goud', 'modder', 'koorts', 'combo_2', 'combo_3', 'combo_4', 'eindfluit', 'Won_2', 'whoosh_swish_med_05', 'game_music'];
await m.laad(['Rubik-Bold', 'Rubik-ExtraBold', 'Rubik-Medium', 'Rubik-Regular']);
m.goToLayout('LO_MainMenu');
m.start();
document.getElementById('l').remove();
globalThis.motor = m;
