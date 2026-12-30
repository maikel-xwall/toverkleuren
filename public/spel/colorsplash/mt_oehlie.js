// Oehlie als beweegbare pop: lijf, hoofd, armen, benen en staart los van elkaar.
import { rnd, clamp } from "./mt_ui.js";

const REST = { armL: -1.05, armR: 1.05, legL: 0, legR: 0, head: 0, body: 0, up: 0, sx: 1, sy: 1, hx: 0, hy: 0 };
export class Oehlie {
	// x, y = voeten; h = lengte in pixels.
	constructor(ui, parent, x, y, h, layer) {
		this.ui = ui; const k = this.k = h / 611; this.h = h; this.g = parent.group(x, y, layer); this.t = rnd(0, 5); this.base = "idle"; this.mode = null; this.until = 0; this.open = 0; this.p = { ...REST };
		this.shadow = this.g.img("shadow", 0, 0, h / 300 * 0.9); this.b = this.g.group(0, -240.4 * k);
		const part = (n, px, py, s, flip) => { const q = this.b.img(n, px * k, py * k, s * k); q.sx = flip ? -1 : 1; q.bx = q.x; q.by = q.y; return q; };
		this.tail = part("o_tail", 60, 47, .9); this.armL = part("o_arm", -38.8, -84, 1); this.armR = part("o_arm", 64.9, -84, 1, true);
		this.legL = part("o_leg", -41.3, 94.4, 1); this.legR = part("o_leg", 43.2, 94.4, 1, true); this.body = part("o_body", 0, 0, 1);
		this.head = part("o_head", 7.9, -126, 1.252); this.mouth = part("o_open", 7.9, -126, 1.252); this.mouth.visible = false; this.face = 1;
	}
	play(mode, sec) { this.mode = mode; this.until = this.t + sec; this.mt = 0; return this; }
	rest(mode) { this.base = mode; return this; }
	// Mond open; dir = kant waar het eten vandaan komt (-1 links, 1 rechts).
	bite(dir, sec = 0.5) { this.open = Math.max(this.open, sec); this.face = dir < 0 ? -1 : 1; }
	chomp() { this.open = 0; this.ui.bump(this.b, "sy", -0.09, 0.22); this.ui.bump(this.b, "sx", 0.08, 0.22); }
	mouthAt() { return [this.g.x + (7.9 + 78 * this.face) * this.k * this.g.s, this.g.y - (240 + 148) * this.k * this.g.s]; }
	tick(dt) {
		this.t += dt; this.mt = (this.mt || 0) + dt; if (this.mode && this.t > this.until) this.mode = null;
		const m = this.mode || this.base, t = this.t, q = { ...REST }, S = Math.sin, f = (s, o = 0) => S(t * s + o);
		if (m === "idle") { q.armL = -1.05 + f(1.7) * .1; q.armR = 1.05 - f(1.7) * .1; q.head = f(1.3) * .06; q.sy = 1 + f(2.4) * .012; q.sx = 1 - f(2.4) * .01; }
		else if (m === "wave") { q.armR = -.75 + f(11) * .42; q.armL = -.95; q.head = .09 + f(5.5) * .06; q.body = .04; q.up = Math.abs(f(5.5)) * 9; }
		else if (m === "cheer") { const j = Math.abs(f(8.5)); q.armL = 1.05 + f(17) * .3; q.armR = -1.05 + f(17) * .3; q.up = j * 74; q.legL = j * .5; q.legR = -j * .5; q.head = f(8.5) * .12; q.sy = 1 + (j - .5) * .09; q.sx = 1 - (j - .5) * .07; }
		else if (m === "dance") { const s = f(6.6), c = Math.abs(f(6.6)); q.body = s * .17; q.hx = s * 26; q.armL = .25 + s * 1.05; q.armR = -.25 + s * 1.05; q.legL = Math.max(0, s) * .75; q.legR = Math.min(0, s) * .75; q.head = -s * .22; q.up = c * 34; }
		else if (m === "point") { q.armL = .72 + f(7) * .16; q.armR = 1.0; q.head = -.1 + f(3.5) * .05; q.up = Math.abs(f(3.5)) * 6; }
		else if (m === "reach") { q.armL = .85 + f(6) * .12; q.armR = -.85 + f(6, 1) * .12; q.head = f(3) * .07; q.up = Math.abs(f(6)) * 5; }
		else if (m === "scared") { q.armL = .75 + f(26) * .1; q.armR = -.75 + f(26, 2) * .1; q.head = f(23) * .06; q.hx = f(30) * 4; }
		else if (m === "laugh") { q.armL = -.5 + f(18) * .12; q.armR = .5 - f(18) * .12; q.head = -.12 + f(18) * .07; q.up = Math.abs(f(9)) * 16; q.sy = 1 + f(18) * .03; }
		const p = this.p, r = 1 - Math.exp(-dt * 15); for (const n in q) p[n] += (q[n] - p[n]) * r;
		const k = this.k; this.b.y = -240.4 * k - p.up * k; this.b.x = p.hx * k; this.b.a = p.body;
		if (!this.ui.tweens.some(a => a.bump && a.n === this.b)) { this.b.sx = p.sx; this.b.sy = p.sy; }
		this.armL.a = p.armL; this.armR.a = p.armR; this.legL.a = p.legL; this.legR.a = p.legR; this.tail.a = f(2.1) * .18 + p.head * .5;
		const open = this.open > 0; this.open = Math.max(0, this.open - dt); this.head.visible = !open; this.mouth.visible = open; this.head.a = p.head; this.mouth.a = (p.head - .06 + f(20) * .03) * this.face; this.mouth.sx = this.face;
		this.shadow.s = clamp(1 - p.up / 260, .6, 1);
	}
}
