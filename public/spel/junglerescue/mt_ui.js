// Monkey Town - klein tekenlaagje boven op de gewone Construct-objecten (mt-sprites, mtPanel en mtText).
import { ATLAS } from "./mt_atlas.js";
import { COL } from "./mt_config.js";

const rgb = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255);
export const rnd = (a, b) => a + Math.random() * (b - a);
export const pick = a => a[Math.floor(Math.random() * a.length)];
export const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const EASE = {
	lin: t => t, out: t => 1 - (1 - t) ** 3, in: t => t ** 3, io: t => t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2,
	back: t => 1 + 2.4 * (t - 1) ** 3 + 1.4 * (t - 1) ** 2, inback: t => 2.4 * t ** 3 - 1.4 * t ** 2,
	elastic: t => t <= 0 ? 0 : t >= 1 ? 1 : 2 ** (-9 * t) * Math.sin((t * 9 - 0.75) * 2.0944) + 1,
	bounce: t => { const n = 7.5625, d = 2.75; if (t < 1 / d) return n * t * t; if (t < 2 / d) return n * (t -= 1.5 / d) * t + 0.75; if (t < 2.5 / d) return n * (t -= 2.25 / d) * t + 0.9375; return n * (t -= 2.625 / d) * t + 0.984375; }
};

export class Node {
	constructor(ui, parent, layer, x = 0, y = 0) {
		this.ui = ui; this.parent = parent; this.layer = layer || (parent && parent.layer) || "Play";
		this.x = x; this.y = y; this.s = 1; this.sx = 1; this.sy = 1; this.a = 0; this.o = 1; this.visible = true;
		this.children = []; this.inst = null; this.dead = false; this.c = {}; this.frame = 0; this.fps = 0; this.ft = 0;
		if (parent) parent.children.push(this);
	}
	group(x = 0, y = 0, layer) { return new Node(this.ui, this, layer, x, y); }
	// Tekening uit de atlas; k = schaal ten opzichte van het originele plaatje.
	img(name, x = 0, y = 0, k = 1, layer) {
		const m = ATLAS[name]; if (!m) throw new Error("Tekening ontbreekt: " + name);
		const n = new Node(this.ui, this, layer, x, y); n.kind = "sprite"; n.name = name; n.m = m; n.k = k; n.fps = m.fps || 0; if (m.t.startsWith("mtGray")) n.gray = false;
		n.inst = this.ui.make(m.t, n.layer); return n;
	}
	// Zelfde, maar passend gemaakt in een vak van size pixels.
	fit(name, x, y, size, layer, frame = 0) { const f = ATLAS[name].f[frame], n = this.img(name, x, y, size / Math.max(f[0], f[1]), layer); if (n.m.foot) n.y += f[1] * n.k / 2; n.frame = frame; return n; }
	tall(name, x, y, h, layer) { return this.img(name, x, y, h / ATLAS[name].f[0][1], layer); }
	panel(x, y, w, h, color, layer) { const n = new Node(this.ui, this, layer, x, y); n.kind = "panel"; n.w = w; n.h = h; n.color = color; n.inst = this.ui.make(Math.min(w, h) < 94 ? "mtPill" : "mtPanel", n.layer); return n; }
	rect(x, y, w, h, color, layer) { const n = this.img("white", x, y, 1, layer); n.sx = w / 16; n.sy = h / 16; n.color = color; return n; }
	text(str, x, y, w, h, size, color = COL.ink, align = "center", layer) {
		const n = new Node(this.ui, this, layer, x, y); n.kind = "text"; n.w = w; n.h = h; n.max = size; n.color = color; n.align = align; n.inst = this.ui.make("mtText", n.layer); n.set(str); return n;
	}
	// Tekst met een dikke rand (de tekst een paar keer iets verschoven eronder).
	label(str, x, y, w, h, size, color = COL.white, edge = COL.ink, line = 6, layer) {
		const g = this.group(x, y, layer), d = line; g.parts = [];
		for (const [a, b] of [[-d, 0], [d, 0], [0, -d], [0, d], [-d * .7, -d * .7], [d * .7, -d * .7], [-d * .7, d * .7], [d * .7, d * .7], [0, d * 1.7]]) g.parts.push(g.text(str, a, b, w, h, size, edge));
		g.parts.push(g.text(str, 0, 0, w, h, size, color)); g.set = s => { for (const p of g.parts) p.set(s); return g; }; return g;
	}
	set(str) {
		str = String(str); if (this.str === str) return this; this.str = str; const i = this.inst;
		i.fontFace = this.ui.font(); i.fontColor = rgb(this.color); i.horizontalAlign = this.align; i.verticalAlign = "center"; if (this.ui.rtl) i.textDirection = "rtl";
		i.width = this.w; i.height = Math.max(this.h, 8); i.text = str; const key = this.w + "|" + this.h + "|" + this.max + "|" + str; let size = this.ui.fitCache.get(key);
		if (size === undefined) {
			size = this.max; const longest = str.split(/\s+/).reduce((a, b) => b.length > a.length ? b : a, "");
			for (let t = 0; t < 60 && size > 8; t++) {
				i.sizePt = size; i.text = longest; const lw = i.textWidth; i.text = str; const lines = Math.max(1, Math.round(i.textHeight / (size * 4 / 3 * 1.2)));
				if (lw <= this.w && i.textWidth <= this.w + 1 && i.textHeight <= this.h * (lines > 1 ? 1.04 : 1.25)) break; size *= 0.94;
			}
			size = Math.floor(size * 2) / 2; this.ui.fitCache.set(key, size);
		}
		this.size = size; this.c = {}; return this;
	}
	toLayer(name) { this.layer = name; if (this.inst) { const l = this.ui.rt.layout.getLayer(name); if (l) { this.inst.moveToLayer(l); this.inst.moveToTop(); } } for (const c of this.children) c.toLayer(name); return this; }
	get width() { return this.m.f[this.frame % this.m.f.length][0] * this.k; }
	get height() { return this.m.f[this.frame % this.m.f.length][1] * this.k; }
	destroy() {
		if (this.dead) return; this.dead = true; for (const c of this.children.slice()) c.destroy();
		if (this.inst) { this.inst.destroy(); this.inst = null; }
		if (this.parent) { const k = this.parent.children.indexOf(this); if (k >= 0) this.parent.children.splice(k, 1); }
	}
	update(px, py, psx, psy, pa, po, pv, dt) {
		const cos = Math.cos(pa), sin = Math.sin(pa), lx = this.x * psx, ly = this.y * psy;
		const x = px + lx * cos - ly * sin, y = py + lx * sin + ly * cos, sx = psx * this.s * this.sx, sy = psy * this.s * this.sy, a = pa + (psx < 0 ? -this.a : this.a), o = po * this.o, v = pv && this.visible && o > 0.004 && Math.abs(sx) > 0.001;
		this.wx = x; this.wy = y; this.ws = Math.abs(sx); const i = this.inst;
		if (i) {
			const c = this.c; if (c.v !== v) { i.isVisible = v; c.v = v; }
			if (v) {
				let w, h;
				if (this.kind === "sprite") {
					const n = this.m.f.length;
					if (this.fps && n > 1) { this.ft += dt * this.fps; if (this.ft >= 1) { this.frame = (this.frame + Math.floor(this.ft)) % n; this.ft %= 1; } }
					if (c.name !== this.name) { this.m = ATLAS[this.name]; i.setAnimation(this.name); c.name = this.name; c.frame = -1; }
					const f = this.frame % this.m.f.length; if (c.frame !== f) { i.animationFrame = f; c.frame = f; c.w = c.h = null; }
					w = this.m.f[f][0] * this.k * sx; h = this.m.f[f][1] * this.k * sy;
					if (this.gray !== undefined && c.gray !== this.gray) { i.effects[0].isActive = this.gray; c.gray = this.gray; }
				} else { w = this.w * sx; h = this.h * sy; }
				let yy = y;
				if (this.kind === "text") {
					const pt = Math.max(1, Math.round(this.size * Math.abs(sy) * 2) / 2); if (c.pt !== pt) { i.sizePt = pt; c.pt = pt; }
					w = Math.max(1, Math.abs(w) * 1.03 + 4); h = Math.max(1, Math.abs(h) + pt); yy = y + this.size * Math.abs(sy) * this.ui.dy();
				}
				if (c.w !== w) { i.width = w; c.w = w; } if (c.h !== h) { i.height = h; c.h = h; }
				if (c.x !== x || c.y !== yy) { i.x = x; i.y = yy; c.x = x; c.y = yy; }
				if (c.a !== a) { i.angle = a; c.a = a; } if (c.o !== o) { i.opacity = o; c.o = o; }
				if (this.color && c.color !== this.color) { if (this.kind === "text") i.fontColor = rgb(this.color); else i.colorRgb = rgb(this.color); c.color = this.color; }
			}
		}
		for (let k = 0; k < this.children.length; k++) this.children[k].update(x, y, sx, sy, a, o, v || !i && pv && this.visible, dt);
	}
}

export class UI {
	constructor(runtime, tr) {
		this.rt = runtime; this.tr = tr; this.time = 0; this.tweens = []; this.timers = []; this.parts = []; this.fitCache = new Map(); this.lang = tr.lang; this.rtl = tr.lang === "AR"; this.root = new Node(this, null, "Play");
	}
	make(type, layer) { return this.rt.objects[type].createInstance(layer, -4000, -4000); }
	font() { if (this.rtl) return "Tajawal-ExtraBold"; return ["RU", "BG", "RO", "TR", "TK", "PL", "LT", "HU"].includes(this.lang) ? "Rubik-Black" : "LuckiestGuy"; }
	dy() { return this.font() === "LuckiestGuy" ? 0.2 : 0; }
	t(key, vars) { let s = this.tr.text(key); if (vars) for (const k in vars) s = s.split("{" + k + "}").join(vars[k]); return s; }
	tween(n, to, dur, ease = "out", delay = 0, done = null) { const t = { n, to, dur, ease: EASE[ease], t: -delay, from: null, done }; this.tweens.push(t); return t; }
	// Korte uitslag die altijd precies terugkeert.
	bump(n, prop, amount, dur, times = 1) { this.tweens = this.tweens.filter(t => !(t.bump && t.n === n && t.prop === prop && (t.n[prop] = t.base, true))); this.tweens.push({ n, prop, amount, dur, t: 0, bump: true, times, base: n[prop] }); }
	stop(n) { this.tweens = this.tweens.filter(t => t.n !== n || t.bump && (t.n[t.prop] = t.base, false)); }
	after(sec, fn, owner = null) { const t = { at: this.time + sec, fn, owner }; this.timers.push(t); return t; }
	// Deeltje: vliegt, draait en verdwijnt vanzelf.
	part(name, x, y, o = {}) {
		if (this.parts.length > 240) return null;
		const n = this.root.img(name, x, y, 1, o.layer || "Fx"); n.fps = 0; n.frame = o.frame ?? Math.floor(Math.random() * n.m.f.length); if (o.color) n.color = o.color; n.a = o.a ?? rnd(0, 6.28); n.s = o.s0 ?? 1; n.o = o.o ?? 1;
		this.parts.push({ n, vx: 0, vy: 0, g: 0, drag: 0, vr: 0, life: 1, s0: 1, s1: 0, o0: n.o, o1: n.o, t: 0, ...o }); return n;
	}
	tick(dt) {
		this.time += dt;
		for (const t of this.timers.filter(t => t.at <= this.time)) { this.timers.splice(this.timers.indexOf(t), 1); if (!t.owner || !t.owner.dead) t.fn(); if (this.closed) return; }
		for (const t of this.tweens.slice()) {
			if (t.n.dead) { t.end = true; continue; } if (t.end) continue; t.t += dt; if (t.t < 0) continue; const k = Math.min(1, t.t / t.dur);
			if (t.bump) t.n[t.prop] = t.base + (k >= 1 ? 0 : t.amount * Math.sin(k * Math.PI * t.times) * (t.times > 1 ? 1 - k : 1));
			else { if (!t.from) { t.from = {}; for (const p in t.to) t.from[p] = t.n[p]; } const e = t.ease(k); for (const p in t.to) t.n[p] = t.from[p] + (t.to[p] - t.from[p]) * e; }
			if (k >= 1) { t.end = true; if (t.done) t.done(); if (this.closed) return; }
		}
		this.tweens = this.tweens.filter(t => !t.end);
		for (const p of this.parts) {
			p.t += dt; const k = p.t / p.life; if (k >= 1) { p.n.destroy(); p.end = true; continue; } if (p.t < 0) continue;
			const d = Math.exp(-p.drag * dt); p.vx *= d; p.vy = p.vy * d + p.g * dt; p.n.x += p.vx * dt; p.n.y += p.vy * dt; p.n.a += p.vr * dt; p.n.s = p.s0 + (p.s1 - p.s0) * k; p.n.o = p.o0 + (p.o1 - p.o0) * k;
		}
		this.parts = this.parts.filter(p => !p.end);
		if (!this.closed) this.root.update(0, 0, 1, 1, 0, 1, true, dt);
	}
	close() { this.closed = true; this.tweens = []; this.timers = []; this.parts = []; }
}
