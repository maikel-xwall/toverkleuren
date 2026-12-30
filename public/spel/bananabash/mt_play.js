// Banana Bash - raak de bananen, dan vallen ze in de mand van Oehlie.
import { Oehlie, rnd, pick, shuffle, clamp, CONFIG, COL } from "./mt_show.js";
import { ATLAS } from "./mt_atlas.js";
import { title, throwBall } from "./mt_title.js";

const RULES = {
	small: { on: 7, size: 250, basket: 10, sway: 0.05, spots: [[210, 440], [530, 330], [200, 790], [560, 640], [960, 330], [1390, 330], [1710, 440], [1720, 790], [1360, 640]] },
	big: { on: 10, size: 190, basket: 14, sway: 0.14, spots: [[150, 370], [410, 310], [680, 370], [960, 300], [1240, 370], [1510, 310], [1770, 370], [270, 610], [590, 610], [1330, 610], [1650, 610], [170, 850], [500, 870], [1420, 870], [1750, 850]] }
};
const GOLD = { first: 13, every: 21, seconds: 11, rain: 4.5 };	// gouden banaan en bananenregen

export const GAME = {
	id: "banana", icon: "i_banana",
	title: (s, v) => title(s, v, { items: ["i_banana", "i_banana", "i_gold"], back: GAME.decor }),
	decor(s) { for (const [n, x, h, m] of [["d_palm", 60, 900, 1], ["d_palm", 1860, 860, -1]]) { const p = s.root.tall(n, x, 1000, h, "Bg"); p.sx = m; } for (const [n, x, h] of [["d_bush1", 40, 240], ["d_bush3", 330, 170], ["d_bush1", 1880, 250], ["d_bush2", 1600, 190]]) s.root.tall(n, x, 1110, h, "Back"); },
	demo(s, g) { const b = g.img("i_banana", 0, -110, 1.1), m = g.group(120, 170); m.img("i_basket_back", 0, -60, .62); m.img("i_basket_front", 0, -40, .62); b.s = 0; s.ui.tween(b, { s: 1 }, .3, "back"); throwBall(s, g, 0, -110, () => { s.ui.tween(b, { x: 120, y: 120, s: .5 }, .45, "in", .05, () => { s.snd("plop"); s.ui.bump(m, "s", .12, .25); s.ui.after(.4, () => b.destroy()); s.ui.after(.4, () => m.destroy()); }); }); },
	party(s) { const drop = () => { const n = s.ui.part("i_banana", rnd(80, 1840), -120, { layer: "Back", vy: rnd(260, 420), vr: rnd(-2, 2), life: 4.2, s0: rnd(.4, .7), s1: .6 }); s.ui.after(.45, drop); }; drop(); }
};

export class Play {
	constructor(show) { this.s = show; this.ui = show.ui; this.R = show.by(RULES); this.items = []; this.pile = []; this.goldAt = GOLD.first; this.t = 0; this.rainT = 0; }
	start() {
		const s = this.s, r = s.root; s.oeh = new Oehlie(this.ui, r, 960, 1010, 470, "Play"); s.oeh.rest("reach");
		this.basket = r.group(960, 0, "Mid"); this.back = this.basket.img("i_basket_back", 0, 835, .86); this.heap = this.basket.group(0, 0); this.front = this.basket.img("i_basket_front", 0, 858, .86, "Front");
		this.spots = this.R.spots.map(([x, y]) => ({ x, y, used: null, bush: null })); for (const p of this.spots) { p.bush = r.tall("d_bush2", p.x + 8, p.y + this.R.size * .62, this.R.size * .92, "Back"); p.bush.o = .96; p.bush.sx = Math.random() < .5 ? -1 : 1; }
		shuffle(this.spots).slice(0, this.R.on).forEach((p, i) => this.ui.after(.3 + i * .1, () => this.grow(p)));
	}
	grow(p) {
		if (!p || p.used || this.stop) return; const n = this.s.root.fit("i_banana", p.x, p.y, this.R.size, "Play"); n.s = 0; n.t0 = rnd(0, 6); n.x0 = p.x; n.y0 = p.y; n.r = this.R.size / 2; n.spot = p; p.used = n; n.live = false; this.items.push(n);
		this.ui.tween(n, { s: 1 }, .7, "elastic"); this.ui.after(.2, () => { n.live = true; }, n); this.ui.bump(p.bush, "sy", .1, .4); this.s.snd("grow", -14);
	}
	pointAt() { if (this.giant) return [this.giant.x, this.giant.y]; const l = this.items.filter(n => n.live); return l.length ? (n => [n.x, n.y])(pick(l)) : null; }
	tick(dt) {
		this.t += dt; const T = this.ui.time;
		for (const n of this.items) {
			if (n.dead || n.gone) continue;
			if (n.gold) { n.x += n.vx * dt; n.y = n.y0 + Math.sin(T * 1.7) * 70; n.a = Math.sin(T * 5) * .16; if (Math.random() < dt * 14) this.ui.part("spark", n.x + rnd(-110, 110), n.y + rnd(-110, 110), { life: .5, s0: rnd(.3, .7), s1: 0, color: "#fff2a0" }); if (n.x < -200 || n.x > 2120) { n.gone = true; n.destroy(); } }
			else if (n.rain) { n.vy += 210 * dt; n.y += n.vy * dt; n.a += n.vr * dt; if (n.y > 1240) { n.gone = true; n.destroy(); } }
			else if (n.live) n.a = Math.sin(T * 2 + n.t0) * this.R.sway * 1.6;
		}
		this.items = this.items.filter(n => !n.gone && !n.dead);
		if (this.stop) return;
		if (this.t > this.goldAt && this.s.time > CONFIG.finaleAt + 8) { this.goldAt = this.t + GOLD.every; this.golden(); }
		if (this.rainT > 0) { this.rainT -= dt; this.rainNext = (this.rainNext ?? 0) - dt; if (this.rainNext <= 0) { this.rainNext = .2; const n = this.s.root.fit("i_banana", rnd(140, 1780), -130, this.R.size * .82, "Front"); Object.assign(n, { rain: true, live: true, vy: rnd(150, 240), vr: rnd(-1.6, 1.6), r: this.R.size * .45 }); this.items.push(n); } }
	}
	golden() { const L = Math.random() < .5, n = this.s.root.fit("i_gold", L ? -150 : 2070, 470, 270, "Front"); Object.assign(n, { gold: true, live: true, y0: 470, r: 150, vx: (L ? 1 : -1) * 2220 / GOLD.seconds }); this.items.push(n); this.s.snd("magic", -3); this.s.say("gold"); this.s.oeh.play("point", 2); }
	hit(x, y) {
		const s = this.s, k = CONFIG.reach[s.age];
		if (this.giant) { if (s.duo && !s.duo.done) s.duo_hit(x, y); else s.boom(x, y); return; }
		let b = null, bd = 1e9; for (const n of this.items) { if (!n.live) continue; const d = Math.hypot(x - n.x, y - n.y) - (n.gold ? 60 : 0); if (d < n.r * k && d < bd) { b = n; bd = d; } }
		if (!b) { s.miss(x, y); for (const n of this.items) if (n.live && !n.rain && Math.hypot(x - n.x, y - n.y) < 340) this.ui.bump(n, "s", .12, .35); return; }
		b.live = false; b.gone = true; s.boom(b.x, b.y, { s: b.gold ? 1.7 : 1 }); s.snd("pop"); s.note();
		if (b.gold) { b.destroy(); s.snd("magic"); s.add(5); this.rainT = GOLD.rain; s.say("rain", { force: true }); s.oeh.play("cheer", 3); s.confetti(24); return; }
		if (b.spot) { const p = b.spot; this.ui.bump(p.bush, "sx", .14 * p.bush.sx, .3); p.used = null; this.ui.after(rnd(.9, 1.7), () => { const free = this.spots.filter(q => !q.used); this.grow(pick(free)); }); }
		b.fps = 0; this.catch(b); s.cheer();
	}
	// Banaan vliegt de mand in.
	catch(b, small) {
		const s = this.s, i = this.pile.length, size = 128 / Math.max(...ATLAS.i_banana.f[0]) / b.k; const px = 960 + ((i * 53) % 210 - 105) * .95, py = 868 - Math.floor(i / 5) * 34 - (i % 5) * 5;
		const slot = this.heap.fit("i_banana", px - 960, py, 128); slot.visible = false; slot.a = rnd(-.7, .7); this.pile.push(slot); const full = this.pile.length >= this.R.basket; if (full) { this.pile = []; }
		b.toLayer("Mid"); s.fly(b, px, py, small ? .4 : .55, size, () => { b.destroy(); if (slot.dead) return; slot.visible = true; if (!small) s.add(1); s.snd("plop", -3); this.ui.bump(this.basket, "y", 12, .18); this.ui.bump(slot, "s", .35, .22); if (full) this.full(); });
	}
	full() { const s = this.s, old = this.heap; this.heap = this.basket.group(0, 0); s.star(); if (this.s.phase === "play") s.say("full", { force: true }); old.children.slice().forEach((n, i) => { this.ui.tween(n, { y: n.y - rnd(260, 520), x: n.x * rnd(2, 4), s: .2, a: rnd(-4, 4) }, .7, "out", i * .02, () => n.destroy()); }); this.ui.after(1.2, () => old.destroy()); }
	// Finale: samen de reuzenbanaan raken.
	finale() {
		const s = this.s; this.stop = true; for (const n of this.items) { n.live = false; this.ui.tween(n, { s: 0 }, .35, "inback", 0, () => { n.gone = true; n.destroy(); }); } for (const p of this.spots) this.ui.tween(p.bush, { s: .55, o: .8 }, .5);
		s.snd("magic"); s.say("final", { force: true }); s.oeh.rest("reach"); const g = this.giant = s.root.img("i_bigbanana", 960, -400, 1.02, "Back"); this.ui.tween(g, { y: 500 }, 1.1, "bounce", .2); this.ui.after(.62, () => s.snd("thud"));
		s.together(CONFIG.finaleHits[s.age], (k, x, y) => { s.boom(x, y, { s: 1.1 }); s.snd("pop"); s.note(); this.ui.bump(g, "a", pick([-.12, .12]), .3, 2); this.ui.bump(g, "s", .1, .22); const b = s.root.fit("i_banana", clamp(x, 560, 1360), clamp(y, 330, 620), 130, "Front"); this.catch(b, true); if (!s.oeh.mode) s.oeh.play("cheer", .6); },
			() => { s.boom(960, 460, { s: 3 }); s.snd("bang"); for (let i = 0; i < 26; i++) this.ui.part("i_banana", 960 + rnd(-260, 260), 460 + rnd(-80, 80), { vx: rnd(-900, 900), vy: rnd(-1000, -200), g: 1300, vr: rnd(-5, 5), life: rnd(1.2, 1.8), s0: rnd(.4, .8), s1: .5 }); this.ui.stop(g); this.ui.tween(g, { s: 1.6, o: 0 }, .3); s.star(); this.ui.after(1.6, () => s.finish()); });
	}
}
