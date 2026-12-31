// De camera van de telefoon voor Zone Quiz. Beelden blijven op het toestel: ze worden niet opgeslagen en niet verstuurd.
// staat: 0 uit, 1 zoeken, 2 geen camera, 3 bezet, 4 laden, 5 fout, 6 werkt, 7 geen toestemming
window.ZQ = (() => {
  const Z = { staat: 0, breed: 0, hoog: 0, ms: 0, fout: '', bron: '', bezig: false, uit: null }; let video, stroom, werker, klaar = false, kant = 'user', beurt = 0, doek;
  const maakWerker = () => {
    werker = new Worker(new URL('pose-werker.js', location.href), { type: 'module' }); werker.onerror = e => { Z.staat = 5; Z.fout = e.message || 'werker'; };
    werker.onmessage = e => { const m = e.data; if (m.wat === 'klaar') { klaar = true; Z.bron = m.bron; if (Z.staat === 4) Z.staat = 6; } else if (m.wat === 'fout') { Z.staat = 5; Z.fout = m.tekst; } else if (m.wat === 'punten') { Z.uit = m.uit; Z.ms = m.ms; } else Z.bron = m.bron; Z.bezig = false; }; werker.postMessage({ wat: 'begin' });
  };
  Z.start = async () => {
    const ik = ++beurt; Z.staat = 1; if (!navigator.mediaDevices?.getUserMedia) { Z.staat = 2; return; }
    try {
      const s = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: kant, width: { ideal: 1280 }, height: { ideal: 720 }, frameRate: { ideal: 30 } } }); if (ik !== beurt) { s.getTracks().forEach(t => t.stop()); return; }
      video ??= Object.assign(document.createElement('video'), { muted: true, playsInline: true, autoplay: true }); video.setAttribute('playsinline', ''); if (!video.isConnected) { video.style.cssText = 'position:fixed;left:0;top:0;width:2px;height:2px;opacity:.01;pointer-events:none'; document.body.append(video); }
      video.srcObject = stroom = s; await video.play(); s.getVideoTracks()[0].onended = () => { if (stroom === s) { Z.stop(); Z.staat = 2; } }; Z.staat = klaar ? 6 : 4; if (!werker) maakWerker();
    } catch (e) { if (ik === beurt) { Z.fout = String(e); Z.staat = e.name === 'NotAllowedError' || e.name === 'SecurityError' ? 7 : e.name === 'NotFoundError' || e.name === 'OverconstrainedError' ? 2 : 3; } }
  };
  Z.stop = () => { beurt++; stroom?.getTracks().forEach(t => t.stop()); stroom = null; if (video) video.srcObject = null; Z.staat = 0; Z.uit = null; Z.breed = Z.hoog = 0; };
  Z.video = () => stroom && video.videoWidth && video.readyState >= 2 ? video : null; Z.voor = () => kant === 'user';
  Z.kijk = () => { const v = Z.video(); if (v) { Z.breed = v.videoWidth; Z.hoog = v.videoHeight; } };
  /** Stuurt het beeld van nu met de ramen (in beeldhoogtes) naar de herkenning. */
  Z.stuur = ramen => {
    const v = Z.video(); if (!v || Z.bezig || !klaar) return false; Z.bezig = true; const h = Math.min(540, v.videoHeight), w = Math.round(v.videoWidth * h / v.videoHeight); doek ??= document.createElement('canvas'); if (doek.width !== w || doek.height !== h) { doek.width = w; doek.height = h; } doek.getContext('2d', { alpha: false }).drawImage(v, 0, 0, w, h);
    createImageBitmap(doek).then(b => werker.postMessage({ wat: 'beeld', beeld: b, ramen }, [b])).catch(e => { Z.bezig = false; Z.fout = String(e); }); return true;
  };
  Z.wissel = () => { kant = kant === 'user' ? 'environment' : 'user'; Z.stop(); };
  Z.meld = wat => { if (parent !== window) parent.postMessage({ xwall: wat }, location.origin); };
  return Z;
})();
