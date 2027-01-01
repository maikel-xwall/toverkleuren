// De camera van de telefoon voor Icefall. Beelden blijven op het toestel: ze worden niet opgeslagen en niet verstuurd.
// staat: 0 uit, 1 zoeken, 2 geen camera, 3 bezet, 4 laden, 5 fout, 6 werkt, 7 geen toestemming
window.IF = (() => {
  const T = { staat: 0, breed: 0, hoog: 0, ms: 0, camera: 0, licht: -1, fout: '', bron: '', bezig: false, uit: null, maskers: [] }; let video, stroom, werker, klaar = false, kant = 'user', beurt = 0, doek, klein, teller = 0, telVan = 0, lichtVan = 0, nr = 0, gestuurdNr = -1, gestuurdOp = 0, levend = 0, klok = -1, kapot = false;
  // de herkenning is vastgelopen: bij de volgende start komt er een nieuwe
  const stuk = wat => { T.staat = 5; T.fout = wat; kapot = true; T.bezig = false; };
  const maakWerker = () => {
    werker = new Worker(new URL('pose-werker.js', location.href), { type: 'module' }); werker.onerror = e => stuk(e.message || 'werker');
    werker.onmessage = e => { const m = e.data; if (m.wat === 'klaar') { klaar = true; T.bron = m.bron; if (T.staat === 4) T.staat = 6; } else if (m.wat === 'fout') stuk(m.tekst); else if (m.wat === 'punten') { T.uit = m.uit; T.maskers = m.maskers; T.ms = m.ms; } else T.bron = m.bron; T.bezig = false; }; werker.postMessage({ wat: 'begin' });
  };
  // telt de beelden van de camera en meet twee keer per seconde hoe licht het is
  const tik = () => {
    if (!stroom) return; teller++; nr++; const nu = performance.now(); if (nu - telVan > 1000) { T.camera = teller * 1000 / (nu - telVan); teller = 0; telVan = nu; }
    if (nu - lichtVan > 600) { lichtVan = nu; klein ??= Object.assign(document.createElement('canvas'), { width: 32, height: 18 }); const c = klein.getContext('2d', { willReadFrequently: true }); c.drawImage(video, 0, 0, 32, 18); const p = c.getImageData(0, 0, 32, 18).data; let som = 0; for (let i = 0; i < p.length; i += 4) som += (p[i] * 3 + p[i + 1] * 6 + p[i + 2]) / 10; T.licht = som / (p.length / 4); } volg();
  };
  const volg = () => { if (video.requestVideoFrameCallback) video.requestVideoFrameCallback(tik); else { const was = video.currentTime, kijk = () => { if (!stroom) return; if (video.currentTime !== was) tik(); else requestAnimationFrame(kijk); }; requestAnimationFrame(kijk); } };
  T.start = async () => {
    const ik = ++beurt; T.staat = 1; if (kapot) { kapot = klaar = T.bezig = false; werker?.terminate(); werker = null; } if (!navigator.mediaDevices?.getUserMedia) { T.staat = 2; return; }
    try {
      const s = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: kant, width: { ideal: 1280 }, height: { ideal: 720 }, frameRate: { ideal: 30 }, resizeMode: { ideal: 'none' } } }); if (ik !== beurt) { s.getTracks().forEach(t => t.stop()); return; }
      video ??= Object.assign(document.createElement('video'), { muted: true, playsInline: true, autoplay: true }); video.setAttribute('playsinline', ''); if (!video.isConnected) { video.style.cssText = 'position:fixed;left:0;top:0;width:2px;height:2px;opacity:.01;pointer-events:none'; document.body.append(video); }
      video.srcObject = stroom = s; await video.play(); s.getVideoTracks()[0].onended = () => { if (stroom === s) { T.stop(); T.staat = 2; } }; telVan = levend = performance.now(); teller = nr = 0; gestuurdNr = klok = -1; T.staat = klaar ? 6 : 4; if (!werker) maakWerker(); volg();
    } catch (e) { if (ik === beurt) { T.fout = String(e); T.staat = e.name === 'NotAllowedError' || e.name === 'SecurityError' ? 7 : e.name === 'NotFoundError' || e.name === 'OverconstrainedError' ? 2 : 3; } }
  };
  T.stop = () => { beurt++; stroom?.getTracks().forEach(t => t.stop()); stroom = null; if (video) video.srcObject = null; T.staat = 0; T.uit = null; T.maskers = []; T.breed = T.hoog = 0; T.licht = -1; T.camera = 0; };
  T.video = () => stroom && video.videoWidth && video.readyState >= 2 ? video : null; T.voor = () => kant === 'user';
  // Staat het beeld 4 seconden stil (de telefoon gaf de camera even aan een andere app), of antwoordt de herkenning niet meer, dan start de game die opnieuw
  T.kijk = () => {
    const v = T.video(), nu = performance.now(); if (v) { T.breed = v.videoWidth; T.hoog = v.videoHeight; } if (!stroom || T.staat !== 6) return;
    const k = nr + video.currentTime; if (k !== klok) { klok = k; levend = nu; } if (nr > 30 && nu - levend > 4000) { T.stop(); T.staat = 2; } else if (T.bezig && nu - gestuurdOp > 20000) stuk('geen antwoord');
  };
  document.addEventListener('visibilitychange', () => { levend = gestuurdOp = performance.now(); });
  /** Stuurt het beeld van nu met de ramen (in beeldhoogtes) naar de herkenning. Staand is het beeld smal, dan mag het hoger zijn. */
  T.stuur = (ramen, masker) => {
    const v = T.video(); if (!v || T.bezig || !klaar || nr > 30 && nr === gestuurdNr) return false; T.bezig = true; gestuurdNr = nr; gestuurdOp = performance.now(); const h = Math.min(v.videoHeight > v.videoWidth ? 720 : 540, v.videoHeight), w = Math.round(v.videoWidth * h / v.videoHeight); doek ??= document.createElement('canvas'); if (doek.width !== w || doek.height !== h) { doek.width = w; doek.height = h; } doek.getContext('2d', { alpha: false }).drawImage(v, 0, 0, w, h);
    createImageBitmap(doek).then(b => werker.postMessage({ wat: 'beeld', beeld: b, ramen, masker, tijd: performance.now() }, [b])).catch(e => { T.bezig = false; T.fout = String(e); }); return true;
  };
  T.wissel = () => { kant = kant === 'user' ? 'environment' : 'user'; T.stop(); };
  // aanraken: elke tik komt in een rij, zodat er ook bij een traag beeld nooit een verloren gaat
  T.raak = []; T.neer = new Set(); T.vinger = [0, 0];
  const vlak = () => document.getElementById('unity-canvas'), plek = e => { const c = vlak(), r = c.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * c.width, (r.bottom - e.clientY) / r.height * c.height]; };
  addEventListener('pointerdown', e => { if (e.target !== vlak()) return; const p = plek(e); T.vinger = p; T.neer.add(e.pointerId); if (T.raak.length < 40) T.raak.push([1, ...p]); try { vlak().setPointerCapture(e.pointerId); } catch {} }, true);
  addEventListener('pointermove', e => { if (e.target === vlak()) T.vinger = plek(e); }, true); const los = e => T.neer.delete(e.pointerId); addEventListener('pointerup', los, true); addEventListener('pointercancel', los, true);
  T.stand = 0; T.vast = n => { T.stand = n; window.kijk?.(); };
  T.meld = wat => { if (parent !== window) parent.postMessage({ xwall: wat }, location.origin); };
  return T;
})();
