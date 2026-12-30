// Monkey Town - instellingen die je veilig kunt aanpassen.
export const CONFIG = {
	title: 1,					// titelscherm 1 t/m 5
	seconds: { small: 90, big: 90 },	// speeltijd per leeftijd
	finaleAt: 22,				// zoveel seconden voor het einde start de finale (samen gooien)
	finaleHits: { small: 10, big: 16 },	// zoveel keer raken in de finale
	reach: { small: 1.45, big: 1.15 },	// hoe ruim een doel telt als geraakt (1 = precies de tekening)
	sameBall: { seconds: 0.12, pixels: 60 },	// een bal die twee tikken geeft telt maar een keer
	hintAfter: 9,				// zoveel seconden zonder raak: Oehlie helpt
	helpAfter: 10,				// samen gooien en zo lang niemand gooit: Oehlie helpt zelf mee
	chooseAfter: 30,			// instelscherm: kiest na zoveel seconden zelf de kleinste groep
	resultLock: 3,				// eindscherm: zoveel seconden geen aanraking
	resultSeconds: 30,			// eindscherm: daarna vanzelf terug naar het titelscherm
	menuHello: 35,				// titelscherm: zo vaak roept Oehlie iets
	volume: { menu: -10, game: -13, duck: -22, voice: 3, oehlie: 0, sound: 0 }	// in decibel
};
export const COL = { ink: "#3a2a55", white: "#ffffff", purple: "#7a35a8", purpleDark: "#5a2380", green: "#8cc63f", greenDark: "#5f9422", yellow: "#ffd22e", orange: "#ff8a2b", red: "#f2503b", cream: "#fff8e6", sky: "#7fd6f7" };
export const PARTY = ["#ff5a5f", "#ffc928", "#3fb6ff", "#6fd04c", "#b06bff", "#ff8a2b", "#ff6fb5"];
