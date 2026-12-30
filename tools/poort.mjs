// Sets the code of the site:  node tools/poort.mjs "new code"
// Only a salted hash (PBKDF2) goes into src/poort.json; keep the code itself out of the repository, commits and issues.
import { webcrypto as crypto, randomBytes } from 'node:crypto';
import { writeFileSync } from 'node:fs';

const code = (process.argv[2] ?? '').normalize('NFKD').toLowerCase().replace(/[^a-z0-9]/g, '');
if (code.length < 4) { console.error('Use at least 4 letters or digits.'); process.exit(1); }
if (code.length < 8) console.warn('Short code: easy to remember, but also quick to guess for someone who has src/poort.json.');
const hex = b => Buffer.from(b).toString('hex'), tekst = s => new TextEncoder().encode(s);
const zout = randomBytes(16).toString('hex'), rondes = 310000;
const k = await crypto.subtle.importKey('raw', tekst(code), 'PBKDF2', false, ['deriveBits']);
const sleutel = hex(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: tekst(zout), iterations: rondes }, k, 256));
writeFileSync(new URL('../src/poort.json', import.meta.url), JSON.stringify({ zout, rondes, cijfers: /^\d+$/.test(code), controle: hex(await crypto.subtle.digest('SHA-256', tekst(sleutel))) }, null, 2) + '\n');
console.log('src/poort.json is written. Build and publish to use the new code.');
