// =====================================================================================
// EFFECTEN VAN V6: sap, combo's, junglekoorts, gouden fruit, geluid en pestfruit.
// Alle getallen om aan te draaien staan in settings.js bij "effecten".
// Per ronde wordt een nieuw Effects-object gemaakt (initGame in main.js).
// =====================================================================================
import Settings from "./settings.js";
import U from "./utilities.js";

const S = Settings.effecten;

// Beelden in het object sEffect
const F = { druppel: 0, stuk: 1, druip: 2, ster: 3, ring: 4, schil: 5, x2: 6, x3: 7, x4: 8, koorts: 9, vlak: 10, goud: 11 };

// Kleur per fruitsoort, zelfde kleuren als in deleteElement
const KLEUR = {
	1: [185, 107, 6], 2: [252, 188, 19], 3: [217, 23, 23],
	4: [145, 40, 230], 5: [252, 211, 37], 6: [116, 172, 16]
};
const VUURWERK = [[255, 228, 92], [255, 122, 40], [240, 96, 158], [92, 200, 255], [140, 230, 90]];

const rnd = (a, b) => a + Math.random() * (b - a);
const kies = lijst => lijst[Math.floor(Math.random() * lijst.length)];

export default class {
	constructor(runtime) {
		this.rn = runtime;
		this.tijd = 0;
		this.spellen = [];
		this.deeltjes = [];			// druppels, stukken en vonken die zelf bewegen
		this.straks = [];			// dingen die later gebeuren: { t, doe }
		this.schillen = [];			// bananenschillen op een veld
		this.combo = [{ n: 0, t: -99, m: 1 }, { n: 0, t: -99, m: 1 }];
		this.laatst = {};			// wanneer een geluid voor het laatst klonk
		this.koorts = false;
		this.laag = 0;
		this.goud = null;
		this.goudTijd = rnd(S.goudEerste[0], S.goudEerste[1]);
		this.lianen = this.rn.objects.sLiaan.getAllInstances().map(i => ({ i, extra: 0, fase: rnd(0, 6) }));
		this.stop = U.addLayoutTick(() => this.tick(), this.rn);
	}

	// Na het maken van de spelvelden
	start(spellen) {
		this.spellen = spellen;
		this.rn.callFunction("fxMuziek");
	}

	get over() { return this.spellen.length ? this.spellen[0].remainingTime : 0; }

	na(sec, doe) { this.straks.push({ t: this.tijd + sec, doe }); }

	// ------------------------------------------------------------------ geluid
	geluid(naam, db = 0, rust = 0) {
		if (rust && this.tijd - (this.laatst[naam] ?? -99) < rust) return;
		this.laatst[naam] = this.tijd;
		this.rn.callFunction("fxGeluid", naam, db);
	}

	// Elke fruitsoort heeft een vaste toon; een grotere groep speelt er tonen bovenop
	toon(soort, aantal = 1) {
		const n = soort - 1;
		this.geluid("marimba_" + n, -3);
		if (aantal >= 3) this.na(0.08, () => this.geluid("marimba_" + Math.min(9, n + 2), -5));
		if (aantal >= 5) this.na(0.16, () => this.geluid("marimba_" + Math.min(9, n + 4), -5));
	}

	ladder() {
		for (let i = 0; i < 8; i++) this.na(i * 0.045, () => this.geluid("marimba_" + i, -7));
	}

	// ------------------------------------------------------------------ aanraking
	aanraking(x, y) {
		if (this.over <= 0) return;
		if (this.raakGoud(x, y)) return;

		// Dichtstbijzijnde vak van het spelveld
		let vak = null, afstand = Infinity;
		for (const i of this.rn.objects.inst.getAllInstances()) {
			const d = Math.hypot(i.x - x, i.y - y);
			if (d < afstand) { afstand = d; vak = i; }
		}
		if (!vak) return;
		if (afstand > S.misAfstand) { this.mis(x, y); return; }

		const v = vak.instVars, spel = this.spellen[v.player];
		const elem = spel && spel.grid[v.py] && spel.grid[v.py][v.px];
		if (elem) spel.firstElem(elem.id, v.player);
	}

	mis(x, y) {
		const r = this.maak(F.ring, "UI", x, y, 60, 60);
		r.opacity = 0.7;
		this.tween(r, "size", [150, 150], 0.35, "out-sine");
		this.tween(r, "opacity", 0, 0.35, "linear", true);
		this.geluid("papegaai", -6, 3);
	}

	// ------------------------------------------------------------------ hulp voor beelden
	maak(frame, laag, x, y, b, h, kleur) {
		const i = this.rn.objects.sEffect.createInstance(laag, x, y);
		i.animationFrame = frame;
		i.setSize(b, h);
		if (kleur) i.colorRgb = kleur.map(k => k / 255);
		return i;
	}

	tween(i, wat, naar, sec, ease = "out-sine", weg = false) {
		return i.behaviors.Tween.startTween(wat, naar, sec, ease, { destroyOnComplete: weg });
	}

	deeltje(frame, laag, x, y, maat, kleur, vx, vy, val, leven, rem = 0) {
		if (this.deeltjes.length >= S.maxDeeltjes) return;
		const i = this.maak(frame, laag, x, y, maat, maat, kleur);
		i.angle = rnd(0, 6.28);
		this.deeltjes.push({ i, vx, vy, val, leven, t: 0, maat, rem, draai: rnd(-6, 6) });
	}

	// ------------------------------------------------------------------ 1. sapexplosie
	// geraakt = [{ x, y, soort }]
	groep(player, geraakt, bonus) {
		const n = geraakt.length;
		if (!n) return;

		for (const g of geraakt) {
			const k = KLEUR[g.soort] || KLEUR[2];
			const stuks = n > 12 ? 5 : 8;
			for (let i = 0; i < stuks; i++) {
				const a = rnd(0, 6.28), v = rnd(180, 620);
				this.deeltje(i < 3 ? F.stuk : F.druppel, "game", g.x, g.y, i < 3 ? rnd(34, 56) : rnd(14, 34), k,
					Math.cos(a) * v, Math.sin(a) * v - 260, 1500, rnd(0.6, 1.0));
			}
		}

		if (n >= S.druipVanaf)
			for (const g of geraakt.slice(0, 10)) this.druip(g.x + rnd(-40, 40), g.y, KLEUR[g.soort] || KLEUR[2], n);

		this.geluid("sap", n >= S.druipVanaf ? -4 : -10);

		// 7. de aap juicht bij een grote groep
		if (n >= (bonus ? S.groteBom : S.groteGroep)) this.geluid("aap", -3, 4);

		// 8. pestfruit
		if (n >= S.pestGroep && !bonus) this.pest(player, geraakt[0].x, geraakt[0].y);
	}

	druip(x, y, kleur, n) {
		const b = rnd(26, 44), i = this.maak(F.druip, "game", x, y, b, b * 1.4, kleur);
		i.opacity = 0.85;
		const lang = Math.min(1060 - y, rnd(160, 260) + n * 22);
		this.tween(i, "height", Math.max(b * 1.4, lang), rnd(1.1, 1.9), "in-out-sine");
		this.na(1.3, () => { if (!i.isDestroyed) this.tween(i, "opacity", 0, 0.9, "linear", true); });
	}

	// ------------------------------------------------------------------ 2. combo's
	// Geeft terug met hoeveel de punten van deze worp vermenigvuldigd worden
	worp(player, x, y) {
		const c = this.combo[player], oud = c.m;
		c.n = this.tijd - c.t <= S.comboTijd ? c.n + 1 : 1;
		c.t = this.tijd;
		c.m = 1 + S.comboStappen.filter(s => c.n >= s).length;

		if (c.m > 1) {
			const stap = c.m > oud;
			this.bordje(c.m, x, y, stap);
			if (stap) {
				this.geluid("combo_" + c.m, -2);
				this.vuurwerk(x, y, c.m);
				if (c.m >= S.pestCombo) this.pest(player, x, y);
			}
		}
		return c.m * (this.koorts ? S.koortsPunten : 1);
	}

	bordje(m, x, y, groot) {
		const maat = groot ? 300 : 130;
		const i = this.maak(F["x" + m], "UI", Math.min(1740, Math.max(180, x)), Math.min(900, Math.max(200, y - (groot ? 60 : 90))), 20, 20);
		i.angle = rnd(-0.2, 0.2);
		this.tween(i, "size", [maat, maat], 0.28, "out-back");
		this.na(groot ? 0.8 : 0.4, () => {
			if (i.isDestroyed) return;
			this.tween(i, "y", i.y - 90, 0.35, "in-sine");
			this.tween(i, "opacity", 0, 0.35, "linear", true);
		});
	}

	vuurwerk(x, y, m) {
		const knallen = [0, 0, 2, 3, 5][m], vonken = [0, 0, 12, 16, 18][m];
		for (let k = 0; k < knallen; k++)
			this.na(k * 0.16, () => {
				const px = Math.min(1840, Math.max(80, x + (k ? rnd(-300, 300) : 0)));
				const py = Math.min(900, Math.max(120, y - (k ? rnd(0, 300) : 0)));
				const kleur = kies(VUURWERK);
				const r = this.maak(F.ring, "UI", px, py, 30, 30, kleur);
				this.tween(r, "size", [160 + m * 60, 160 + m * 60], 0.45);
				this.tween(r, "opacity", 0, 0.45, "linear", true);
				for (let i = 0; i < vonken; i++) {
					const a = 6.283 * i / vonken, v = rnd(0.8, 1.1) * (260 + m * 90);
					this.deeltje(F.ster, "UI", px, py, rnd(26, 40) + m * 4, kleur, Math.cos(a) * v, Math.sin(a) * v, 420, rnd(0.6, 0.95), 1.6);
				}
			});
	}

	// ------------------------------------------------------------------ 3. junglekoorts
	startKoorts() {
		this.koorts = true;
		this.geluid("koorts", 0);
		this.rn.callFunction("fxTempo", S.koortsTempo);
		const g = this.maak(F.vlak, "BG", 960, 540, 1940, 1100, [255, 100, 60]);
		g.blendMode = "multiply";
		g.opacity = 0;
		this.gloed = g;
		const twee = Settings.players === 2;
		const vlam = this.vlam = this.maak(F.koorts, "UI", twee ? 960 : 1738, twee ? 112 : 828, 20, 20);
		this.vlamMaat = twee ? 190 : 260;
		this.tween(vlam, "size", [this.vlamMaat, this.vlamMaat], 0.5, "out-back");
	}

	// ------------------------------------------------------------------ 4. gouden fruit
	maakGoud() {
		const i = this.rn.objects.sGoud.createInstance("UI", -220, -30);
		const links = Math.random() < 0.5;
		this.goud = { i, t: 0, van: links ? -220 : 2140, naar: links ? 2140 : -220 };
		this.geluid("goud", -12);
	}

	plekGoud() {
		const i = this.goud.i, l = i.height * 550 / 760;
		return [i.x - Math.sin(i.angle) * l, i.y + Math.cos(i.angle) * l];
	}

	raakGoud(x, y) {
		if (!this.goud) return false;
		const [gx, gy] = this.plekGoud();
		if (Math.hypot(gx - x, gy - y) > S.goudStraal) return false;

		this.goud.i.destroy();
		this.volgendGoud();
		// Bij twee spelers krijgt de kant waar het fruit hangt de prijs
		const spel = this.spellen[this.spellen.length === 2 && gx > 960 ? 1 : 0];
		const punten = S.goudPunten * (this.koorts ? S.koortsPunten : 1);
		spel.addScore(spel.player, punten);
		spel.bonusRegen(S.goudBonus);
		this.geluid("goud", 0);
		this.vuurwerk(gx, gy, 3);

		const mid = this.spellen.length === 2 ? (spel.player ? 1440 : 480) : 825, br = this.spellen.length === 2 ? 400 : 650;
		for (let k = 0; k < 22; k++)
			this.na(k * 0.04, () => this.deeltje(F.goud, "UI", mid + rnd(-br, br), -60, rnd(60, 100), null, rnd(-40, 40), rnd(200, 420), 900, 1.5));
		return true;
	}

	volgendGoud() {
		this.goud = null;
		this.goudTijd = this.tijd + rnd(S.goudDaarna[0], S.goudDaarna[1]);
	}

	// ------------------------------------------------------------------ 8. pestfruit
	pest(player, x, y) {
		if (this.spellen.length !== 2) return;
		const ander = this.spellen[1 - player];
		for (let k = 0; k < S.pestAantal; k++) {
			if (this.schillen.filter(s => s.spel === ander).length >= S.pestMax) return;
			const id = this.vrijBlok(ander);
			if (id === null) return;
			this.schillen.push({ i: this.maak(F.schil, "UI", x, y, 172, 158), spel: ander, id, van: [x, y], t: -k * 0.12, klaar: false });
		}
		this.geluid("schil", -3);
	}

	vrijBlok(spel) {
		const bezet = this.schillen.filter(s => s.spel === spel).map(s => s.id);
		const vrij = spel.grid.flat().filter(e => e && !bezet.includes(e.id));
		return vrij.length ? kies(vrij).id : null;
	}

	blok(player, id) {
		return this.rn.objects.blocks.getAllInstances().find(b => b.instVars.id === id && b.instVars.player === player);
	}

	// Ligt er een schil op dit blok? Dan gaat bij deze worp alleen de schil weg.
	schilWeg(player, id) {
		const s = this.schillen.find(q => q.klaar && q.id === id && q.spel.player === player);
		if (!s) return false;
		this.laatVallen(s);
		this.geluid("schil", -6);
		return true;
	}

	laatVallen(s) {
		this.schillen.splice(this.schillen.indexOf(s), 1);
		this.deeltjes.push({ i: s.i, vx: rnd(-200, 200), vy: -420, val: 1700, leven: 0.9, t: 0, maat: 0, rem: 0, draai: rnd(-5, 5) });
	}

	tickSchillen(dt) {
		for (const s of [...this.schillen]) {
			s.t += dt;
			const inVeld = s.spel.grid.some(r => r.some(e => e && e.id === s.id));
			const b = inVeld ? this.blok(s.spel.player, s.id) : null;
			if (!b) {
				// Het blok is al weg: onderweg een ander blok kiezen, anders valt de schil eraf
				const nieuw = s.klaar ? null : this.vrijBlok(s.spel);
				if (nieuw === null) this.laatVallen(s); else s.id = nieuw;
				continue;
			}
			const p = Math.min(1, Math.max(0, s.t / 0.6));
			if (p < 1) {
				s.i.x = s.van[0] + (b.x - s.van[0]) * p;
				s.i.y = s.van[1] + (b.y - s.van[1]) * p - Math.sin(p * Math.PI) * 260;
				s.i.angle = p * 6.283 * 2;
			} else {
				s.klaar = true;
				s.i.x = b.x; s.i.y = b.y - 8; s.i.angle = 0;
				if (s.t > S.pestDuur) this.laatVallen(s);
			}
		}
	}

	// ------------------------------------------------------------------ elke tick
	tick() {
		const dt = this.rn.dt;
		this.tijd += dt;

		for (const s of this.straks.filter(s => s.t <= this.tijd)) {
			this.straks.splice(this.straks.indexOf(s), 1);
			s.doe();
		}

		for (let k = this.deeltjes.length - 1; k >= 0; k--) {
			const d = this.deeltjes[k];
			d.t += dt;
			if (d.t >= d.leven || d.i.y > 1200) { d.i.destroy(); this.deeltjes.splice(k, 1); continue; }
			d.vy += d.val * dt;
			if (d.rem) { const r = Math.exp(-d.rem * dt); d.vx *= r; d.vy *= r; }
			d.i.x += d.vx * dt; d.i.y += d.vy * dt; d.i.angle += d.draai * dt;
			const rest = 1 - d.t / d.leven;
			d.i.opacity = Math.min(1, rest * 2.5);
		}

		if (!this.spellen.length) return;
		this.tickSchillen(dt);

		// 6. muziek die meegroeit
		const over = this.over, duur = this.spellen[0].duration;
		if (this.laag < 1 && over <= duur * S.congasVanaf) { this.laag = 1; this.rn.callFunction("fxVolume", "congas", -4, 3); }
		if (this.laag < 2 && over <= duur * S.trommelsVanaf) { this.laag = 2; this.rn.callFunction("fxVolume", "trommels", -4, 3); }

		if (!this.koorts && over > 0 && over <= S.koortsDuur) this.startKoorts();
		if (this.koorts) {
			// Rode gloed die klopt; licht genoeg om het fruit goed te blijven zien
			this.gloedTijd = Math.min(1, (this.gloedTijd ?? 0) + dt);
			this.gloed.opacity = this.gloedTijd * (0.58 + 0.17 * Math.sin(this.tijd * 7));
			this.vlam.angle = 0.07 * Math.sin(this.tijd * 9);
			for (const l of this.lianen) {
				const nu = 0.17 * Math.sin(this.tijd * 4.5 + l.fase);
				l.i.angle += nu - l.extra;
				l.extra = nu;
			}
		}

		if (this.goud) {
			const g = this.goud;
			g.t += dt;
			const p = g.t / S.goudDuur;
			g.i.x = g.van + (g.naar - g.van) * p;
			g.i.angle = 0.28 * Math.sin(g.t * 3.2);
			if (p >= 1) { g.i.destroy(); this.volgendGoud(); }
		} else if (this.tijd >= this.goudTijd && over > S.goudDuur * 0.7) this.maakGoud();
	}
}
