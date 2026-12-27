// ============================================================================
//  DRAWING GAME - spellogica
//  Alles wat er in LO_Kies en in de teken-levels gebeurt staat in dit bestand.
//  Platen, thema's en sterren aanpassen: zie platen.js
//
//  Spelvormen (this.modus):
//    kleur     voorbeeld nakleuren
//    vrij      alle kleuren mogen
//    geheugen  voorbeeld verdwijnt na een paar tellen
//    reken     som in het vlak, antwoord op de tube
//    woord     kleurnaam in het vlak (taal van de game)
//    engels    kleurnaam in het vlak in het Engels
//    team      twee teams, wie is het eerst klaar?
// ============================================================================
import { PLATEN, LABELS, KLEUREN, STEM } from "./platen.js";

// ---- Instellingen die je veilig kunt aanpassen -----------------------------
const RAAK_MARGE = 48;        // zoveel pixels naast een vlak telt nog als raak
const KIJKTIJD = 5;           // geheugen: seconden voorbeeld aan het begin
const SPIEKTIJD = 2.5;        // geheugen: seconden als je op het vraagteken gooit
const VRIJ_WACHT = 3;         // vrij kleuren: rust na het laatste vlak
const TERUG_NA = 180;         // seconden zonder aanraking -> terug naar het menu
const WIN_TERUG_NA = 40;      // seconden op het winscherm -> terug naar keuze
const VRIJE_KLEUREN = ["rood", "oranje", "geel", "groen", "blauw", "paars"];
const VRIJ_RGB = { rood: [240, 80, 80], oranje: [255, 150, 50], geel: [255, 220, 70], groen: [110, 206, 100], blauw: [90, 170, 245], paars: [175, 115, 235] };

const MODI = ["kleur", "vrij", "geheugen", "reken", "woord", "engels", "team"];
const GEEL = [1, .84, .27], WIT = [1, 1, 1], BLAUW = [.27, .29, .43];

// Terugvalteksten; translate.xml gaat altijd voor
const TEKST = {
	NL: {
		tg_kleur: "Nakleuren", tg_vrij: "Vrij kleuren", tg_geheugen: "Geheugen", tg_reken: "Rekenen", tg_woord: "Woorden", tg_engels: "Engels", tg_team: "2 teams",
		tg_thema0: "Dieren", tg_thema1: "Water en tuin", tg_thema2: "Van alles",
		tg_uitleg_kleur: "Kleur de plaat na. Het voorbeeld staat rechtsboven", tg_uitleg_vrij: "Kies zelf je kleuren!", tg_uitleg_geheugen: "Kijk goed, het voorbeeld verdwijnt!",
		tg_uitleg_reken: "Reken uit en kies de tube met het antwoord", tg_uitleg_woord: "Lees het woord en kies de goede kleur", tg_uitleg_engels: "Lees het Engelse woord en kies de goede kleur", tg_uitleg_team: "Links tegen rechts: wie is het eerst klaar?",
		tg_hint_kleur: "Teken het plaatje na", tg_hint_vrij: "Alles mag!", tg_hint_geheugen: "Vergeten? Raak het vraagteken", tg_hint_reken: "Zoek het antwoord", tg_hint_woord: "Zoek de kleur", tg_hint_engels: "Zoek de kleur",
		tg_goed: "Goed gedaan!", tg_mooi: "Mooi gemaakt!", tg_links: "Links wint!", tg_rechts: "Rechts wint!", progress: "Voortgang",
		kleur_rood: "rood", kleur_oranje: "oranje", kleur_geel: "geel", kleur_groen: "groen", kleur_blauw: "blauw", kleur_paars: "paars", kleur_roze: "roze", kleur_bruin: "bruin", kleur_beige: "beige", kleur_lichtbruin: "lichtbruin"
	},
	EN: {
		tg_kleur: "Colour in", tg_vrij: "Free colouring", tg_geheugen: "Memory", tg_reken: "Maths", tg_woord: "Words", tg_engels: "English", tg_team: "2 teams",
		tg_thema0: "Animals", tg_thema1: "Water and garden", tg_thema2: "Mixed",
		tg_uitleg_kleur: "Copy the picture in the top right corner", tg_uitleg_vrij: "Choose your own colours!", tg_uitleg_geheugen: "Look closely, the example will disappear!",
		tg_uitleg_reken: "Solve the sum and pick the tube with the answer", tg_uitleg_woord: "Read the word and pick the right colour", tg_uitleg_engels: "Read the word and pick the right colour", tg_uitleg_team: "Left against right: who finishes first?",
		tg_hint_kleur: "Copy the picture", tg_hint_vrij: "Anything goes!", tg_hint_geheugen: "Forgot? Hit the question mark", tg_hint_reken: "Find the answer", tg_hint_woord: "Find the colour", tg_hint_engels: "Find the colour",
		tg_goed: "Well done!", tg_mooi: "Beautiful!", tg_links: "Left wins!", tg_rechts: "Right wins!", progress: "Progress",
		kleur_rood: "red", kleur_oranje: "orange", kleur_geel: "yellow", kleur_groen: "green", kleur_blauw: "blue", kleur_paars: "purple", kleur_roze: "pink", kleur_bruin: "brown", kleur_beige: "beige", kleur_lichtbruin: "tan"
	}
};

const E = {
	lin: t => t,
	uit: t => 1 - Math.pow(1 - t, 3),
	in: t => t * t * t,
	veer: t => t >= 1 ? 1 : 1 + Math.pow(2, -9 * t) * Math.sin((t * 9 - .75) * 2.094) * -1,
	terug: t => 1 + 2.7 * Math.pow(t - 1, 3) + 1.7 * Math.pow(t - 1, 2)
};
const rgb1 = c => [c[0] / 255, c[1] / 255, c[2] / 255];
const zelfde = (a, b) => !!a && !!b && a[0] === b[0] && a[1] === b[1] && a[2] === b[2];
const kies = a => a[Math.floor(Math.random() * a.length)];
const schud = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

export default class DrawGame {
	constructor(runtime) {
		this.rn = runtime;
		this.modus = "kleur";
		this.thema = 0;
		this.klaar = new Set();
		this.stemTot = 0;
		this.uitgelegd = "";       // spelvorm waarvan de uitleg al is uitgesproken
		this.reset("");
		runtime.addEventListener("tick", () => this.tick());
		runtime.addEventListener("pointerdown", e => this.pointer(e));
	}

	// ---- hulpfuncties --------------------------------------------------------
	reset(scherm) {
		this.scherm = scherm;      // "", "kies" of "teken"
		this.taken = [];           // lopende animaties
		this.dood = new Set();
		this.stil = 0;             // tijd sinds laatste aanraking
		this.bezig = false;        // schermwissel bezig
		this.pose = null;
		this.stemWacht = "";
	}
	// objecten onder x = -2000 staan er alleen om hun afbeeldingen in het geheugen te houden
	obs(naam) { return this.rn.objects[naam].getAllInstances().filter(i => i.x > -2000); }
	laag(naam) { return this.rn.layout.getLayer(naam); }
	doe(naam, ...p) { return this.rn.callFunction(naam, ...p); }
	geluid(naam) { this.doe("geluid", naam); }
	// Gesproken zin: loopt er nog een, dan wacht de nieuwste tot die klaar is (nooit door elkaar)
	spreek(naam) {
		if (!(naam in STEM)) return;
		if (this.rn.gameTime < this.stemTot) { this.stemWacht = naam; return; }
		this.stemWacht = ""; this.stemTot = this.rn.gameTime + STEM[naam];
		this.geluid(naam);
	}
	// Melanie spreekt Nederlands, dus alleen in de Nederlandse versie
	zeg(naam) { if (this.taal === "NL") this.spreek("nl_" + naam); }
	get taal() { return (globalThis.cTranslate && globalThis.cTranslate.lang) || "NL"; }
	t(sleutel) {
		const v = globalThis.cTranslate ? globalThis.cTranslate.getTranslate(sleutel) : "";
		return v || (this.taal === "NL" ? TEKST.NL : TEKST.EN)[sleutel] || "";
	}
	maak(soort, laag, x, y) { return this.rn.objects[soort].createInstance(laag, x, y); }
	weg(i) { if (i && !this.dood.has(i)) { this.dood.add(i); i.destroy(); } }
	// animatie: f(voortgang 0..1) gedurende 'duur' seconden, na 'wacht' seconden
	ani(duur, f, { wacht = 0, ease = E.uit, klaar = null, ob = null } = {}) {
		const a = { t: -wacht, duur, f, ease, klaar, ob };
		this.taken.push(a); return a;
	}
	na(sec, f) { return this.ani(0, () => {}, { wacht: sec, klaar: f }); }
	tekst(laag, x, y, b, h, inhoud, pt, kleur = [1, 1, 1]) {
		const t = this.maak("Text", laag, x, y);
		t.instVars.types = ""; t.instVars.type = "dg";
		this.zetTekst(t, x, y, b, h, inhoud, pt, kleur);
		return t;
	}
	zetTekst(t, x, y, b, h, inhoud, pt, kleur) {
		t.x = x; t.y = y; t.width = b; t.height = h; t.angle = 0; t.opacity = 1; t.isVisible = true;
		t.fontFace = this.taal === "AR" ? "Tajawal-ExtraBold" : "Rubik-Bold";
		t.sizePt = pt; t.fontColor = kleur;
		t.horizontalAlign = "center"; t.verticalAlign = "center";
		t.text = inhoud;
	}
	naarScherm(layout) {
		if (this.bezig) return;
		this.bezig = true;
		this.doe("fade_in");
		this.na(.5, () => { this.scherm = ""; this.rn.goToLayout(layout); });
	}

	tick() {
		if (!this.scherm) return;
		if (this.stemWacht && this.rn.gameTime >= this.stemTot) this.spreek(this.stemWacht);
		const dt = Math.min(this.rn.dt, .1);
		const nu = this.taken; this.taken = [];
		for (const a of nu) {
			if (a.stop || (a.ob && this.dood.has(a.ob))) continue;
			a.t += dt;
			if (a.t < 0) { this.taken.push(a); continue; }
			const p = a.duur > 0 ? Math.min(1, a.t / a.duur) : 1;
			a.f(a.ease(p));
			if (p < 1) this.taken.push(a);
			else if (a.klaar) a.klaar();
			if (!this.scherm) return;
		}
		if (this.pose) this.pose(dt);
		if (this.scherm === "teken") this.tekenTick(dt);
		this.stil += dt;
		if (this.stil > TERUG_NA && !this.bezig) this.naarScherm("LO_Menu");
	}

	pointer(e) {
		if (!this.scherm || this.bezig) return;
		const [x, y] = this.laag("Game").cssPxToLayer(e.clientX, e.clientY);
		this.stil = 0;
		if (this.scherm === "kies") this.kiesRaak(x, y); else this.tekenRaak(x, y);
	}

	// ---- keuzescherm ---------------------------------------------------------
	menu() { this.reset(""); this.klaar.clear(); this.modus = "kleur"; this.thema = 0; this.uitgelegd = ""; }

	kiesStart() {
		this.reset("kies");
		this.kaarten = this.obs("sKaart").filter(k => k.instVars.rol !== "");
		const vind = soort => this.obs("Text").filter(t => t.instVars.type.startsWith(soort)).sort((a, b) => a.instVars.type < b.instVars.type ? -1 : 1);
		vind("modus").forEach((t, i) => { t.text = this.t("tg_" + MODI[i]); if (this.taal === "AR") t.fontFace = "Tajawal-ExtraBold"; });
		vind("thema").forEach((t, i) => { t.text = this.t("tg_thema" + i); if (this.taal === "AR") t.fontFace = "Tajawal-ExtraBold"; });
		this.uitleg = vind("uitleg")[0];
		this.uitleg.instVars.types = "";
		// De plaatjes horen bij de kaart waar ze op staan
		const pl = this.obs("sTatgetImage");
		this.vakken = this.kaarten.filter(k => k.instVars.rol === "kaart").sort((a, b) => a.instVars.nr - b.instVars.nr).map(k => ({
			kaart: k,
			plaat: pl.reduce((a, b) => Math.hypot(b.x - k.x, b.y - k.y) < Math.hypot(a.x - k.x, a.y - k.y) ? b : a),
			sterren: this.obs("sKaart").filter(s => s.animationName === "ster" && Math.abs(s.x - k.x) < k.width / 2 && Math.abs(s.y - k.y) < k.height / 2).sort((a, b) => a.x - b.x),
			vink: this.obs("sKaart").find(s => s.animationName === "vink" && Math.abs(s.x - k.x) < k.width / 2 && Math.abs(s.y - k.y) < k.height / 2)
		}));
		this.kiesVerversen();
	}
	kiesVerversen() {
		for (const k of this.kaarten) {
			const { rol, nr } = k.instVars;
			if (rol === "modus") k.colorRgb = MODI[nr] === this.modus ? GEEL : WIT;
			if (rol === "thema") k.colorRgb = nr === this.thema ? GEEL : WIT;
		}
		this.uitleg.text = this.t("tg_uitleg_" + this.modus);
		const lijst = PLATEN.filter(p => p.thema === this.thema);
		this.vakken.forEach((v, i) => {
			const p = v.info = lijst[i];
			for (const o of [v.kaart, v.plaat, ...v.sterren, v.vink]) o.isVisible = !!p;
			if (!p) return;
			v.plaat.setAnimation(p.anim);
			const s = Math.min(330 / p.b, 250 / p.h);
			v.sterren.forEach((st, n) => { st.animationFrame = n < p.sterren ? 0 : 1; });
			v.vink.isVisible = this.klaar.has(p.layout);
			this.ani(.35, q => { v.plaat.width = p.b * s * q; v.plaat.height = p.h * s * q; }, { ease: E.terug, wacht: i * .04 });
			v.plaat.width = v.plaat.height = 1;
		});
	}
	kiesRaak(x, y) {
		const terug = this.obs("sBackButton")[0];
		if (terug && terug.containsPoint(x, y)) { this.geluid("Button Click"); this.naarScherm("LO_Menu"); return; }
		let beste = null, af = 30;
		for (const k of this.kaarten) {
			if (!k.isVisible) continue;
			const d = Math.hypot(Math.max(0, Math.abs(x - k.x) - k.width / 2), Math.max(0, Math.abs(y - k.y) - k.height / 2));
			if (d < af) { af = d; beste = k; }
		}
		if (!beste) return;
		const { rol, nr } = beste.instVars;
		this.geluid("clickSettings");
		if (rol === "modus") { this.modus = MODI[nr]; this.kiesVerversenKnoppen(); this.uitgelegd = this.modus; this.zeg("uitleg_" + this.modus); }
		else if (rol === "thema") { if (nr !== this.thema) { this.thema = nr; this.taken = []; this.kiesVerversen(); } }
		else {
			const p = this.vakken.find(v => v.kaart === beste).info;
			beste.colorRgb = GEEL;
			this.plaat = p;
			this.rn.globalVars.gekozenLevel = p.layout;
			this.naarScherm("LO_Countdown");
		}
	}
	kiesVerversenKnoppen() {
		for (const k of this.kaarten) if (k.instVars.rol === "modus") k.colorRgb = MODI[k.instVars.nr] === this.modus ? GEEL : WIT;
		this.uitleg.text = this.t("tg_uitleg_" + this.modus);
	}
	aftellen() {
		this.scherm = "";
		const t = this.obs("Text").find(t => t.instVars.type === "start");
		if (t) { t.instVars.types = ""; t.text = this.t("tg_uitleg_" + this.modus); }
		if (this.uitgelegd !== this.modus) { this.uitgelegd = this.modus; this.zeg("uitleg_" + this.modus); }
	}

	// ---- tekenen: opbouw -----------------------------------------------------
	// Stap 1: voordat het masker op het DrawingCanvas wordt geplakt
	voorbereiden() {
		this.reset("");
		const lay = this.rn.layout.name;
		this.plaat = PLATEN.find(p => p.layout === lay) || this.plaat;
		this.team = this.modus === "team";
		const m = this.obs("sMask")[0];
		const beelden = this.obs("sImages");
		const maskAnim = m.animationName;
		const ox = m.x, oy = m.y, mb = m.width, mh = m.height;
		this.kanten = [{ vlakken: [], tubes: [], kleur: null, x: ox, y: oy, s: 1 }];
		this.extra = [];           // vaste witte stukjes zonder kleur
		const info = i => ({ anim: i.animationName, fr: i.animationFrame, id: i.instVars.iUID, col: i.instVars.colors, x: i.x, y: i.y, b: i.width, h: i.height });
		const bron = beelden.map(i => ({ inst: i, ...info(i) }));
		if (this.team) {
			const s = Math.min(560 / mb, 680 / mh, 1);
			this.kanten = [650, 1270].map(cx => ({ vlakken: [], tubes: [], kleur: null, x: cx, y: 565, s }));
			const m2 = this.maak("sMask", "mask", 1270, 565);
			m2.setAnimation(maskAnim);
			[m, m2].forEach((q, k) => { q.x = this.kanten[k].x; q.y = 565; q.width = mb * s; q.height = mh * s; });
		}
		this.kanten.forEach((K, k) => {
			for (const b of bron) {
				let i = b.inst;
				if (k === 1) {
					i = this.maak("sImages", "Game", 0, 0);
					i.setAnimation(b.anim); i.animationFrame = b.fr;
					i.instVars.iUID = b.id; i.instVars.colors = b.col;
				}
				i.x = K.x + (b.x - ox) * K.s; i.y = K.y + (b.y - oy) * K.s;
				i.width = b.b * K.s; i.height = b.h * K.s; i.colorRgb = WIT;
				if (b.col === "") { this.extra.push(i); continue; }
				K.vlakken.push({ inst: i, id: b.id, doel: b.col.split(",").map(Number), nu: null, beurt: 0, x: i.x, y: i.y, anim: b.anim, fr: b.fr, label: null });
			}
		});
	}

	// Stap 2: het masker staat op het canvas, het spel begint
	start() {
		this.scherm = "teken"; this.stil = 0;
		this.speelt = true; this.gewonnen = false; this.winTijd = 0; this.rust = 0;
		const G = "Game";
		const cirkel = this.cirkel = this.obs("sImageBGCircle")[0], doel = this.doel = this.obs("sTatgetImage")[0];
		const hint = this.obs("Text").find(t => t.instVars.type === "start");
		this.voortgang = this.obs("Text").find(t => t.instVars.type === "progress");
		if (hint) { hint.instVars.types = ""; hint.text = this.team ? "" : this.t("tg_hint_" + this.modus); hint.isVisible = !this.team; }
		if (hint && !this.team) {
			const bg = this.vlak(1693, 482, 410, 100, WIT); bg.setAnimation("knop"); bg.width = 410; bg.height = 100;
			hint.x = 1693; hint.y = 479; hint.width = 370; hint.height = 90; hint.sizePt = 20; hint.fontColor = BLAUW; hint.moveToTop();
		}
		this.laag("wint").isVisible = false;
		this.laag("progess").isVisible = !this.team;
		this.balk = this.obs("sProgress")[0]; if (this.balk) this.balk.width = 0;
		if (this.voortgang) {      // bovenop de balk; stond eronder en was dus niet te zien
			this.voortgang.moveToLayer(this.laag("trans"));
			this.voortgang.x = 960; this.voortgang.y = 1012; this.voortgang.sizePt = 30; this.voortgang.fontColor = BLAUW;
			this.voortgang.instVars.types = ""; this.voortgang.isVisible = !this.team;
		}

		// Kleuren van deze plaat, in de volgorde van de tubes in de layout
		const oudeKaart = this.obs("sColors").sort((a, b) => a.y - b.y), oudeTube = this.obs("sTub").sort((a, b) => a.y - b.y);
		let kleuren = oudeKaart.map(c => c.colorRgb.map(v => Math.round(v * 255)));
		if (this.modus === "vrij") kleuren = VRIJE_KLEUREN.map(n => VRIJ_RGB[n]);
		const n = kleuren.length;
		const ys = n > 4 ? kleuren.map((_, i) => 172 + i * 126) : oudeKaart.map(c => c.y);
		this.kanten.forEach((K, k) => kleuren.forEach((c, i) => {
			const nieuw = k > 0 || i >= oudeKaart.length;
			const kaart = nieuw ? this.maak("sColors", G, 0, 0) : oudeKaart[i];
			const tube = nieuw ? this.maak("sTub", G, 0, 0) : oudeTube[i];
			const s = n > 4 ? .85 : 1;
			kaart.width = 497; kaart.height = 166 * (n > 4 ? .74 : 1); kaart.angle = k ? Math.PI : 0;
			tube.width = (i % 2 ? 347 : 341) * s; tube.height = (i % 2 ? 105 : 115) * s; tube.angle = 0;
			tube.animationFrame = i % 2;
			if (k > 0) tube.width = -tube.width;
			kaart.colorRgb = rgb1(c); tube.colorRgb = rgb1(c);
			kaart.y = tube.y = ys[i];
			const T = { kaart, tube, rgb: c, k, naam: this.kleurnaam(c), badge: null, b: tube.width, h: tube.height };
			this.zetKaart(T, 210);
			tube.x = k ? 1790 : 130;
			tube.moveToTop();
			K.tubes.push(T);
		}));

		if (this.team) {
			cirkel.x = doel.x = 960; cirkel.y = doel.y = 118;
			cirkel.width = cirkel.height = 226;
			const s = Math.min(178 / this.plaat.b, 178 / this.plaat.h);
			doel.width = this.plaat.b * s; doel.height = this.plaat.h * s;
			for (const K of this.kanten) {
				K.balkBg = this.vlak(K.x, 1012, 520, 58, BLAUW);
				K.balk = this.vlak(K.x - 252, 1012, 1, 42, GEEL); K.balk.isVisible = false;
				K.pct = this.tekst("UI", K.x, 1012, 500, 60, "0%", 26);
			}
		}
		if (this.modus === "vrij") cirkel.isVisible = doel.isVisible = false;
		if (this.modus === "geheugen") {
			this.vraag = this.tekst("UI", cirkel.x, cirkel.y, 300, 300, "?", 150);
			this.vraag.opacity = 0;
			this.verberg(KIJKTIJD);
		}
		if (["reken", "woord", "engels"].includes(this.modus)) this.labels();
		for (const K of this.kanten) this.kiesTube(K, K.tubes[0], false);
		this.tel();
	}
	vlak(x, y, b, h, kleur) {
		const v = this.maak("sKaart", "UI", x, y);
		v.setAnimation("vlak"); v.instVars.rol = ""; v.x = x; v.y = y; v.width = b; v.height = h; v.colorRgb = kleur; v.angle = 0; v.opacity = 1; v.isVisible = true;
		return v;
	}
	// x = hoe ver de kleurbalk het scherm in steekt; werkt voor elke oorsprong van het object
	zetKaart(T, x) {
		T.kx = x;
		const r = T.kaart.getBoundingBox();
		T.kaart.x += T.k ? 1920 - x - r.left : x - r.right;
	}
	kleurnaam(c) { return KLEUREN[c.join(",")] || Object.keys(VRIJ_RGB).find(n => zelfde(VRIJ_RGB[n], c)) || ""; }

	verberg(na) {
		if (this.spiek) this.spiek.stop = true;
		this.doel.opacity = 1; this.vraag.opacity = 0; this.zichtbaar = true;
		this.spiek = this.ani(.4, p => { this.doel.opacity = 1 - p; this.vraag.opacity = p; }, { wacht: na, klaar: () => { this.zichtbaar = false; } });
	}

	// Sommen of woorden in de vlakken
	labels() {
		const K = this.kanten[0], reken = this.modus === "reken";
		this.doel.isVisible = false;
		const ic = this.vlak(this.cirkel.x, this.cirkel.y, 230, 230, WIT);
		ic.setAnimation("icoon"); ic.animationFrame = MODI.indexOf(this.modus); ic.width = ic.height = 230;
		if (reken) {
			const st = this.plaat.sterren;
			const keuze = schud(st === 1 ? [3, 4, 5, 6, 7, 8, 9, 10] : st === 2 ? [6, 8, 9, 11, 12, 13, 14, 15, 16, 18] : [12, 16, 18, 20, 24, 30, 36, 40]);
			K.tubes.forEach((T, i) => {
				T.antwoord = keuze[i];
				T.som = schud(sommen(keuze[i], st)); T.somNr = 0;
				const b = this.maak("sKaart", "Game", 105, T.tube.y);
				b.setAnimation("rond"); b.instVars.rol = ""; b.width = 124; b.height = 88; b.colorRgb = WIT; b.angle = 0; b.opacity = 1; b.isVisible = true;
				T.badge = b;
				this.tekst("Game", 105, T.tube.y, 124, 88, String(keuze[i]), 42, BLAUW);
			});
		}
		const gehad = new Map();
		for (const v of K.vlakken) {
			// vlakken met hetzelfde nummer worden samen gekleurd: één label is genoeg
			const T = K.tubes.find(T => zelfde(T.rgb, v.doel)), L = LABELS[v.anim + ":" + v.fr];
			const g = gehad.get(v.id) || { T, vs: [] }; g.vs.push({ v, L }); gehad.set(v.id, g);
		}
		for (const { T, vs } of gehad.values()) {
			const best = vs.filter(q => q.L).sort((a, b) => b.L[3] - a.L[3])[0];
			const naam = T ? T.naam : "";
			const woord = !T ? "" : reken ? T.som[T.somNr++ % T.som.length] : this.modus === "engels" ? TEKST.EN["kleur_" + naam] : this.t("kleur_" + naam);
			let pt = 0;
			if (best && woord) pt = Math.min(best.L[3] * best.v.inst.height * .62, best.L[2] * best.v.inst.width / (woord.length * .62) * .75, 46);
			if (pt < 18) {           // te klein voor een label: alvast inkleuren
				for (const { v } of vs) { v.nu = v.doel; v.inst.colorRgb = rgb1(v.doel); }
				continue;
			}
			const i = best.v.inst;
			best.v.label = this.tekst("Game", i.x + (best.L[0] - .5) * i.width, i.y + (best.L[1] - .5) * i.height, best.L[2] * i.width + 60, 90, woord, Math.round(pt), BLAUW);
		}
	}

	// ---- tekenen: raken ------------------------------------------------------
	masker(x, y) {
		if (x < 0 || y < 0 || x >= 1920 || y >= 1080) return 0;
		this.doe("maskerOp", x, y);
		return Math.round(this.rn.globalVars.maskerWaarde);
	}
	// Zoek het vlak onder het punt en anders het dichtstbijzijnde vlak
	zoek(x, y) {
		const K = this.kanten[this.team && x > 960 ? 1 : 0];
		const ids = new Set(K.vlakken.map(v => v.id));
		for (const zeker of [true, false]) {
			for (let r = 0; r <= RAAK_MARGE; r += 8) {
				const n = r === 0 ? 1 : 12;
				for (let a = 0; a < n; a++) {
					const px = x + Math.cos(a / n * 6.2832) * r, py = y + Math.sin(a / n * 6.2832) * r;
					const id = this.masker(px, py);
					// randpixels kunnen toevallig op een ander nummer lijken: check de buren
					if (ids.has(id) && (!zeker || (this.masker(px + 3, py) === id && this.masker(px, py + 3) === id))) return { K, id };
				}
			}
		}
		return null;
	}
	tekenRaak(x, y) {
		if (this.gewonnen) { if (this.winTijd > 2.2) { this.geluid("Button Click"); this.naarScherm("LO_Kies"); } return; }
		if (!this.speelt) return;
		const terug = this.obs("sBackButton")[0];
		if (terug && terug.containsPoint(x, y)) { this.geluid("Button Click"); this.naarScherm("LO_Kies"); return; }
		if (this.modus === "geheugen" && !this.zichtbaar && Math.hypot(x - this.cirkel.x, y - this.cirkel.y) < 215) { this.geluid("Pop"); this.verberg(SPIEKTIJD); return; }
		// Verftube?
		const K = x < 350 ? this.kanten[0] : this.team && x > 1570 ? this.kanten[1] : null;
		if (K) {
			const T = K.tubes.reduce((a, b) => Math.abs(b.tube.y - y) < Math.abs(a.tube.y - y) ? b : a);
			if (Math.abs(T.tube.y - y) < 110) { this.kiesTube(K, T, true); return; }
		}
		const raak = this.zoek(x, y);
		if (raak) this.verf(raak.K, raak.id, x, y);
		else this.spetter(x, y, (this.team && x > 960 ? this.kanten[1] : this.kanten[0]).kleur.rgb);
	}
	kiesTube(K, T, metGeluid) {
		K.kleur = T;
		for (const q of K.tubes) {
			const van = q.kx, naar = q === T ? 300 : 210;
			if (q.schuif) q.schuif.stop = true;
			q.schuif = this.ani(.3, p => this.zetKaart(q, van + (naar - van) * p));
		}
		if (T.pop) T.pop.stop = true;
		T.pop = this.ani(.22, p => { const s = 1 + .12 * Math.sin(p * Math.PI); T.tube.width = T.b * s; T.tube.height = T.h * s; }, { ease: E.lin });
		if (metGeluid) {
			this.geluid("clickSettings");
			if (this.modus === "engels" || this.taal === "EN") this.spreek("en_" + T.naam);
			else this.zeg(T.naam);
		}
	}
	verf(K, id, x, y) {
		const vs = K.vlakken.filter(v => v.id === id), T = K.kleur;   // kleur van dít moment onthouden
		const quiz = ["reken", "woord", "engels"].includes(this.modus);
		this.geluid("Swoosh");
		const d = this.maak("sPink", "UI", x, -200);
		d.width = 61; d.height = 83; d.colorRgb = rgb1(T.rgb); d.opacity = 1; d.angle = 0;
		const beurt = ++this.worp || (this.worp = 1);
		for (const v of vs) v.beurt = beurt;
		this.ani(.28, p => { d.y = -200 + (y + 200) * p; }, { ob: d, ease: E.lin, klaar: () => {
			this.weg(d);
			this.geluid("Pop");
			this.plons(x, y, T.rgb);
			for (const v of vs) {
				if (v.beurt !== beurt) continue;                      // later geraakt door iemand anders
				if (quiz && v.nu) continue;                           // al goed opgelost
				const goed = zelfde(v.doel, T.rgb);
				const van = v.nu ? rgb1(v.nu) : WIT, naar = rgb1(T.rgb);
				if (v.verloop) v.verloop.stop = true;
				if (quiz && !goed) {
					v.verloop = this.ani(.6, p => { v.inst.colorRgb = van.map((q, i) => q + (naar[i] - q) * (1 - Math.abs(2 * p - 1))); }, { ease: E.lin, klaar: () => { v.inst.colorRgb = van; } });
				} else {
					v.nu = T.rgb;
					v.verloop = this.ani(.3, p => { v.inst.colorRgb = van.map((q, i) => q + (naar[i] - q) * p); }, { klaar: () => { v.inst.colorRgb = naar; } });
					if (quiz && v.label) { const L = v.label; v.label = null; this.ani(.2, p => { L.opacity = 1 - p; }, { ob: L, klaar: () => this.weg(L) }); }
				}
				if (!goed && this.modus !== "vrij") this.schud(v);
			}
			if (this.modus !== "vrij" && vs.some(v => !zelfde(v.doel, T.rgb)) && !(quiz && vs.every(v => v.nu))) this.geluid("fout");
			this.rust = 0;
			this.tel();
		} });
	}
	schud(v) {
		if (v.wiebel) v.wiebel.stop = true;
		v.wiebel = this.ani(.45, p => { const o = Math.sin(p * 25) * 9 * (1 - p); v.inst.x = v.x + o; }, { ease: E.lin, klaar: () => { v.inst.x = v.x; } });
	}
	plons(x, y, c) {
		const f = this.maak("FX_pink", "UI", x, y);
		f.colorRgb = rgb1(c); f.opacity = 1; f.angle = 0; f.width = f.height = 10;
		this.ani(.35, p => { f.width = f.height = 10 + 150 * p; f.opacity = 1 - p; }, { ob: f, klaar: () => this.weg(f) });
	}
	spetter(x, y, c) {
		for (let n = 0; n < 3; n++) {
			const s = this.maak("sInk", "Game", x - (n === 2 ? 32 : 0), y);
			s.animationFrame = n; s.colorRgb = rgb1(c); s.angle = 0; s.opacity = 1;
			const y0 = s.y, b = s.width, h = s.height;
			this.ani(2, p => { if (n === 0) { s.width = b * (1 + .2 * p); s.height = h * (1 + .2 * p); } else s.y = y0 + 64 * p; s.opacity = p > .7 ? (1 - p) / .3 : 1; }, { ob: s, ease: E.lin, klaar: () => this.weg(s) });
		}
	}

	// ---- voortgang en winnen -------------------------------------------------
	tel() {
		if (!this.speelt) return;
		for (const K of this.kanten) {
			const goed = K.vlakken.filter(v => this.modus === "vrij" ? v.nu : zelfde(v.nu, v.doel)).length;
			const deel = goed / K.vlakken.length, pct = Math.round(deel * 100) + "%";
			K.vol = goed === K.vlakken.length;
			if (this.team) {
				const van = K.balk.width, naar = Math.max(1, 504 * deel);
				if (deel > 0) K.balk.isVisible = true;
				this.ani(.3, p => { K.balk.width = van + (naar - van) * p; K.balk.x = K.x - 252 + K.balk.width / 2; });
				K.pct.text = pct;
			} else {
				if (this.voortgang) this.voortgang.text = this.t("progress") + ": " + pct;
				if (this.balk) { const van = this.balk.width, naar = 778 * deel; this.ani(.3, p => { this.balk.width = van + (naar - van) * p; }); }
			}
			if (K.vol && this.modus !== "vrij") { this.winnaar = K; this.speelt = false; this.na(.9, () => this.win()); return; }
		}
	}
	tekenTick(dt) {
		if (this.gewonnen) {
			this.winTijd += dt;
			if (this.winTijd > WIN_TERUG_NA && !this.bezig) this.naarScherm("LO_Kies");
		} else if (this.modus === "vrij" && this.speelt && this.kanten[0].vol) {
			this.rust += dt;
			if (this.rust > VRIJ_WACHT) { this.speelt = false; this.winVrij(); }
		}
	}
	sterren(laag, x, y, spreiding) {
		for (let i = 0; i < 32; i++) {
			const s = this.maak("sStar", laag, x, y), a = Math.random() * 6.2832, r = spreiding * (.45 + .55 * Math.random()), g = 50 + 36 * Math.random();
			s.width = s.height = g; s.opacity = 1; s.angle = a;
			this.ani(.8 + Math.random() * .8, p => { s.x = x + Math.cos(a) * r * p; s.y = y + Math.sin(a) * r * p; s.angle = a + 3 * p; }, { ob: s,
				klaar: () => this.ani(.25, p => { s.width = s.height = g * (1 - p); }, { ob: s, klaar: () => this.weg(s) }) });
		}
	}
	win() {
		this.gewonnen = true; this.winTijd = 0; this.klaar.add(this.plaat.layout);
		const p = this.plaat, d = this.doel, W = "wint";
		this.geluid("Donation Received");
		this.laag(W).isVisible = true;
		if (this.voortgang) this.voortgang.isVisible = false;
		const straal = this.maak("sRays", W, 960, 500); straal.width = straal.height = 10; straal.opacity = 1;
		this.ani(.5, q => { straal.width = straal.height = 10 + 1115 * q; }, { ob: straal, wacht: .4 });
		d.moveToLayer(this.laag(W)); d.moveToTop();
		d.isVisible = true; d.opacity = 1; d.x = 960; d.y = 490;
		const s = Math.min(760 / p.h, 900 / p.b), b = p.b * s, h = p.h * s;
		this.ani(.9, q => { d.width = Math.max(1, b * q); d.height = Math.max(1, h * q); }, { ease: E.veer, klaar: () => {
			this.sterren(W, 960, 490, 620); d.moveToTop();
			this.geluid("Reward Game Cartoon");
			if (p.geluid) this.na(.5, () => this.geluid(p.geluid));
			this.leef(d, p.einde, b, h);
		} });
		const txt = this.team ? this.t(this.winnaar === this.kanten[0] ? "tg_links" : "tg_rechts") : this.t("tg_goed");
		this.winTekst(W, txt);
		this.na(1.3, () => this.zeg(!this.team ? "goed" : this.winnaar === this.kanten[0] ? "links" : "rechts"));
	}
	winVrij() {
		// Het eigen kunstwerk blijft staan
		this.gewonnen = true; this.winTijd = 0; this.klaar.add(this.plaat.layout);
		this.geluid("Reward Game Cartoon"); this.geluid("Applause");
		for (const T of this.kanten[0].tubes) { T.kaart.isVisible = false; T.tube.isVisible = false; }
		this.sterren("UI", this.kanten[0].x, this.kanten[0].y, 640);
		this.laag("progess").isVisible = false; if (this.voortgang) this.voortgang.isVisible = false;
		this.winTekst("UI", this.t("tg_mooi"));
		this.na(1, () => this.zeg("mooi"));
	}
	winTekst(laag, inhoud) {
		const bg = this.maak("sKaart", laag, 960, 1000), t = this.tekst(laag, 960, 1000, 900, 110, inhoud, 48, BLAUW);
		bg.setAnimation("knop"); bg.instVars.rol = ""; bg.colorRgb = GEEL; bg.angle = 0; bg.opacity = 1; bg.isVisible = true;
		bg.width = 1; bg.height = 1; t.opacity = 0;
		this.ani(.5, q => { bg.width = 760 * q; bg.height = 120 * q; t.opacity = Math.max(0, Math.min(1, q)); }, { ease: E.terug, wacht: .8 });
	}

	// ---- de plaat komt tot leven ---------------------------------------------
	leef(d, soort, b, h) {
		let T = 0;
		const S = Math.sin, PI = Math.PI;
		// geeft [dx, dy, hoek in graden, schaal x, schaal y]
		const doen = {
			vlieg: t => {                                   // raket: aftrillen, wegvliegen, terug van onderen
				const c = t % 6;
				if (c < 1.2) return [S(t * 60) * 5, S(t * 47) * 4, 0, 1, 1];
				if (c < 2.4) return [0, -1300 * E.in((c - 1.2) / 1.2), 0, .96, 1.06];
				if (c < 3.6) return [0, 1300 * (1 - E.uit((c - 2.4) / 1.2)), 0, .98, 1.03];
				return [0, S(t * 3) * 10, S(t * 2) * 2, 1, 1];
			},
			rijd: t => {                                    // auto: rijdt links weg en komt rechts terug
				const c = t % 5.5, hob = Math.abs(S(t * 14)) * -7;
				if (c < .8) return [0, S(t * 50) * 3, 0, 1, 1];
				if (c < 2.2) return [-1700 * E.in((c - .8) / 1.4), hob, 1.5, 1, 1];
				if (c < 3.8) return [1700 * (1 - E.uit((c - 2.2) / 1.6)), hob, -1, 1, 1];
				return [0, S(t * 20) * 2, 0, 1, 1];
			},
			zwem: t => [S(t * 1.1) * 260, S(t * 2.2) * 40, S(t * 5) * 4, 1 + S(t * 10) * .03, 1 - S(t * 10) * .02],
			zweef: t => [S(t * .8) * 160, S(t * 1.6) * 45, S(t * .8) * 6, 1, 1],
			fladder: t => [S(t * 1.2) * 230, S(t * 2.4) * 70, S(t * 1.2) * 10, .72 + .28 * Math.abs(Math.cos(t * 7)), 1],
			kruip: t => [-(((t * 60) % 240) < 120 ? (t * 60) % 240 : 240 - (t * 60) % 240) + 60, 0, 0, 1 + S(t * 4) * .06, 1 - S(t * 4) * .05],
			dobber: t => [S(t * 1.3) * 60, S(t * 2.6) * 45, S(t * 1.3) * 5, 1 - S(t * 5.2) * .06, 1 + S(t * 5.2) * .06],
			stamp: t => {                                   // dino: stampt en brult
				const c = t % 3.4;
				if (c < 2) return [S(t * PI * 1.5) * 50, -Math.abs(S(t * PI * 3)) * 28, S(t * PI * 1.5) * 5, 1, 1];
				return [S(t * 70) * 7, 0, -6, 1.07, 1.07];
			},
			spring: t => { const j = Math.abs(S(t * 3.6)); return [S(t * 1.2) * 90, -j * 130, S(t * 1.2) * 4, 1 + (.12 - j * .16), 1 - (.12 - j * .16)]; },
			draai: t => [0, S(t * 2) * 14, S(t * 1.5) * 14, 1 + S(t * 4) * .05, 1 + S(t * 4) * .05],
			wuif: t => [0, 0, S(t * 1.8) * 6, 1 + S(t * 3.6) * .02, 1 - S(t * 3.6) * .02],
			dans: t => [S(t * 4) * 45, -Math.abs(S(t * 8)) * 26, S(t * 4) * 9, 1, 1],
			knik: t => [0, 0, S(t * 2) > .3 ? 11 : S(t * 2) < -.3 ? -11 : S(t * 2) * 36, 1, 1 + S(t * 6) * .02]
		};
		const f = doen[soort] || doen.draai;
		this.pose = dt => {
			T += dt;
			const inl = Math.min(1, T / .4), [dx, dy, a, sx, sy] = f(T);
			d.x = 960 + dx * inl; d.y = 490 + dy * inl; d.angle = a * inl * PI / 180;
			d.width = b * (1 + (sx - 1) * inl); d.height = h * (1 + (sy - 1) * inl);
		};
	}
}

// Alle sommen met deze uitkomst, passend bij het aantal sterren
function sommen(u, sterren) {
	const s = [];
	for (let a = 1; a < u; a++) if (a <= 10 && u - a <= (sterren > 1 ? 20 : 9)) s.push(`${a} + ${u - a}`);
	if (sterren > 1) for (let b = 2; b < 10; b++) if (u + b <= 20) s.push(`${u + b} - ${b}`);
	if (sterren > 2) { const k = []; for (let a = 2; a <= 10; a++) if (u % a === 0 && u / a > 1 && u / a <= 10) k.push(`${a} x ${u / a}`); return k.length > 1 ? k : k.concat(s); }
	return s;
}
