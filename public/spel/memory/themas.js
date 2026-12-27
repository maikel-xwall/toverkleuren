// Lijst met alle thema's.
// id     = naam van de animatie in het object "cards" (plaatje 0 t/m n-1)
// n      = aantal verschillende paren (minimaal 10)
// paar   = true: twee verschillende kaarten horen bij elkaar; de tweede kaart staat op plaatje i + n
// stem   = geluidsbestand "v_<id>_<nummer>" in de map Sounds
// tekst  = woorden of letters op de kaarten: plaatjesnummer -> [sleutel in translate.xml, Nederlandse tekst als de sleutel ontbreekt]
export const GROEPEN = ["Plezier", "Woordenschat", "Leren"];
export const THEMAS = [
	{"id": "animals", "label": "Dieren", "groep": 0, "n": 13, "paar": false, "icoon": 0},
	{"id": "colors", "label": "Kleuren", "groep": 0, "n": 11, "paar": false, "icoon": 0},
	{"id": "numbers", "label": "Cijfers", "groep": 0, "n": 12, "paar": false, "icoon": 2},
	{"id": "shapes", "label": "Vormen", "groep": 0, "n": 12, "paar": false, "icoon": 3},
	{"id": "fruit", "label": "Fruit en groente", "groep": 0, "n": 14, "paar": false, "icoon": 0},
	{"id": "vehicles", "label": "Voertuigen", "groep": 0, "n": 12, "paar": false, "icoon": 0},
	{"id": "sport", "label": "Sport", "groep": 0, "n": 12, "paar": false, "icoon": 0},
	{"id": "emoji", "label": "Emoji's", "groep": 0, "n": 12, "paar": false, "icoon": 0},
	{"id": "flags", "label": "Vlaggen", "groep": 0, "n": 12, "paar": false, "icoon": 0},
	{"id": "nl_welkom", "label": "Welkom op school", "groep": 1, "n": 12, "paar": false, "icoon": 0},
	{"id": "nl_ditbenik", "label": "Dit ben ik", "groep": 1, "n": 12, "paar": false, "icoon": 4},
	{"id": "nl_gezond", "label": "Ziek of gezond", "groep": 1, "n": 12, "paar": false, "icoon": 0},
	{"id": "nl_wonen", "label": "Wonen", "groep": 1, "n": 12, "paar": false, "icoon": 7},
	{"id": "nl_omgeving", "label": "Mijn omgeving", "groep": 1, "n": 12, "paar": false, "icoon": 8},
	{"id": "nl_boerderij", "label": "Boerderij", "groep": 1, "n": 12, "paar": false, "icoon": 1},
	{"id": "nl_dierentuin", "label": "Dierentuin", "groep": 1, "n": 12, "paar": false, "icoon": 0},
	{"id": "nl_groeien", "label": "Groeien en bloeien", "groep": 1, "n": 12, "paar": false, "icoon": 0},
	{"id": "nl_herfst", "label": "Herfst", "groep": 1, "n": 12, "paar": false, "icoon": 1},
	{"id": "nl_winter", "label": "Winter", "groep": 1, "n": 12, "paar": false, "icoon": 6},
	{"id": "nl_zomer", "label": "Zomer", "groep": 1, "n": 12, "paar": false, "icoon": 6},
	{"id": "nl_feest", "label": "Feest", "groep": 1, "n": 12, "paar": false, "icoon": 4},
	{"id": "nl_sinterklaas", "label": "Sinterklaas", "groep": 1, "n": 12, "paar": false, "icoon": 10},
	{"id": "nl_kerst", "label": "Kerst", "groep": 1, "n": 12, "paar": false, "icoon": 0},
	{"id": "sums", "label": "Plussommen", "groep": 2, "n": 16, "paar": true, "icoon": 4},
	{"id": "tables", "label": "Tafels", "groep": 2, "n": 16, "paar": true, "icoon": 0},
	{"id": "letters", "label": "Letters", "groep": 2, "n": 14, "paar": true, "icoon": 0, "tekst": {"0": ["mem_letter01_groot", "A"], "1": ["mem_letter02_groot", "B"], "2": ["mem_letter03_groot", "D"], "3": ["mem_letter04_groot", "E"], "4": ["mem_letter05_groot", "F"], "5": ["mem_letter06_groot", "G"], "6": ["mem_letter07_groot", "H"], "7": ["mem_letter08_groot", "J"], "8": ["mem_letter09_groot", "K"], "9": ["mem_letter10_groot", "M"], "10": ["mem_letter11_groot", "N"], "11": ["mem_letter12_groot", "Q"], "12": ["mem_letter13_groot", "R"], "13": ["mem_letter14_groot", "T"], "14": ["mem_letter01_klein", "a"], "15": ["mem_letter02_klein", "b"], "16": ["mem_letter03_klein", "d"], "17": ["mem_letter04_klein", "e"], "18": ["mem_letter05_klein", "f"], "19": ["mem_letter06_klein", "g"], "20": ["mem_letter07_klein", "h"], "21": ["mem_letter08_klein", "j"], "22": ["mem_letter09_klein", "k"], "23": ["mem_letter10_klein", "m"], "24": ["mem_letter11_klein", "n"], "25": ["mem_letter12_klein", "q"], "26": ["mem_letter13_klein", "r"], "27": ["mem_letter14_klein", "t"]}},
	{"id": "clock", "label": "Klokkijken", "groep": 2, "n": 12, "paar": true, "icoon": 2},
	{"id": "words", "label": "Woord en plaatje", "groep": 2, "n": 14, "paar": true, "icoon": 0, "tekst": {"14": ["mem_woord_huis", "huis"], "15": ["mem_woord_boom", "boom"], "16": ["mem_woord_vis", "vis"], "17": ["mem_woord_kat", "kat"], "18": ["mem_woord_zon", "zon"], "19": ["mem_woord_maan", "maan"], "20": ["mem_woord_boek", "boek"], "21": ["mem_woord_stoel", "stoel"], "22": ["mem_woord_ei", "ei"], "23": ["mem_woord_sleutel", "sleutel"], "24": ["mem_woord_deur", "deur"], "25": ["mem_woord_brood", "brood"], "26": ["mem_woord_hond", "hond"], "27": ["mem_woord_paraplu", "paraplu"]}},
	{"id": "young", "label": "Dier en jong", "groep": 2, "n": 10, "paar": true, "icoon": 0, "tekst": {"10": ["mem_jong_kalf", "kalf"], "11": ["mem_jong_veulen", "veulen"], "12": ["mem_jong_lam", "lam"], "13": ["mem_jong_kuiken", "kuiken"], "14": ["mem_jong_puppy", "puppy"], "15": ["mem_jong_big", "big"], "16": ["mem_jong_kitten", "kitten"], "17": ["mem_jong_welp", "welp"], "18": ["mem_jong_kikkervisje", "kikkervisje"], "19": ["mem_jong_rups", "rups"]}}
];
// Gouden titelletters: breedte van het plaatje en ruimte per letter
export const LETTERS = [{"adv": 261, "dx": 2, "w": 320, "h": 440}, {"adv": 158, "dx": 4, "w": 224, "h": 440}, {"adv": 261, "dx": 2, "w": 320, "h": 440}, {"adv": 210, "dx": 0, "w": 276, "h": 440}, {"adv": 200, "dx": 2, "w": 262, "h": 440}, {"adv": 200, "dx": 7, "w": 271, "h": 440}];
