export default {
	gridWidth: [8, 5],  // 0 - Player 1, 1 - player 2
	gridHeight: [5,5],
	players: 2,
	bonus_prob: 20,
	timePerLevel: 6000,
	mode: "more",

	// Alles wat V6 toevoegt. Tijden in seconden.
	effecten: {
		misAfstand: 150,			// verder dan dit (pixels) van een vak is een misser
		maxDeeltjes: 170,			// lager zetten als de computer het zwaar heeft

		druipVanaf: 4,				// vanaf zoveel fruit druipt het sap
		groteGroep: 5,				// de aap juicht
		groteBom: 8,				// de aap juicht bij een bom of raket

		comboTijd: 2.5,				// zo snel moet de volgende worp raak zijn
		comboStappen: [3, 6, 9],	// na zoveel snelle worpen: x2, x3, x4

		koortsDuur: 10,				// laatste seconden van de ronde
		koortsPunten: 2,			// punten keer dit getal
		koortsTempo: 1.12,			// muziek zoveel sneller

		goudEerste: [9, 14],		// eerste gouden fruit na zoveel seconden
		goudDaarna: [14, 20],		// tijd tot het volgende
		goudDuur: 7,				// zo lang zwaait het door beeld
		goudStraal: 170,			// raak binnen dit aantal pixels
		goudPunten: 500,
		goudBonus: 5,				// zoveel bonusblokken vallen erbij

		congasVanaf: 0.7,			// deel van de tijd dat nog over is
		trommelsVanaf: 0.4,

		pestCombo: 3,				// vanaf x3 vliegen er schillen naar de ander
		pestGroep: 6,				// en bij een groep van zoveel fruit
		pestAantal: 3,
		pestMax: 6,					// meer liggen er nooit op een veld
		pestDuur: 10				// daarna valt een schil vanzelf weg
	}
}