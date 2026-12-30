// Small canvas engine for the four Monkey Town games (Banana Bash, Candy Catch Chaos, Color Splash Safari, Jungle Rescue).
// The games' own scripts (main.js, mt_*.js) come unchanged from the Construct projects; this file offers the part of the
// Construct scripting API that they use. Pictures and sounds of a game are in one pak_<hash>.bin, listed in pak.json.
// Everything is put there by tools/xwall/monkeytown.py.

const HASH = new URLSearchParams(location.hash.slice(1)), STIL = HASH.get('geluid') === '0', GEEN_STEM = HASH.get('stem') === '0';
const meld = wat => { if (parent !== window) parent.postMessage({ xwall: wat }, location.origin); };
const weg = () => { if (parent !== window) meld('weg'); else location.href = '../../#/spelletjes'; };
const B = 1920, H = 1080, LAGEN = ['Bg', 'Back', 'Play', 'Mid', 'Front', 'Fx', 'UI', 'Top'];
const css = c => `rgb(${c.map(v => Math.round(v * 255)).join(',')})`;

const doek = document.getElementById('c'), cx = doek.getContext('2d');
let schaal = 1;
function maat() {
  const s = Math.min(innerWidth / B, innerHeight / H), b = B * s, h = H * s, d = Math.min(devicePixelRatio || 1, B / b);
  doek.width = Math.round(b * d); doek.height = Math.round(h * d); schaal = doek.width / B;
  Object.assign(doek.style, { width: b + 'px', height: h + 'px', left: (innerWidth - b) / 2 + 'px', top: (innerHeight - h) / 2 + 'px' });
}

/* ---------- loading ---------- */
const balk = document.getElementById('balk');
async function haal(url, vol) {
  const r = await fetch(url); if (!r.ok) throw new Error(url + ' ' + r.status);
  if (!r.body) return new Uint8Array(await r.arrayBuffer());
  const uit = new Uint8Array(vol), l = r.body.getReader(); let n = 0;
  for (;;) { const { done, value } = await l.read(); if (done) break; uit.set(value, n); n += value.length; balk.style.width = 90 * n / vol + '%'; }
  return uit;
}
const plaatje = (bytes, soort) => new Promise((ok, fout) => { const i = new Image(), u = URL.createObjectURL(new Blob([bytes], { type: soort })); i.onload = () => { URL.revokeObjectURL(u); ok(i); }; i.onerror = fout; i.src = u; });

/* ---------- pictures: own colour (multiply) or grey ---------- */
const gekleurd = new Map(); let nummer = 0;
function kleur(img, c, grijs) {
  if (!c && !grijs) return img;
  img.nr ??= ++nummer; const k = img.nr + '|' + c + '|' + grijs; let d = gekleurd.get(k); if (d) return d;
  d = document.createElement('canvas'); d.width = img.width; d.height = img.height; const x = d.getContext('2d', { willReadFrequently: !!grijs }); x.drawImage(img, 0, 0);
  if (grijs) { const p = x.getImageData(0, 0, d.width, d.height), a = p.data; for (let i = 0; i < a.length; i += 4) a[i] = a[i + 1] = a[i + 2] = a[i] * 0.299 + a[i + 1] * 0.587 + a[i + 2] * 0.114; x.putImageData(p, 0, 0); }
  if (c) { x.globalCompositeOperation = 'multiply'; x.fillStyle = `rgb(${c})`; x.fillRect(0, 0, d.width, d.height); x.globalCompositeOperation = 'destination-in'; x.drawImage(img, 0, 0); }
  gekleurd.set(k, d); return d;
}

/* ---------- objects ---------- */
let beelden = {};
const lagen = Object.fromEntries(LAGEN.map(l => [l, []]));
class Ding {
  constructor(soort, laag, x, y) {
    this.soort = soort; this.laag = laag; this.x = x; this.y = y; this.width = this.height = 10; this.angle = 0; this.opacity = 1; this.isVisible = true; this.colorRgb = [1, 1, 1];
    this.anim = null; this.frame = 0; this.effects = soort.startsWith('mtGray') ? [{ isActive: true }] : []; this.text = ''; this.sizePt = 20; this.instVars = {}; lagen[laag].push(this);
  }
  setAnimation(n) { this.anim = beelden[n]; this.frame = 0; }
  set animationFrame(f) { this.frame = f; }
  uitLaag() { const l = lagen[this.laag], i = l.indexOf(this); if (i >= 0) l.splice(i, 1); }
  destroy() { this.uitLaag(); }
  moveToLayer(l) { this.uitLaag(); this.laag = l.name; lagen[l.name].push(this); }
  moveToTop() { this.uitLaag(); lagen[this.laag].push(this); }
  get regels() {
    const k = this.text + '|' + this.width + '|' + this.sizePt + '|' + this.fontFace; if (this.rk === k) return this.rr;
    const uit = []; cx.font = this.letter;
    for (const stuk of this.text.split('\n')) { let r = ''; for (const w of stuk.split(' ')) { const t = r ? r + ' ' + w : w; if (r && cx.measureText(t).width > this.width) { uit.push(r); r = w; } else r = t; } uit.push(r); }
    this.rk = k; return this.rr = uit;
  }
  get letter() { return `${this.sizePt * 4 / 3}px "${this.fontFace}", sans-serif`; }
  get textWidth() { cx.font = this.letter; return Math.max(...this.regels.map(r => cx.measureText(r).width)); }
  get textHeight() { return this.regels.length * this.sizePt * 1.6; }
  teken() {
    if (!this.isVisible || this.opacity <= 0.004 || this.x <= -3999) return;
    const c = Math.cos(this.angle) * schaal, s = Math.sin(this.angle) * schaal, w = this.width, h = this.height;
    cx.setTransform(c, s, -s, c, this.x * schaal, this.y * schaal); cx.globalAlpha = Math.min(1, this.opacity);
    if (this.soort === 'mtText') {
      const p = this.sizePt * 1.6, r = this.regels; cx.font = this.letter; cx.fillStyle = css(this.fontColor); cx.textAlign = this.horizontalAlign; cx.textBaseline = 'middle';
      r.forEach((t, i) => cx.fillText(t, this.horizontalAlign === 'center' ? 0 : -w / 2, (i - (r.length - 1) / 2) * p));
    } else if (this.soort === 'mtPanel' || this.soort === 'mtPill') {
      const q = Math.min(this.soort === 'mtPill' ? 18 : 44, w / 2, h / 2), a = w / 2, b = h / 2; cx.fillStyle = css(this.colorRgb); cx.beginPath(); cx.moveTo(-a + q, -b); cx.arcTo(a, -b, a, b, q); cx.arcTo(a, b, -a, b, q); cx.arcTo(-a, b, -a, -b, q); cx.arcTo(-a, -b, a, -b, q); cx.closePath(); cx.fill();
    } else if (this.anim) {
      const [r, g, b] = this.colorRgb, a = this.anim, img = kleur(a.f[this.frame], r === 1 && g === 1 && b === 1 ? null : [r, g, b].map(v => Math.round(v * 255)).join(','), this.effects[0]?.isActive);
      if (w < 0 || h < 0) cx.scale(w < 0 ? -1 : 1, h < 0 ? -1 : 1); const W = Math.abs(w), Q = Math.abs(h); cx.drawImage(img, -W * a.o[0], -Q * a.o[1], W, Q);
    }
  }
}

/* ---------- sound: short sounds decoded beforehand, music through one <audio> element (little memory) ---------- */
const geluid = STIL ? null : (() => {
  const ac = new (globalThis.AudioContext || globalThis.webkitAudioContext)(), db = v => 10 ** (v / 20), buf = {}, bezig = {}, muziek = {}, el = new Audio(), sterk = ac.createGain(), uit = ac.createDynamicsCompressor(); let wil = false;
  uit.threshold.value = -6; uit.ratio.value = 8; uit.connect(ac.destination); el.loop = true; el.preload = 'auto'; ac.createMediaElementSource(el).connect(sterk); sterk.connect(uit);
  const draai = () => { if (wil && !document.hidden) el.play().catch(() => {}); };
  const wek = () => { if (ac.state !== 'running' && !document.hidden) void ac.resume(); if (el.paused) draai(); };
  for (const e of ['pointerdown', 'pointerup', 'touchend', 'keydown']) addEventListener(e, wek, { capture: true, passive: true });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { el.pause(); void ac.suspend(); } else wek(); });
  const stop = k => { const s = bezig[k]; bezig[k] = null; if (s) try { s.stop(); } catch { /* was already done */ } };
  const speel = (n, vol, k) => { if (!buf[n]) return; const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = buf[n]; g.gain.value = db(vol); s.connect(g); g.connect(uit); s.start(); if (k) bezig[k] = s; };
  return {
    laad: (n, bytes) => new Promise(ok => ac.decodeAudioData(bytes.slice().buffer, b => { buf[n] = b; ok(); }, () => ok())),
    muziek: (n, bytes) => { muziek[n] = URL.createObjectURL(new Blob([bytes], { type: 'audio/mpeg' })); },
    mtSound: (n, v) => speel(n, v),
    mtVoice: (n, v) => { stop('stem'); stop('oehlie'); if (!GEEN_STEM) speel(n, v, 'stem'); },
    mtOehlie: (n, v) => { stop('oehlie'); speel(n, v, 'oehlie'); },
    mtMusic: (n, v) => { el.src = muziek[n]; sterk.gain.value = db(v); wil = true; draai(); },
    mtDuck: v => sterk.gain.setTargetAtTime(db(v), ac.currentTime, 0.05)
  };
})();

/* ---------- the part of the Construct runtime that the scripts use ---------- */
const luister = {}, doe = (n, e) => { for (const f of luister[n] ?? []) f(e); };
const naarSpel = (x, y) => { const r = doek.getBoundingClientRect(); return [(x - r.left) * B / r.width, (y - r.top) * H / r.height]; };
const soorten = new Proxy({}, { get: (t, n) => t[n] ??= { createInstance: (l, x, y) => new Ding(n, l, x, y), getAllInstances: () => [], getFirstInstance: () => null } });
const teksten = {};
const runtime = {
  objects: soorten, globalVars: {}, dt: 1 / 60, volgend: null,
  layout: { name: '', getLayer: n => lagen[n] ? { name: n, cssPxToLayer: naarSpel } : null },
  addEventListener: (n, f) => (luister[n] ??= []).push(f),
  callFunction: (n, ...a) => geluid?.[n](...a),
  goToLayout: n => { runtime.volgend = n; },
  storage: { getItem: async k => JSON.parse(localStorage.getItem(k)), setItem: async (k, v) => localStorage.setItem(k, JSON.stringify(v)) },
  assets: { getProjectFileUrl: async n => teksten[n.replace('./', '')] }
};
const SCHERM = { LO_Menu: 'menu', LO_Settings: 'settings', LO_Countdown: 'countdown', LO_Game: 'game', LO_Over: 'over' };
function naarScherm(n) {
  for (const l of LAGEN) lagen[l].length = 0;
  runtime.layout.name = n; globalThis.cShow.enter(SCHERM[n]); if (n === 'LO_Over') meld('klaar');
}

/* ---------- buttons of the page itself: to the menu of the site, or out of the round ---------- */
let knopBeeld, logo;
const metKnop = () => runtime.layout.name === 'LO_Menu' || runtime.layout.name === 'LO_Over';
const STOP = { x: 78, y: 1002, r: 46 };
function tekenKnoppen() {
  cx.setTransform(schaal, 0, 0, schaal, 0, 0); cx.globalAlpha = 1;
  if (metKnop()) {
    cx.drawImage(logo, 1661.5, 25.5, 217, 73); cx.drawImage(knopBeeld, 1262, 898, 758, 200);
    cx.fillStyle = 'rgb(104,153,89)'; cx.textAlign = 'left'; cx.textBaseline = 'middle'; cx.font = '32px "Rubik-Bold", sans-serif'; cx.fillText('BEGINSCHERM', 1505, 979); cx.font = '22.7px "Rubik-Regular", sans-serif'; cx.fillText('ANDER SPEL KIEZEN', 1505, 1017);
  } else {
    const { x, y, r } = STOP; cx.globalAlpha = 0.72; cx.fillStyle = '#fff'; cx.beginPath(); cx.arc(x, y, r, 0, 7); cx.fill(); cx.strokeStyle = '#5a2380'; cx.lineWidth = 9; cx.lineCap = cx.lineJoin = 'round';
    cx.beginPath(); cx.moveTo(x + 21, y); cx.lineTo(x - 19, y); cx.moveTo(x - 3, y - 18); cx.lineTo(x - 21, y); cx.lineTo(x - 3, y + 18); cx.stroke();
  }
}
function raak(e) {
  const [x, y] = naarSpel(e.clientX, e.clientY);
  if (metKnop()) { if (Math.abs(x - 1641) < 236 && Math.abs(y - 998) < 62) { weg(); return; } }
  else if (Math.hypot(x - STOP.x, y - STOP.y) < STOP.r + 22) { globalThis.cShow.go('menu'); return; }
  doe('pointerdown', { clientX: e.clientX, clientY: e.clientY });
}

/* ---------- start ---------- */
let vorige = 0;
function teken() { cx.setTransform(1, 0, 0, 1, 0, 0); cx.globalAlpha = 1; for (const l of LAGEN) { if (l === 'Top') tekenKnoppen(); for (const d of lagen[l]) d.teken(); } }
function stap(dt) { runtime.dt = dt; doe('tick'); if (runtime.volgend) { const n = runtime.volgend; runtime.volgend = null; naarScherm(n); } }
function lus(nu) { const dt = Math.min(0.05, (nu - vorige) / 1000); vorige = nu; if (dt > 0) stap(dt); teken(); requestAnimationFrame(lus); }

const xml = o => '<?xml version="1.0" encoding="UTF-8"?>' + o;
const alsUrl = t => URL.createObjectURL(new Blob([t], { type: 'text/xml' }));
try {
  const pak = await (await fetch('pak.json')).json(), bytes = await haal(pak.bestand, pak.grootte), deel = ([a, n]) => bytes.subarray(a, a + n);
  const letters = [['LuckiestGuy', '../monkeytown/luckiestguy.woff2'], ['Rubik-Bold', '../whackamole/rubik-bold.woff2'], ['Rubik-Regular', '../whackamole/rubik-regular.woff2']];
  await Promise.all([
    ...letters.map(async ([n, u]) => { const f = new FontFace(n, `url(${u})`); await f.load(); document.fonts.add(f); }),
    ...Object.entries(pak.beeld).map(async ([n, b]) => { beelden[n] = { o: b.o, f: await Promise.all(b.f.map(p => plaatje(deel(p), 'image/webp'))) }; }),
    ...(geluid ? Object.entries(pak.geluid).map(([n, p]) => geluid.laad(n, deel(p))) : []),
    new Promise((ok, fout) => { logo = new Image(); logo.onload = ok; logo.onerror = fout; logo.src = '../monkeytown/xwall.svg'; })
  ]);
  if (geluid) for (const [n, p] of Object.entries(pak.muziek)) geluid.muziek(n, deel(p));
  knopBeeld = beelden.knop.f[0]; balk.style.width = '100%';
  const regels = Object.entries(pak.tekst).map(([n, t]) => `<string name="${n}">${t}</string>`).join('');
  teksten['translate.xml'] = alsUrl(xml(`<document><string name="LANG">NL</string></document>`)); teksten['monkeytown_v2.xml'] = alsUrl(xml(`<texts><language code="NL">${regels}</language></texts>`));
  let klaar; globalThis.runOnStartup = f => { klaar = f(runtime); };
  await import(new URL('main.js', location.href).href); await klaar; doe('beforeprojectstart'); await globalThis.mtStart(runtime);
  maat(); addEventListener('resize', maat); doek.addEventListener('pointerdown', raak);
  naarScherm('LO_Menu'); document.getElementById('l').remove(); meld('spel');
  globalThis.motor = { runtime, stap, teken, lagen }; vorige = performance.now(); requestAnimationFrame(lus);
} catch (e) { console.error(e); document.getElementById('l').textContent = 'Het spel kan niet laden. Controleer je internet en probeer het opnieuw.'; document.getElementById('l').className = 'fout'; }
