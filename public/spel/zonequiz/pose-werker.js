// Zoekt mensen met MediaPipe Pose, buiten het spel om, zodat het beeld vloeiend blijft. Alles gebeurt op dit toestel.
import { FilesetResolver, PoseLandmarker } from './mp/vision_bundle.mjs';
// MediaPipe wil gebruikscijfers naar Google sturen. Dat mag hier niet: dit onderdeel praat alleen met onze eigen site
const eigen = u => new URL(u?.url ?? u, location.href).origin === location.origin, haal = self.fetch.bind(self);
self.fetch = (u, o) => eigen(u) ? haal(u, o) : Promise.resolve(new Response(null, { status: 204 }));
const open = XMLHttpRequest.prototype.open;
XMLHttpRequest.prototype.open = function (w, u, ...r) { if (!eigen(u)) throw new Error('alleen eigen site'); return open.call(this, w, u, ...r); };
let fabriek, bestanden, lezer, bron = 'GPU', bezig = Promise.resolve(), heel, stuk;
const maak = async () => {
  bestanden ??= await FilesetResolver.forVisionTasks(new URL('./mp', import.meta.url).href, true);
  if (!fabriek) { await import('./mp/vision_wasm_module_internal.js'); fabriek = self.ModuleFactory; }
  self.ModuleFactory = fabriek; // het hulpbestand meldt zich maar één keer
  lezer?.close(); lezer = await PoseLandmarker.createFromOptions(bestanden, { baseOptions: { modelAssetPath: new URL('./mp/pose_landmarker_lite.task', import.meta.url).href, delegate: bron }, runningMode: 'IMAGE', numPoses: 2, minPoseDetectionConfidence: .3, minPosePresenceConfidence: .3 });
};
// Kleuren van shirt, broek, hoofd en schoenen op vaste plekken, in dezelfde volgorde als Vondst.Kleuren in de game.
const kleuren = (P, D, w, h) => {
  const uit = [], M = (a, b, t) => a + (b - a) * t, op = (x, y) => { const i = 4 * (Math.min(h - 1, Math.max(0, y * h | 0)) * w + Math.min(w - 1, Math.max(0, x * h | 0))); uit.push(D[i] << 16 | D[i + 1] << 8 | D[i + 2]); }, a = P[11], b = P[12], c = P[23], d = P[24];
  for (let i = 0; i < 8; i++) for (let j = 0; j < 9; j++) { const u = .15 + .7 * i / 7, v = .08 + .84 * j / 8; op(M(M(a[0], b[0], u), M(c[0], d[0], u), v), M(M(a[1], b[1], u), M(c[1], d[1], u), v)); }
  for (let z = 0; z < 2; z++) for (let i = 0; i < 18; i++) { const v = .1 + .8 * i / 17, p = P[23 + z], q = P[25 + z]; op(M(p[0], q[0], v), M(p[1], q[1], v)); }
  const romp = Math.hypot((a[0] + b[0] - c[0] - d[0]) / 2, (a[1] + b[1] - c[1] - d[1]) / 2), ox = (P[7][0] + P[8][0]) / 2, oy = (P[7][1] + P[8][1]) / 2;
  for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) op(ox + (i - 2) * .06 * romp, oy + (j * .1 - .28) * romp);
  for (let z = 0; z < 2; z++) for (let i = 0; i < 8; i++) { const p = P[29 + z], q = P[31 + z]; op(M(p[0], q[0], i / 7), M(p[1], q[1], i / 7) - .03 * romp); }
  return uit;
};
const zoek = m => {
  const t0 = performance.now(), w = m.beeld.width, h = m.beeld.height, uit = []; heel ??= new OffscreenCanvas(w, h); if (heel.width !== w || heel.height !== h) { heel.width = w; heel.height = h; } const c = heel.getContext('2d', { willReadFrequently: true, alpha: false }); c.drawImage(m.beeld, 0, 0); const D = c.getImageData(0, 0, w, h).data; stuk ??= new OffscreenCanvas(8, 8);
  m.ramen.forEach((r, nr) => {
    const x = Math.max(0, Math.round(r[0] * h)), y = Math.max(0, Math.round(r[2] * h)), b = Math.max(8, Math.min(w, Math.round(r[1] * h)) - x), g = Math.max(8, Math.min(h, Math.round(r[3] * h)) - y); if (stuk.width !== b || stuk.height !== g) { stuk.width = b; stuk.height = g; } stuk.getContext('2d', { alpha: false }).drawImage(m.beeld, x, y, b, g, 0, 0, b, g);
    for (const l of lezer.detect(stuk).landmarks ?? []) { const P = l.map(p => [(x + p.x * b) / h, (y + p.y * g) / h, p.visibility ?? 1]); uit.push([nr, ...P.flat(), ...kleuren(P, D, w, h)]); }
  });
  m.beeld.close(); postMessage({ wat: 'punten', uit, ms: performance.now() - t0 });
};
onmessage = e => { const m = e.data; bezig = bezig.then(async () => {
  try {
    if (m.wat === 'begin') { try { await maak(); } catch (f) { bron = 'CPU'; await maak(); } postMessage({ wat: 'klaar', bron }); }
    else try { zoek(m); } catch (f) { if (bron === 'CPU') throw f; bron = 'CPU'; await maak(); postMessage({ wat: 'over', bron }); }
  } catch (f) { postMessage({ wat: 'fout', tekst: String(f?.message ?? f) }); }
}); };
