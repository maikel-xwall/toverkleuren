// Monkey Town - start van de game. Schermen: mt_show.js, spel: mt_play.js, instellingen: mt_config.js.
import Saves from "./saves.js";
import Translator from "./translate.js";
import Show from "./mt_show.js";
import { ATLAS } from "./mt_atlas.js";
import { loadTexts } from "./mt_texts.js";

globalThis.cTranslate = null;
globalThis.cShow = null;

runOnStartup(async runtime => {
	runtime.addEventListener("beforeprojectstart", () => {
		runtime.addEventListener("tick", () => { if (cShow) cShow.tick(runtime.dt); });
		// Werkt met muisklik, touch en de X-Wall-sensor (die een muisklik geeft).
		runtime.addEventListener("pointerdown", e => {
			if (!cShow || !cShow.scene) return; const layer = runtime.layout.getLayer("Play"); if (!layer) return;
			const [x, y] = layer.cssPxToLayer(e.clientX, e.clientY);
			// De Beginscherm-knop telt niet als worp.
			for (const b of runtime.objects.MoreGames.getAllInstances()) if (Math.abs(x - b.x) < 190 && Math.abs(y - b.y) < 45) return;
			cShow.hit(x, y);
		});
	});
});
// Aangeroepen vanuit EV_Loader zodra alles geladen is.
globalThis.mtStart = async runtime => {
	cTranslate = new Translator(runtime); await cTranslate.isReady; cTranslate.text = await loadTexts(runtime, cTranslate);
	cShow = new Show(runtime, cTranslate, new Saves(runtime)); cShow.atlas = ATLAS;
};
globalThis.mtUpdateText = text => { if (text && cTranslate && cTranslate.lang && text.text && text.instVars.types) { cTranslate.updateText(text); if (cTranslate.lang === "AR") text.textDirection = "rtl"; } };
