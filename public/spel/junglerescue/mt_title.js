// Monkey Town - vijf titelschermen; kies er een met CONFIG.title in mt_config.js.
import { rnd } from "./mt_ui.js";
import { Oehlie } from "./mt_oehlie.js";

export function title(show, v, o) {
	const ui = show.ui, r = show.root; show.bg(o.bg || "bg_title"); if (o.back) o.back(show);
	const float = (name, x, y, size, delay = 0) => { const [nm, fr, gray] = [].concat(name), n = r.fit(nm, x, y, size, "Play", fr || 0); if (gray) n.gray = true; y = n.y; n.s = 0; n.a = rnd(-.2, .2); ui.tween(n, { s: 1 }, .5, "back", .3 + delay); const y0 = y, a0 = n.a, d = rnd(1.1, 1.7); ui.after(.9 + delay, function loop() { ui.tween(n, { y: y0 - 22, a: a0 + .14 }, d, "io"); ui.tween(n, { y: y0, a: a0 - .1 }, d, "io", d); ui.after(d * 2, loop); }); return n; };
	const pop = (n, delay) => { n.s = 0; ui.tween(n, { s: 1 }, .6, "back", delay); const s = 1; ui.after(delay + 1, function loop() { ui.tween(n, { s: s * 1.035 }, .9, "io"); ui.tween(n, { s }, .9, "io", .9); ui.after(1.8, loop); }); return n; };
	const I = o.items;
	if (v === 1) {				// Oehlie zwaait in het midden
		pop(show.gameLogo(960, 262, 860), .2); pop(show.mtLogo(262, 128, 430), .5); show.oeh = new Oehlie(ui, r, 960, 975, 500, "Front"); show.oeh.rest("wave");
		[[250, 440, 230], [560, 640, 190], [200, 800, 210], [1670, 440, 230], [1360, 640, 190], [1720, 800, 210]].forEach((p, i) => float(I[i % I.length], ...p, i * .08));
	} else if (v === 2) {		// Oehlie slingert aan een liaan
		pop(show.gameLogo(1290, 360, 1050), .2); pop(show.mtLogo(1290, 770, 560), .5); const g = r.tall("o_swing", 230, -60, 980, "Front"); g.a = -.2; ui.after(0, function loop() { ui.tween(g, { a: .16 }, 1.5, "io"); ui.tween(g, { a: -.2 }, 1.5, "io", 1.5); ui.after(3, loop); });
		[[1800, 640, 200], [860, 860, 200], [150, 900, 190]].forEach((p, i) => float(I[i % I.length], ...p, i * .08));
	} else if (v === 3) {		// Zonnestralen met springende Oehlie
		const ray = r.img("ray", 960, 520, 1.9, "Bg"); ray.o = .34; ray.color = "#fff3b0"; const old = show.onTick; show.onTick = dt => { ray.a += dt * .14; if (old) old(dt); };
		const j = r.tall("o_jump", 960, 420, 720, "Play"); pop(j, .2); ui.after(1.4, function loop() { ui.bump(j, "y", -46, .5); ui.after(1.3, loop); }); pop(show.gameLogo(960, 760, 900), .4); pop(show.mtLogo(262, 128, 430), .6);
		[[330, 420, 230], [230, 760, 210], [1590, 420, 230], [1690, 760, 210]].forEach((p, i) => float(I[i % I.length], ...p, i * .08));
	} else if (v === 4) {		// Oehlie met het Monkey Town-bord
		const g = r.tall("o_sign", 430, 1075, 930, "Front"); g.s = 0; ui.tween(g, { s: 1 }, .6, "back", .2); const s = show.mtLogo(640, 246, 300, "Fx"); s.a = .02; s.s = 0; ui.tween(s, { s: 1 }, .5, "back", .7); ui.after(1.5, function loop() { ui.tween(g, { a: .03 }, .9, "io"); ui.tween(g, { a: -.02 }, .9, "io", .9); ui.after(1.8, loop); });
		pop(show.gameLogo(1340, 400, 1000), .3); [[1000, 760, 210], [1280, 800, 220], [1560, 760, 210], [1790, 640, 170]].forEach((p, i) => float(I[i % I.length], ...p, i * .08));
	} else {					// Grote Oehlie kijkt om de hoek
		const g = r.tall("o_stand", 420, 1720, 1540, "Front"); g.y = 2300; ui.tween(g, { y: 1720 }, .8, "back", .2); ui.after(1.4, function loop() { ui.tween(g, { a: .035 }, 1.1, "io"); ui.tween(g, { a: -.025 }, 1.1, "io", 1.1); ui.after(2.2, loop); });
		pop(show.gameLogo(1390, 320, 980), .3); pop(show.mtLogo(1400, 740, 500), .6); [[1770, 640, 200], [1040, 860, 190], [1720, 860, 180]].forEach((p, i) => float(I[i % I.length], ...p, i * .08));
	}
}
// Voorbeeld op het uitlegscherm: een bal vliegt tegen een doel.
export function throwBall(show, g, x, y, onHit) {
	const ui = show.ui, b = g.img("ball", -300, 330, .72, "Fx"); b.s = 1.6; ui.tween(b, { a: 5 }, .9, "lin"); ui.tween(b, { x, y, s: .8 }, .55, "out", .35, () => { const wx = g.x + x, wy = g.y + y; show.boom(wx, wy, { s: .8 }); show.snd("pop", -2); show.note(); onHit(); ui.tween(b, { x: x - 160, y: 360, s: .6, o: 0 }, .5, "in", 0, () => b.destroy()); });
}
