// Small canvas engine for X-Wall games that were made in Construct.
// It offers the part of the Construct scripting API that the games' own scripts use, so those scripts run here unchanged.
// spel.json (screens, pictures, texts) comes from tools/xwall/maak.py; the events of a game are in its main.js.

// Settings of the app are behind the hash (#geluid=0); messages go to the screen around the frame.
const STIL = new URLSearchParams(location.hash.slice(1)).get('geluid') === '0';
export const meld = wat => { if (parent !== window) parent.postMessage({ xwall: wat }, location.origin); };

const { sin, cos, sqrt, PI, min, max, abs, pow } = Math;
const terug = s => p => { p -= 1; return p * p * ((s + 1) * p + s) + 1; };
const uitTerug = terug(1.70158);
const EASE = {
  linear: p => p, 'in-sine': p => 1 - cos(p * PI / 2), 'out-sine': p => sin(p * PI / 2), 'in-out-sine': p => (1 - cos(p * PI)) / 2,
  'in-back': p => 1 - uitTerug(1 - p), 'out-back': uitTerug, 'in-circular': p => 1 - sqrt(1 - p * p), 'out-circular': p => sqrt(1 - pow(p - 1, 2))
};
const css = c => `rgb(${c.map(k => Math.round(k * 255)).join(',')})`;

class Ding {
  constructor(m, type, laag, r) {
    const T = m.data.typen[type];
    if (!T) throw new Error('object ' + type);
    this.m = m; this.type = type; this.soort = T.k; this.laag = laag; this.T = T;
    this.uid = m.nr++;
    const q = r ?? T.std ?? {};
    this.x = q.x ?? 0; this.y = q.y ?? 0; this.angle = q.g ?? 0;
    this.width = q.w ?? 100; this.height = q.h ?? 100;
    this.ox = q.ox ?? 0.5; this.oy = q.oy ?? 0.5;
    this.colorRgb = q.c ? q.c.slice(0, 3) : [1, 1, 1]; this.opacity = q.c ? q.c[3] : 1;
    this.isVisible = q.v !== 0;
    this.instVars = { ...T.iv, ...q.iv };
    this.anim = T.a?.[q.a] ? q.a : T.a ? Object.keys(T.a)[0] : ''; this.frame = q.f ?? 0;
    this.isDestroyed = false; this.blendMode = 'normal'; this.schuifX = 0; this.schuifY = 0; this.wit = false; this.zElevation = 0;
    if (q.tx !== undefined) {
      this.text = q.tx; this.sizePt = q.pt; this.fontColor = q.fc; this.fontFace = q.ff;
      this.horizontalAlign = q.ha; this.verticalAlign = q.va; this.characterScale = 1;
    }
    this.behaviors = { Tween: { startTween: (wat, naar, sec, ease, o) => m.tween(this, wat, naar, sec, ease, o) } };
  }
  get animationName() { return this.anim; }
  get animationFrame() { return this.frame; }
  set animationFrame(n) { this.frame = max(0, min(Math.floor(n), (this.T.a[this.anim]?.length ?? 1) - 1)); }
  setAnimation(a) { const k = Object.keys(this.T.a).find(q => q.toLowerCase() === a.toLowerCase()); if (k !== undefined) { this.anim = k; this.frame = 0; } }
  getAnimation(a) { return this.T.a[a] ?? null; }
  beeld() { return this.T.a?.[this.anim]?.[this.frame]; }
  setSize(b, h) { this.width = b; this.height = h; }
  schaal(s) { const [, b, h] = this.beeld(); this.width = b * s; this.height = h * s; }
  destroy() { if (this.isDestroyed) return; this.isDestroyed = true; const l = this.laag.lijst, i = l.indexOf(this); if (i >= 0) l.splice(i, 1); }
  moveToTop() { const l = this.laag.lijst, i = l.indexOf(this); if (i >= 0) l.push(l.splice(i, 1)[0]); }
  moveToBottom() { const l = this.laag.lijst, i = l.indexOf(this); if (i >= 0) l.unshift(l.splice(i, 1)[0]); }
  bevat(x, y, rand = 0) {
    const dx = x - this.x, dy = y - this.y, c = cos(-this.angle), s = sin(-this.angle), u = dx * c - dy * s, v = dx * s + dy * c;
    return u >= -this.ox * this.width - rand && u <= (1 - this.ox) * this.width + rand && v >= -this.oy * this.height - rand && v <= (1 - this.oy) * this.height + rand;
  }
  // ---- text: [lineThickness=4][outlineback=#000000]WORDS[/outline][/lineThickness]
  opmaak() {
    const t = String(this.text), rand = /\[outline(?:back)?=(#[0-9a-f]+)\]/i.exec(t), dik = /\[lineThickness=([\d.]+)\]/i.exec(t);
    return { tekst: t.replace(/\[\/?[a-z]+(=[^\]]*)?\]/gi, ''), rand: rand?.[1], dik: +(dik?.[1] ?? 1) };
  }
  zetLetter(c) { c.font = `${this.sizePt * 4 / 3}px "${this.fontFace}", sans-serif`; }
  regels(c, tekst) {
    this.zetLetter(c);
    const uit = [];
    for (const w of tekst.split(/\s+/)) {
      const l = uit.length - 1;
      if (l >= 0 && c.measureText(uit[l] + ' ' + w).width <= this.width) uit[l] += ' ' + w; else uit.push(w);
    }
    return uit;
  }
  get textWidth() { const c = this.m.meet; return max(...this.regels(c, this.opmaak().tekst).map(r => c.measureText(r).width)); }
  get textHeight() { return this.regels(this.m.meet, this.opmaak().tekst).length * this.sizePt * 4 / 3 * 1.19; }

  teken(c) {
    if (!this.isVisible || this.soort === 'Particles' || this.opacity <= 0.003 || abs(this.width) < 0.5 || abs(this.height) < 0.5) return;
    c.save();
    c.globalAlpha *= min(1, this.opacity);
    if (this.blendMode !== 'normal') c.globalCompositeOperation = this.blendMode;
    if (this.zElevation) {                                         // seen from a camera straight above the middle
      const { b, h } = this.m.data, d = h / 2 / Math.tan(PI / 8), z = d / (d - this.zElevation);
      if (this.zElevation >= d - 10) { c.restore(); return; }
      c.translate(b / 2, h / 2); c.scale(z, z); c.translate(-b / 2, -h / 2);
    }
    c.translate(this.x, this.y);
    if (this.angle) c.rotate(this.angle);
    const x = -this.ox * this.width, y = -this.oy * this.height;
    if (this.soort === 'Text') this.schrijf(c, x, y);
    else if (this.soort === 'Spritefont2') this.cijfers(c, x, y);
    else if (this.soort === 'SVGPicture') c.drawImage(this.m.logo, x, y, this.width, this.height);
    else {
      const f = this.beeld(), img = f && this.m.kleur(f[0], this.wit ? null : this.colorRgb);
      if (!img) { c.restore(); return; }
      if (this.soort === 'TiledBg') this.tegels(c, img, f, x, y);
      else if (this.soort === 'NinePatch') this.negen(c, img, x, y);
      else c.drawImage(img, x, y, this.width, this.height);
    }
    c.restore();
  }
  tegels(c, img, f, x, y) {
    const b = f[1], h = f[2], sx = ((this.schuifX % b) + b) % b, sy = ((this.schuifY % h) + h) % h;
    c.beginPath(); c.rect(x, y, this.width, this.height); c.clip();
    if (b < 20 && h < 20) { c.drawImage(img, x, y, this.width, this.height); return; }        // one plain colour
    for (let v = sy ? sy - h : 0; v < this.height; v += h) for (let u = sx ? sx - b : 0; u < this.width; u += b) c.drawImage(img, x + u, y + v, b, h);
  }
  negen(c, img, x, y) {
    const r = 32, B = img.width, H = img.height, sx = [0, r, B - r], sb = [r, B - 2 * r, r], sy = [0, r, H - r], sh = [r, H - 2 * r, r];
    const dx = [0, r, this.width - r], db = [r, this.width - 2 * r, r], dy = [0, r, this.height - r], dh = [r, this.height - 2 * r, r];
    // the picture is half transparent: draw the parts next to each other on a sheet of their own, without seams
    let v = this.vel;
    if (!v || v.width !== this.width * 2 || v.height !== this.height * 2) {
      v = this.vel = document.createElement('canvas'); v.width = this.width * 2; v.height = this.height * 2;
      const q = v.getContext('2d');
      for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) q.drawImage(img, sx[i], sy[j], sb[i], sh[j], dx[i] * 2, dy[j] * 2, db[i] * 2, dh[j] * 2);
    }
    c.drawImage(v, x, y, this.width, this.height);
  }
  schrijf(c, x, y) {
    if (this.text === '' || this.text == null) return;
    const { tekst, rand, dik } = this.opmaak(), rij = this.regels(c, tekst), px = this.sizePt * 4 / 3, lijn = px * 1.19;
    c.textBaseline = 'alphabetic'; c.textAlign = this.horizontalAlign;
    const u = x + { left: 0, center: 0.5, right: 1 }[this.horizontalAlign] * this.width;
    let v = y + px * 0.935 + (this.verticalAlign === 'top' ? 0 : this.verticalAlign === 'center' ? (this.height - rij.length * lijn) / 2 : this.height - rij.length * lijn);
    for (const r of rij) {
      if (rand) { c.strokeStyle = rand; c.lineWidth = dik * 1.5; c.lineJoin = 'round'; c.strokeText(r, u, v); }
      c.fillStyle = css(this.fontColor); c.fillText(r, u, v);
      v += lijn;
    }
  }
  cijfers(c, x, y) {
    const q = this.T.cijfers, img = this.m.kleur(q.f, this.colorRgb), s = this.characterScale;
    const rij = [...String(this.text)].map(t => q.tekens.indexOf(t)).filter(k => k >= 0);
    let u = x + (this.width - rij.reduce((a, k) => a + q.breed[k] * s, 0)) / 2;
    const v = y + (this.height - q.h * s) / 2;
    for (const k of rij) { c.drawImage(img, k * q.b, 0, q.b, q.h, u, v, q.b * s, q.h * s); u += q.breed[k] * s; }
  }
}

export class Motor {
  constructor(data, basis) {
    this.data = data; this.basis = basis; this.nr = 1;
    this.el = document.getElementById('c'); this.c = this.el.getContext('2d');
    this.meet = document.createElement('canvas').getContext('2d');
    this.beelden = {}; this.gekleurd = new Map();
    this.lagen = []; this.tweens = []; this.straks = []; this.luister = { tick: [] }; this.laagLuister = [];
    this.dt = 0; this.tijd = 0; this.globalVars = {}; this.functies = {}; this.veeg = null; this.verderTekenen = [];
    this.layout = { name: '', width: data.b, height: data.h, addEventListener: (n, f) => this.laagLuister.push(f), removeEventListener: (n, f) => { this.laagLuister = this.laagLuister.filter(q => q !== f); }, getLayer: n => this.laag(n) };
    const alle = t => this.lagen.flatMap(l => l.lijst.filter(i => i.type === t));
    const maak = {};
    this.objects = new Proxy(maak, { get: (_, t) => maak[t] ??= {
      getAllInstances: () => alle(t), instances: () => alle(t)[Symbol.iterator](), getFirstInstance: () => alle(t)[0] ?? null, getPickedInstances: () => alle(t),
      createInstance: (laag, x, y) => { const l = this.laag(laag); if (!l) throw new Error('laag ' + laag); const d = new Ding(this, t, l); d.x = x; d.y = y; d.isVisible = true; l.lijst.push(d); return d; }
    } });
    this.storage = {
      getItem: async k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } },
      setItem: async (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* full or blocked */ } }
    };
    this.geluid = new Geluid(basis + 'snd/');
    this.maat(); addEventListener('resize', () => this.maat());
  }
  // ---------------------------------------------------------------- loading
  async laad(fonts) {
    const namen = new Set();
    for (const t of Object.values(this.data.typen)) { for (const a of Object.values(t.a ?? {})) for (const f of a) namen.add(f[0]); if (t.cijfers) namen.add(t.cijfers.f); }
    const haal = src => new Promise((ja, nee) => { const i = new Image(); i.onload = () => ja(i); i.onerror = () => nee(new Error(src)); i.src = src; });
    let klaar = 0; const balk = document.getElementById('balk');
    const tel = p => p.then(r => { klaar++; if (balk) balk.style.width = klaar / (namen.size + fonts.length) * 100 + '%'; return r; });
    await Promise.all([
      ...[...namen].map(n => tel(haal(this.basis + 'img/' + n)).then(i => { this.beelden[n] = i; })),
      ...fonts.map(f => tel(new FontFace(f, `url(${this.basis}${f.toLowerCase()}.woff2)`).load()).then(q => document.fonts.add(q))),
      haal(this.basis + 'xwall.svg').then(i => { this.logo = i; })
    ]);
  }
  /** Picture multiplied with a colour; null = all white. */
  kleur(naam, k) {
    const img = this.beelden[naam];
    if (k && k[0] > 0.995 && k[1] > 0.995 && k[2] > 0.995) return img;
    const sleutel = naam + (k ? k.map(q => Math.round(q * 255)).join() : 'wit');
    let v = this.gekleurd.get(sleutel);
    if (!v) {
      if (this.gekleurd.size > 150) this.gekleurd.delete(this.gekleurd.keys().next().value);
      v = document.createElement('canvas'); v.width = img.naturalWidth; v.height = img.naturalHeight;
      const c = v.getContext('2d');
      c.drawImage(img, 0, 0);
      c.globalCompositeOperation = k ? 'multiply' : 'source-in';
      c.fillStyle = k ? css(k) : '#fff'; c.fillRect(0, 0, v.width, v.height);
      if (k) { c.globalCompositeOperation = 'destination-in'; c.drawImage(img, 0, 0); }
      this.gekleurd.set(sleutel, v);
    }
    return v;
  }
  // ---------------------------------------------------------------- screens
  laag(n) { return this.lagen.find(l => l.name === n); }
  /** An extra layer straight above another one. */
  nieuweLaag(naam, boven, masker = false) { const l = { name: naam, lijst: [], masker }; this.lagen.splice(this.lagen.findIndex(q => q.name === boven) + 1, 0, l); return l; }
  goToLayout(naam) {
    const oud = this.laagLuister; this.laagLuister = [];
    oud.forEach(f => f());
    this.tweens = []; this.straks = this.straks.filter(s => s.blijft); this.verderTekenen = []; this.knop = null;
    this.layout.name = naam;
    this.lagen = this.data.schermen[naam].map(l => { const q = { name: l.n, lijst: [] }; q.lijst = l.i.map(r => new Ding(this, r.t, q, r)); return q; });
    const T = this.data.tekst;
    for (const l of this.lagen) for (const t of l.lijst) if (t.soort === 'Text' && t.instVars.types in T) this.vertaal(t);
    this.naScherm?.(naam);
  }
  vertaal(t) {
    t.text = this.data.tekst[t.instVars.types] ?? t.text;
    this.passend(t, !this.eenRegel && t.height >= t.sizePt * 3.3 ? 2 : 1);
    if (t.instVars.sf_outline > 0) t.text = `[lineThickness=${t.instVars.sf_outline}][outlineback=#000000]${t.text}[/outline][/lineThickness]`;
  }
  /** Makes the letters smaller until the text fits its box in at most this many lines. */
  passend(t, regels) {
    t.basisMaat ??= t.sizePt;
    const c = this.meet, breed = t.width - (t.instVars.sf_outline || 0) * 2 - 4, woorden = String(t.text).split(/\s+/);
    for (t.sizePt = t.basisMaat; t.sizePt > 8; t.sizePt -= 0.5) {
      t.zetLetter(c);
      let n = 1, r = '', past = true;
      for (const w of woorden) {
        const p = r ? r + ' ' + w : w;
        if (c.measureText(p).width <= breed) { r = p; continue; }
        if (!r || c.measureText(w).width > breed) { past = false; break; }
        n++; r = w;
      }
      if (past && n <= regels && n * t.sizePt * 1.6 <= t.height) return;
    }
  }
  // ---------------------------------------------------------------- Construct API
  addEventListener(n, f) { (this.luister[n] ??= []).push(f); }
  removeEventListener(n, f) { this.luister[n] = (this.luister[n] ?? []).filter(q => q !== f); }
  callFunction(naam, ...p) { const f = this.functies[naam]; if (!f) throw new Error('functie ' + naam); return f(...p); }
  /** Promise after this much game time; it never resolves once the screen has gone (unless blijft). */
  wacht(sec, blijft = false) { return new Promise(doe => this.straks.push({ t: sec, doe, blijft })); }
  /** Like Construct, a tween adds its change to the value, so two tweens on one property work together. */
  tween(i, wat, naar, sec, ease = 'linear', o = {}) {
    const t = { i, t: 0, sec: max(0.001, sec), ease: EASE[ease] ?? EASE.linear, lus: o.loop, pp: o.pingPong, weg: o.destroyOnComplete, vorig: 0 };
    if (wat === 'value') { t.van = o.startValue ?? 0; t.naar = naar; t.value = t.van; }
    else {
      const velden = { size: ['width', 'height'], position: ['x', 'y'] }[wat] ?? [wat], doel = Array.isArray(naar) ? naar : [naar];
      if (wat === 'scale') { const [, b, h] = i.beeld() ?? [0, i.T.b ?? i.width, i.T.h ?? i.height]; velden.splice(0, 1, 'width', 'height'); doel.splice(0, 1, b * naar, h * naar); }
      t.velden = velden.map((v, k) => [v, doel[k] - i[v]]);
    }
    t.finished = new Promise(ja => { t.klaar = ja; });
    t.stop = () => { this.tweens = this.tweens.filter(q => q !== t); };
    this.tweens.push(t);
    return t;
  }
  tickTweens(dt) {
    for (const t of [...this.tweens]) {
      if (t.i.isDestroyed) { t.stop(); continue; }
      t.t += dt;
      const heel = t.t / t.sec, rondes = t.pp ? 2 : 1, uit = !t.lus && heel >= rondes;
      let p = uit ? (t.pp ? 0 : 1) : heel % rondes;
      if (p > 1) p = 2 - p;
      const w = t.ease(p);
      if (t.velden) { for (const [v, d] of t.velden) t.i[v] += d * (w - t.vorig); t.vorig = w; }
      else t.value = t.van + (t.naar - t.van) * w;
      if (uit) { t.stop(); if (t.weg) t.i.destroy(); t.klaar(); }
    }
  }
  // ---------------------------------------------------------------- picture and touch
  maat() {
    const { b, h } = this.data, B = innerWidth, H = innerHeight, d = min(2, devicePixelRatio || 1);
    this.s = min(B / b, H / h); this.links = (B - b * this.s) / 2; this.boven = (H - h * this.s) / 2;
    const w = min(1920, Math.round(b * this.s * d)); this.el.width = max(1, w); this.el.height = max(1, Math.round(w * h / b)); this.k = this.el.width / b;
    Object.assign(this.el.style, { left: this.links + 'px', top: this.boven + 'px', width: b * this.s + 'px', height: h * this.s + 'px' });
    this.bijMaat?.();
  }
  plek(e) { return [(e.clientX - this.links) / this.s, (e.clientY - this.boven) / this.s]; }
  teken() {
    const c = this.c, { b, h } = this.data;
    c.setTransform(this.k, 0, 0, this.k, 0, 0); c.globalAlpha = 1;
    if (this.veeg?.zoom) { const z = this.veeg.zoom; c.translate(b / 2, h / 2); c.scale(z, z); c.translate(-b / 2, -h / 2); }
    for (const l of this.lagen) { if (l.masker) this.tekenMasker(l); else for (const i of l.lijst) i.teken(c); }
    for (const f of this.verderTekenen) f(c);
    c.setTransform(this.k, 0, 0, this.k, 0, 0);
    this.veeg?.teken(c);
  }
  /** Layer with a mask: what lies under the mask is rubbed out (a mole behind the edge of its hole). */
  tekenMasker(l) {
    const m = l.lijst.find(i => i.type === 'sMask');
    if (!m || l.lijst.length < 2) return;
    const v = this.kladje ??= document.createElement('canvas'), k = this.k, B = 220, H = 330, x = m.x - B / 2, y = m.y - 230;
    if (v.width !== Math.ceil(B * k)) { v.width = Math.ceil(B * k); v.height = Math.ceil(H * k); }
    const c = v.getContext('2d');
    c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, v.width, v.height); c.setTransform(k, 0, 0, k, -x * k, -y * k);
    for (const i of l.lijst) if (i !== m) i.teken(c);
    c.globalCompositeOperation = 'destination-out'; m.teken(c); c.globalCompositeOperation = 'source-over';
    this.c.drawImage(v, x, y, v.width / k, v.height / k);
  }
  /** Small round button with an arrow back to the title screen; on top of the game. */
  terugknop(x, y, r, doe) {
    this.knop = { x, y, r, doe };
    this.verderTekenen.push(c => {
      c.save(); c.translate(x, y); c.scale(r / 20, r / 20);
      c.fillStyle = 'rgba(20,20,20,.55)'; c.beginPath(); c.arc(0, 0, 20, 0, 7); c.fill();
      c.strokeStyle = '#fff'; c.lineWidth = 3.6; c.lineCap = c.lineJoin = 'round';
      c.beginPath(); c.moveTo(9, 0); c.lineTo(-9, 0); c.moveTo(-2, -7); c.lineTo(-9, 0); c.lineTo(-2, 7); c.stroke();
      c.restore();
    });
  }
  tik(x, y) {
    const k = this.knop;
    if (k && Math.hypot(x - k.x, y - k.y) < max(k.r * 1.25, 24 / this.s)) { this.knop = null; k.doe(); return; }
    this.raak?.(x, y);
  }
  start() {
    let v = performance.now();
    const lus = n => { const dt = min(0.1, max(0, (n - v) / 1000)); v = n; this.stap(dt); this.teken(); requestAnimationFrame(lus); };
    requestAnimationFrame(lus);
    this.el.addEventListener('pointerdown', e => { e.preventDefault(); this.geluid.wek(); if (!this.veeg?.dicht) this.tik(...this.plek(e)); });
    this.el.addEventListener('pointerup', () => this.geluid.wek());                      // Safari only allows sound from here
    addEventListener('contextmenu', e => e.preventDefault());
    document.addEventListener('visibilitychange', () => this.geluid.pauze(document.hidden));
  }
  stap(dt) {
    this.dt = dt; this.tijd += dt;
    for (const s of this.straks) s.t -= dt;
    const nu = this.straks.filter(s => s.t <= 0); this.straks = this.straks.filter(s => s.t > 0);
    nu.forEach(s => s.doe());
    this.tickTweens(dt);
    for (const f of [...this.luister.tick]) if (this.luister.tick.includes(f)) f();
    this.veeg?.stap(dt);
  }
}

class Geluid {
  constructor(basis) { this.basis = basis; this.buf = {}; this.spelend = {}; this.ac = null; this.wil = {}; this.vooraf = []; }
  wek() {
    if (STIL) return;
    if (!this.ac) { this.ac = new (window.AudioContext || window.webkitAudioContext)(); this.klaarzetten(this.vooraf); for (const [tag, w] of Object.entries(this.wil)) void this.muziek(tag, ...w); }
    if (this.ac.state !== 'running') void this.ac.resume();
  }
  pauze(uit) { if (this.ac) void (uit ? this.ac.suspend() : this.ac.resume()); }
  haal(n) {
    return this.buf[n] ??= fetch(`${this.basis}${n}.mp3`).then(r => { if (!r.ok) throw new Error(n); return r.arrayBuffer(); })
      .then(b => new Promise((ja, nee) => this.ac.decodeAudioData(b, ja, nee))).catch(e => { delete this.buf[n]; throw e; });
  }
  bron(b, db) { const s = this.ac.createBufferSource(), g = this.ac.createGain(); s.buffer = b; g.gain.value = 10 ** (db / 20); s.connect(g).connect(this.ac.destination); return { s, g }; }
  /** Load ahead, so the first hit is not late. */
  klaarzetten(namen) { if (this.ac) for (const n of namen) this.haal(n).catch(() => {}); }
  async speel(n, db = 0) {
    if (!this.ac) return;
    const t = this.ac.currentTime;
    try { const b = await this.haal(n); if (this.ac.currentTime - t < 0.4) this.bron(b, db).s.start(); } catch { /* no sound */ }
  }
  /** Looping music; lengte = exact length of one round in seconds. namen may be several layers that start together. */
  async muziek(tag, namen, dbs, lengte) {
    this.stop(tag); this.wil[tag] = [namen, dbs, lengte];
    if (!this.ac) return;
    const wens = this.wil[tag];
    try {
      const bs = await Promise.all(namen.map(n => this.haal(n)));
      if (this.wil[tag] !== wens) return;
      const t = this.ac.currentTime + 0.05;
      this.spelend[tag] = bs.map((b, i) => {
        const q = this.bron(b, dbs[i]);
        // an mp3 can have a little silence in front: skip it in the loop
        const voor = lengte && b.duration > lengte + 0.02 ? min(0.05, b.duration - lengte) : 0;
        q.s.loop = true; if (lengte) { q.s.loopStart = voor; q.s.loopEnd = min(b.duration, voor + lengte); }
        q.s.start(t, voor); return q;
      });
    } catch { /* no music */ }
  }
  volume(tag, i, db, sec) { const q = this.spelend[tag]?.[i]; if (q) { const g = q.g.gain, t = this.ac.currentTime; g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(10 ** (db / 20), t + sec); } else if (this.wil[tag]) this.wil[tag][1][i] = db; }
  tempo(tag, r) { for (const q of this.spelend[tag] ?? []) q.s.playbackRate.value = r; }
  stop(tag) { for (const q of this.spelend[tag] ?? []) try { q.s.stop(); } catch { /* already */ } delete this.spelend[tag]; delete this.wil[tag]; }
}
