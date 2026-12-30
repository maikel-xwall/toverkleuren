// Dagrecord per game en leeftijd, bewaard op het systeem zelf.
import { GAME } from "./mt_play.js";
export default class {
	constructor(runtime) { this.rn = runtime; this.KEY = "monkeytown." + GAME.id + ".v2."; }
	async day(key, score) {
		const today = new Date().toLocaleDateString(); let o = null; try { o = await this.rn.storage.getItem(this.KEY + key); } catch (e) { console.warn(e); }
		const before = o && o.today === today ? o.best : 0, best = Math.max(before, score); try { await this.rn.storage.setItem(this.KEY + key, { today, best }); } catch (e) { console.warn(e); } return { before, best };
	}
}
