// =====================================================================================
// WHACK A MOLE V6: alle spelregels staan hier.
// Bovenaan staan de getallen om aan te draaien. Tijden zijn in seconden, afstanden in
// punten van het speelveld (960 x 540).
// =====================================================================================

// Per moeilijkheid: [aan het begin, aan het einde] van de ronde
const NIVEAU = {
	1: { staan: [5.5, 4.2], tegelijk: [1, 2], pauze: [0.9, 0.5], kwaad: 0.10, bommen: false, misKost: false, comboTijd: 8 },	// rustig
	2: { staan: [3.4, 2.1], tegelijk: [2, 3], pauze: [0.7, 0.3], kwaad: 0.20, bommen: true, misKost: true, comboTijd: 5 },		// normaal
	3: { staan: [2.2, 1.3], tegelijk: [2, 4], pauze: [0.45, 0.15], kwaad: 0.25, bommen: true, misKost: true, comboTijd: 3.5 }	// snel
};

const PUNTEN = { blauw: 10, rood: 10, snel: 20, helm: 30, pest: 20, goud: 50, konijn: -20, bom: -30 };

const S = {
	// kans op een bijzondere mol, de rest is gewoon
	kansGoud: 0.07, kansHelm: 0.13, kansSnel: 0.14, kansPest: 0.10,
	snelKeer: 0.6,				// een snelle mol staat maar zo'n deel van de tijd
	helmExtra: 1.2,				// een mol met helm blijft wat langer, want twee keer raken
	comboStappen: [3, 6, 10],	// zoveel keer raak op rij: x2, x3, x4
	koortsDuur: 10, koortsPunten: 2, koortsTegelijk: 6, koortsMuziek: 1.15,
	raakX: 82, raakY: 80,		// zo ruim is een mol raak, gemeten vanaf het midden
	raakKwaad: 0.72,			// konijn en bom moeten echt geraakt worden
	stuiterTijd: 0.35, stuiterAfstand: 130,	// een stuiterende bal telt niet dubbel
	modderTijd: 5, modderAantal: 2, pestBommen: 2,
	pestRust: 6,				// zolang duurt het voor hetzelfde team weer een pestmol krijgt
	molMaat: 132, rand: 26,		// grootte van een mol, en de voorrand van het gat onder het midden
	maxDeeltjes: 120
};

// Beelden in het object sFx
const F = { ster: 0, vonk: 1, ring: 2, modder: 3, spat: 4, rook: 5, knal: 6, x2: 7, x3: 8, x4: 9, vlak: 10, bord: 11 };

const rnd = (a, b) => a + Math.random() * (b - a);
const kies = l => l[Math.floor(Math.random() * l.length)];
const tussen = (r, p) => r[0] + (r[1] - r[0]) * p;
const klem = (v, a, b) => Math.min(b, Math.max(a, v));

export default class Spel {
	constructor(rn, tekstPassend) {
		this.rn = rn;
		this.passend = tekstPassend;
		const g = rn.globalVars;
		this.n = NIVEAU[g.moeilijkheid] || NIVEAU[2];
		this.duur = g.MAX_TIME;
		this.twee = g.players > 1;
		this.spelers = g.players;
		this.tijd = -1;					// een seconde om te kijken
		this.over = false;
		this.koorts = false;
		this.deeltjes = [];
		this.straks = [];
		this.modder = [];
		this.stuiters = [];
		this.teams = [0, 1].slice(0, this.twee ? 2 : 1).map(nr => ({ nr, combo: 0, laatst: -99, m: 1, wacht: 0, pest: -99, score: 0 }));
		this.gaten = rn.objects.Holes.getAllInstances().map(i => ({ i, x: i.x, y: i.y, team: this.twee ? i.instVars.player : 0, mol: null, rust: 0 }));
		// Onderste rij eerst: een nieuwe laag komt telkens onder de vorige, dus zo staat de voorste mol vooraan
		for (const q of [...this.gaten].sort((a, b) => b.y - a.y)) rn.callFunction("maakLaag", q.i.uid);
		g.blue_score = 0; g.red_score = 0; g.time_now = 0;
		this.toonTijd();
		rn.layout.addEventListener("beforelayoutend", () => { this.weg = true; });
	}

	na(sec, doe) { this.straks.push({ t: this.tijd + sec, doe }); }
	geluid(naam, db = 0) { this.rn.callFunction("fxGeluid", naam, db); }

	// ------------------------------------------------------------------ mollen
	soort(team, p) {
		const gewoon = team.nr ? "rood" : "blauw";
		const staan = this.gaten.filter(q => q.team === team.nr && q.mol).map(q => q.mol);
		// Er staat altijd minstens een mol die je wel mag raken
		const goed = staan.some(m => PUNTEN[m.soort] > 0);
		if (goed && !this.koorts && this.tijd > 4 && Math.random() < this.n.kwaad)
			return this.n.bommen && Math.random() < 0.45 ? "bom" : "konijn";
		if (this.tijd < 3) return gewoon;
		let r = Math.random();
		if ((r -= S.kansGoud) < 0) return staan.some(m => m.soort === "goud") ? gewoon : "goud";
		if ((r -= S.kansHelm) < 0) return "helm";
		if ((r -= S.kansSnel) < 0) return "snel";
		if ((r -= S.kansPest) < 0 && this.twee && !this.koorts && this.tijd - team.pest > S.pestRust) { team.pest = this.tijd; return "pest"; }
		return gewoon;
	}

	vrijGat(nr) {
		const vrij = this.gaten.filter(q => q.team === nr && !q.mol && q.rust <= this.tijd);
		return vrij.length ? kies(vrij) : null;
	}

	omhoog(gat, soort) {
		const p = klem(this.tijd / this.duur, 0, 1);
		let staan = tussen(this.n.staan, p) * rnd(0.85, 1.15);
		if (soort === "snel") staan *= S.snelKeer;
		if (soort === "helm") staan *= S.helmExtra;
		if (this.koorts) staan = Math.max(staan, 2);
		const i = this.rn.objects.sMol.createInstance("h_" + gat.i.uid, gat.x, gat.y + S.rand + S.molMaat);
		i.setAnimation(soort);
		i.animationFrame = 0;
		i.setSize(S.molMaat, S.molMaat);
		i.angle = 0;
		i.moveToBottom();
		gat.i.setAnimation(gat.team ? "red" : "blue");
		gat.mol = { i, gat, soort, t: 0, staan, fase: "op", hoog: 0, levens: soort === "helm" ? 2 : 1, blik: rnd(0.4, 1.2), stand: 0, schud: 0 };
		this.geluid("mol_op", -14);
	}

	// Plek van het midden van een mol
	midden(m) { return [m.gat.x, m.gat.y + S.rand - S.molMaat * 0.45 * m.hoog]; }

	tickMol(m, dt) {
		m.t += dt;
		const op = m.soort === "snel" ? 0.16 : 0.26;
		if (m.fase === "op") {
			const p = Math.min(1, m.t / op), q = p - 1;
			m.hoog = 1 + 2.2 * q * q * q + 1.2 * q * q;		// schiet iets door en veert terug
			if (p >= 1) { m.fase = "staat"; m.t = 0; m.hoog = 1; }
		} else if (m.fase === "staat") {
			if (m.t > m.staan) { m.fase = "neer"; m.t = 0; if (PUNTEN[m.soort] > 0 && Math.random() < 0.35 && !this.koorts) { m.stand = 2; this.geluid("giechel", -16); } }
			else if (m.t > m.blik) { m.stand = m.stand === 1 ? 0 : 1; m.blik = m.t + rnd(0.4, 1.1); }
		} else if (m.fase === "raak") {
			m.hoog = 1 - 0.14 * Math.min(1, m.t / 0.08);
			if (m.t > 0.45) { m.fase = "neer"; m.t = 0; }
		} else if (m.fase === "neer") {
			const p = Math.min(1, m.t / 0.24);
			m.hoog = (m.stand === 3 ? 0.86 : 1) * (1 - p * p);
			if (p >= 1) { m.i.destroy(); m.gat.mol = null; m.gat.rust = this.tijd + 0.5; m.gat.i.setAnimation("Default"); return; }
		}
		m.schud = Math.max(0, m.schud - dt);
		const adem = m.fase === "staat" ? 0.025 * Math.sin(m.t * 5) : 0;
		const plat = m.fase === "raak" ? 0.24 * Math.max(0, 1 - m.t / 0.3) : 0;
		m.i.setSize(S.molMaat * (1 - adem + plat), S.molMaat * (1 + adem - plat));
		m.i.x = m.gat.x + (m.schud > 0 ? Math.sin(m.t * 70) * 5 : 0);
		m.i.y = m.gat.y + S.rand + S.molMaat * (1 - m.hoog);
		// Bij de helm is beeld 1 de gebarsten helm: die mag alleen na de eerste klap te zien zijn
		let beeld = m.stand;
		if (m.soort === "helm" && beeld < 2) beeld = m.levens === 1 ? 1 : 0;
		if (m.i.animationFrame !== beeld) m.i.animationFrame = beeld;
	}

	lach(nr) {
		let een = false;
		for (const q of this.gaten) {
			const m = q.mol;
			if (q.team === nr && m && m.fase === "staat" && PUNTEN[m.soort] > 0) { m.stand = 2; m.blik = m.t + 0.8; een = true; }
		}
		if (een) this.geluid("giechel", -5);
	}

	// ------------------------------------------------------------------ aanraking
	raak(x, y) {
		if (this.over || this.tijd < 0) return;
		this.stuiters = this.stuiters.filter(s => this.tijd - s.t < S.stuiterTijd);
		if (this.stuiters.some(s => Math.hypot(s.x - x, s.y - y) < S.stuiterAfstand)) return;

		let beste = null, dichtst = 1;
		for (const q of this.gaten) {
			const m = q.mol;
			if (!m || m.fase === "raak" || m.stand === 3 || m.hoog < 0.3) continue;
			const [mx, my] = this.midden(m);
			let d = Math.hypot((x - mx) / S.raakX, (y - my) / S.raakY);
			if (PUNTEN[m.soort] < 0) d /= S.raakKwaad;
			if (d < dichtst) { dichtst = d; beste = m; }
		}
		// Net naast een mol die al weg duikt of al geraakt is, kost niets
		this.stuiters.push({ x, y, t: this.tijd });
		const vlek = this.modder.find(v => Math.hypot(v.i.x - x, v.i.y - y) < 85);
		if (vlek) this.veeg(vlek);
		if (beste) this.sla(beste, x, y);
		else if (!vlek) this.mis(x, y);
	}

	mis(x, y) {
		const nr = this.twee && x > 480 ? 1 : 0, team = this.teams[nr];
		if (this.n.misKost) { team.combo = 0; team.m = 1; }
		this.hamer(x, y);
		const r = this.maak(F.ring, x, y, 20, 20);
		this.tween(r, "size", [70, 70], 0.3); this.tween(r, "opacity", 0, 0.3, "linear", true);
		for (let k = 0; k < 5; k++) this.deeltje(F.spat, x, y, rnd(6, 13), rnd(-120, 120), rnd(-190, -70), 600, 0.5);
		this.geluid("Miss_2", -4);
		this.lach(nr);
	}

	sla(m, x, y) {
		const team = this.teams[m.gat.team], [mx, my] = this.midden(m);
		this.hamer(mx, my - 34);
		if (m.soort === "bom") return this.bomRaak(m, team, mx, my);
		if (m.soort === "konijn") return this.konijnRaak(m, team, mx, my);

		if (--m.levens > 0) {
			m.schud = 0.35;
			m.t = Math.min(m.t, m.staan * 0.4);			// krijgt weer wat tijd
			this.geluid("klang", -2);
			for (let k = 0; k < 7; k++) this.deeltje(F.vonk, mx, my - 40, rnd(8, 16), rnd(-230, 230), rnd(-280, -60), 700, 0.5);
			return;
		}
		m.fase = "raak"; m.t = 0; m.stand = 3;

		// Combo
		team.combo = this.tijd - team.laatst <= this.n.comboTijd ? team.combo + 1 : 1;
		team.laatst = this.tijd;
		const oud = team.m;
		team.m = 1 + S.comboStappen.filter(s => team.combo >= s).length;
		if (team.m > oud) { this.bordje(team.m, mx, my - 70); this.geluid("combo_" + team.m, -3); }

		const p = PUNTEN[m.soort] * team.m * (this.koorts ? S.koortsPunten : 1);
		this.punten(team, p, mx, my);
		this.geluid("bonk", -1);
		this.duizel(mx, my - 46);
		const r = this.maak(F.ring, mx, my, 40, 40);
		this.tween(r, "size", [165, 165], 0.3); this.tween(r, "opacity", 0, 0.3, "linear", true);
		for (let k = 0; k < 8; k++) {
			const a = rnd(0, 6.28), v = rnd(130, 300);
			this.deeltje(k % 2 ? F.ster : F.vonk, mx, my - 20, rnd(12, 24), Math.cos(a) * v, Math.sin(a) * v - 90, 500, rnd(0.4, 0.8));
		}
		if (m.soort === "goud") {
			this.geluid("goud", 0);
			for (let k = 0; k < 20; k++) this.na(k * 0.03, () => this.deeltje(F.ster, mx + rnd(-90, 90), -20, rnd(20, 38), rnd(-30, 30), rnd(120, 260), 500, 1.3));
		}
		if (m.soort === "pest") this.pest(1 - team.nr, mx, my);
	}

	konijnRaak(m, team, x, y) {
		m.fase = "raak"; m.t = 0; m.stand = 3;
		team.combo = 0; team.m = 1;
		this.punten(team, PUNTEN.konijn, x, y);
		this.geluid("konijn", 0);
	}

	bomRaak(m, team, x, y) {
		m.i.destroy(); m.gat.mol = null; m.gat.rust = this.tijd + 1; m.gat.i.setAnimation("Default");
		team.combo = 0; team.m = 1;
		this.geluid("knal", 0);
		const k = this.maak(F.knal, x, y, 40, 40);
		this.tween(k, "size", [210, 210], 0.18, "out-back");
		this.na(0.2, () => { if (!k.isDestroyed) this.tween(k, "opacity", 0, 0.25, "linear", true); });
		for (let q = 0; q < 8; q++) this.deeltje(F.rook, x, y, rnd(34, 70), rnd(-160, 160), rnd(-200, 40), -40, rnd(0.6, 1.1));
		this.punten(team, PUNTEN.bom, x, y);
		// Alle mollen van deze kant schrikken en duiken weg
		for (const q of this.gaten) if (q.team === team.nr && q.mol && q.mol.fase === "staat") { q.mol.fase = "neer"; q.mol.t = 0; }
	}

	// ------------------------------------------------------------------ punten
	punten(team, p, x, y) {
		const g = this.rn.globalVars;
		team.score = Math.max(0, team.score + p);
		if (team.nr) g.red_score = team.score; else g.blue_score = team.score;
		for (const t of this.rn.objects.Text.getAllInstances())
			if (t.instVars.type === (team.nr ? "scoreRed" : "scoreBlue")) { t.text = String(team.score); this.passend(t, 1); }
		const s = this.rn.objects.SpriteFont.createInstance("FX", klem(x, 70, 890), klem(y - 62, 60, 500));
		s.instVars.type = "punt";
		s.horizontalAlign = "center";
		s.setSize(260, 60);
		s.characterScale = p >= 100 ? 0.62 : 0.5;
		s.text = (p > 0 ? "+" : "") + p;
		s.colorRgb = p < 0 ? [1, 0.3, 0.25] : p >= 50 ? [1, 0.86, 0.2] : [1, 1, 1];
		this.tween(s, "y", s.y - 46, 0.85, "out-sine");
		this.na(0.55, () => { if (!s.isDestroyed) this.tween(s, "opacity", 0, 0.3, "linear", true); });
	}

	bordje(m, x, y) {
		const i = this.maak(F["x" + m], klem(x + 74, 90, 870), klem(y, 90, 450), 10, 10);
		const maat = 92 + m * 12;
		i.angle = rnd(-0.18, 0.18);
		this.tween(i, "size", [maat, maat], 0.28, "out-back");
		this.na(0.9, () => { if (!i.isDestroyed) { this.tween(i, "y", i.y - 50, 0.3, "in-sine"); this.tween(i, "opacity", 0, 0.3, "linear", true); } });
	}

	// ------------------------------------------------------------------ pesten
	pest(nr, x, y) {
		if (!this.twee) return;
		this.geluid("modder", 0);
		if (this.n.bommen && Math.random() < 0.4) {
			for (let k = 0; k < S.pestBommen; k++) this.na(0.35 + k * 0.2, () => { const q = this.vrijGat(nr); if (q && !this.koorts && !this.over) this.vlieg(x, y, q, () => { if (!q.mol && !this.over) this.omhoog(q, "bom"); }); });
			return;
		}
		const gaten = this.gaten.filter(q => q.team === nr && !this.modder.some(v => v.gat === q)).sort((a, b) => (b.mol ? 1 : 0) - (a.mol ? 1 : 0) || Math.random() - 0.5);
		for (const q of gaten.slice(0, S.modderAantal)) this.vlieg(x, y, q, () => {
			if (this.over) return;
			const i = this.maak(F.modder, q.x, q.y - 28, 40, 34);
			i.angle = rnd(-0.4, 0.4);
			this.tween(i, "size", [150, 128], 0.2, "out-back");
			this.modder.push({ i, gat: q, tot: this.tijd + S.modderTijd });
			for (let k = 0; k < 6; k++) this.deeltje(F.spat, q.x, q.y - 28, rnd(10, 20), rnd(-200, 200), rnd(-240, -40), 800, 0.6);
		});
	}

	vlieg(x, y, gat, klaar) {
		const i = this.maak(F.spat, x, y, 46, 46);
		this.deeltjes.push({ i, boog: { x, y, nx: gat.x, ny: gat.y - 28 }, t: 0, leven: 0.55, draai: 9, klaar });
	}

	veeg(v) {
		this.modder.splice(this.modder.indexOf(v), 1);
		for (let k = 0; k < 6; k++) this.deeltje(F.spat, v.i.x + rnd(-40, 40), v.i.y, rnd(10, 22), rnd(-140, 140), rnd(-160, 0), 900, 0.6);
		this.tween(v.i, "opacity", 0, 0.2, "linear", true);
		this.geluid("modder", -8);
	}

	// ------------------------------------------------------------------ mollenkoorts
	startKoorts() {
		this.koorts = true;
		this.geluid("koorts", 0);
		this.rn.callFunction("fxTempo", S.koortsMuziek);
		const v = this.maak(F.vlak, 480, 270, 970, 550, "BG");
		v.colorRgb = [1, 0.42, 0.1]; v.opacity = 0;
		this.gloed = v;
		for (const q of this.gaten) if (q.mol && PUNTEN[q.mol.soort] < 0 && q.mol.fase === "staat") { q.mol.fase = "neer"; q.mol.t = 0; }
		const b = this.maak(F.bord, 480, 270, 30, 8);
		this.tween(b, "size", [560, 118], 0.3, "out-back");
		const t = this.rn.objects.Text.createInstance("FX", 480, 270);
		t.instVars.type = "koorts"; t.instVars.types = "wam_koorts"; t.instVars.title_level = 2; t.instVars.sf_outline = 0;
		t.setSize(500, 90); t.fontFace = "Rubik-ExtraBold"; t.sizePt = 44; t.fontColor = [1, 1, 1];
		t.horizontalAlign = "center"; t.verticalAlign = "center";
		t.text = globalThis.cTranslate.getTranslate("wam_koorts");
		this.na(1.5, () => { for (const o of [b, t]) if (!o.isDestroyed) this.tween(o, "opacity", 0, 0.3, "linear", true); });
	}

	// ------------------------------------------------------------------ beelden
	maak(beeld, x, y, b, h, laag = "FX") {
		const i = this.rn.objects.sFx.createInstance(laag, x, y);
		i.animationFrame = beeld;
		i.setSize(b, h);
		return i;
	}
	tween(i, wat, naar, sec, ease = "out-sine", weg = false) { return i.behaviors.Tween.startTween(wat, naar, sec, ease, { destroyOnComplete: weg }); }
	deeltje(beeld, x, y, maat, vx, vy, val, leven) {
		if (this.deeltjes.length >= S.maxDeeltjes) return;
		const i = this.maak(beeld, x, y, maat, maat);
		i.angle = rnd(0, 6.28);
		this.deeltjes.push({ i, vx, vy, val, leven, t: 0, draai: rnd(-6, 6) });
	}
	hamer(x, y) {
		const i = this.rn.objects.sHammer.createInstance("FX", x + 58, y + 62);
		i.setSize(96, 106);
		i.angle = 0.55;
		this.tween(i, "angle", -0.95, 0.09, "in-sine");
		this.na(0.2, () => { if (!i.isDestroyed) this.tween(i, "opacity", 0, 0.16, "linear", true); });
	}
	duizel(x, y) {
		for (let k = 0; k < 3; k++) this.deeltjes.push({ i: this.maak(F.ster, x, y, 22, 22), rond: { x, y, a: k * 2.094 }, t: 0, leven: 0.65, draai: 4 });
	}

	// ------------------------------------------------------------------ elke tick
	toonTijd() {
		const rest = Math.max(0, Math.ceil(this.duur - Math.max(0, this.tijd)));
		if (rest === this.rest) return;
		this.rest = rest;
		this.rn.globalVars.time_now = this.duur - rest;
		for (const t of this.rn.objects.Text.getAllInstances()) if (t.instVars.type === "timer") { t.text = String(rest); this.passend(t, 1); }
	}

	tick() {
		if (this.weg) return;
		const dt = this.rn.dt;
		this.tijd += dt;
		for (const s of this.straks.filter(s => s.t <= this.tijd)) { this.straks.splice(this.straks.indexOf(s), 1); s.doe(); }
		for (const q of this.gaten) if (q.mol) this.tickMol(q.mol, dt);
		for (const v of [...this.modder]) if (v.tot < this.tijd) { this.modder.splice(this.modder.indexOf(v), 1); this.tween(v.i, "opacity", 0, 0.4, "linear", true); }
		this.tickDeeltjes(dt);
		if (this.gloed) this.gloed.opacity = Math.min(1, (this.gloedT = (this.gloedT ?? 0) + dt)) * (0.30 + 0.10 * Math.sin(this.tijd * 7));
		this.toonTijd();
		if (this.over || this.tijd < 0) return;

		if (!this.koorts && this.duur - this.tijd <= S.koortsDuur) this.startKoorts();
		if (this.tijd >= this.duur) return this.einde();

		const p = klem(this.tijd / (this.duur - S.koortsDuur), 0, 1);
		for (const team of this.teams) {
			const er = this.gaten.filter(q => q.team === team.nr && q.mol && q.mol.fase !== "neer" && q.mol.fase !== "raak");
			let doel = Math.round(tussen(this.n.tegelijk, p)) + (this.spelers === 4 ? 1 : 0);
			if (this.koorts) doel = S.koortsTegelijk;
			// Een konijn of bom telt niet mee, zodat er altijd genoeg te raken is
			const goed = er.filter(q => PUNTEN[q.mol.soort] > 0).length;
			if (goed >= doel || er.length >= doel + 2) { team.wacht = Math.max(team.wacht, 0.05); continue; }
			if ((team.wacht -= dt) > 0) continue;
			const gat = this.vrijGat(team.nr);
			if (gat) this.omhoog(gat, this.soort(team, p));
			team.wacht = this.koorts ? 0.1 : tussen(this.n.pauze, p) * rnd(0.6, 1.4) * (goed ? 1 : 0.3);
		}
	}

	tickDeeltjes(dt) {
		for (let k = this.deeltjes.length - 1; k >= 0; k--) {
			const d = this.deeltjes[k];
			d.t += dt;
			const p = d.t / d.leven;
			if (p >= 1) { d.i.destroy(); this.deeltjes.splice(k, 1); if (d.klaar) d.klaar(); continue; }
			d.i.angle += d.draai * dt;
			if (d.boog) {
				d.i.x = d.boog.x + (d.boog.nx - d.boog.x) * p;
				d.i.y = d.boog.y + (d.boog.ny - d.boog.y) * p - Math.sin(p * Math.PI) * 130;
			} else if (d.rond) {
				const a = d.rond.a + d.t * 9;
				d.i.x = d.rond.x + Math.cos(a) * 46; d.i.y = d.rond.y + Math.sin(a) * 13;
				d.i.opacity = Math.min(1, (1 - p) * 4);
			} else {
				d.vy += d.val * dt;
				d.i.x += d.vx * dt; d.i.y += d.vy * dt;
				d.i.opacity = Math.min(1, (1 - p) * 2.5);
			}
		}
	}

	einde() {
		this.over = true;
		this.geluid("eindfluit", -2);
		for (const q of this.gaten) if (q.mol && q.mol.fase !== "neer") { q.mol.fase = "neer"; q.mol.t = 0; }
		this.na(1.2, () => this.rn.callFunction("naarScore"));
	}
}
