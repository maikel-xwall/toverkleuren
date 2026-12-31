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
const zoek = m => {
  const uit = m.beelden.map((b, i) => { const t = performance.now(), r = lezers[i].detectForVideo(b, m.stempel), p = r.landmarks?.[0]; b.close(); return { punten: p ? Float32Array.from(p.flatMap(q => [q.x, q.y, q.visibility ?? 1, q.z])) : null, ms: performance.now() - t }; });
  postMessage({ wat: 'punten', uit, tijd: m.tijd, vakken: m.vakken });
};
onmessage = e => { const m = e.data; bezig = bezig.then(async () => {
  try {
    if (m.wat === 'vakken') { try { await maak(m.n); } catch (f) { if (bron === 'CPU') throw f; bron = 'CPU'; await maak(m.n); } postMessage({ wat: 'klaar', n: m.n, bron }); }
    else if (m.vakken !== lezers.length) { m.beelden.forEach(b => b.close()); postMessage({ wat: 'over' }); }
    else { try { zoek(m); } catch (f) { if (bron === 'CPU') throw f; bron = 'CPU'; await maak(m.vakken); postMessage({ wat: 'over', bron }); } }
  } catch (f) { postMessage({ wat: 'fout', tekst: String(f?.message ?? f) }); }
}); };
