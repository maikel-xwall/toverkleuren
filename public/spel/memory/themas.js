// Lijst met alle thema's.
// id     = naam van de animatie in het object "cards" (plaatje 0 t/m n-1)
// n      = aantal verschillende paren (minimaal 10)
// paar   = true: twee verschillende kaarten horen bij elkaar; de tweede kaart staat op plaatje i + n
// stem   = geluidsbestand "v_<id>_<nummer>" in de map Sounds
// nl     = true: alleen tonen als de taal Nederlands is (er staat Nederlandse tekst op de kaarten)
export const GROEPEN = ["Plezier", "Woordenschat", "Leren"];
export const THEMAS = [
	{"id": "animals", "label": "Dieren", "groep": 0, "n": 13, "paar": false, "icoon": 0, "nl": false},
	{"id": "colors", "label": "Kleuren", "groep": 0, "n": 11, "paar": false, "icoon": 0, "nl": false},
	{"id": "numbers", "label": "Cijfers", "groep": 0, "n": 12, "paar": false, "icoon": 2, "nl": false},
	{"id": "shapes", "label": "Vormen", "groep": 0, "n": 12, "paar": false, "icoon": 3, "nl": false},
	{"id": "fruit", "label": "Fruit en groente", "groep": 0, "n": 14, "paar": false, "icoon": 0, "nl": false},
	{"id": "vehicles", "label": "Voertuigen", "groep": 0, "n": 12, "paar": false, "icoon": 0, "nl": false},
	{"id": "sport", "label": "Sport", "groep": 0, "n": 12, "paar": false, "icoon": 0, "nl": false},
	{"id": "emoji", "label": "Emoji's", "groep": 0, "n": 12, "paar": false, "icoon": 0, "nl": false},
	{"id": "flags", "label": "Vlaggen", "groep": 0, "n": 12, "paar": false, "icoon": 0, "nl": false},
	{"id": "nl_welkom", "label": "Welkom op school", "groep": 1, "n": 12, "paar": false, "icoon": 0, "nl": false},
	{"id": "nl_ditbenik", "label": "Dit ben ik", "groep": 1, "n": 12, "paar": false, "icoon": 4, "nl": false},
	{"id": "nl_gezond", "label": "Ziek of gezond", "groep": 1, "n": 12, "paar": false, "icoon": 0, "nl": false},
	{"id": "nl_wonen", "label": "Wonen", "groep": 1, "n": 12, "paar": false, "icoon": 7, "nl": false},
	{"id": "nl_omgeving", "label": "Mijn omgeving", "groep": 1, "n": 12, "paar": false, "icoon": 8, "nl": false},
	{"id": "nl_boerderij", "label": "Boerderij", "groep": 1, "n": 12, "paar": false, "icoon": 1, "nl": false},
	{"id": "nl_dierentuin", "label": "Dierentuin", "groep": 1, "n": 12, "paar": false, "icoon": 0, "nl": false},
	{"id": "nl_groeien", "label": "Groeien en bloeien", "groep": 1, "n": 12, "paar": false, "icoon": 0, "nl": false},
	{"id": "nl_herfst", "label": "Herfst", "groep": 1, "n": 12, "paar": false, "icoon": 1, "nl": false},
	{"id": "nl_winter", "label": "Winter", "groep": 1, "n": 12, "paar": false, "icoon": 6, "nl": false},
	{"id": "nl_zomer", "label": "Zomer", "groep": 1, "n": 12, "paar": false, "icoon": 6, "nl": false},
	{"id": "nl_feest", "label": "Feest", "groep": 1, "n": 12, "paar": false, "icoon": 4, "nl": false},
	{"id": "nl_sinterklaas", "label": "Sinterklaas", "groep": 1, "n": 12, "paar": false, "icoon": 10, "nl": false},
	{"id": "nl_kerst", "label": "Kerst", "groep": 1, "n": 12, "paar": false, "icoon": 0, "nl": false},
	{"id": "sums", "label": "Plussommen", "groep": 2, "n": 16, "paar": true, "icoon": 4, "nl": false},
	{"id": "tables", "label": "Tafels", "groep": 2, "n": 16, "paar": true, "icoon": 0, "nl": false},
	{"id": "letters", "label": "Letters", "groep": 2, "n": 14, "paar": true, "icoon": 0, "nl": false},
	{"id": "clock", "label": "Klokkijken", "groep": 2, "n": 12, "paar": true, "icoon": 2, "nl": false},
	{"id": "words", "label": "Woord en plaatje", "groep": 2, "n": 14, "paar": true, "icoon": 0, "nl": true},
	{"id": "young", "label": "Dier en jong", "groep": 2, "n": 10, "paar": true, "icoon": 0, "nl": true}
];
// Gouden titelletters: breedte van het plaatje en ruimte per letter
export const LETTERS = [{"adv": 261, "dx": 2, "w": 320, "h": 440}, {"adv": 158, "dx": 4, "w": 224, "h": 440}, {"adv": 261, "dx": 2, "w": 320, "h": 440}, {"adv": 210, "dx": 0, "w": 276, "h": 440}, {"adv": 200, "dx": 2, "w": 262, "h": 440}, {"adv": 200, "dx": 7, "w": 271, "h": 440}];
