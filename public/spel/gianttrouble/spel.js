// Start de Unity-game, houdt het beeld op 16:9 en praat met de app eromheen.
(async () => {
  const $ = id => document.getElementById(id), doek = $('unity-canvas'), los = parent === self, auto = /auto=1/.test(location.hash), mobiel = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) || navigator.maxTouchPoints > 1 && /Mac/.test(navigator.platform);
  const zeg = wat => { if (!los) parent.postMessage({ xwall: wat }, location.origin); };
  let score = false;
  window.GtMeld = wat => { if (wat === 'weg') { GtCam.stop(); if (los) location.href = '../../'; else zeg('weg'); return; } zeg(wat === '04_Game' || wat === '03_Countdown' ? 'spel' : 'menu'); if (wat === '05_Score' && !score) zeg('klaar'); score = wat === '05_Score'; };
  const maat = () => {
    const W = innerWidth, H = innerHeight, w = Math.min(W, H * 16 / 9), h = w * 9 / 16; Object.assign(doek.style, { width: w + 'px', height: h + 'px', left: (W - w) / 2 + 'px', top: (H - h) / 2 + 'px' });
    const k = Math.min(devicePixelRatio || 1, (mobiel ? 720 : 1080) / h), bw = Math.round(w * k), bh = Math.round(h * k); if (doek.width !== bw || doek.height !== bh) { doek.width = bw; doek.height = bh; } $('draai').hidden = !(mobiel && H > W);
  };
  addEventListener('resize', maat); maat();
  let t = {}; try { const x = await (await fetch('translate.xml')).text(); for (const m of x.matchAll(/<string\s+name="([^"]+)"\s*>([\s\S]*?)<\/string>/g)) t[m[1]] = m[2].trim(); } catch { /* dan zonder tekst */ }
  document.querySelectorAll('[data-t]').forEach(e => { e.textContent = t[e.dataset.t] || ''; });
  if (!auto) await new Promise(r => $('ga').addEventListener('click', r, { once: true }));
  $('start').hidden = true; $('laden').hidden = false;
  if (!auto) void GtCam.start('');                        // meteen na de tik, dan vraagt de browser om toestemming
  if (mobiel && los) { try { await document.documentElement.requestFullscreen(); await screen.orientation.lock('landscape'); } catch { /* kan niet op iPhone */ } }
  const wakker = () => navigator.wakeLock?.request('screen').catch(() => {}); wakker(); document.addEventListener('visibilitychange', () => { if (!document.hidden) wakker(); });
  const fout = e => { console.error(e); $('goot').hidden = true; $('melding').textContent = t.web_fout || ''; };
  // Unity gebruikt in Chrome een nieuwe functie (JSPI) die botst met aanraken. Zonder draait hij zoals in Safari.
  try { delete WebAssembly.promising; delete WebAssembly.Suspending; } catch { /* dan met */ }
  try {
    const B = await (await fetch('build.json')).json();
    await new Promise((ja, nee) => { const s = document.createElement('script'); s.src = 'Build/' + B.loader; s.onload = ja; s.onerror = nee; document.body.append(s); });
    window.spel = await createUnityInstance(doek, { dataUrl: 'Build/' + B.data, frameworkUrl: 'Build/' + B.framework, codeUrl: 'Build/' + B.code, streamingAssetsUrl: 'StreamingAssets', companyName: 'Interactive X-Wall', productName: 'Giant Trouble', productVersion: '1.0', matchWebGLToCanvasSize: false, showBanner: (m, soort) => { if (soort === 'error') fout(m); else console.warn(m); } }, p => { $('balk').style.width = p * 100 + '%'; });
    $('laden').hidden = true;
  } catch (e) { fout(e); }
})();
