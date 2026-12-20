// Maakt de PNG-app-iconen uit public/icons/icon.svg (gebruikt de voorgeïnstalleerde Chromium/Playwright).
const { chromium } = require('playwright');
const fs = require('fs'); const path = require('path');
(async () => {
  const dir = path.join(__dirname, '../public/icons');
  const svg = fs.readFileSync(path.join(dir, 'icon.svg'), 'utf8');
  const b = await chromium.launch(); const p = await b.newPage();
  const shot = async (size, file, pad = 0, bg = 'transparent', square = false) => {
    await p.setViewportSize({ width: size, height: size });
    const inner = svg.replace('<svg ', `<svg width="${size - pad * 2}" height="${size - pad * 2}" `).replace(square ? 'rx="112"' : '§', 'rx="0"');
    await p.setContent(`<body style="margin:0;background:${bg};display:grid;place-items:center;width:${size}px;height:${size}px">${inner}</body>`);
    await p.screenshot({ path: path.join(dir, file), omitBackground: bg === 'transparent' });
  };
  await shot(192, 'icon-192.png');
  await shot(512, 'icon-512.png');
  await shot(180, 'apple-touch-icon.png', 0, '#ffd6e8', true);
  await shot(512, 'icon-maskable-512.png', 56, '#f3d0f0', false);
  await b.close();
})();
