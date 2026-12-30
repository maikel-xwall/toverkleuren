// Zoekt een tekst eerst in translate.xml (het taalbestand dat jullie per taal vervangen).
// Staat hij daar niet in, dan komt hij uit monkeytown_v2.xml, waar alle talen in staan.
export async function loadTexts(runtime, tr) {
	const doc = new DOMParser().parseFromString(await tr.loadFiles("monkeytown_v2.xml"), "text/xml"), all = {};
	for (const l of doc.getElementsByTagName("language")) { const o = all[l.getAttribute("code")] = {}; for (const s of l.getElementsByTagName("string")) o[s.getAttribute("name")] = s.textContent; }
	const own = all[tr.lang === "TK" ? "TR" : tr.lang] || {}, en = all.EN || {}; return key => tr.langs[0][key] ?? own[key] ?? en[key] ?? key;
}
