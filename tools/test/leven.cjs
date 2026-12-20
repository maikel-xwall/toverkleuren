// Test het tot leven komen van een kleurplaat in de echte app (dev-server moet draaien).
// Kleurt de plaat in met de voorbeeldkleuren, drukt op het vinkje en maakt screenshots.
// Gebruik: node tools/test/leven.cjs <poort> <thema> <id>  → tools/art/preview/<thema>-<id>-leven.png
const { chromium, devices } = require('playwright');
const fs = require('fs'); const path = require('path');
(async () => {
  const [port, theme, id] = process.argv.slice(2);
  const root = path.join(__dirname, '../..');
  const prev = fs.readFileSync(path.join(root, 'tools/art/preview', theme, id + '.svg'), 'utf8');
  const state = { r: {} };
  for (const m of prev.matchAll(/class="region" id="([^"]+)" fill="([^"]+)"/g)) if (m[2] !== '#ffffff') state.r[m[1]] = { f: { k: 'kleur', c: m[2] } };
  const b = await chromium.launch();
  const ctx = await b.newContext({ ...devices['iPhone 13 landscape'], deviceScaleFactor: 1 });
  const p = await ctx.newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
  await p.goto(`http://localhost:${port}/`);
  await p.waitForLoadState('load'); await p.waitForTimeout(500);
  for (let i = 0; i < 5; i++) { try { await p.evaluate(() => 1); break; } catch { await p.waitForTimeout(800); } }
  await p.evaluate(([k, s]) => localStorage.setItem('toverkleuren:v1:page:' + k, JSON.stringify({ state: s, klaar: false, t: Date.now() })), [`${theme}/${id}`, state]);
  await p.goto(`http://localhost:${port}/#/kleur/${theme}/${id}`);
  await p.waitForTimeout(1800);
  const shots = [await p.screenshot()];
  await p.tap('.check', { force: true });
  for (const ms of [2300, 1300, 1300, 1300]) { await p.waitForTimeout(ms); shots.push(await p.screenshot()); }
  await b.close();
  // samenvoegen tot één afbeelding
  const b2 = await chromium.launch(); const q = await b2.newPage({ viewport: { width: 1125, height: 342 } });
  const imgs = shots.map(s => `<img src="data:image/png;base64,${s.toString('base64')}" style="width:375px;height:171px">`).join('');
  await q.setContent(`<body style="margin:0;display:grid;grid-template-columns:repeat(3,375px)">${imgs}</body>`);
  const out = path.join(root, 'tools/art/preview', `${theme}-${id}-leven.png`);
  await q.screenshot({ path: out });
  await b2.close();
  console.log(out, errs.length ? 'FOUTEN: ' + errs.join(' | ') : 'geen fouten');
})();
