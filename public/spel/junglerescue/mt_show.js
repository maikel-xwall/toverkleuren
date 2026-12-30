// Monkey Town - vaste schermen (titel, instellen, aftellen, spel, eindscherm) en alles wat de vier games delen.
import { UI, rnd, pick, clamp, shuffle } from "./mt_ui.js";
import { CONFIG, COL, PARTY } from "./mt_config.js";
import { Oehlie } from "./mt_oehlie.js";
import { SOUNDS } from "./mt_sounds.js";
import { GAME, Play } from "./mt_play.js";

const LAYOUT = { menu: "LO_Menu", settings: "LO_Settings", countdown: "LO_Countdown", game: "LO_Game", over: "LO_Over" };
export default class Show {
	constructor(runtime, tr, saves) { this.rt = runtime; this.tr = tr; this.saves = saves; this.age = "small"; this.result = { score: 0, stars: 0 }; this.scene = null; this.voiceEnd = 0; this.oeEnd = 0; this.lastHit = { t: -9, x: 0, y: 0 }; }
	get big() { return this.age === "big"; }
	by(o) { return o[this.age]; }

	// ---- Geluid
	snd(name, vol = 0) { if (SOUNDS[name] && this.ui) this.rt.callFunction("mtSound", name, vol + CONFIG.volume.sound); }
	// Beloningstoontjes die steeds iets hoger worden.
	note() { this.step = this.ui.time - (this.noteAt ?? -9) < 1.6 ? Math.min(7, (this.step ?? -1) + 1) : 0; this.noteAt = this.ui.time; this.snd("note" + this.step, -5); }
	music(name, scene) { this.musicVol = CONFIG.volume[scene]; this.rt.callFunction("mtMusic", name, this.musicVol); }
	// Melanie: alleen in het Nederlands. Geeft terug hoe lang de zin duurt.
	say(name, o = {}) {
		const s = SOUNDS["m_" + name]; if (!s || this.ui.lang !== "NL") return 0;
		if (this.ui.time < this.voiceEnd && !o.force) return 0;
		this.voiceEnd = this.ui.time + s.d + 0.25; this.rt.callFunction("mtVoice", "m_" + name, CONFIG.volume.voice); this.rt.callFunction("mtDuck", CONFIG.volume.duck); this.ducked = true; return s.d;
	}
	// Oehlie: korte uitroepen, nooit door Melanie heen. Zonder woorden werkt hij in elke taal.
	call(names, o = {}) {
		names = [].concat(names).filter(n => SOUNDS["o_" + n] && (this.ui.lang === "NL" || SOUNDS["o_" + n].free)); if (!names.length || this.ui.time < this.voiceEnd || this.ui.time < this.oeEnd && !o.force) return 0;
		const n = "o_" + pick(names); this.oeEnd = this.ui.time + SOUNDS[n].d + (o.rest ?? 1.2); this.rt.callFunction("mtOehlie", n, CONFIG.volume.oehlie); return SOUNDS[n].d;
	}

	// ---- Schermen
	enter(scene) {
		this.ui = new UI(this.rt, this.tr); this.scene = scene; this.busy = false; this.voiceEnd = 0; this.oeEnd = 0; this.ducked = false; this.oeh = null; this.play = null; this.onHit = null; this.onTick = null; this.lastHit.t = -9;
		this.root = this.ui.root; this["scene_" + scene](); this.curtain(false);
	}
	go(scene) {
		if (this.busy) return; this.busy = true; this.onHit = null; this.snd("swoosh", -4); this.curtain(true); this.ui.after(0.55, () => { this.ui.close(); this.rt.goToLayout(LAYOUT[scene]); });
	}
	// Vier gekleurde banen schuiven voor het beeld.
	curtain(shut) {
		const C = [COL.red, COL.yellow, COL.green, COL.purple], g = this.root.group(0, 0, "Top");
		C.forEach((c, i) => { const r = g.rect(240 + i * 480, shut ? -560 : 540, 484, 1100, c); this.ui.tween(r, { y: shut ? 540 : 1660 }, 0.3 + i * 0.06, shut ? "out" : "in"); });
		if (shut) { const l = g.img("l_mt", 960, 520, .85); l.s = 0; this.ui.tween(l, { s: 1 }, 0.3, "back", 0.18); } else this.ui.after(0.7, () => g.destroy());
	}
	tick(dt) {
		if (!this.ui || this.ui.closed) return; dt = Math.min(dt, 0.05); this.ui.tick(dt); if (this.ui.closed) return;
		if (this.ducked && this.ui.time > this.voiceEnd) { this.ducked = false; this.rt.callFunction("mtDuck", this.musicVol); }
		if (this.oeh) this.oeh.tick(dt); if (this.onTick) this.onTick(dt);
	}
	hit(x, y) {
		if (!this.ui || this.ui.closed || this.busy) return; const l = this.lastHit, now = this.ui.time;
		if (now - l.t < CONFIG.sameBall.seconds && Math.hypot(x - l.x, y - l.y) < CONFIG.sameBall.pixels) return;
		this.lastHit = { t: now, x, y }; if (this.onHit) this.onHit(x, y);
	}

	// ---- Bouwstenen
	bg(name) { if (this.atlas[name]) return this.root.img(name, 960, 540, 1, "Bg"); const n = this.root.img("g_animals", 960, 540, 1, "Bg"); n.gray = true; return n; }		// Color Splash begint grijs
	mtLogo(x, y, w, layer = "UI") { const n = this.root.img("l_mt", x, y, 1, layer); n.k = w / n.m.f[0][0]; return n; }
	gameLogo(x, y, w, layer = "UI") {
		const L = this.ui.lang, A = this.atlas, n = this.root.img(A["l_" + L] ? "l_" + L : L !== "NL" && A.l_EN ? "l_EN" : "l_NL", x, y, 1, layer), f = n.m.f[0]; n.k = Math.min(w / f[0], w * .62 / f[1]); return n;
	}
	ring(x, y, color = "#ffffff", s = 1) { this.ui.part("ring", x, y, { s0: .3 * s, s1: 1.5 * s, o0: .95, o1: 0, life: .42, color, a: 0 }); }
	// Raak: ring, sterren, vonken en blaadjes.
	boom(x, y, o = {}) {
		const s = o.s ?? 1, c = o.colors || PARTY; this.ring(x, y, "#ffffff", s); this.ui.part("soft", x, y, { s0: .5 * s, s1: 1.7 * s, o0: .8, o1: 0, life: .3, color: "#fff3b0" });
		for (let i = 0; i < 7; i++) { const a = i / 7 * 6.28 + rnd(-.2, .2), v = rnd(330, 560) * s; this.ui.part("starf", x, y, { vx: Math.cos(a) * v, vy: Math.sin(a) * v - 120, g: 900, drag: 1.4, vr: rnd(-7, 7), life: rnd(.55, .85), s0: rnd(.28, .48) * s, s1: .06 }); }
		for (let i = 0; i < 9; i++) { const a = rnd(0, 6.28), v = rnd(240, 700) * s; this.ui.part("spark", x, y, { vx: Math.cos(a) * v, vy: Math.sin(a) * v, drag: 3, life: rnd(.3, .6), s0: rnd(.3, .7) * s, s1: 0, color: pick(c) }); }
		if (o.leaf !== false) for (let i = 0; i < 4; i++) this.ui.part("leaf", x, y, { vx: rnd(-260, 260), vy: rnd(-380, -90), g: 620, drag: 1, vr: rnd(-6, 6), life: rnd(.7, 1.1), s0: rnd(.5, .9), s1: .4, o0: 1, o1: 0 });
	}
	// Mis: ook leuk. Een plofje met kleur en een veerkrachtig geluid.
	miss(x, y) { const c = pick(PARTY); this.snd(pick(["boing", "boing2", "rustle"]), -7); this.ui.part("splat", x, y, { s0: .25, s1: .8, o0: .85, o1: 0, life: .7, color: c }); for (let i = 0; i < 5; i++) this.ui.part("dot", x, y, { vx: rnd(-260, 260), vy: rnd(-420, -120), g: 1000, life: .6, s0: rnd(.15, .32), s1: 0, color: c }); }
	confetti(n = 60) { for (let i = 0; i < n; i++) this.ui.part("conf", rnd(0, 1920), rnd(-420, -30), { layer: "Fx", vx: rnd(-60, 60), vy: rnd(260, 520), g: 60, vr: rnd(-6, 6), life: rnd(2.2, 3.6), s0: rnd(.8, 1.3), s1: .7, o0: 1, o1: .6 }); }
	cannons() { for (const x of [60, 1860]) for (let i = 0; i < 26; i++) this.ui.part("conf", x, 1040, { vx: (x < 900 ? 1 : -1) * rnd(120, 900), vy: rnd(-1350, -650), g: 1150, drag: .7, vr: rnd(-8, 8), life: rnd(1.6, 2.4), s0: rnd(.8, 1.4), s1: .8, o0: 1, o1: .3 }); this.snd("confetti", -3); }
	starBig(x, y, row) { const n = this.root.img("starf", x, y, 1.2, "Fx"); n.s = 0; this.ui.tween(n, { s: 1.5 }, .4, "back"); this.ui.tween(n, { a: 6.28 }, .9, "out"); this.ui.tween(n, { x: row.wx, y: row.wy, s: .45 }, .5, "io", .75, () => { n.destroy(); row.name = "starf"; this.ui.bump(row, "s", .6, .3); this.snd("sparkle", -4); }); }

	// ---- Titelscherm
	scene_menu() {
		const ui = this.ui, r = this.root; this.music("menu", "menu"); GAME.title(this, clamp(CONFIG.title, 1, 5));
		const p = r.group(960, 985, "UI"); p.panel(0, 6, 830, 104, COL.purpleDark); p.panel(0, 0, 830, 104, COL.purple); p.text(ui.t("hitTheWall"), 24, 0, 690, 80, 44, COL.white); const h = p.img("hand", -368, 8, .5);
		ui.after(0, function loop() { ui.tween(p, { s: 1.05 }, .6, "io"); ui.tween(p, { s: 1 }, .6, "io", .6); ui.tween(h, { a: -.2, y: -6 }, .3, "io"); ui.tween(h, { a: 0, y: 8 }, .3, "io", .3); ui.after(1.2, loop); });
		ui.after(.9, () => { this.onHit = (x, y) => { this.boom(x, y); this.snd("pop"); this.call(["laugh", "yippee", "monkey"], { force: true }); ui.after(.35, () => this.go("settings")); this.onHit = null; }; });
		const hello = () => { this.call(["hello", "monkey"]); if (this.oeh) this.oeh.play("wave", 2.4); ui.after(CONFIG.menuHello, hello); }; ui.after(1.4, hello);
	}
	// ---- Instelscherm: twee grote kaarten, verder niets
	scene_settings() {
		const ui = this.ui, r = this.root; this.bg("bg_title"); this.mtLogo(960, 118, 400); r.rect(960, 540, 1920, 1080, "#ffffff", "Bg").o = .22; this.cards = [];
		[["small", 500, COL.green, COL.greenDark, 330], ["big", 1420, COL.orange, "#c9621a", 520]].forEach(([age, x, c, d, h], i) => {
			const g = r.group(x, 620, "Play"); g.panel(0, 14, 780, 780, d); g.panel(0, 0, 780, 780, c); g.panel(0, -46, 700, 610, COL.cream); const o = new Oehlie(ui, g, 0, 222, h); o.rest(i ? "cheer" : "wave"); if (i) o.rest("wave");
			g.label(ui.t("mt_" + age), 0, 312, 700, 96, 74, COL.white, COL.ink, 5); g.s = 0; ui.tween(g, { s: 1 }, .5, "back", .35 + i * .15); this.cards.push({ age, g, o, x });
		});
		const choose = c => { if (!this.onHit) return; this.onHit = null; this.age = c.age; this.rt.globalVars.mode = c.age; c.o.play("cheer", 3); this.snd("fanfare", -4); this.call(["yippee", "good"], { force: true }); this.boom(c.x, 560, { s: 1.6, leaf: false }); ui.bump(c.g, "s", .1, .5); for (const q of this.cards) if (q !== c) ui.tween(q.g, { o: .35, s: .86 }, .3); ui.after(1.1, () => this.go("countdown")); };
		ui.after(.8, () => { this.onHit = (x) => choose(this.cards[x < 960 ? 0 : 1]); this.say("age"); }); ui.after(11, () => this.onHit && this.say("age")); ui.after(CONFIG.chooseAfter, () => choose(this.cards[0]));
		let k = 0; ui.after(1.6, function loop() { ui.bump(this.cards[k++ % 2].g, "s", .035, .5); ui.after(1, loop.bind(this)); }.bind(this)); this.onTick = dt => { for (const c of this.cards) c.o.tick(dt); };
	}
	// ---- Uitleg met voorbeeld, daarna 3-2-1
	scene_countdown() {
		const ui = this.ui; this.bg("bg_game"); GAME.decor(this); this.mtLogo(960, 112, 380); this.music("game", "game"); this.oeh = new Oehlie(ui, this.root, 480, 1035, 640, "Play"); this.oeh.rest("point");
		const demo = this.root.group(1330, 520, "Play"); demo.panel(0, 12, 860, 640, COL.purpleDark); demo.panel(0, 0, 860, 640, COL.purple); demo.panel(0, 0, 800, 580, "#dff4ff"); demo.s = 0; ui.tween(demo, { s: 1 }, .45, "back", .3);
		ui.after(.8, () => { const d = this.say("intro") || 4.6; const once = () => GAME.demo(this, demo); once(); for (let t = 2.6; t < d; t += 2.6) ui.after(t, once); ui.after(Math.max(d, 2.6) + .35, count); });
		const count = () => {
			ui.tween(demo, { s: 0 }, .3, "inback"); this.oeh.rest("idle"); ui.tween(this.oeh.g, { x: 960 }, .5, "io");
			["3", "2", "1"].forEach((n, i) => ui.after(.45 + i, () => { const g = this.root.label(n, 960, 330, 500, 420, 260, pick([COL.yellow, COL.green, COL.orange]), COL.ink, 14, "UI"); g.s = .2; ui.tween(g, { s: 1 }, .35, "back"); ui.tween(g, { s: 1.5, o: 0 }, .25, "in", .72, () => g.destroy()); this.snd("tick" + n, -2); this.oeh.play("cheer", .45); }));
			ui.after(3.45, () => { this.snd("go", -2); this.call(["throw", "monkey"], { force: true }); this.oeh.play("cheer", 1); this.boom(960, 400, { s: 1.8 }); ui.after(.55, () => this.go("game")); });
		};
	}
	// ---- Spel
	scene_game() {
		const ui = this.ui, r = this.root; this.bg("bg_game"); GAME.decor(this); this.music("game", "game"); this.score = 0; this.stars = 0; this.time = this.total = this.by(CONFIG.seconds); this.phase = "play"; this.quiet = 0; this.naps = 0;
		this.mtLogo(178, 92, 300); const bar = r.group(960, 66, "UI"); this.len = 940; bar.panel(0, 5, this.len + 60, 58, "#24163a"); bar.panel(0, 0, this.len + 60, 58, COL.ink); bar.panel(0, 0, this.len + 40, 38, "#ffffff").o = .28; this.fill = bar.panel(0, 0, 40, 38, COL.yellow); bar.img("flag", this.len / 2 + 14, -22, .8); this.runner = bar.tall("o_head", -this.len / 2, 4, 96);
		this.starRow = [0, 1, 2, 3, 4].map(i => r.img("stare", 800 + i * 80, 142, .42, "UI"));
		const c = r.group(1742, 88, "UI"); c.panel(0, 6, 300, 118, COL.purpleDark); c.panel(0, 0, 300, 118, COL.purple); this.icon = c.fit(GAME.icon, -92, 0, 96); this.count = c.text("0", 48, 0, 170, 100, 70, COL.white); this.countBox = c;
		this.play = new Play(this); this.play.start(); this.onHit = (x, y) => { this.quiet = 0; this.naps = 0; if (this.duo) this.duo.idle = 0; this.play.hit(x, y); }; this.onTick = dt => this.game_tick(dt);
	}
	game_tick(dt) {
		if (this.phase === "end") { this.play.tick(dt); return; }
		this.time -= dt; const k = clamp(1 - this.time / this.total, 0, 1); this.runner.x = -this.len / 2 + this.len * k; this.runner.y = 4 - Math.abs(Math.sin(this.ui.time * 6)) * 7; this.runner.a = Math.sin(this.ui.time * 6) * .12; this.fill.w = Math.max(38, this.len * k + 20); this.fill.x = -this.len / 2 - 10 + this.fill.w / 2 - 10;
		if (this.phase === "play" && this.time < CONFIG.finaleAt) { this.phase = "finale"; this.play.finale(); }
		if (this.time <= 0) { this.time = 0; if (this.phase === "finale" && this.duo && !this.duo.done) this.duo.auto = true; else this.finish(); }
		this.play.tick(dt); if (this.duo) this.duo_tick(dt); this.quiet += dt;
		if (this.quiet > CONFIG.hintAfter && !this.play.done && !(this.duo && (this.duo.done || this.duo.auto))) { this.quiet = 0; this.naps++; if (this.naps % 2) { this.call(["throw", "monkey"], { force: true }); this.oeh.play("reach", 1.5); } else this.say("hint"); const p = this.play.pointAt(); if (p) this.pointer(p[0], p[1]); }
	}
	pointer(x, y) { this.pointerOff(); const h = this.hand = this.root.img("hand", x + 60, y + 190, .8, "Fx"); h.s = 0; this.ui.tween(h, { s: 1 }, .25, "back"); for (let i = 0; i < 3; i++) { this.ui.tween(h, { y: y + 110, x: x + 30 }, .3, "io", .3 + i * .7, () => this.ring(x, y, COL.yellow, .8)); this.ui.tween(h, { y: y + 190, x: x + 60 }, .35, "io", .62 + i * .7); } this.ui.tween(h, { s: 0 }, .2, "in", 2.5, () => { if (this.hand === h) this.hand = null; h.destroy(); }); }
	pointerOff() { const h = this.hand; this.hand = null; if (h) { this.ui.stop(h); h.destroy(); } }
	add(n = 1) { this.score += n; this.count.set(this.score); this.ui.bump(this.countBox, "s", .12, .22); this.ui.bump(this.icon, "s", .3, .25); }
	// Plaatje vliegt in een boog naar (x, y).
	fly(n, x, y, dur, end, done) { const x0 = n.x, y0 = n.y, top = Math.min(y0, y) - 170, o = { k: 0 }; this.ui.stop(n); const s0 = n.s; const t = this.ui.tween(o, { k: 1 }, dur, "lin", 0, () => done && done(n)); o.dead = false; const up = () => { if (n.dead || o.k >= 1) return; const k = o.k, e = k * k * (3 - 2 * k); n.x = x0 + (x - x0) * e; n.y = (1 - k) * (1 - k) * y0 + 2 * k * (1 - k) * top + k * k * y; n.s = s0 + (end - s0) * e; n.a += .12; this.ui.after(0, up); }; up(); return t; }
	// Een ster erbij: feestje.
	star() { const i = this.stars++; this.snd("fanfare", -2); this.cannons(); this.oeh.play("dance", 2.6); this.starBig(960, 420, this.starRow[Math.min(i, 4)]); }
	cheer() { if (this.score % 5 === 0) this.call(["hit", "yippee", "good", "laugh", "laugh2", "monkey", "monkey2"]); else if (Math.random() < .12) this.say(pick(["good1", "good2", "good3", "good4", "good5"].filter(n => SOUNDS["m_" + n]))); if (!this.oeh.mode) this.oeh.play(pick(["cheer", "laugh"]), .7); }
	// Samen gooien: balk die vol moet. Lukt altijd: na de tijd helpt Oehlie zelf mee.
	together(need, onHit, onDone) { const g = this.root.group(960, 208, "UI"); g.panel(0, 5, 760, 62, "#24163a"); g.panel(0, 0, 760, 62, COL.ink); const f = g.panel(-340, 0, 44, 42, COL.green); g.s = 0; this.ui.tween(g, { s: 1 }, .4, "back"); g.img("heart", -380, 0, .95); this.duo = { need, n: 0, g, f, onHit, onDone, done: false, auto: false, t: 0, idle: 0 }; }
	duo_hit(x, y) { const d = this.duo; if (!d || d.done) return; d.n++; this.add(1); this.ui.tween(d.f, { w: 44 + 640 * d.n / d.need, x: -340 + 320 * d.n / d.need }, .2); this.ui.bump(d.g, "s", .07, .2); d.onHit(d.n / d.need, x, y); if (d.n >= d.need) { d.done = true; this.pointerOff(); this.ui.after(.15, () => d.onDone()); this.ui.tween(d.g, { s: 0 }, .3, "inback", .5); } }
	duo_tick(dt) { const d = this.duo; d.idle += dt; if ((d.auto || d.idle > CONFIG.helpAfter) && !d.done && (d.t -= dt) <= 0) { d.t = d.auto ? .22 : .9; const p = this.play.pointAt(); this.duo_hit(p[0] + rnd(-90, 90), p[1] + rnd(-90, 90)); } }
	finish() {
		if (this.phase === "end") return; this.phase = "end"; this.pointerOff(); this.result = { score: this.score, stars: clamp(this.stars, 3, 5) }; this.onHit = (x, y) => this.boom(x, y); this.oeh.play("dance", 6); this.cannons(); this.confetti(70); this.snd("fanfare"); this.snd("applause", -6);
		const g = this.root.label(this.ui.t("mt_hooray"), 960, 400, 1300, 300, 200, COL.yellow, COL.ink, 13, "UI"); g.s = 0; this.ui.tween(g, { s: 1 }, .5, "back"); this.call(["yippee", "good"], { force: true }); this.ui.after(2.7, () => this.go("over"));
	}
	// ---- Eindscherm
	scene_over() {
		const ui = this.ui, r = this.root, R = this.result; this.bg("bg_title"); const ray = r.img("ray", 960, 560, 1.9, "Bg"); ray.o = .22; ray.color = "#fff2a8"; this.music("won", "menu"); this.snd("applause", -8); this.mtLogo(960, 112, 400);
		this.oeh = new Oehlie(ui, r, 400, 1030, 640, "Play"); this.oeh.rest("dance"); GAME.party(this);
		const g = r.group(1230, 560, "Play"); g.panel(0, 14, 1080, 640, COL.purpleDark); g.panel(0, 0, 1080, 640, COL.purple); g.panel(0, 0, 1020, 580, COL.cream); g.s = 0; ui.tween(g, { s: 1 }, .5, "back", .4);
		const st = [0, 1, 2, 3, 4].map(i => { const a = g.img("starf", -330 + i * 165, -168, .95); a.o = .16; return a; }); st.slice(0, R.stars).forEach((s, i) => ui.after(1 + i * .3, () => { s.o = 1; ui.bump(s, "s", .7, .4); this.note(); this.ui.part("soft", s.wx, s.wy, { s0: .4, s1: 1.4, o0: .9, o1: 0, life: .4, color: "#ffe680" }); }));
		const n = g.label("0", 0, 0, 900, 220, 150, COL.orange, COL.ink, 9); g.text(ui.t("mt_done_" + GAME.id), 0, 128, 960, 80, 54, COL.ink); const rec = g.text("", 0, 218, 900, 60, 38, COL.purple);
		const c = { k: 0 }; ui.tween(c, { k: 1 }, 1.4, "out", .9, () => n.set(R.score)); this.onTick = () => { if (c.k > 0 && c.k < 1) n.set(Math.round(R.score * c.k)); ray.a += .0022; };
		this.saves.day(GAME.id + "." + this.age, R.score).then(b => { if (ui.closed) return; rec.set(ui.t(R.score > b.before && b.before > 0 ? "mt_newrecord" : "mt_record", { n: b.best })); });
		ui.after(1, () => this.say("end") || this.call(["yippee", "monkey"])); const rain = () => { this.confetti(14); ui.after(.7, rain); }; ui.after(.5, rain);
		ui.after(CONFIG.resultLock, () => { this.onHit = (x, y) => { this.onHit = null; this.boom(x, y); this.snd("pop"); this.go("menu"); }; }); ui.after(CONFIG.resultSeconds, () => this.go("menu"));
	}
}
export { Oehlie, UI, rnd, pick, clamp, shuffle, CONFIG, COL, PARTY };
