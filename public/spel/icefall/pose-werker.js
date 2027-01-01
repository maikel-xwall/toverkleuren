// Zoekt mensen met MediaPipe Pose, buiten het spel om, zodat het beeld vloeiend blijft. Alles gebeurt op dit toestel.
import { FilesetResolver, PoseLandmarker } from '../tijdrace/mp/vision_bundle.mjs';
// Het herkenningsbestand (20 MB) delen we met Tijdrace, dan hoeft de telefoon het maar een keer op te halen.
// MediaPipe wil gebruikscijfers naar Google sturen. Dat mag hier niet: dit onderdeel praat alleen met onze eigen site
const eigen = u => new URL(u?.url ?? u, location.href).origin === location.origin, haal = self.fetch.bind(self);
self.fetch = (u, o) => eigen(u) ? haal(u, o) : Promise.resolve(new Response(null, { status: 204 }));
const open = XMLHttpRequest.prototype.open;
XMLHttpRequest.prototype.open = function (w, u, ...r) { if (!eigen(u)) throw new Error('alleen eigen site'); return open.call(this, w, u, ...r); };
let fabriek, bestanden, lezer, bron = 'GPU', bezig = Promise.resolve(), heel, stuk, stempel = 0, telling = 0, duur = 0, gpuDuur = 0; const volgers = [];
// Op de processor kan MediaPipe geen uitknipsel maken (dan loopt het vast). Het spel laat daar de poolreizigers zien.
const maak = async volg => {
  bestanden ??= await FilesetResolver.forVisionTasks(new URL('../tijdrace/mp', import.meta.url).href, true);
  if (!fabriek) { await import('../tijdrace/mp/vision_wasm_module_internal.js'); fabriek = self.ModuleFactory; }
  self.ModuleFactory = fabriek; // het hulpbestand meldt zich maar één keer
  return PoseLandmarker.createFromOptions(bestanden, { baseOptions: { modelAssetPath: new URL('../tijdrace/mp/pose_landmarker_lite.task', import.meta.url).href, delegate: bron }, runningMode: volg ? 'VIDEO' : 'IMAGE', numPoses: volg ? 1 : 2, minPoseDetectionConfidence: volg ? .4 : .3, minPosePresenceConfidence: volg ? .4 : .3, outputSegmentationMasks: bron === 'GPU' });
};
const begin = async () => { lezer?.close(); volgers.forEach(l => l?.close()); volgers.length = 0; lezer = await maak(false); };
// Kleuren van shirt, broek, hoofd en schoenen op vaste plekken, in dezelfde volgorde als Vondst.Kleuren in de game. Alleen deze 149 getallen gaan naar het spel.
const kleuren = (P, D, w, h) => {
  const uit = [], M = (a, b, t) => a + (b - a) * t, op = (x, y) => { const i = 4 * (Math.min(h - 1, Math.max(0, y * h | 0)) * w + Math.min(w - 1, Math.max(0, x * h | 0))); uit.push(D[i] << 16 | D[i + 1] << 8 | D[i + 2]); }, a = P[11], b = P[12], c = P[23], d = P[24];
  for (let i = 0; i < 8; i++) for (let j = 0; j < 9; j++) { const u = .15 + .7 * i / 7, v = .08 + .84 * j / 8; op(M(M(a[0], b[0], u), M(c[0], d[0], u), v), M(M(a[1], b[1], u), M(c[1], d[1], u), v)); }
  for (let z = 0; z < 2; z++) for (let i = 0; i < 18; i++) { const v = .1 + .8 * i / 17, p = P[23 + z], q = P[25 + z]; op(M(p[0], q[0], v), M(p[1], q[1], v)); }
  const romp = Math.hypot((a[0] + b[0] - c[0] - d[0]) / 2, (a[1] + b[1] - c[1] - d[1]) / 2), ox = (P[7][0] + P[8][0]) / 2, oy = (P[7][1] + P[8][1]) / 2;
  for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) op(ox + (i - 2) * .06 * romp, oy + (j * .1 - .28) * romp);
  for (let z = 0; z < 2; z++) for (let i = 0; i < 8; i++) { const p = P[29 + z], q = P[31 + z]; op(M(p[0], q[0], i / 7), M(p[1], q[1], i / 7) - .03 * romp); }
  return uit;
};
// Welke beeldpunten bij deze persoon horen, teruggebracht tot 96 bij 160. Daarmee knipt het spel de speler uit het camerabeeld.
const MB = 96, MH = 160, dun = m => { const f = m.getAsFloat32Array(), b = m.width, h = m.height, uit = new Uint8Array(MB * MH); for (let y = 0; y < MH; y++) { const r = Math.floor((y + .5) / MH * h) * b; for (let x = 0; x < MB; x++) uit[y * MB + x] = 255 * Math.max(0, Math.min(1, f[r + Math.floor((x + .5) / MB * b)])); } return uit; };
const zoek = async m => {
  const t0 = performance.now(), w = m.beeld.width, h = m.beeld.height, uit = [], maskers = []; stempel = Math.max(stempel + 1, Math.round(m.tijd)); heel ??= new OffscreenCanvas(w, h); if (heel.width !== w || heel.height !== h) { heel.width = w; heel.height = h; } const c = heel.getContext('2d', { willReadFrequently: true, alpha: false }); c.drawImage(m.beeld, 0, 0); const D = c.getImageData(0, 0, w, h).data; stuk ??= new OffscreenCanvas(8, 8);
  for (let nr = 0; nr < m.ramen.length; nr++) {
    const r = m.ramen[nr], wie = r[4], x = Math.max(0, Math.round(r[0] * h)), y = Math.max(0, Math.round(r[2] * h)), b = Math.max(8, Math.min(w, Math.round(r[1] * h)) - x), g = Math.max(8, Math.min(h, Math.round(r[3] * h)) - y); if (stuk.width !== b || stuk.height !== g) { stuk.width = b; stuk.height = g; } stuk.getContext('2d', { alpha: false }).drawImage(m.beeld, x, y, b, g, 0, 0, b, g);
    // wie alleen loopt wordt van beeld op beeld gevolgd, dat is veel sneller dan opnieuw zoeken
    if (wie > 0 && !volgers[wie]) volgers[wie] = await maak(true); const R = wie > 0 ? volgers[wie].detectForVideo(stuk, stempel) : lezer.detect(stuk);
    (R.landmarks ?? []).forEach((l, i) => { const P = l.map(p => [(x + p.x * b) / h, (y + p.y * g) / h, p.visibility ?? 1]), k = m.masker && R.segmentationMasks?.[i]; maskers.push(k ? dun(k) : null); uit.push([nr, ...P.flat(), ...kleuren(P, D, w, h), k ? 1 : 0]); }); R.segmentationMasks?.forEach(k => k.close());
  }
  m.beeld.close(); const ms = performance.now() - t0; postMessage({ wat: 'punten', uit, maskers, ms });
  // Is de videokaart van dit toestel erg traag, dan één keer de processor proberen. De snelste van de twee blijft. Het eerste beeld telt niet mee, dat is altijd traag.
  if (telling < 0 || ++telling === 1) return; duur += ms; if (telling < 7) return; duur /= 6;
  if (bron === 'GPU' && !gpuDuur && duur > 350) { gpuDuur = duur; bron = 'CPU'; } else if (gpuDuur && duur > gpuDuur) bron = 'GPU'; else { telling = -1; return; }
  telling = gpuDuur && bron === 'GPU' ? -1 : 0; duur = 0; await begin(); postMessage({ wat: 'over', bron });
};
onmessage = e => { const m = e.data; bezig = bezig.then(async () => {
  try {
    if (m.wat === 'begin') { try { await begin(); } catch (f) { bron = 'CPU'; await begin(); } postMessage({ wat: 'klaar', bron }); }
    else try { await zoek(m); } catch (f) { if (bron === 'CPU') throw f; bron = 'CPU'; await begin(); postMessage({ wat: 'over', bron }); }
  } catch (f) { postMessage({ wat: 'fout', tekst: String(f?.message ?? f) }); }
}); };
