// Jungle Rescue - de dieren zitten vast in een net; raak ze en ze zijn vrij.
import { Oehlie, rnd, pick, shuffle, CONFIG, COL } from "./mt_show.js";
import { title, throwBall } from "./mt_title.js";

const ANIMALS = { toucan: .95, gorilla: 1.12, gibbon: 1, chimpanzee: 1, alligator: 1.02, parrot: .95, leopard: 1.05, mongoose: .9 };		// dier en grootte
const VOICE = { toucan: "Toucan", gorilla: "Gorilla", gibbon: "Gibbon", chimpanzee: "Chimpanzee", alligator: "Alligator", parrot: "Parrot", leopard: "Leopard", mongoose: "Mongoose" };
const RULES = {
	small: { on: 6, size: 285, row: 8, spots: [[230, 590], [640, 520], [330, 900], [1280, 520], [1690, 590], [1590, 900], [960, 440]] },
	big: { on: 8, size: 215, row: 10, spots: [[160, 500], [450, 450], [740, 520], [1180, 520], [1470, 450], [1770, 500], [300, 700], [590, 740], [1330, 740], [1620, 700], [170, 890], [1750, 890]] }
};
const BIRD = { first: 11, every: 15 };		// vliegende papegaai met sterren

export const GAME = {
	id: "jungle", icon: "n_parrot",
	title: (s, v) => title(s, v, { items: ["n_parrot", "n_leopard", "n_toucan", "n_alligator", "n_gibbon", "n_gorilla"], back: GAME.decor }),
	decor(s) { for (const [n, x, y, h] of [["d_tree1", 60, 640, 520], ["d_tree2", 1880, 640, 540]]) s.root.tall(n, x, y, h, "Bg"); for (const [n, x, h] of [["d_bush1", 20, 230], ["d_bush2", 1900, 240]]) s.root.tall(n, x, 1120, h, "Back"); },
	demo(s, g) { const b = g.tall("n_parrot", 0, 150, 360); b.s = 0; s.ui.tween(b, { s: 1 }, .3, "back"); throwBall(s, g, 0, -30, () => { b.destroy(); const a = g.tall("a_parrot", 0, 150, 330); s.snd("snap"); ropes(s, g.x, g.y - 30); s.ui.bump(a, "y", -90, .7, 1); s.ui.after(1.1, () => a.destroy()); }); },
	party(s) { const run = () => { const k = pick(Object.keys(ANIMALS)), L = Math.random() < .5, n = s.root.tall("a_" + k, L ? -160 : 2080, rnd(1030, 1062), 190, "Mid"); n.sx = L ? 1 : -1; const hop = () => { if (n.dead) return; s.ui.bump(n, "y", -46, .34); s.ui.after(.36, hop, n); }; hop(); s.ui.tween(n, { x: L ? 2080 : -160 }, 6, "lin", 0, () => n.destroy()); s.ui.after(1.25, run); }; run(); }
};
const ropes = (s, x, y) => { for (let i = 0; i < 12; i++) s.ui.part("i_rope", x + rnd(-80, 80), y + rnd(-90, 90), { vx: rnd(-620, 620), vy: rnd(-760, -120), g: 1400, vr: rnd(-9, 9), life: rnd(.7, 1.1), s0: rnd(.6, 1), s1: .6, o0: 1, o1: .2 }); };

export class Play {
	constructor(show) { this.s = show; this.ui = show.ui; this.R = show.by(RULES); this.items = []; this.row = []; this.t = 0; this.birdAt = BIRD.first; this.nameAt = 1; this.bag = []; }
	start() { const s = this.s; s.oeh = new Oehlie(this.ui, s.root, 960, 1000, 430, "Mid"); s.oeh.rest("reach"); this.spots = this.R.spots.map(([x, y]) => ({ x, y, used: null })); shuffle(this.spots).slice(0, this.R.on).forEach((p, i) => this.ui.after(.3 + i * .14, () => this.trap(p))); }
	trap(p) {
		if (!p || p.used || this.stop) return; if (!this.bag.length) this.bag = shuffle(Object.keys(ANIMALS)); const k = this.bag.pop(), h = this.R.size * ANIMALS[k], sh = this.s.root.img("shadow", p.x, p.y, this.R.size / 230, "Back"), n = this.s.root.tall("n_" + k, p.x, p.y, h, "Play"); if (n.width > h * 1.25) n.k *= h * 1.25 / n.width; Object.assign(n, { animal: k, live: true, r: h / 2, h, spot: p, sh, t0: rnd(0, 6), y0: p.y }); n.y = p.y - 700; p.used = n; n.sx = Math.random() < .5 ? 1 : -1; this.items.push(n); this.ui.tween(n, { y: p.y }, .55, "bounce"); this.s.snd("thud", -16);
	}
	pointAt() { if (this.cage) return [960, 700]; const l = this.items.filter(n => n.live); return l.length ? (n => [n.x, n.y - n.r])(pick(l)) : null; }
	tick(dt) {
		this.t += dt; const T = this.ui.time; for (const n of this.items) if (n.live && n.animal) { n.a = Math.sin(T * 9 + n.t0) * (Math.sin(T * 1.3 + n.t0) > .55 ? .06 : .012); }
		this.items = this.items.filter(n => !n.gone && !n.dead);
		if (this.bird) { const b = this.bird; b.x += b.vx * dt; b.y = b.y0 + Math.sin(T * 3) * 46; if (b.x < -200 || b.x > 2120) { b.destroy(); this.bird = null; } } else if (!this.stop && this.t > this.birdAt) { this.birdAt = this.t + BIRD.every; const L = Math.random() < .5, b = this.bird = this.s.root.tall("i_fly", L ? -150 : 2070, 330, this.s.big ? 170 : 220, "Front"); b.sx = L ? 1 : -1; b.y0 = 330; b.vx = (L ? 1 : -1) * 210; this.s.snd("Parrot", -8); }
	}
	hit(x, y) {
		const s = this.s, k = CONFIG.reach[s.age]; if (this.cage) { if (s.duo && !s.duo.done) s.duo_hit(x, y); else s.boom(x, y); return; }
		if (this.bird && Math.hypot(x - this.bird.x, y - this.bird.y) < 150 * k) { const b = this.bird; s.boom(b.x, b.y, { s: 1.6 }); s.snd("Parrot"); s.snd("sparkle"); s.note(); s.add(1); b.vx *= 2.2; this.ui.bump(b, "s", .3, .4); for (let i = 0; i < 14; i++) this.ui.part("leaf", b.x, b.y, { vx: rnd(-420, 420), vy: rnd(-420, 200), g: 260, drag: 1.4, vr: rnd(-5, 5), life: rnd(1, 1.6), s0: rnd(.6, 1), s1: .5, o0: 1, o1: 0, color: pick(["#ff5a5f", "#ffd22e", "#3fb6ff"]) }); return; }
		let b = null, bd = 1e9; for (const n of this.items) { if (!n.live) continue; const d = Math.hypot(x - n.x, y - (n.y - n.r)); if (d < n.r * k && d < bd) { b = n; bd = d; } }
		if (!b) { s.miss(x, y); return; } this.free(b); s.cheer();
	}
	free(b) {
		const s = this.s, cx = b.x, cy = b.y - b.r, p = b.spot, i = this.row.length, side = i % 2 ? 1 : -1, step = this.s.big ? 128 : 160, tx = 960 + side * (250 + Math.floor(i / 2) * step); b.live = false; b.gone = true; s.boom(cx, cy); s.snd("snap"); s.snd(VOICE[b.animal], -2); s.note(); ropes(s, cx, cy); if (this.t > this.nameAt && s.say("name_" + b.animal)) this.nameAt = this.t + 5;
		const n = s.root.tall("a_" + b.animal, b.x, b.y, b.h * .98, "Front"); n.sx = b.sx; b.destroy(); this.ui.tween(b.sh, { o: 0 }, .3, "out", 0, () => b.sh.destroy()); this.row.push(n); n.done = false; const full = this.row.length >= this.R.row; const row = this.row; if (full) this.row = [];
		this.ui.bump(n, "y", -90, .5); this.ui.after(.55, () => { this.ui.bump(n, "y", -60, .4); }, n);
		this.ui.after(1.05, () => { const small = (s.big ? 108 : 132) / n.m.f[0][1] / n.k; n.sx = tx > n.x ? 1 : -1; s.fly(n, tx, 1058, .6, small, () => { n.a = 0; n.done = true; s.add(1); s.snd("plop", -5); this.ui.bump(n, "sy", .2, .25); if (full) this.parade(row); }); const fix = () => { if (n.dead || n.done) return; n.a = 0; this.ui.after(0, fix); }; fix(); }, n);
		this.ui.after(rnd(.8, 1.5), () => { p.used = null; this.trap(pick(this.spots.filter(q => !q.used))); });
	}
	// Rij vol: alle geredde dieren springen en lopen weg.
	parade(row) { const s = this.s; s.star(); row.forEach((n, i) => { for (let j = 0; j < 4; j++) this.ui.after(j * .34 + i * .03, () => this.ui.bump(n, "y", -60, .32), n); this.ui.after(1.7, () => { const L = n.x < 960; n.sx = L ? -1 : 1; const hop = () => { this.ui.bump(n, "y", -34, .26); this.ui.after(.28, hop, n); }; hop(); this.ui.tween(n, { x: L ? -200 : 2120 }, 2, "in", 0, () => n.destroy()); }, n); }); }
	// Finale: samen Oehlie uit de kooi bevrijden.
	finale() {
		const s = this.s; this.stop = true; for (const n of this.items) { n.live = false; this.ui.tween(n.sh, { o: 0 }, .3, "out", 0, () => n.sh.destroy()); this.ui.tween(n, { s: 0 }, .35, "inback", 0, () => { n.gone = true; n.destroy(); }); }
		for (const n of this.row) if (n.done) this.ui.tween(n, { x: n.x + (n.x < 960 ? -260 : 260) }, .5, "io"); const K = 1.12, o = s.oeh; this.ui.tween(o.g, { y: 985 }, .4); this.ui.tween(o.g, { s: 1.12 }, .4);
		const g = this.cage = s.root.group(960, -900, "Mid"); g.back = g.img("i_cage_back", 0, 0, K, "Play"); g.front = g.img("i_cage_front", 0, 0, K, "Front"); s.snd("magic"); this.ui.tween(g, { y: 1046 }, .9, "bounce", .3); this.ui.after(.66, () => { s.snd("clang"); o.rest("scared"); s.call("help", { force: true }); }); this.ui.after(1.1, () => s.say("final", { force: true })); let gone = 0;
		s.together(CONFIG.finaleHits[s.age], (k, x, y) => { s.boom(x, y, { s: 1.1, leaf: false }); s.snd("clang", -4); s.note(); this.ui.bump(g, "x", pick([-22, 22]), .3, 3); this.ui.bump(g, "a", pick([-.025, .025]), .3, 2); const want = Math.floor(k * 6); while (gone < want) { gone++; this.ui.part("i_bar", x, y, { vx: rnd(-700, 700), vy: rnd(-900, -300), g: 1500, vr: rnd(-8, 8), life: 1.2, s0: 1, s1: .8, o0: 1, o1: .3 }); } },
			() => { s.boom(960, 700, { s: 3 }); s.snd("bang"); s.snd("clang"); for (let i = 0; i < 14; i++) this.ui.part("i_bar", 960 + rnd(-280, 280), 700 + rnd(-200, 200), { vx: rnd(-1100, 1100), vy: rnd(-1200, -300), g: 1600, vr: rnd(-9, 9), life: rnd(1.1, 1.6), s0: rnd(.8, 1.3), s1: .8, o0: 1, o1: .3 }); g.destroy(); o.rest("dance"); s.star(); s.say("freed", { force: true }) || s.call(["yippee", "good"], { force: true }); this.ui.after(2, () => s.finish()); });
	}
}
