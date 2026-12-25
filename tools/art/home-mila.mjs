// Waving Mila (coloured, without background) for the home screen: public/mila-zwaai.svg
// Usage: node tools/art/home-mila.mjs
import fs from 'node:fs';
import path from 'node:path';
import * as H from './lib.mjs';
import { mila } from './pages/mila/_kit.mjs';

const root = path.resolve(import.meta.dirname, '../..');
const art = new H.Art();
const cx = 500, cy = 300, r = 172;
const P = (x, y) => [cx + x * r, cy + y * r];
art.part('figuur', [500, 790], () => mila(art, { cx, cy, r, armL: { hand: P(-0.82, 1.78), armband: true }, armR: { hand: P(1.12, 0.42), part: 'arm-zwaai' } }));
const svg = art.toSVG({ colored: true }).replace(/viewBox="[^"]*"/, 'viewBox="230 80 560 770"');
fs.writeFileSync(path.join(root, 'public/mila-zwaai.svg'), svg);
console.log('✓ public/mila-zwaai.svg', svg.length, 'bytes');
