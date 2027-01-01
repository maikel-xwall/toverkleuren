// Zoekt lichaamspunten met MediaPipe Pose, buiten het spel om, zodat het beeld vloeiend blijft. Alles gebeurt op dit toestel.
import { FilesetResolver, PoseLandmarker } from '../tijdrace/mp/vision_bundle.mjs';
// het herkenningsbestand (20 MB) delen we met Tijdrace, dan hoeft de telefoon het maar één keer op te halen
// de bibliotheek wil gebruikscijfers naar Google sturen. Dat mag hier niet: dit onderdeel praat alleen met onze eigen site
const eigen = u => new URL(u?.url ?? u, location.href).origin === location.origin, haal = self.fetch.bind(self);
self.fetch = (u, o) => eigen(u) ? haal(u, o) : Promise.resolve(new Response(null, { status: 204 }));
const open = XMLHttpRequest.prototype.open;
XMLHttpRequest.prototype.open = function (w, u, ...r) { if (!eigen(u)) throw new Error('alleen eigen site'); return open.call(this, w, u, ...r); };
let fabriek, bestanden, lezers = [], bron = 'GPU', bezig = Promise.resolve();
const maak = async n => {
  bestanden ??= await FilesetResolver.forVisionTasks(new URL('../tijdrace/mp', import.meta.url).href, true);
  // het hulpbestand meldt zich maar één keer, daarom bewaren we het voor de volgende speler
  if (!fabriek) { await import('../tijdrace/mp/vision_wasm_module_internal.js'); fabriek = self.ModuleFactory; }
  lezers.forEach(l => l.close()); lezers = [];
  for (let i = 0; i < n; i++) { self.ModuleFactory = fabriek; lezers.push(await PoseLandmarker.createFromOptions(bestanden, { baseOptions: { modelAssetPath: new URL('../tijdrace/mp/pose_landmarker_lite.task', import.meta.url).href, delegate: bron }, runningMode: 'VIDEO', numPoses: 1 })); }
};
// kleuren van shirt, broek, hoofd en schoenen op de lichaamspunten, zodat de game elke speler blijft herkennen. Zelfde volgorde als Herkenner.Plekken. Er gaan alleen 149 kleurgetallen naar de game, nooit een beeld
let doekje; const vorig = [], KH = 160;
const kleuren = (b, p) => {
  const w = Math.max(8, Math.round(b.width / b.height * KH)); doekje ??= new OffscreenCanvas(w, KH).getContext('2d', { willReadFrequently: true, alpha: false }); if (doekje.canvas.width !== w) doekje.canvas.width = w; doekje.drawImage(b, 0, 0, w, KH);
  const d = doekje.getImageData(0, 0, w, KH).data, uit = new Float32Array(149); let k = 0; const m = (a, b, t) => a + (b - a) * t, X = i => p[i].x * w, Y = i => p[i].y * KH;
  const op = (x, y) => { const q = (Math.max(0, Math.min(KH - 1, Math.floor(y))) * w + Math.max(0, Math.min(w - 1, Math.floor(x)))) * 4; uit[k++] = d[q] * 65536 + d[q + 1] * 256 + d[q + 2]; };
  for (let i = 0; i < 8; i++) for (let j = 0; j < 9; j++) { const u = .15 + .7 * i / 7, v = .08 + .84 * j / 8; op(m(m(X(11), X(12), u), m(X(23), X(24), u), v), m(m(Y(11), Y(12), u), m(Y(23), Y(24), u), v)); }
  for (let z = 0; z < 2; z++) for (let i = 0; i < 18; i++) { const v = .1 + .8 * i / 17; op(m(X(23 + z), X(25 + z), v), m(Y(23 + z), Y(25 + z), v)); }
  const romp = Math.hypot(X(11) + X(12) - X(23) - X(24), Y(11) + Y(12) - Y(23) - Y(24)) / 2, ox = (X(7) + X(8)) / 2, oy = (Y(7) + Y(8)) / 2; for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) op(ox + (i - 2) * .06 * romp, oy + (j * .1 - .28) * romp);
  for (let z = 0; z < 2; z++) for (let i = 0; i < 8; i++) op(m(X(29 + z), X(31 + z), i / 7), m(Y(29 + z), Y(31 + z), i / 7) - .03 * romp); return uit;
};
// niet elk beeld: acht keer per seconde is genoeg. Behalve als iemand net weer in beeld komt of ineens ergens anders staat
const kijkKleur = (i, b, p, nu, plek) => {
  const v = vorig[i] ??= { t: -9e9, x: 0, er: false }; if (!p) { v.er = false; return null; } const x = plek[0] + (p[23].x + p[24].x) / 2 * plek[1], hoog = Math.abs(p[11].y + p[12].y - p[23].y - p[24].y) / 2, sprong = Math.abs(x - v.x) / plek[1] * b.width > .3 * hoog * b.height; const nodig = !v.er || sprong || nu - v.t > 120; v.er = true; v.x = x; if (!nodig) return null;
  v.t = nu; try { return kleuren(b, p); } catch { return null; }
};
const zoek = m => {
  const uit = m.beelden.map((b, i) => { const t = performance.now(), r = lezers[i].detectForVideo(b, m.stempel), p = r.landmarks?.[0], kleur = kijkKleur(i, b, p, m.stempel, m.plek?.[i] ?? [0, 1]); b.close(); return { kleur, punten: p ? Float32Array.from(p.flatMap(q => [q.x, q.y, q.visibility ?? 1, q.z])) : null, ms: performance.now() - t }; });
  postMessage({ wat: 'punten', uit, tijd: m.tijd, vakken: m.vakken });
};
onmessage = e => { const m = e.data; bezig = bezig.then(async () => {
  try {
    if (m.wat === 'vakken') { try { await maak(m.n); } catch (f) { if (bron === 'CPU') throw f; bron = 'CPU'; await maak(m.n); } postMessage({ wat: 'klaar', n: m.n, bron }); }
    else if (m.vakken !== lezers.length) { m.beelden.forEach(b => b.close()); postMessage({ wat: 'over' }); }
    else { try { zoek(m); } catch (f) { if (bron === 'CPU') throw f; bron = 'CPU'; await maak(m.vakken); postMessage({ wat: 'over', bron }); } }
  } catch (f) { postMessage({ wat: 'fout', tekst: String(f?.message ?? f) }); }
}); };
