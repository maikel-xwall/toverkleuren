// Candy Catch Chaos - raak iets lekkers, dan vliegt het in de mond van Oehlie. Alles is goed.
import { Oehlie, rnd, pick, clamp, CONFIG, COL } from "./mt_show.js";
import { title, throwBall } from "./mt_title.js";

const FOOD = ["banana", "melon", "apple", "kiwi", "carrot", "lemon", "cucumber", "broccoli", "tomato", "berries", "lolly", "candy2", "donut", "cake", "candy", "lolly2", "bear"];
const ASK = ["apple", "banana", "carrot", "lemon", "tomato", "lolly", "donut", "cake"];		// hier kan Oehlie om vragen (4 - 6 jaar)
const RULES = { small: { on: 9, size: 240, fall: [78, 112], every: .55, plate: 10, ask: 0 }, big: { on: 13, size: 200, fall: [120, 185], every: .32, plate: 14, ask: 13 } };
const GIANT = { first: 24, every: 30, hits: { small: 7, big: 11 }, slices: 4 };		// reuzenmeloen

// Kleur van de kruimels per hapje.
const CRUMB = { banana: "#fccc30", melon: "#3c9228", apple: "#dd291d", kiwi: "#95b813", carrot: "#fa7610", lemon: "#f9ca1a", cucumber: "#77d528", broccoli: "#3d9a28", tomato: "#e2351f", berries: "#443aa0", lolly: "#eb533d", candy2: "#4db935", donut: "#f7708c", cake: "#ef9e3e", candy: "#f33c86", lolly2: "#f74615", bear: "#f33064", slice: "#fe4d58" };

// De mond van Oehlie: happen, bolle wangen, kauwen en slikken. Werkt op elk hoofd (spel en uitleg).
class Mouth {
	// parent, x, y, k = plek en schaal van het hoofd; low = laag van het hoofd, high = laag van het eten.
	constructor(show, parent, x, y, k, low, high) {
		this.s = show; this.ui = show.ui; this.k = k; this.high = high; this.meals = []; this.open = 0; this.vo = 0; this.face = 1; this.chew = 0; this.jaw = 0; this.puff = 0; this.full = 0; this.t = 0; this.look = 0;
		const h = this.h = parent.group(x, y, low); this.jw = h.img("o_jaw", 0, 0, k, low); this.top = h.img("o_top", 0, 0, k, low); this.ch = [-1, 1].map(d => { const c = h.img("o_cheek", d * 59 * k, -37 * k, k * .43, low); c.sx = -d * 1; c.s = 0; return c; });
		this.back = h.img("o_open", 0, 0, k, low); this.lip = h.img("o_lip", 0, 0, k, high); this.back.visible = this.lip.visible = false;
	}
	// Punt in de mond (px vanaf de nek in de tekening) naar het scherm.
	at(dir, px, py) { const K = this.k * this.h.ws * this.back.s, a = this.wa + this.back.a, x = px * dir * K, y = py * K; return [this.h.wx + x * Math.cos(a) - y * Math.sin(a), this.h.wy + x * Math.sin(a) + y * Math.cos(a)]; }
	get wa() { return this.h.parent.a || 0; }
	put(m, x, y, s) { const p = m.n.parent, q = p.ws || 1; m.n.x = (x - p.wx) / q; m.n.y = (y - p.wy) / q; m.n.s = s / (q * m.n.k * Math.max(...m.n.m.f[0])); }
	// Geef een hapje; done(x, y) komt op het moment van de hap.
	feed(n, done) {
		const last = this.meals.length ? this.meals.at(-1).left : -1; this.ui.stop(n); n.toLayer(this.high); const size = Math.max(...n.m.f[0]) * n.k * n.ws;
		const m = { n, done, x: n.wx, y: n.wy, size, dir: n.wx < this.h.wx ? -1 : 1, dur: clamp(last + .15, .5, .85), t: 0, spin: rnd(4, 6.5) * (n.wx < this.h.wx ? 1 : -1), a: n.a, col: CRUMB[n.food || (n.slice ? "slice" : "apple")] }; m.left = m.dur; this.meals.push(m); return m;
	}
	crumbs(x, y, col, n, v = 1) { for (let i = 0; i < n; i++) this.ui.part(i % 3 ? "dot" : "spark", x + rnd(-24, 24), y + rnd(-10, 14), { vx: rnd(-330, 330) * v, vy: rnd(-420, -60) * v, g: 1250, life: rnd(.45, .75), s0: rnd(.14, .3), s1: .05, color: i % 4 === 3 ? "#fff3d6" : col }); }
	tick(dt, tilt = 0) {
		this.t += dt; const U = 1 - Math.exp(-dt * 16), first = this.meals[0], want = first && (first.left < .4 || first.in) ? 1 : 0; if (want && this.open < .15) this.face = first.dir;
		// Mond open met een veertje: hij schiet even door.
		this.vo += ((want - this.open) * 420 - this.vo * 24) * dt; this.open += this.vo * dt; if (!want && this.open < .3) { this.open = 0; this.vo = 0; }
		const op = this.open > .02, b = this.back, l = this.lip; b.visible = l.visible = op; this.jw.visible = this.top.visible = !op; for (const c of this.ch) c.visible = !op;
		if (op) {
			if (first && first.dir !== this.face) this.face = first.dir; let to = 0; if (first) { const dx = Math.abs(first.n.wx - this.h.wx) + 60, dy = first.n.wy - this.h.wy + 70; to = clamp(Math.atan2(dy, dx) + .5, -.42, .5); }
			this.look += (to - this.look) * U; const g = .82 + this.open * .53; for (const n of [b, l]) { n.sx = this.face; n.a = this.look * this.face; n.s = g; }
		} else this.look = 0;
		// Hapjes: in een boog erheen, dan achter de lippen naar binnen.
		for (const m of this.meals.slice()) {
			if (m.n.dead) { this.meals.splice(this.meals.indexOf(m), 1); continue; } m.t += dt; m.left = m.dur - m.t; const bite = Math.min(m.size, 112 * this.k * this.h.ws);
			if (!m.in) {
				const u = clamp(m.t / m.dur, 0, 1), [tx, ty] = this.at(m.dir, 74, -22), e = u * u * (3 - 2 * u), cx = tx + m.dir * 250 * this.k, cy = Math.min(ty, (m.y + ty) / 2) - 130 * this.k, q = (p0, c, p1) => (1 - e) ** 2 * p0 + 2 * e * (1 - e) * c + e * e * p1, pop = u < .18 ? 1 + Math.sin(u / .18 * Math.PI) * .22 : 1;
				this.put(m, q(m.x, cx, tx), q(m.y, cy, ty), (m.size + (bite - m.size) * u ** 1.6) * pop); m.n.a = m.a + m.spin * u * (1 - u * .35);
				if (u >= 1) { m.in = true; m.t = 0; l.toLayer(this.high); for (const o of this.meals) if (o !== m && !o.in) o.n.toLayer(this.high); }
			} else {
				const u = clamp(m.t / .15, 0, 1), [ax, ay] = this.at(m.dir, 74, -22), [bx, by] = this.at(m.dir, 52, 4); this.put(m, ax + (bx - ax) * u, ay + (by - ay) * u, bite * (1 - .3 * u)); m.n.a += dt * 3 * m.dir;
				if (u >= 1) { this.meals.splice(this.meals.indexOf(m), 1); m.n.gone = true; m.n.destroy(); const K = this.k * this.h.ws; this.bite(m, this.h.wx + m.dir * 24 * K, this.h.wy - 10 * K); }
			}
		}
		// Kauwen: kaak op en neer, wangen bol, kruimels vliegen eruit.
		if (!op && this.chew > 0) {
			const c0 = this.chew; this.chew -= dt; const w = this.t * 19, j = (1 + Math.cos(w)) / 2; this.jaw += ((j * .62 + .38) - this.jaw) * (1 - Math.exp(-dt * 40)); this.puff += (1 - this.puff) * U; this.side = Math.sin(w * .5);
			if (Math.floor(c0 / .33) !== Math.floor(this.chew / .33) && this.chew > .1) { this.crumbs(this.h.wx, this.h.wy - 4 * this.k * this.h.ws, this.col, 4, .75); this.s.snd("chomp", -13); }
			if (this.chew <= 0) this.gulp();
		} else if (!op) { this.jaw += (0 - this.jaw) * (1 - Math.exp(-dt * 9)); this.puff += (0 - this.puff) * U; this.side = (this.side || 0) * .85; this.full = Math.max(0, this.full - dt * 2); }
		const d = this.jaw * 26 * this.k, sd = this.side || 0; this.jw.y = -d; this.jw.x = sd * 3.5 * this.k * this.puff; this.top.sx = 1 + this.puff * .035; this.h.a = op ? 0 : tilt + sd * .035 * this.puff;
		this.ch.forEach((c, i) => { c.s = this.puff * (.92 + this.full * .13 + (i ? 1 : -1) * sd * .13); });
	}
	bite(m, x, y) { this.open = 0; this.vo = 0; this.jaw = 1; this.puff = .6; this.t = 0; this.chew = 1.15; this.full = Math.min(3, this.full + 1); this.col = m.col; this.crumbs(x, y, m.col, 11); this.ui.part("ring", x, y, { s0: .25, s1: .95, o0: .8, o1: 0, life: .3, color: "#ffffff", a: 0 }); this.ui.bump(this.h, "s", .1, .2); m.done(x, y); }
	gulp() { this.jaw = .9; this.ui.bump(this.h, "sy", -.1, .3); this.ui.bump(this.h, "sx", .06, .3); this.s.snd("plop", -9); if (this.onGulp) this.onGulp(); }
}

export const GAME = {
	id: "candy", icon: "i_donut",
	title: (s, v) => title(s, v, { items: ["i_apple", "i_donut", "i_banana", "i_lolly", "i_melon", "i_cake"], back: GAME.decor }),
	decor(s) { for (const [n, x, y, h, m] of [["d_tree1", 90, 850, 560, 1], ["d_tree2", 1800, 850, 580, -1], ["d_tree3", 330, 800, 330, 1], ["d_tree3", 1560, 800, 320, -1]]) { const p = s.root.tall(n, x, y, h, "Bg"); p.sx = m; } for (const [n, x, h] of [["d_bush1", 30, 300], ["d_bush2", 1890, 320]]) s.root.tall(n, x, 1150, h, "Back"); },
	demo(s, g) {
		const b = g.fit("i_apple", 0, -150, 210, "Front"), h = g.group(215, 215), m = new Mouth(s, h, 0, 0, .95, "Play", "Front"); b.food = "apple"; b.s = 0; h.s = 0; s.ui.tween(h, { s: 1 }, .3, "back"); s.ui.tween(b, { s: 1 }, .3, "back");
		let on = true; const go = () => { if (!on || h.dead) return; m.tick(1 / 60); m.tick(1 / 60); s.ui.after(1 / 30, go); }; go();
		throwBall(s, g, 0, -150, () => m.feed(b, () => s.snd("chomp"))); s.ui.after(2.45, () => { s.ui.tween(h, { s: 0 }, .14, "in", 0, () => { on = false; h.destroy(); if (!b.dead) b.destroy(); }); });
	},
	party(s) { const drop = () => { const n = s.ui.part("i_" + pick(FOOD), rnd(80, 1840), -120, { layer: "Back", vy: rnd(260, 420), vr: rnd(-2, 2), life: 4.2, s0: rnd(.4, .7), s1: .6 }); s.ui.after(.4, drop); }; drop(); }
};

export class Play {
	constructor(show) { this.s = show; this.ui = show.ui; this.R = show.by(RULES); this.items = []; this.t = 0; this.next = .2; this.eaten = 0; this.giantAt = GIANT.first; this.askAt = this.R.ask || 1e9; this.rainT = 0; this.nameAt = 3; }
	start() { const s = this.s; s.oeh = new Oehlie(this.ui, s.root, 960, 1052, 540, "Mid"); s.oeh.rest("reach"); const o = s.oeh, k = o.k; o.head.destroy(); o.mouth.destroy(); o.head = o.mouth = { a: 0, sx: 1, visible: true };
		this.mouth = new Mouth(s, o.b, 7.9 * k, -126 * k, 1.252 * k, "Mid", "Front"); this.mouth.onGulp = () => { this.ui.bump(o.body, "sx", .1, .35); if (!o.mode) o.play("laugh", .6); s.call(["yum", "yippee", "good"], { rest: 2 }); const [x, y] = [this.mouth.h.wx, this.mouth.h.wy - 210]; for (const d of [-1, 1]) this.ui.part("heart", x + d * 70, y, { vx: d * 60, vy: -150, drag: .8, vr: d * .5, life: 1, s0: .5, s1: .95, o1: 0, a: d * .15 }); };
		const m = this.R.on - 2; for (let i = 0; i < m; i++) this.drop(110 + 560 * i / m); }
	// Zoek een plek waar nog niets hangt; anders de ruimste plek.
	drop(y = -150, name = null) {
		let x = 960, best = -1; for (let i = 0; i < 24; i++) { const c = rnd(130, 1790); if (y > 300 && Math.abs(c - 960) < 340) continue; let d = 1e9; for (const n of this.items) if (n.live) d = Math.min(d, Math.hypot(n.x - c, (n.y - y) * .8)); if (d > best) { best = d; x = c; } }
		const nm = name || pick(FOOD), n = this.s.root.fit("i_" + nm, x, y, this.R.size, "Play"); Object.assign(n, { food: nm, live: true, x0: x, vy: rnd(...this.R.fall), t0: rnd(0, 6), r: this.R.size / 2, fast: y < 0 ? 620 : 0 }); if (y > -100) { n.s = 0; this.ui.tween(n, { s: 1 }, .5, "back"); } this.items.push(n); return n;
	}
	pointAt() { if (this.giant) return [this.giant.x, this.giant.y]; const l = this.items.filter(n => n.live && n.y > 100 && n.y < 900); return l.length ? (n => [n.x, n.y])(pick(l)) : null; }
	tick(dt) {
		this.t += dt; const T = this.ui.time, o = this.s.oeh, M = this.mouth; M.tick(dt, o.p.head); if (M.open > .02) { o.b.x += M.face * 16 * M.open; o.b.a += M.face * .05 * M.open; }
		if (!this.ui.tweens.some(a => a.bump && a.n === o.body)) o.body.sx += (1 + .13 * this.eaten / this.R.plate - o.body.sx) * Math.min(1, dt * 6);		// zijn buikje wordt langzaam ronder
		for (const n of this.items) { if (!n.live) continue; if (n.slice) { n.vy += 260 * dt; n.y += n.vy * dt; n.a += n.vr * dt; } else { n.fast *= Math.exp(-dt * 1.5); n.y += (n.vy + n.fast) * dt; n.x = n.x0 + Math.sin(T * 1.3 + n.t0) * 26; n.a = Math.sin(T * 1.6 + n.t0) * .22; } if (n.halo) { n.halo.x = n.x; n.halo.y = n.y; n.halo.a += dt * 1.4; } if (n.y > 1230) { n.gone = true; n.halo && n.halo.destroy(); n.destroy(); } }
		this.items = this.items.filter(n => !n.gone && !n.dead); if (this.stop) return;
		this.next -= dt; if (this.next <= 0 && !this.giant && this.items.length < this.R.on) { this.next = this.items.filter(n => n.live).length < this.R.on / 2 ? .12 : this.R.every; this.drop(); }
		if (this.rainT > 0) { this.rainT -= dt; this.rn = (this.rn ?? 0) - dt; if (this.rn <= 0) { this.rn = .22; const n = this.s.root.fit("i_slice", rnd(140, 1780), -110, this.R.size * 1.05, "Front"); Object.assign(n, { slice: true, live: true, vy: rnd(150, 230), vr: rnd(-1.8, 1.8), r: this.R.size * .5 }); this.items.push(n); } }
		if (!this.giant && this.t > this.giantAt && this.s.time > CONFIG.finaleAt + 10) { this.giantAt = 1e9; this.melon(GIANT.hits[this.s.age], () => { this.giantAt = this.t + GIANT.every; }); }
		if (this.t > this.askAt && !this.ask && !this.giant && this.s.time > CONFIG.finaleAt + 9) this.question();
		if (this.ask && this.t > this.ask.end) this.askDone();
	}
	// "Waar is de appel?" - een extra, niets kan fout gaan.
	question() {
		const s = this.s, f = pick(ASK), b = s.root.group(1300, 690, "UI"); b.img("bubble", 0, 0, .86); b.fit("i_" + f, 0, -14, 118); b.s = 0; this.ui.tween(b, { s: 1 }, .4, "back"); this.ask = { f, b, end: this.t + 11 }; s.say("ask_" + f, { force: true }); s.snd("magic", -8); s.oeh.play("point", 1.6);
		for (let i = 0; i < 2; i++) this.ui.after(.4 + i * 1.3, () => { if (this.ask && this.ask.f === f && !this.stop) this.glow(this.drop(-150, f)); }); for (const n of this.items) if (n.food === f && n.live) this.glow(n);
	}
	glow(n) { const h = n.halo = this.s.root.img("ray", n.x, n.y, .32, "Back"); h.color = "#ffe04a"; h.o = .75; }
	askDone() { const a = this.ask; if (!a) return; this.ask = null; this.askAt = this.t + this.R.ask; this.ui.tween(a.b, { s: 0 }, .3, "inback", 0, () => a.b.destroy()); for (const n of this.items) if (n.halo) { const h = n.halo; n.halo = null; this.ui.tween(h, { o: 0 }, .3, "out", 0, () => h.destroy()); } }
	// Reuzenmeloen: samen kapot gooien.
	melon(hits, done, last) {
		const s = this.s; this.askDone(); for (const n of this.items) { n.live = false; if (n.halo) { n.halo.destroy(); n.halo = null; } this.ui.tween(n, { s: 0 }, .3, "inback", 0, () => { n.gone = true; n.destroy(); }); }
		const g = this.giant = s.root.group(960, -420, "Play"); g.img("i_giant", 0, 0, 1.02); this.crack = g.img("i_crack", 0, 20, 1); this.crack.visible = false; s.snd("magic"); s.say("melon", { force: true }); s.oeh.rest("reach"); this.ui.tween(g, { y: 440 }, 1.1, "bounce", .15); this.ui.after(.6, () => s.snd("thud"));
		s.together(hits, (k, x, y) => { s.boom(x, y, { s: 1.1 }); s.snd("thud", -3); s.note(); this.ui.bump(g, "a", pick([-.1, .1]), .3, 2); this.ui.bump(g, "s", .08, .2); const f = k > .75 ? 2 : k > .45 ? 1 : k > .2 ? 0 : -1; if (f >= 0) { this.crack.visible = true; this.crack.frame = f; } for (let i = 0; i < 5; i++) this.ui.part("drop", x, y, { vx: rnd(-300, 300), vy: rnd(-500, -100), g: 1200, life: .6, s0: rnd(.4, .8), s1: .2, color: "#ff5a68" }); if (!s.oeh.mode) s.oeh.play("cheer", .6); },
			() => { s.boom(960, 440, { s: 2.8 }); s.snd("bang"); s.snd("splash", -2); for (let i = 0; i < 20; i++) this.ui.part("i_slice", 960 + rnd(-160, 160), 440 + rnd(-120, 120), { vx: rnd(-1000, 1000), vy: rnd(-1000, -150), g: 1300, vr: rnd(-6, 6), life: rnd(1, 1.6), s0: rnd(.4, .8), s1: .5 }); g.destroy(); this.giant = null; s.duo = null; s.star(); if (!last) { s.say("melon_done", { force: true }); this.rainT = GIANT.slices; } done(); });
	}
	hit(x, y) {
		const s = this.s, k = CONFIG.reach[s.age]; if (this.giant) { if (s.duo && !s.duo.done) s.duo_hit(x, y); else s.boom(x, y); return; }
		let b = null, bd = 1e9; for (const n of this.items) { if (!n.live) continue; const d = Math.hypot(x - n.x, y - n.y); if (d < n.r * k && d < bd) { b = n; bd = d; } }
		if (!b) { s.miss(x, y); return; }
		b.live = false; const wanted = this.ask && b.food === this.ask.f; s.boom(b.x, b.y, { s: wanted ? 1.8 : 1 }); s.snd("pop"); s.note(); if (b.halo) { b.halo.destroy(); b.halo = null; }
		if (wanted) { s.snd("sparkle"); s.confetti(20); this.askDone(); s.say("name_" + b.food, { force: true }); this.nameAt = this.t + 5; } else if (b.food && this.t > this.nameAt && s.say("name_" + b.food.replace("candy2", "candy").replace("lolly2", "lolly"))) this.nameAt = this.t + 5.5;
		this.items = this.items.filter(n => n !== b); const o = s.oeh; this.mouth.feed(b, () => {
			s.add(wanted ? 2 : 1); this.eaten++; s.snd("chomp", -2); o.chomp(); if (o.mode === "laugh") o.mode = null; if (this.eaten >= this.R.plate) { this.eaten = 0; s.star(); if (s.phase === "play") s.say("full", { force: true }); } else s.call(["yum", "laugh", "good", "yippee"], { rest: 3 });
		});
	}
	finale() { const s = this.s; this.stop = true; this.rainT = 0; const go = () => this.melon(CONFIG.finaleHits[s.age], () => { this.giant = null; this.done = true; this.ui.after(1.6, () => s.finish()); }, true); if (this.giant) { this.giant.destroy(); this.giant = null; s.duo && s.duo.g.destroy(); s.duo = null; } go(); }
}
