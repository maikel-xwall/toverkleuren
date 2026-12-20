// Daarna verkleinen: python3 -c "from PIL import Image;import glob;[Image.open(f).convert('RGB').quantize(96).save(f,optimize=True) for f in glob.glob('public/splash/*.png')]"
// Maakt iOS-opstartschermen (apple-touch-startup-image) in public/splash en print de <link>-regels.
const { chromium } = require('playwright');
const fs = require('fs'); const path = require('path');
// [css-breedte, css-hoogte, pixelratio]
const DEVICES = [[375, 667, 2], [414, 896, 2], [375, 812, 3], [414, 896, 3], [390, 844, 3], [393, 852, 3], [428, 926, 3], [430, 932, 3], [402, 874, 3], [440, 956, 3],
  [768, 1024, 2], [810, 1080, 2], [820, 1180, 2], [834, 1194, 2], [1024, 1366, 2]];
(async () => {
  const dir = path.join(__dirname, '../public/splash');
  fs.mkdirSync(dir, { recursive: true });
  const icon = fs.readFileSync(path.join(__dirname, '../public/icons/icon.svg'), 'utf8');
  const b = await chromium.launch(); const p = await b.newPage();
  const links = [];
  for (const [w, h, r] of DEVICES) for (const orient of ['portrait', 'landscape']) {
    const [vw, vh] = orient === 'portrait' ? [w, h] : [h, w];
    await p.setViewportSize({ width: vw, height: vh });
    const s = Math.min(vw, vh) * 0.38;
    await p.setContent(`<body style="margin:0;width:${vw}px;height:${vh}px;display:grid;place-items:center;background:#fbe6f3">
      <div style="display:flex;flex-direction:column;align-items:center;gap:${s * 0.12}px">${icon.replace('<svg ', `<svg width="${s}" height="${s}" `)}
      <div style="font:900 ${s * 0.2}px ui-rounded,system-ui,sans-serif;color:#7b5cff">Toverkleuren</div></div></body>`);
    const file = `splash-${w * r}x${h * r}-${orient}.png`;
    await p.screenshot({ path: path.join(dir, file), scale: 'css', clip: { x: 0, y: 0, width: vw, height: vh } }).catch(() => {});
    // render op echte resolutie
    const ctx = await b.newContext({ viewport: { width: vw, height: vh }, deviceScaleFactor: r });
    const q = await ctx.newPage(); await q.setContent(await p.content()); await q.screenshot({ path: path.join(dir, file) }); await ctx.close();
    links.push(`  <link rel="apple-touch-startup-image" href="splash/${file}" media="(device-width: ${w}px) and (device-height: ${h}px) and (-webkit-device-pixel-ratio: ${r}) and (orientation: ${orient})" />`);
  }
  await b.close();
  fs.writeFileSync(path.join(dir, 'links.html'), links.join('\n') + '\n');
  console.log(links.length, 'opstartschermen');
})();
