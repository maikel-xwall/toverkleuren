// De camera van telefoon of laptop. Beelden gaan alleen naar de herkenning op dit toestel en worden nooit opgeslagen of verstuurd.
// Staat: 0 uit, 1 wacht op toestemming of start op, 2 geen camera, 3 toestemming geweigerd, 5 werkt.
(() => {
  const video = document.createElement('video'); video.muted = true; video.playsInline = true; video.setAttribute('playsinline', '');
  const doek = (w, h, o) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d', o)]; };
  const [klein, kleinC] = doek(480, 270), [mini, miniC] = doek(32, 18, { willReadFrequently: true }), knip = [];
  let stroom = null, beurt = 0, licht = -1, lichtTot = 0, lijst = [], werker = null, vorige = 0;
  const lezers = []; // { staat: 0 laden, 1 klaar, 2 bezig, -1 fout; vers; p; t; ms }
  const G = window.GtCam = {
    staat: 0, beelden: 0, gpu: null,
    breed: () => video.videoWidth || 0, hoog: () => video.videoHeight || 0,
    namen: () => lijst.map(d => d.label || 'Camera').join('\n'),
    async start(naam) {
      const b = ++beurt; G.staat = 1; if (!navigator.mediaDevices?.getUserMedia) { G.staat = 2; return; }
      const maat = { width: { ideal: 1280 }, height: { ideal: 720 }, frameRate: { ideal: 30 } }, dev = naam && lijst.find(d => d.label === naam);
      try {
        const s = await navigator.mediaDevices.getUserMedia({ audio: false, video: dev ? { ...maat, deviceId: { exact: dev.deviceId } } : { ...maat, facingMode: 'user' } });
        if (b !== beurt) { s.getTracks().forEach(t => t.stop()); return; }
        stroom = s; video.srcObject = s; await video.play(); lijst = (await navigator.mediaDevices.enumerateDevices()).filter(d => d.kind === 'videoinput'); if (b !== beurt) return; G.staat = 5; tel(b);
      } catch (e) { if (b === beurt) { console.warn('Camera: ' + e.name); G.staat = e.name === 'NotAllowedError' || e.name === 'SecurityError' ? 3 : 2; } }
    },
    stop() { beurt++; if (stroom) stroom.getTracks().forEach(t => t.stop()); stroom = null; video.srcObject = null; G.staat = 0; licht = -1; },
    lezer(i, aan) {
      if (!aan) { if (lezers[i]) lezers[i].aan = false; return; }
      if (!werker) {
        werker = new Worker('herken.js'); werker.onerror = e => { console.warn('Herkenning: ' + e.message); lezers.forEach(l => { l.staat = -1; }); };
        werker.onmessage = ({ data: d }) => { const l = lezers[d.i]; if (!l) return; if (d.fout) { console.warn('Herkenning: ' + d.fout); l.staat = -1; return; } l.staat = 1; if (d.klaar) { G.gpu = d.gpu; return; } l.vers = l.aan && d.t >= l.van; l.p = d.p; l.t = d.t; l.ms = d.ms; };
      }
      if (lezers[i] && lezers[i].staat > 0) { Object.assign(lezers[i], { aan: true, vers: false, van: performance.now() }); return; }
      lezers[i] = { staat: 0, aan: true, vers: false, van: 0 }; werker.postMessage({ doe: 'maak', i });
    },
    lezerStaat: i => lezers[i] ? lezers[i].staat : 0,
    geef(i, van, breed, leeg) {
      const l = lezers[i], h = video.videoHeight; if (!l || l.staat !== 1 || !h) return 0;
      const s = Math.min(1, 384 / h), w = Math.max(16, Math.round(breed * s)), k = Math.round(h * s); let c = knip[i]; if (!c) c = knip[i] = doek(w, k); if (c[0].width !== w || c[0].height !== k) { c[0].width = w; c[0].height = k; }
      if (leeg) { c[1].fillStyle = '#787878'; c[1].fillRect(0, 0, w, k); } else c[1].drawImage(video, van, 0, breed, h, 0, 0, w, k);
      l.staat = 2; const t = vorige = Math.max(performance.now(), vorige + .5);
      createImageBitmap(c[0]).then(b => werker.postMessage({ doe: 'zoek', i, t, beeld: b }, [b]), () => { l.staat = 1; }); return 1;
    },
    neem(i) { const l = lezers[i]; if (!l || !l.vers) return null; l.vers = false; return { p: l.p, oud: (performance.now() - l.t) / 1000, ms: l.ms }; },
    foto() { if (!video.videoWidth) return null; kleinC.drawImage(video, 0, 0, 480, 270); return klein; },
    licht() {
      const nu = performance.now(); if (nu < lichtTot || !video.videoWidth) return licht; lichtTot = nu + 500; miniC.drawImage(video, 0, 0, 32, 18); const d = miniC.getImageData(0, 0, 32, 18).data; let s = 0; for (let i = 0; i < d.length; i += 4) s += d[i] * 3 + d[i + 1] * 6 + d[i + 2]; return licht = s / (d.length / 4 * 10);
    }
  };
  function tel(b) {
    if (b !== beurt) return; let laatste = -1;
    if (video.requestVideoFrameCallback) { const f = () => { if (b !== beurt) return; G.beelden++; video.requestVideoFrameCallback(f); }; video.requestVideoFrameCallback(f); }
    else { const f = () => { if (b !== beurt) return; if (video.currentTime !== laatste) { laatste = video.currentTime; G.beelden++; } requestAnimationFrame(f); }; f(); }
  }
  // na het vergrendelen van de telefoon staat de video stil: opnieuw starten
  document.addEventListener('visibilitychange', () => { if (!document.hidden && stroom) video.play().catch(() => {}); });
})();
