// X-Wall Memory - spellogica (V4, junglestijl)
// ------------------------------------------------------------------
// Alle schermen (instellingen, thema's, spel, score) worden hier opgebouwd.
// Thema's staan in themas.js, instelbare waarden in CONFIG hieronder.
import { THEMAS, GROEPEN, LETTERS } from "./themas.js";

export const CONFIG = {
	kijktijd: [6, 4, 2],          // seconden kaarten bekijken: makkelijk, normaal, moeilijk
	misTijd: 1.0,                 // hoe lang een fout paar open blijft
	puntenPaar: 100,
	puntenReeks: 50,              // extra per paar op rij
	raakMarge: 30,                // zoveel pixels naast een kaart telt nog als raak
	terugNaStil: 120,             // seconden zonder aanraking: terug naar het titelscherm
	terugNaScore: 60,
	paren: [2, 4, 6, 8, 10]
};

const STANDAARD = { modus: "solo", paren: 4, niveau: 1, stem: true, speciaal: false, thema: "animals", tab: 0 };
const MODI = [
	["solo", "mem_solo", "1 speler"],
	["race", "mem_race", "Race: 1 tegen 1"],
	["beurt", "mem_beurt", "Om de beurt"]
];
const GEWOON = "Rubik-Medium", RUBIK = "Rubik-Black", JUNGLE = "LuckiestGuy";
const WIT = [1, 1, 1], BRUIN = [.29, .13, .03], GOUD = [1, .86, .36], LICHT = [.85, .96, .78], GROEN = [.36, .8, .3];
const SPELERKLEUR = [[.45, .82, 1], [1, .66, .3]];
const INKT = [.15, .2, .25];
const V = 240 / 280; // breedte / hoogte van een kaart
const SNIPPERS = [[.89, .14, .11], [1, .75, 0], [.17, .71, .17], [.11, .53, .84], [.75, .25, .85], [1, .48, 0]];

const EASE = {
	lin: t => t,
	uit: t => 1 - (1 - t) ** 3,
	in: t => t * t,
	terug: t => 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2,
	golf: t => Math.sin(t * Math.PI)
};
const schud = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const klok = s => { s = Math.max(0, Math.round(s)); return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"); };

// Beste indeling voor n kaarten in een vlak; maat = hoogte van een kaart
export function indeling(n, x0, y0, w, h, max = 330) {
	let best = null;
	for (let c = 1; c <= n; c++) {
		const r = Math.ceil(n / c), cel = Math.min(w / c / V, h / r, max / .93), leeg = c * r - n, s = cel - leeg * 1.5;
		if (!best || s > best.s) best = { s, c, r, cel };
	}
	const { c, r, cel } = best, uit = [];
	const cx = Math.min(w / c, cel * V * 1.12), cy = Math.min(h / r, cel * 1.05);
	for (let i = 0; i < n; i++) {
		const rij = Math.floor(i / c), inRij = rij === r - 1 ? n - c * (r - 1) : c;
		uit.push({ x: x0 + w / 2 + (i % c - (inRij - 1) / 2) * cx, y: y0 + h / 2 + (rij - (r - 1) / 2) * cy });
	}
	return { plekken: uit, maat: cel * .93 };
}

class Memory {
	constructor(rt) {
		this.rt = rt;
		this.maten = new WeakMap(); this.schriften = new Map();
		this.k = { ...STANDAARD };
		this.scherm = "";
		this.leeg();
		rt.addEventListener("tick", () => this.tick(rt.dt));
		rt.addEventListener("pointerdown", e => this.raak(e));
	}

	// ---------- hulpjes ----------
	leeg() { this.schriften.clear(); this.tweens = []; this.timers = []; this.knoppen = []; this.snippers = []; this.kaarten = []; this.vliegen = []; this.wiegers = []; this.bezig = false; this.stil = 0; this.fase = ""; this.laatste = -1; this.t = 0; this.vorige = -1; }
	T(sleutel, anders) { return globalThis.cTranslate?.getTranslate?.(sleutel) || anders; }
	vul(sleutel, anders, wat) { return this.T(sleutel, anders).replace("{*}", wat); } // {*} in de XML = naam of getal
	get nl() { const l = globalThis.cTranslate?.lang; return !l || l === "NL"; }
	roep(naam, ...p) { try { this.rt.callFunction(naam, ...p); } catch (e) { console.warn("Memory:", naam, e); } }
	geluid(n, vol = 0) { this.roep("mem_geluid", n, vol); }
	stem(thema, i) { if (this.k.stem && this.nl) this.roep("mem_stem", "v_" + thema.id + "_" + i); }
	na(sec, fn) { this.timers.push({ t: sec, fn }); }
	tween(o, naar, d, ease = "uit", klaar = null, wacht = 0) { this.tweens.push({ o, naar, van: null, t: -wacht, d, ease: EASE[ease], klaar }); }
	stop(o) { this.tweens = this.tweens.filter(t => t.o !== o); }
	sprite(type, laag, anim, frame, x, y, w, h) {
		const s = this.rt.objects[type].createInstance(laag, x, y);
		s.setAnimation(anim); s.animationFrame = frame; s.width = w; s.height = h;
		return s;
	}
	// Luckiest Guy heeft geen Cyrillisch of Pools; daar gebruiken we Rubik
	get kopfont() { return ["BG", "RU", "PL", "LT", "TR", "TK", "HU", "RO"].includes(globalThis.cTranslate?.lang) ? RUBIK : JUNGLE; }
	get memorywoord() { return ["NL", "EN", "DE", "DU", "IT"].includes(globalThis.cTranslate?.lang || "NL"); }
	tekst(laag, str, x, y, w, h, pt, kleur = WIT, font = RUBIK, uitlijn = "center") {
		const t = this.rt.objects.tekst.createInstance(laag, x, y);
		if (globalThis.cTranslate?.lang === "AR") font = "Tajawal-ExtraBold";
		t.width = w; t.height = h; t.fontFace = font; t.sizePt = pt; t.fontColor = kleur;
		t.horizontalAlign = uitlijn; t.verticalAlign = "center";
		if (globalThis.cTranslate?.lang === "AR") try { t.textDirection = "rtl"; } catch {}
		this.maten.set(t, pt); this.schrijf(t, String(str), true);
		return t;
	}
	// Zet een tekst neer en maakt de letters kleiner als een (vertaalde) tekst niet past
	schrijf(o, str, nieuw = false) {
		if (!o || (!nieuw && o.text === str)) return;
		const pt = this.maten.get(o); if (pt) { const p = this.passend(str, o.width, o.height, pt, o.fontFace); if (p !== o.sizePt) o.sizePt = p; }
		o.text = str;
	}
	passend(str, w, h, pt, font) {
		let c; try { c = this.meet ??= (typeof OffscreenCanvas === "undefined" ? document.createElement("canvas") : new OffscreenCanvas(8, 8)).getContext("2d"); } catch { return pt; }
		for (let p = pt; ; p *= .95) {
			c.font = `${p * 4 / 3}px "${font}"`;
			let regels = 1, regel = "", breed = 0;
			for (const woord of str.split(" ")) {
				const q = regel ? regel + " " + woord : woord;
				if (regel && c.measureText(q).width > w * .98) { regels++; regel = woord; } else regel = q;
				breed = Math.max(breed, c.measureText(regel).width);
			}
			if (p < 9 || (breed <= w * .98 && regels * p * 4 / 3 * 1.2 <= h + 4)) return p === pt ? pt : Math.floor(p * 2) / 2;
		}
	}
	// ---------- woorden en letters op kaarten (komen uit translate.xml) ----------
	kaarttekst(anim, frame) { const s = THEMAS.find(t => t.id === anim)?.tekst?.[frame]; return s ? this.T(s[0], s[1]) : ""; }
	opschrift(s, laag, anim, frame, maat) { // hangt de tekst aan de kaart; tick() laat hem meebewegen
		this.schriften.get(s)?.t.destroy(); this.schriften.delete(s);
		const str = this.kaarttekst(anim, frame);
		if (!str) return null;
		const t = this.tekst(laag, str, s.x, s.y, maat * V * .84, maat * .6, maat * (str.length < 3 ? .34 : .2), INKT);
		this.schriften.set(s, { t, maat }); this.volgKaart(s, t, maat);
		return t;
	}
	volgKaart(s, t, maat) { t.x = s.x; t.y = s.y; t.angleDegrees = s.angleDegrees; t.opacity = s.opacity * Math.max(0, Math.min(1, (s.width / (maat * V) - .5) * 2.2)); }
	achtergrond(naam) { return this.sprite("achtergrond", "achtergrond", naam, 0, 960, 540, 1930, 1086); }
	// Gouden kop met donkere zijkant
	kop(laag, str, x, y, w, pt, kleur = GOUD) {
		const f = this.kopfont, h = pt * 2.4;
		for (const [dx, dy] of [[0, 9], [0, 6], [-3, 2], [3, 2], [0, -3]]) this.tekst(laag, str, x + dx, y + dy, w, h, pt, BRUIN, f);
		return this.tekst(laag, str, x, y, w, h, pt, kleur, f);
	}
	vuurvliegen(n, laag, y0 = 250) {
		for (let i = 0; i < n; i++) {
			const g = 30 + Math.random() * 60;
			this.vliegen.push({ s: this.sprite("ui", laag, "vlieg", 0, 0, 0, g, g), x: Math.random() * 1920, y: y0 + Math.random() * (1060 - y0), f: Math.random() * 9 });
		}
	}
	bladeren(laag) { // palmbladeren links en rechts, draaien om hun rand
		this.wieg(this.sprite("ui", laag, "blad", 0, -60, 540, 760, 1080), 1.6, .9, 0);
		this.wieg(this.sprite("ui", laag, "blad", 1, 1980, 540, 760, 1080), 1.8, .78, 2);
	}
	wieg(s, graden, tempo, fase, meer) { this.wiegers.push({ s, graden, tempo, fase, meer }); }
	beweeg(dt) {
		for (const v of this.vliegen) {
			v.x += Math.sin(this.t * .7 + v.f) * 34 * dt; v.y += Math.cos(this.t * .9 + v.f * 2) * 28 * dt;
			v.s.x = v.x; v.s.y = v.y; v.s.opacity = .25 + .75 * Math.max(0, Math.sin(this.t * 2 + v.f));
		}
		for (const w of this.wiegers) { const a = Math.sin(this.t * w.tempo + w.fase) * w.graden; if (w.meer) w.meer(a); else w.s.angleDegrees = a; }
	}
	thema() { return THEMAS.find(t => t.id === this.k.thema) || THEMAS[0]; }
	label(t) { return this.T("mem_t_" + t.id, t.label); }

	// Knop met aan/uit-stand. k.kies(true/false) wisselt het uiterlijk.
	knop(anim, x, y, w, h, str, doe, o = {}) {
		const s = this.sprite("ui", "spel", anim, 0, x, y, w, h);
		const tx = str == null ? null : this.tekst("tekst", str, x + (o.dx || 0), y - 5 + (o.dy || 0), o.tw || w - 50, h - 16, o.pt || 30, o.kleur || WIT, o.font || RUBIK, o.uitlijn || "center");
		const k = { s, tx, x, y, w, h, doe, extra: [], kies: aan => { s.setAnimation(anim); s.animationFrame = aan ? 1 : 0; s.width = w; s.height = h; if (tx) tx.fontColor = aan ? BRUIN : (o.kleur || WIT); } };
		this.knoppen.push(k);
		return k;
	}
	druk(k) {
		this.geluid("click");
		this.stop(k.s); k.s.width = k.w; k.s.height = k.h;
		this.tween(k.s, { width: k.w * 1.06, height: k.h * .9 }, .16, "golf", () => { k.s.width = k.w; k.s.height = k.h; });
		k.doe(k);
	}
	naar(layout) {
		if (this.bezig) return;
		this.bezig = true;
		if (layout === "Countdown") this.rt.globalVars.COUNTDOWN = 3;
		this.roep("fade_in");
		this.na(.5, () => this.rt.goToLayout(layout));
	}

	// ---------- lus ----------
	tick(dt) {
		if (!this.scherm) return;
		dt = Math.min(dt, .1);
		this.t += dt;
		for (const t of this.timers) t.t -= dt;
		const af = this.timers.filter(t => t.t <= 0);
		if (af.length) { this.timers = this.timers.filter(t => t.t > 0); for (const t of af) t.fn(); }
		for (const t of [...this.tweens]) {
			t.t += dt;
			if (t.t < 0) continue;
			if (!t.van) { t.van = {}; for (const p in t.naar) t.van[p] = t.o[p]; }
			const f = Math.min(1, t.t / t.d), e = t.ease(f);
			for (const p in t.naar) t.o[p] = t.van[p] + (t.naar[p] - t.van[p]) * e;
			if (f >= 1) { this.tweens = this.tweens.filter(q => q !== t); t.klaar?.(); }
		}
		for (const [s, { t, maat }] of this.schriften) this.volgKaart(s, t, maat);
		for (const c of this.snippers) {
			c.vy += 900 * dt; c.vx *= 1 - dt; c.s.x += c.vx * dt; c.s.y += c.vy * dt; c.s.angleDegrees += c.r * dt;
			if (c.s.y > 1130) { c.s.destroy(); c.weg = true; }
		}
		this.snippers = this.snippers.filter(c => !c.weg);
		this.beweeg(dt);
		if (this.scherm === "Spel") this.spelTick(dt);
		if (this.scherm === "Countdown") { this.aftelTick(); return; }
		if (this.scherm !== "StartLayout" && !this.bezig) {
			this.stil += dt;
			if (this.stil > (this.scherm === "Score" ? CONFIG.terugNaScore : CONFIG.terugNaStil)) this.stoppen();
		}
	}
	stoppen() { this.k = { ...STANDAARD }; this.naar("StartLayout"); }
	raak(e) {
		if (!this.scherm || this.scherm === "StartLayout" || this.scherm === "Countdown" || this.bezig) return;
		const [x, y] = this.rt.layout.getLayer("spel").cssPxToLayer(e.clientX, e.clientY);
		this.raakPunt(x, y);
	}
	raakPunt(x, y) {
		this.stil = 0;
		// de knop "Beginscherm" wordt door de events zelf afgehandeld
		for (const b of this.rt.objects.choose_games.getAllInstances()) if (Math.abs(x - b.x) < Math.abs(b.width) / 2 && Math.abs(y - b.y) < Math.abs(b.height) / 2 && this.scherm !== "Spel" && x > 1420) return;
		if (this.scherm === "Spel") return this.spelRaak(x, y);
		for (const k of this.knoppen) if (Math.abs(x - k.x) <= k.w / 2 && Math.abs(y - k.y) <= k.h / 2) return this.druk(k);
		this.mis(x, y);
	}
	mis(x, y) {
		const s = this.sprite("sMiss", "fx", "Animation 1", 0, x, y, 88, 88);
		this.tween(s, { width: 0, height: 0 }, .7, "in", () => s.destroy());
		this.geluid("Miss_2", -8);
	}
	confetti(x, y, n, kracht = 700) {
		for (let i = 0; i < n; i++) {
			const s = this.sprite("ui", "fx", "snipper", 0, x, y, 16, 24), a = Math.random() * Math.PI * 2, v = kracht * (.3 + .7 * Math.random());
			s.colorRgb = SNIPPERS[i % SNIPPERS.length]; s.angleDegrees = Math.random() * 360;
			this.snippers.push({ s, vx: Math.cos(a) * v, vy: Math.sin(a) * v - kracht * .5, r: Math.random() * 600 - 300 });
		}
	}

	// ---------- schermen ----------
	start() {
		this.leeg();
		const naam = this.rt.layout.name;
		this.scherm = "";
		const bouw = { StartLayout: "titel", choosePlayers: "instellingen", Themas: "themas", Countdown: "aftellen", Spel: "spel", Score: "score" }[naam];
		if (!bouw) return;
		// hulpobjecten die alleen in de layout staan om textures vooraf te laden
		for (const o of ["cards", "ui", "tekst", "achtergrond"]) for (const i of this.rt.objects[o].getAllInstances()) if (i.y < -900) i.destroy();
		this.scherm = naam;
		if (naam !== "StartLayout" && naam !== "Countdown") { this.roep("mem_stop"); this.roep("fade_out"); }
		this[bouw]();
	}
	titel() {
		// kaarten aan lianen
		[[330, 210, 5, 0], [700, 130, 3, 2.4], [1220, 120, -3, 2.4], [1590, 200, -5, 1.2]].forEach(([x, y, g, wacht], i) => {
			const l = this.sprite("ui", "spel", "liaan", 0, x, -60, 13, y + 60), s = this.sprite("cards", "spel", "back", 0, x, y, 236, 275);
			this.wieg(null, g, 1.15, i * 1.3, a => {
				const h = a * Math.PI / 180, L = y + 60;
				l.angleDegrees = a; s.angleDegrees = a; s.x = x - Math.sin(h) * L; s.y = -60 + Math.cos(h) * L;
			});
			let paar = null;
			const draai = () => {
				if (i !== 2) { const t = THEMAS[Math.floor(Math.random() * THEMAS.length)]; paar = [t.id, Math.floor(Math.random() * t.n)]; if (i === 1) this.titelpaar = paar; }
				else paar = this.titelpaar || ["animals", 0]; // de middelste twee vormen steeds een paar
				this.draai(s, 275, paar[0], paar[1]);
				this.na(2.6, () => this.draai(s, 275, "back", 0));
			};
			const lus = () => { draai(); this.na(6, lus); };
			this.na(1 + wacht, lus);
		});
		this.kop("fx", "X-WALL", 960, 395, 700, 40, LICHT);
		const logo = this.rt.objects.sLogo?.getFirstInstance?.();
		if (this.memorywoord) { // losse letters die golven
			if (logo) logo.isVisible = false;
			const tot = LETTERS.reduce((a, l) => a + l.adv, 0); let x = 960 - tot / 2;
			LETTERS.forEach((l, i) => {
				const s = this.sprite("ui", "fx", "letter", i, x + l.adv / 2 + l.dx, 620, l.w, l.h); x += l.adv;
				this.wieg(null, 1, 1.96, -i * .26, a => { s.y = 612 - 11 * a; s.angleDegrees = a * 1.5; });
			});
		} else if (logo) {
			const m = Math.min(1250 / logo.width, 370 / logo.height); logo.height *= m; logo.width *= m; logo.y = 630;
			this.wieg(null, 1, 1.6, 0, a => { logo.y = 628 - 9 * a; });
		}
		this.vuurvliegen(26, "fx"); this.bladeren("fx");
		const pil = this.sprite("ui", "spel", "pil", 0, 960, 916, 900, 104);
		this.wieg(null, 1, 3.4, 0, a => { pil.width = 900 + 22 * a; pil.height = 104 + 5 * a; });
	}
	aftellen() {
		this.vuurvliegen(20, "spel"); this.bladeren("fx");
		this.kaart = this.sprite("ui", "spel", "groot", 0, 960, 540, 566, 660);
		this.getal = null; this.nummer = null;
	}
	aftelTick() { // de events tellen af; hier draait de kaart om naar het volgende cijfer
		const n = Math.max(1, Math.min(3, this.rt.globalVars.COUNTDOWN));
		if (n === this.nummer) return;
		this.nummer = n; this.getal?.destroy();
		const k = this.kaart; this.stop(k); k.height = 660;
		this.tween(k, { width: 1 }, .12, "in", () => {
			this.tween(k, { width: 566 }, .2, "terug");
			const [b, h] = [[232, 420], [270, 420], [268, 420]][n - 1];
			const s = this.getal = this.sprite("ui", "tekst", "cijfer", n - 1, 960, 540, 1, h);
			this.tween(s, { width: b }, .2, "terug");
			this.confetti(960, 540, 14, 700);
		});
	}
	draai(s, maat, anim, frame, klaar) {
		if (this.fase === "over") return; // kaarten vallen al uit beeld
		this.stop(s);
		this.tween(s, { width: 0 }, .11, "in", () => {
			s.setAnimation(anim); s.animationFrame = frame; s.height = maat; s.width = 1; this.opschrift(s, "spel", anim, frame, maat);
			this.tween(s, { width: maat * V }, .14, "uit", klaar);
		});
	}
	keuze(groep, waarde, zet) { // laat van een groep knoppen er precies een oplichten
		const teken = () => groep.forEach(k => k.kies(k.waarde === this.k[waarde]));
		groep.forEach(k => k.doe = () => { this.k[waarde] = k.waarde; teken(); zet?.(); });
		teken();
	}
	wis() { // scherm leegmaken om een andere pagina te tonen
		this.schriften.clear(); this.tweens = []; this.timers = []; this.knoppen = []; this.vliegen = []; this.wiegers = []; this.snippers = [];
		for (const o of ["cards", "ui", "tekst", "achtergrond"]) for (const i of this.rt.objects[o].getAllInstances()) i.destroy();
	}
	instellingen(meer = false) {
		this.achtergrond("rustig"); this.vuurvliegen(12, "achtergrond", 100);
		this.kop("tekst", meer ? this.T("mem_meeropties", "MEER OPTIES") : this.T("settings", "INSTELLINGEN"), 960, 92, 1500, 66);
		const kop = (s, x, y, w = 900) => this.tekst("tekst", s, x, y, w, 60, 30, LICHT);
		if (!meer) {
			kop(this.T("mem_spelvorm", "SPELVORM"), 960, 212);
			this.keuze(MODI.map(([id, sl, std], i) => {
				const x = 960 + (i - 1) * 500, k = this.knop("vorm", x, 370, 436, 236, this.T(sl, std), null, { pt: 25, dy: 62, tw: 390 });
				this.sprite("ui", "tekst", "icoon", i, x, 326, 116, 116); k.waarde = id; return k;
			}), "modus");
			kop(this.T("mem_paren", "AANTAL PAREN"), 960, 552);
			this.keuze(CONFIG.paren.map((n, i) => { const k = this.knop("klein", 560 + i * 200, 686, 172, 172, n, null, { pt: 52, tw: 160 }); k.waarde = n; return k; }), "paren");
			this.knop("knop", 330, 960, 440, 140, this.T("mem_meeropties", "MEER OPTIES"), () => { this.wis(); this.instellingen(true); }, { pt: 30 });
		} else {
			kop(this.T("mem_niveau", "MOEILIJKHEID"), 960, 212);
			this.keuze([["mem_makkelijk", "Makkelijk"], ["mem_normaal", "Normaal"], ["mem_moeilijk", "Moeilijk"]].map(([s, a], i) => { const k = this.knop("optie", 560 + i * 400, 322, 376, 140, this.T(s, a), null, { pt: 34 }); k.waarde = i; return k; }), "niveau");
			const aanuit = (x, y, sleutel) => this.keuze([[true, "mem_aan", "Aan"], [false, "mem_uit", "Uit"]].map(([w, s, a], i) => { const k = this.knop("optie", x + (i ? 185 : -185), y, 350, 140, this.T(s, a), null, { pt: 34 }); k.waarde = w; return k; }), sleutel);
			const sx = this.nl ? 1420 : 960;
			if (this.nl) { kop(this.T("mem_voorlezen", "VOORLEZEN"), 500, 480); aanuit(500, 590, "stem"); }
			kop(this.T("mem_speciaal", "SPECIALE KAARTEN"), sx, 480); aanuit(sx, 590, "speciaal");
			["joker", "spiek", "wissel"].forEach((n, i) => {
				const x = sx - 250 + i * 220;
				this.sprite("cards", "spel", "special", i, x, 752, 84, 98);
				this.tekst("tekst", this.T("mem_" + n, n[0].toUpperCase() + n.slice(1)), x + 118, 752, 134, 44, 21, WIT, GEWOON, "left");
			});
			this.knop("knop", 330, 960, 440, 140, this.T("mem_terug", "TERUG"), () => { this.wis(); this.instellingen(); }, { pt: 30 });
		}
		this.knop("start", 960, 955, 600, 176, this.T("mem_kiesthema", "KIES THEMA"), () => this.naar("Themas"), { pt: 46, font: this.kopfont, dy: 5 });
	}
	themas() {
		this.achtergrond("rustig"); this.vuurvliegen(12, "achtergrond", 100);
		this.kop("tekst", this.T("mem_kieseenthema", "KIES EEN THEMA"), 960, 70, 1500, 56);
		this.tabs = GROEPEN.map((g, i) => { const k = this.knop("tab", 480 + i * 480, 168, 460, 104, this.T("mem_g" + i, g), null, { pt: 27 }); k.waarde = i; return k; });
		this.keuze(this.tabs, "tab", () => this.tegels());
		this.tegels();
		this.knop("knop", 210, 985, 320, 120, this.T("mem_terug", "TERUG"), () => this.naar("choosePlayers"), { pt: 28 });
		this.knop("start", 960, 975, 560, 160, this.T("mem_start", "START"), () => this.naar("Countdown"), { pt: 54, font: this.kopfont, dy: 5 });
	}
	tegels() {
		for (const k of this.knoppen.filter(k => k.tegel)) { this.stop(k.s); k.s.destroy(); k.tx.destroy(); k.extra.forEach(e => { this.stop(e); this.schriften.delete(e); e.destroy(); }); }
		this.knoppen = this.knoppen.filter(k => !k.tegel);
		const lijst = THEMAS.filter(t => t.groep === this.k.tab);
		if (!lijst.some(t => t.id === this.k.thema)) this.k.thema = lijst[0].id;
		const kol = lijst.length > 9 ? 5 : 3, w = kol === 5 ? 356 : 480, h = 206;
		const rijen = Math.ceil(lijst.length / kol), y0 = 555 - (rijen - 1) * 109;
		const groep = lijst.map((t, i) => {
			const rij = Math.floor(i / kol), inRij = Math.min(kol, lijst.length - rij * kol);
			const x = 960 + (i % kol - (inRij - 1) / 2) * (w + 12), y = y0 + rij * 218;
			const k = this.knop("tegel", x, y, w, h, this.label(t), null, { pt: kol === 5 ? 19 : 28, dx: kol === 5 ? 74 : 90, tw: kol === 5 ? 176 : 270 });
			const b = kol === 5 ? 138 : 158, bx = x - w / 2 + b / 2 + 20;
			const v = this.sprite("cards", "tekst", t.id, t.icoon, bx, y - 5, b * V * 1.04, b * 1.04); k.extra.push(v); const vo = this.opschrift(v, "tekst", t.id, t.icoon, b * 1.04); if (vo) k.extra.push(vo);
			if (t.paar) { const v2 = this.sprite("cards", "tekst", t.id, t.icoon + t.n, bx + 40, y + 34, b * .66 * V, b * .66); k.extra.push(v2); const o = this.opschrift(v2, "tekst", t.id, t.icoon + t.n, b * .66); if (o) k.extra.push(o); }
			k.waarde = t.id; k.tegel = true; return k;
		});
		this.keuze(groep, "thema");
	}

	// ---------- spel ----------
	spel() {
		const k = this.k, th = this.thema();
		this.achtergrond("rustig"); this.vuurvliegen(8, "achtergrond", 100);
		this.spelers = [0, 1].map(i => ({ i, score: 0, paren: 0, beurten: 0, reeks: 0, open: [], wacht: null }));
		this.beurt = 0; this.tijd = 0;
		this.uitslag = null; this.kaarten = [];
		const race = k.modus === "race";
		if (race) {
			for (const i of [0, 1]) { const s = this.sprite("ui", "achtergrond", "helft", 0, 480 + i * 960, 540, 956, 1090); s.colorRgb = SPELERKLEUR[i]; s.opacity = .17; }
			this.sprite("ui", "achtergrond", "helft", 0, 960, 540, 8, 1090).opacity = .7;
		}
		this.hud();
		const keus = schud([...Array(th.n).keys()]).slice(0, k.paren);
		const extra = schud([0, 1, 2]).slice(0, 2); // bij de race krijgen beide spelers dezelfde
		const vakken = race ? [[24, 124, 912, 940], [984, 124, 912, 940]] : [[50, 124, 1820, 940]];
		vakken.forEach((v, eig) => {
			const d = [];
			for (const i of keus) { d.push({ paar: i, frame: i, anim: th.id }); d.push({ paar: i, frame: th.paar ? i + th.n : i, anim: th.id }); }
			if (k.speciaal) for (const s of extra) d.push({ paar: -1, frame: s, anim: "special", speciaal: ["joker", "spiek", "wissel"][s] });
			schud(d);
			const { plekken, maat } = indeling(d.length, ...v);
			d.forEach((c, i) => {
				const p = plekken[i], s = this.sprite("cards", "spel", c.anim, c.frame, p.x, p.y, 1, 1);
				this.opschrift(s, "spel", c.anim, c.frame, maat); this.tween(s, { width: maat * V, height: maat }, .35, "terug", null, .15 + i * .03);
				this.kaarten.push({ ...c, s, x: p.x, y: p.y, maat, eig, open: true, klaar: false });
			});
		});
		this.fase = "kijken"; this.kijk = CONFIG.kijktijd[k.niveau] + .8;
		this.geluid("clock2", -4);
		if (race) this.telChip = this.sprite("ui", "fx", "chip", 0, 960, 62, 150, 88);
		this.onthoud = this.tekst("fx", "", 960, 62, 760, 90, 42, GOUD);
	}
	hud() {
		const m = this.k.modus, chip = (x, w, f = 0) => this.sprite("ui", "tekst", "chip", f, x, 62, w, 88);
		this.h = {};
		const t = (x, w, kl = WIT, pt = 30) => this.tekst("tekst", "", x, 60, w, 70, pt, kl);
		if (m === "solo") { chip(270, 440); chip(960, 800); chip(1650, 440); this.h = { score: t(270, 420), midden: t(960, 420), beurten: t(1650, 420) }; }
		if (m === "race" || m === "beurt") {
			const x = m === "race" ? [480, 1440] : [330, 1590];
			this.h.chips = x.map(q => chip(q, m === "race" ? 640 : 580));
			this.h.sp = x.map((q, i) => t(q, 560, SPELERKLEUR[i]));
			this.h.midden = m === "beurt" ? t(960, 640, WIT, 34) : null;
		}
		this.hudTekst();
	}
	hudTekst() {
		const h = this.h, k = this.k, s = this.spelers, zet = (o, v) => this.schrijf(o, v);
		const paren = this.T("mem_w_paren", "Paren"), sp = this.T("spelerName2", "Speler");
		zet(h.score, this.T("mem_w_score", "Score") + "  " + s[0].score);
		if (k.modus === "solo") { zet(h.midden, this.fase === "spelen" || this.fase === "klaar" ? klok(this.tijd) : ""); zet(h.beurten, this.T("mem_w_beurten", "Beurten") + "  " + s[0].beurten); }
		if (h.sp) h.sp.forEach((o, i) => {
			zet(o, k.modus === "race" ? `${sp} ${i + 1}    ${s[i].paren} / ${k.paren}` : `${sp} ${i + 1}    ${paren}: ${s[i].paren}`);
			if (k.modus === "beurt") {
				const aan = this.beurt === i && this.fase === "spelen", c = h.chips[i];
				if (c.animationFrame !== (aan ? 1 : 0)) { c.animationFrame = aan ? 1 : 0; c.width = 580; c.height = 88; }
				o.fontColor = aan ? BRUIN : SPELERKLEUR[i];
			}
		});
		if (k.modus === "beurt") { zet(h.midden, this.fase === "spelen" ? this.vul("mem_isbeurt", "{*} is aan de beurt", `${sp} ${this.beurt + 1}`) : ""); h.midden.fontColor = SPELERKLEUR[this.beurt]; }
	}
	spelTick(dt) {
		if (this.fase === "kijken") {
			this.kijk -= dt;
			// bij de race is er in het midden alleen plaats voor het cijfer
			this.schrijf(this.onthoud, (this.k.modus === "race" ? "" : this.T("mem_onthoud", "Onthoud de kaarten!") + "  ") + Math.max(1, Math.ceil(this.kijk)));
			if (this.kijk <= 0) {
				this.onthoud.text = ""; this.telChip?.destroy(); this.telChip = null; this.fase = "wachten";
				this.kaarten.forEach(c => this.dicht(c));
				this.geluid("whoosh_swish_med_01");
				this.na(.35, () => { this.fase = "spelen"; this.roep("mem_muziek", "loop2", -12); });
			}
		} else if (this.fase === "spelen") {
			this.tijd += dt;
		}
		this.hudTekst();
	}
	dicht(c) { c.open = false; this.draai(c.s, c.maat, "back", 0); }
	draaiOpen(c) { c.open = true; this.draai(c.s, c.maat, c.anim, c.frame); }
	spelRaak(x, y) {
		if (this.fase !== "spelen") return;
		if (this.t - this.vorige < .08) return; // stuiterende bal
		let beste = null, da = 1e9;
		for (const c of this.kaarten) { const d = Math.hypot(x - c.x, y - c.y); if (Math.abs(x - c.x) < c.maat * V / 2 + CONFIG.raakMarge && Math.abs(y - c.y) < c.maat / 2 + CONFIG.raakMarge && d < da) { da = d; beste = c; } }
		if (!beste) return this.mis(x, y);
		this.vorige = this.t;
		this.pak(beste);
	}
	spelerVan(c) { return this.spelers[this.k.modus === "race" ? c.eig : this.k.modus === "beurt" ? this.beurt : 0]; }
	pak(c) {
		const p = this.spelerVan(c);
		if (c.klaar || c.open || this.fase !== "spelen") return;
		if (p.spiekt) return;
		if (p.wacht) { // fout paar ligt nog open
			if (this.k.modus === "beurt") return;
			this.foutDicht(p);
		}
		this.geluid("whoosh_swish_med_01"); this.geluid("animal_click");
		if (c.speciaal) return this.speciaal(c, p);
		this.draaiOpen(c); p.open.push(c);
		if (p.open.length < 2) return;
		p.beurten++;
		const [a, b] = p.open;
		if (a.paar === b.paar) this.goed(p, a, b); else this.fout(p, a, b);
	}
	goed(p, a, b) {
		p.open = []; p.reeks++; p.paren++; a.klaar = b.klaar = true;
		const punten = CONFIG.puntenPaar + Math.min(4, p.reeks - 1) * CONFIG.puntenReeks; p.score += punten;
		const th = this.thema(), r = p.reeks, klaar = this.k.modus === "beurt" ? this.spelers[0].paren + this.spelers[1].paren >= this.k.paren : p.paren >= this.k.paren;
		if (klaar) this.fase = "klaar"; // stopt meteen de klok
		this.na(.3, () => {
			if (this.fase === "over") return;
			this.geluid("reeks" + Math.min(5, r)); this.na(.25, () => this.stem(th, a.paar));
			for (const c of [a, b]) {
				const g = this.sprite("ui", "fx", "ring", 0, c.x, c.y, c.maat * .85 * V, c.maat * .85); g.colorRgb = this.k.modus === "race" || this.k.modus === "beurt" ? SPELERKLEUR[p.i] : [1, .75, 0];
				this.tween(g, { width: c.maat * 1.4 * V, height: c.maat * 1.35, opacity: 0 }, .8, "uit", () => g.destroy());
				this.stop(c.s); c.s.height = c.maat; c.s.setAnimation(c.anim); c.s.animationFrame = c.frame; this.opschrift(c.s, "spel", c.anim, c.frame, c.maat); c.s.width = c.maat * V; c.s.height = c.maat;
				this.tween(c.s, { width: c.maat * 1.12 * V, height: c.maat * 1.12 }, .4, "golf", () => { c.s.width = c.maat * V; c.s.height = c.maat; this.tween(c.s, { opacity: .55 }, .5); });
				this.confetti(c.x, c.y, 8, 420);
			}
			const x = (a.x + b.x) / 2, y = (a.y + b.y) / 2;
			const t = this.tekst("fx", (r > 1 ? this.vul("mem_oprij", "{*}× op rij!", r) + "  " : "") + "+" + punten, x, y + 4, 700, 90, 42, BRUIN, this.kopfont);
			const sch = this.sprite("ui", "fx", "tab", 1, x, y, r > 1 ? 480 : 240, 92); t.moveToTop();
			for (const o of [t, sch]) this.tween(o, { y: y - 90, opacity: 0 }, .9, "in", () => o.destroy(), .35);
		});
		if (klaar) this.na(1.5, () => this.einde());
	}
	fout(p, a, b) {
		p.reeks = 0;
		p.wacht = { t: 0 };
		const w = p.wacht;
		this.na(CONFIG.misTijd, () => { if (p.wacht === w) this.foutDicht(p); });
	}
	foutDicht(p) {
		p.wacht = null;
		for (const c of p.open) this.dicht(c);
		p.open = []; this.geluid("Miss_2");
		if (this.k.modus === "beurt") this.beurt = 1 - this.beurt;
	}
	speciaal(c, p) {
		c.klaar = c.open = true;
		this.draai(c.s, c.maat, "special", c.frame, () => this.tween(c.s, { opacity: .55 }, .8, "in"));
		this.geluid("magie"); this.confetti(c.x, c.y, 14, 500);
		const bord = this.kaarten.filter(q => !q.klaar && q.eig === c.eig && !q.speciaal), dicht = bord.filter(q => !q.open);
		if (c.speciaal === "joker") { // vindt een paar voor je
			const a = p.open[0] || dicht[Math.floor(Math.random() * dicht.length)];
			if (!a) return;
			const b = bord.find(q => q !== a && q.paar === a.paar);
			this.na(.35, () => { if (this.fase !== "spelen" || a.klaar || b.klaar) return; if (!a.open) this.draaiOpen(a); this.draaiOpen(b); this.goed(p, a, b); });
			p.spiekt = true; this.na(.4, () => p.spiekt = false);
		}
		if (c.speciaal === "spiek") { // alles even open
			p.spiekt = true;
			for (const q of dicht) this.draai(q.s, q.maat, q.anim, q.frame);
			this.na(1.6, () => { for (const q of dicht) if (!q.klaar) this.draai(q.s, q.maat, "back", 0); });
			this.na(1.9, () => p.spiekt = false);
		}
		if (c.speciaal === "wissel" && dicht.length > 1) { // twee kaarten ruilen van plek
			const [a, b] = schud([...dicht]);
			[a.x, b.x] = [b.x, a.x]; [a.y, b.y] = [b.y, a.y];
			p.spiekt = true;
			for (const q of [a, b]) { q.s.moveToTop(); this.schriften.get(q.s)?.t.moveToTop(); this.tween(q.s, { x: q.x, y: q.y }, .8, "uit"); }
			this.na(.85, () => p.spiekt = false);
		}
	}
	einde() {
		if (this.uitslag) return;
		this.fase = "over";
		const s = this.spelers, k = this.k;
		const u = this.uitslag = { modus: k.modus, tijd: this.tijd, paren: s.map(p => p.paren), beurten: s[0].beurten, score: s[0].score, winnaar: -1, sterren: 0 };
		if (k.modus === "solo") {
			u.score += Math.max(0, Math.round(k.paren * 10 - this.tijd)) * 10;
			const r = u.beurten / k.paren; u.sterren = r <= 1.6 ? 3 : r <= 2.4 ? 2 : 1;
		} else u.winnaar = k.modus === "race" ? (s[0].paren >= k.paren ? 0 : 1) : s[0].paren === s[1].paren ? -1 : s[0].paren > s[1].paren ? 0 : 1;
		this.laatsteUitslag = u;
		for (const c of this.kaarten) { this.stop(c.s); this.tween(c.s, { y: 1300 }, .4 + Math.random() * .5, "in"); }
		this.na(.8, () => this.naar("Score"));
	}

	// ---------- score ----------
	async score() {
		const u = this.laatsteUitslag, k = this.k, th = this.thema();
		this.achtergrond("jungle"); this.vuurvliegen(18, "achtergrond"); this.bladeren("achtergrond");
		this.roep("mem_klaar");
		this.sprite("ui", "spel", "paneel", 0, 960, 430, 1180, 740);
		this.knop("knop", 190, 965, 310, 124, this.T("mem_stoppen", "STOPPEN"), () => this.stoppen(), { pt: 26 });
		this.knop("groen", 585, 965, 450, 150, this.T("mem_nogeen", "NOG EEN KEER"), () => this.naar("Countdown"), { pt: 31, font: this.kopfont, dy: 4 });
		this.knop("knop", 1050, 965, 440, 150, this.T("mem_ander", "ANDER THEMA"), () => this.naar("Themas"), { pt: 31, font: this.kopfont, dy: 4 });
		if (!u) return;
		const kopt = (s, y, pt, kl) => this.kop("tekst", s, 960, y, 1140, pt, kl), tk = (s, y, pt, kl = WIT, f = RUBIK) => this.tekst("tekst", s, 960, y, 1140, pt * 2, pt, kl, f);
		const sp = this.T("spelerName2", "Speler"), paren = this.T("mem_w_paren", "Paren");
		tk(this.label(th) + "  ·  " + paren + ": " + k.paren, 708, 26, LICHT, GEWOON);
		if (u.modus === "race" || u.modus === "beurt") {
			kopt(u.winnaar < 0 ? this.T("mem_gelijk", "Gelijkspel!") : this.vul("mem_wint", "{*} wint!", `${sp} ${u.winnaar + 1}`), 170, 72, u.winnaar < 0 ? GOUD : SPELERKLEUR[u.winnaar]);
			for (const i of [0, 1]) {
				const x = 660 + i * 600, w = u.winnaar === i;
				if (w || u.winnaar < 0) { const s = this.sprite("ui", "tekst", "ster", 0, x, 340, 10, 10); this.tween(s, { width: 190, height: 190 }, .6, "terug", null, .4); }
				this.tekst("tekst", `${sp} ${i + 1}`, x, 480, 500, 70, 36, SPELERKLEUR[i]);
				this.tekst("tekst", u.paren[i], x, 575, 500, 130, 76, WIT);
			}
			this.tekst("tekst", paren, 960, 575, 220, 60, 26, LICHT, GEWOON);
			if (u.winnaar >= 0) this.feest(); else this.confetti(960, 300, 40, 800);
			return;
		}
		kopt(u.sterren === 3 ? this.T("mem_super", "Super gedaan!") : this.T("mem_goed", "Goed gedaan!"), 152, 60, GOUD);
		for (let i = 0; i < 3; i++) {
			const x = 720 + i * 240, y = i === 1 ? 300 : 320;
			this.sprite("ui", "tekst", "ster", 1, x, y, 210, 210);
			if (i < u.sterren) this.na(.5 + i * .45, () => { const s = this.sprite("ui", "tekst", "ster", 0, x, y, 20, 20); this.tween(s, { width: 226, height: 226 }, .4, "terug"); this.geluid("ster" + (i + 1)); this.confetti(x, y, 14, 600); });
		}
		kopt(this.T("mem_w_score", "Score") + "  " + u.score, 498, 58, WIT);
		const rest = `${this.T("mem_w_tijd", "Tijd")} ${klok(u.tijd)}    ·    ${this.T("mem_w_beurten", "Beurten")} ${u.beurten}`;
		tk(rest, 580, 32, WIT, GEWOON);
		if (u.sterren === 3) this.na(1.6, () => this.feest());
		{
			const sl = ["memory3", u.modus, k.thema, k.paren, k.niveau, k.speciaal ? 1 : 0].join("_"), nu = this.scherm;
			let oud = 0;
			try { oud = Number(await this.rt.storage.getItem(sl)) || 0; if (u.score > oud) await this.rt.storage.setItem(sl, u.score); } catch (e) { console.warn("Record niet opgeslagen", e); }
			if (this.scherm !== nu || this.laatsteUitslag !== u) return;
			tk(u.score > oud ? this.T("mem_nieuwrecord", "Nieuw record!") : this.T("mem_record", "Record") + "  " + oud, 640, 28, u.score > oud ? GOUD : LICHT);
		}
	}
	feest() { for (let i = 0; i < 3; i++) this.na(i * .5, () => this.confetti(300 + Math.random() * 1320, 150 + Math.random() * 250, 20, 800)); }
}

// Ook de vaste teksten van Construct (starttekst, knop Beginscherm) passend maken in elke taal; main.js roept dit aan
const vastePt = new WeakMap();
globalThis.memoryPas = t => {
	if (!t?.text) return;
	if (!vastePt.has(t)) vastePt.set(t, t.sizePt);
	t.sizePt = Memory.prototype.passend.call(globalThis.memoryPas, t.text, t.width * .94, t.height, vastePt.get(t), t.fontFace);
};
globalThis.memoryStart = rt => { globalThis.xmemory ??= new Memory(rt); globalThis.xmemory.start(); };
