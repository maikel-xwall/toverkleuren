// Color Splash Safari - alles is grijs; raak een plaatje en het krijgt weer kleur.
import { Oehlie, rnd, pick, shuffle, CONFIG, COL, PARTY } from "./mt_show.js";
import { ATLAS } from "./mt_atlas.js";
import { title, throwBall } from "./mt_title.js";

const THEMES = ["animals", "farm", "ocean", "dino", "beach", "sweet", "space", "build"];		// haal hier een thema weg om het over te slaan
const RULES = {
	small: { on: 6, size: 300, spots: [[260, 400], [660, 380], [1060, 400], [1460, 380], [300, 780], [720, 790], [1140, 780]] },
	big: { on: 10, size: 225, spots: [[170, 340], [470, 320], [780, 340], [1090, 320], [1400, 340], [1720, 330], [220, 610], [540, 600], [860, 620], [1180, 600], [1490, 610], [160, 880], [480, 890], [800, 885], [1120, 890], [1430, 880]] }
};
const RAINBOW = ["#ff4d4d", "#ff9a2e", "#ffe037", "#5fd04c", "#36b4ff", "#5b6bff", "#b45cff"];

export const GAME = {
	id: "color", icon: "i_bucket",
	title: (s, v) => title(s, v, { items: [["c_animals", 0, true], ["c_dino", 5, true], ["c_ocean", 0, true], ["c_animals", 5], ["c_sweet", 1], ["c_farm", 7]], back(sh) { [[210, 900, "#ff6fb5"], [1700, 330, "#3fb6ff"], [420, 260, "#ffc928"], [1560, 880, "#6fd04c"], [960, 640, "#b06bff"]].forEach(([x, y, c], i) => { const n = sh.root.img("splat", x, y, 1.9, "Bg"); n.frame = i; n.color = c; n.o = .75; n.a = rnd(0, 6); n.s = 0; sh.ui.tween(n, { s: 1 }, .4, "back", .2 + i * .12); }); } }),
	decor() { },
	demo(s, g) { const b = g.fit("c_animals", 0, -40, 400, "Play", 5); b.gray = true; b.s = 0; s.ui.tween(b, { s: 1 }, .3, "back"); throwBall(s, g, 0, -40, () => { b.gray = false; s.snd("splat"); s.ui.bump(b, "s", .22, .35); for (let i = 0; i < 4; i++) s.ui.part("splat", g.x + rnd(-190, 190), g.y - 40 + rnd(-160, 160), { layer: "Fx", s0: .2, s1: .7, o0: 1, o1: 0, life: .7, color: pick(PARTY) }); s.ui.after(1.1, () => b.destroy()); }); },
	party(s) { const paint = () => { s.ui.part("splat", rnd(60, 1860), rnd(200, 1000), { layer: "Back", s0: .3, s1: 1.3, o0: .9, o1: 0, life: 2, color: pick(PARTY) }); s.ui.after(.3, paint); }; paint(); }
};

export class Play {
	constructor(show) { this.s = show; this.ui = show.ui; this.R = show.by(RULES); this.items = []; this.order = ["animals", ...shuffle(THEMES.filter(t => t !== "animals"))].filter(t => THEMES.includes(t)); this.n = 0; this.t = 0; }
	start() {
		const s = this.s; this.gray = s.root.img("g_" + this.order[0], 960, 540, 1, "Back"); this.gray.gray = true; this.color = s.root.img("g_" + this.order[0], 960, 540, 1, "Back"); this.color.gray = false; this.color.o = 0;
		s.oeh = new Oehlie(this.ui, s.root, 1735, 1050, 400, "Mid"); s.oeh.rest("reach"); this.bucket = s.root.img("i_bucket", 1588, 975, .5, "Front"); this.board();
	}
	board() {
		const s = this.s, th = this.order[this.n++ % this.order.length], total = ATLAS["c_" + th].f.length, frames = shuffle([...Array(total).keys()]).slice(0, this.R.on), spots = shuffle(this.R.spots).slice(0, this.R.on); this.theme = th; this.ready = false; this.gray.name = this.color.name = "g_" + th; this.color.o = 0; this.items = [];
		frames.forEach((f, i) => { const [x, y] = spots[i], n = s.root.fit("c_" + th, x + rnd(-18, 18), y + rnd(-14, 14), this.R.size, "Play", f); Object.assign(n, { gray: true, live: true, r: this.R.size / 2, t0: rnd(0, 6), y0: n.y, blots: [] }); n.s = 0; this.ui.tween(n, { s: 1 }, .5, "back", .25 + i * .06); this.items.push(n); });
		this.ui.after(.5, () => { this.ready = true; }); this.ui.after(.3, () => s.snd("magic", -9)); if (!s.say("theme_" + th) && this.n > 1) s.oeh.play("point", 1.2);
	}
	pointAt() { if (this.arc) return [this.arc.x, 560]; const l = this.items.filter(n => n.gray); return l.length ? (n => [n.x, n.y])(pick(l)) : null; }
	tick(dt) { this.t += dt; const T = this.ui.time; for (const n of this.items) { if (n.dead) continue; if (!this.ui.tweens.some(t => t.n === n && !t.bump && t.to && "y" in t.to)) n.y = n.y0 + Math.sin(T * 1.6 + n.t0) * (n.gray ? 7 : 13); n.a = Math.sin(T * (n.gray ? 1.2 : 2.6) + n.t0) * (n.gray ? .05 : .1); } }
	splash(x, y, s = 1, keep = null) { const c = pick(PARTY); for (let i = 0; i < 3; i++) this.ui.part("splat", x + rnd(-70, 70) * s, y + rnd(-70, 70) * s, { s0: .25 * s, s1: rnd(.7, 1) * s, o0: 1, o1: 0, life: rnd(.5, .8), color: i ? pick(PARTY) : c }); for (let i = 0; i < 9; i++) this.ui.part("drop", x, y, { vx: rnd(-520, 520), vy: rnd(-700, -120), g: 1300, life: rnd(.5, .8), s0: rnd(.4, .9), s1: .3, color: pick(PARTY), a: 0 }); if (keep) { const b = this.s.root.img("splat", x, y, 1, "Back"); b.frame = Math.floor(rnd(0, 9)); b.color = c; b.a = rnd(0, 6); b.o = .72; b.s = .2; this.ui.tween(b, { s: this.R.size / 190 }, .3, "back"); keep.blots.push(b); } }
	hit(x, y) {
		const s = this.s; if (this.arc) { if (s.duo && !s.duo.done) s.duo_hit(x, y); else s.boom(x, y); return; }
		let b = null, bd = 1e9; const k = CONFIG.reach[s.age]; for (const n of this.items) { const d = Math.hypot(x - n.x, y - n.y) + (n.gray ? 0 : 60); if (d < n.r * k + (n.gray ? 0 : 60) && d < bd) { b = n; bd = d; } }
		if (!b || !this.ready && !b.gray) { s.snd("splat", -8); this.splash(x, y, .6); return; }
		if (!b.gray) { this.ui.bump(b, "s", .16, .35); s.snd("giggle", -8); this.splash(x, y, .5); return; }
		b.gray = false; this.splash(b.x, b.y, 1, b); s.boom(b.x, b.y, { leaf: false }); s.snd("splat"); s.note(); this.ui.stop(b); b.s = 1; this.ui.bump(b, "s", .28, .4); s.add(1); s.cheer(); this.ui.bump(this.bucket, "s", .2, .25);
		const left = this.items.filter(n => n.gray).length; if (left === 1 && this.items.length > 3) s.say("last"); if (!left) this.done();
	}
	done() {
		const s = this.s; this.ready = false; const items = this.items; this.ui.tween(this.color, { o: 1 }, .6); s.star(); s.snd("splash", -3); for (let i = 0; i < 8; i++) this.ui.after(i * .07, () => this.splash(rnd(150, 1770), rnd(220, 900), 1.7)); this.ui.after(.4, () => s.say(pick(["done1", "done2", "done3"]), { force: true })); items.forEach((n, i) => this.ui.after(.2 + i * .08, () => this.ui.bump(n, "s", .22, .7, 3)));
		this.ui.after(2.9, () => { for (const n of items) { this.ui.tween(n, { s: 0 }, .3, "inback", 0, () => n.destroy()); for (const b of n.blots) this.ui.tween(b, { s: 0 }, .3, "in", 0, () => b.destroy()); } this.ui.after(.35, () => { if (this.wait) { this.wait = false; this.rainbow(); } else if (!this.stop) this.board(); }); }); this.partyEnd = this.ui.time + 3.3;
	}
	// Finale: samen de grijze regenboog kleuren.
	finale() {
		const s = this.s; this.stop = true; if (this.partyEnd > this.ui.time) { this.wait = true; return; }
		for (const n of this.items) { if (n.gray) { n.gray = false; } this.ui.tween(n, { s: 0 }, .35, "inback", .2, () => n.destroy()); for (const b of n.blots) this.ui.tween(b, { s: 0 }, .35, "in", .2, () => b.destroy()); } this.items = []; this.ui.after(.6, () => this.rainbow());
	}
	rainbow() {
		const s = this.s, g = this.arc = s.root.group(900, 905, "Play"), W = 1.05; s.snd("magic"); s.say("final", { force: true }); this.gray.name = this.color.name = "g_animals"; this.color.o = 0; const bands = RAINBOW.map((c, i) => { const b = g.img("i_rb" + i, 0, 0, W); b.color = i % 2 ? "#a9a9a9" : "#c2c2c2"; b.s = 0; this.ui.tween(b, { s: 1 }, .5, "back", i * .07); return b; }); for (const x of [-560, 560]) { const c = g.img("i_cloud", x, -30, 1.05, "Mid"); c.s = 0; this.ui.tween(c, { s: 1 }, .5, "back", .5); } let lit = 0;
		s.together(CONFIG.finaleHits[s.age], (k, x, y) => { this.splash(x, y, 1.1); s.boom(x, y, { leaf: false }); s.snd("splat"); s.note(); const want = Math.min(7, Math.floor(k * 7 + .001)); while (lit < want) { const b = bands[lit]; b.color = RAINBOW[lit]; this.ui.bump(b, "s", .05, .3); s.snd("sparkle", -6); lit++; } if (!s.oeh.mode) s.oeh.play("cheer", .6); },
			() => { this.ui.tween(this.color, { o: 1 }, .5); s.snd("bang", -4); s.star(); for (let i = 0; i < 14; i++) this.ui.after(i * .06, () => this.splash(rnd(100, 1820), rnd(200, 950), 1.8)); s.say(pick(["done1", "done2", "done3"]), { force: true }); this.ui.after(1.8, () => s.finish()); });
	}
}
