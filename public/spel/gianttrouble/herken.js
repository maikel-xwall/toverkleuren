// Zoekt per speler één lichaam in een stuk van het camerabeeld. Draait in een eigen draad, zodat het spel vloeiend blijft.
// De beelden blijven op dit toestel: ze worden na het rekenen meteen weggegooid.
(() => {
// alleen bestanden van deze site zelf: de bibliotheek kan niets naar buiten sturen
const haal = self.fetch.bind(self), eigen = u => new URL(u.url || u, location.href).origin === location.origin;
self.fetch = (u, o) => eigen(u) && !(o && o.body) ? haal(u, o) : Promise.reject(Error('geblokkeerd'));
self.XMLHttpRequest = undefined; if (navigator.sendBeacon) navigator.sendBeacon = () => false;
self.exports = {}; self.module = { exports: self.exports };
importScripts('pose/vision.js');
const V = self.module.exports.PoseLandmarker ? self.module.exports : self.exports, lezers = []; let bestanden, model, gpu = true, rij = Promise.resolve();

async function maak(i) {
  if (!model) { const r = await fetch('pose/pose_landmarker_lite.task'); if (!r.ok) throw Error('model ' + r.status); model = new Uint8Array(await r.arrayBuffer()); bestanden = await V.FilesetResolver.forVisionTasks('pose'); }
  const opties = delegate => ({ baseOptions: { modelAssetBuffer: model.slice(), delegate }, runningMode: 'VIDEO', numPoses: 1 });
  if (gpu) try { const l = await V.PoseLandmarker.createFromOptions(bestanden, opties('GPU')); const c = new OffscreenCanvas(64, 64); c.getContext('2d').fillRect(0, 0, 64, 64); l.detectForVideo(c, 1); return l; } catch (e) { gpu = false; console.warn('Herkenning zonder videochip: ' + e); }
  return V.PoseLandmarker.createFromOptions(bestanden, opties('CPU'));
}
onmessage = e => { rij = rij.then(() => doe(e.data)).catch(f => postMessage({ i: e.data.i, fout: String(f) })); };
async function doe(d) {
  if (d.doe === 'maak') { if (!lezers[d.i]) lezers[d.i] = await maak(d.i); postMessage({ i: d.i, klaar: true, gpu }); return; }
  const t0 = performance.now(); let p = null;
  try { const r = lezers[d.i].detectForVideo(d.beeld, d.t), l = r.landmarks && r.landmarks[0]; if (l) { p = new Float32Array(132); for (let k = 0; k < 33; k++) { p[k * 4] = l[k].x; p[k * 4 + 1] = l[k].y; p[k * 4 + 2] = l[k].visibility ?? 1; p[k * 4 + 3] = l[k].z; } } if (r.close) r.close(); }
  finally { d.beeld.close(); }
  postMessage({ i: d.i, p, t: d.t, ms: performance.now() - t0 });
}
})();
