// Overzichtsplaat van een thema: bovenste rij = lijntekening, onderste rij = ingekleurd voorbeeld.
// Gebruik: node tools/art/preview.cjs <thema> [id ...]   → tools/art/preview/<thema>-overzicht.png
const { chromium } = require('playwright');
const fs = require('fs'); const path = require('path');
(async () => {
  const root = path.join(__dirname, '../..');
  const theme = process.argv[2];
  let ids = process.argv.slice(3);
  const dir = path.join(root, 'assets/pages', theme);
  if (!ids.length) ids = fs.readdirSync(dir).filter(f => f.endsWith('.json') && f !== 'theme.json').map(f => f.replace('.json', ''))
    .sort((a, b) => (JSON.parse(fs.readFileSync(path.join(dir, a + '.json'))).volgorde ?? 99) - (JSON.parse(fs.readFileSync(path.join(dir, b + '.json'))).volgorde ?? 99));
  const S = 320;
  const cell = (svg, label) => `<div style="width:${S}px;height:${S + 24}px;background:#fff;outline:1px solid #ddd;font:14px sans-serif;text-align:center">${svg.replace('<svg ', `<svg width="${S}" height="${S}" `)}<div>${label}</div></div>`;
  const cols = Math.min(5, ids.length);
  let html = `<body style="margin:0;display:grid;grid-template-columns:repeat(${cols},${S}px);background:#eee">`;
  for (const id of ids) {
    const f = path.join(dir, id + '.svg');
    if (fs.existsSync(f)) html += cell(fs.readFileSync(f, 'utf8'), id);
  }
  for (const id of ids) {
    const f = path.join(root, 'tools/art/preview', theme, id + '.svg');
    if (fs.existsSync(f)) html += cell(fs.readFileSync(f, 'utf8'), id + ' (voorbeeld)');
  }
  html += '</body>';
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: cols * S, height: 400 } });
  await p.setContent(html);
  const out = path.join(root, 'tools/art/preview', `${theme}-overzicht.png`);
  await p.screenshot({ path: out, fullPage: true });
  await b.close();
  console.log(out);
})();
