// De camera van de telefoon voor Space Bounce. Beelden blijven op het toestel: ze worden niet opgeslagen en niet verstuurd.
// staat: 0 uit, 1 zoeken, 2 geen camera, 3 bezet, 4 laden, 5 fout, 6 werkt, 7 geen toestemming
window.TR = (() => {
  const T = { staat: 0, breed: 0, hoog: 0, camera: 0, licht: -1, fout: '', uit: [], bron: '' }; let video, stroom, werker, vakken = 0, klaar = 0, bezig = false, nieuw = false, kant = 'user', teller = 0, telVan = 0, lichtVan = 0, stempel = 0, beurt = 0; const doeken = []; let klein;
  const tik = () => { if (!stroom) return; nieuw = true; teller++; const nu = performance.now(); if (nu - telVan > 1000) { T.camera = teller * 1000 / (nu - telVan); teller = 0; telVan = nu; } stuur(nu); volg(); };
  const volg = () => { if (video.requestVideoFrameCallback) video.requestVideoFrameCallback(tik); else { let laatst = -1; const kijk = () => { if (!stroom) return; if (video.currentTime !== laatst) tik(); else requestAnimationFrame(kijk); laatst = video.currentTime; }; requestAnimationFrame(kijk); } };
  const maakWerker = () => { werker = new Worker(new URL('pose-werker.js', location.href), { type: 'module' }); werker.onerror = e => { T.staat = 5; T.fout = e.message || 'werker'; }; werker.onmessage = e => { const m = e.data; if (m.wat === 'klaar') { klaar = m.n; T.bron = m.bron; if (T.staat === 4) T.staat = 6; bezig = false; } else if (m.wat === 'fout') { T.staat = 5; T.fout = m.tekst; bezig = false; } else { bezig = false; if (m.wat === 'punten' && m.vakken === vakken) m.uit.forEach((u, i) => { T.uit[i] = { ...u, tijd: m.tijd, vers: true, plek: T.plek[i] }; }); if (nieuw) stuur(performance.now()); } }; };
  const stuur = async nu => {
    if (bezig || !stroom || !video.videoWidth || klaar !== vakken || !vakken) return; bezig = true; nieuw = false; const w = T.breed = video.videoWidth, h = T.hoog = video.videoHeight, beelden = []; T.plek = [];
    try {
      for (let i = 0; i < vakken; i++) {
        const vak = w / vakken, rand = vakken === 1 ? 0 : vak * .18, x = Math.max(0, i * vak - rand), b = Math.min(w, (i + 1) * vak + rand) - x, s = Math.min(1, 384 / h), d = doeken[i] ??= document.createElement('canvas'), bw = Math.round(b * s), bh = Math.round(h * s); if (d.width !== bw || d.height !== bh) { d.width = bw; d.height = bh; }
        d.getContext('2d', { alpha: false }).drawImage(video, x, 0, b, h, 0, 0, bw, bh); T.plek[i] = [x / w, b / w, b / h]; beelden.push(await createImageBitmap(d));
      }
      if (nu - lichtVan > 600) { lichtVan = nu; klein ??= Object.assign(document.createElement('canvas'), { width: 32, height: 18 }); const c = klein.getContext('2d', { willReadFrequently: true }); c.drawImage(video, 0, 0, 32, 18); const p = c.getImageData(0, 0, 32, 18).data; let som = 0; for (let i = 0; i < p.length; i += 4) som += (p[i] * 3 + p[i + 1] * 6 + p[i + 2]) / 10; T.licht = som / (p.length / 4); }
      stempel = Math.max(stempel + 1, Math.round(nu)); werker.postMessage({ wat: 'beeld', beelden, stempel, tijd: nu / 1000, vakken }, beelden);
    } catch (e) { bezig = false; T.fout = String(e); }
  };
  T.start = async () => {
    const ik = ++beurt; T.staat = 1; if (!navigator.mediaDevices?.getUserMedia) { T.staat = 2; return; }
    try {
      const s = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: kant, width: { ideal: 1280 }, height: { ideal: 720 }, frameRate: { ideal: 30 } } }); if (ik !== beurt) { s.getTracks().forEach(t => t.stop()); return; }
      video ??= Object.assign(document.createElement('video'), { muted: true, playsInline: true, autoplay: true }); video.setAttribute('playsinline', ''); if (!video.isConnected) { video.style.cssText = 'position:fixed;left:0;top:0;width:2px;height:2px;opacity:.01;pointer-events:none'; document.body.append(video); }
      video.srcObject = stroom = s; await video.play(); s.getVideoTracks()[0].onended = () => { if (stroom === s) { T.stop(); T.staat = 2; } }; telVan = performance.now(); teller = 0; T.staat = klaar === vakken && vakken ? 6 : 4; if (!werker) maakWerker(); volg();
    } catch (e) { if (ik === beurt) { T.fout = String(e); T.staat = e.name === 'NotAllowedError' || e.name === 'SecurityError' ? 7 : e.name === 'NotFoundError' || e.name === 'OverconstrainedError' ? 2 : 3; } }
  };
  T.stop = () => { beurt++; stroom?.getTracks().forEach(t => t.stop()); stroom = null; if (video) video.srcObject = null; T.staat = 0; T.licht = -1; T.camera = 0; T.uit = []; };
  T.vakken = n => { if (n === vakken) return; vakken = n; T.uit = []; if (!werker) maakWerker(); if (T.staat === 6) T.staat = 4; werker.postMessage({ wat: 'vakken', n }); };
  T.wissel = () => { kant = kant === 'user' ? 'environment' : 'user'; T.stop(); };
  T.video = () => stroom && video.videoWidth && video.readyState >= 2 ? video : null; T.voor = () => kant === 'user';
  T.meld = wat => { if (parent !== window) parent.postMessage({ xwall: wat }, location.origin); };
  return T;
})();
