// Neemt alle zinnen van de app op met een natuurlijke (neurale) Nederlandse stem, zodat het voorlezen
// menselijker klinkt dan de standaardstem van het apparaat. Alles gebeurt vooraf; de app speelt alleen mp3's af.
//
//   pip install piper-tts                       (eenmalig; ffmpeg moet ook geïnstalleerd zijn)
//   node tools/stem/maak.mjs --model <stem.onnx> [--spreker 0] [--tempo 1.1] [--opnieuw]
//
// Stemmen: https://huggingface.co/rhasspy/piper-voices (map nl/). Zie tools/stem/README.md.
// Schrijft public/stem/<code>.mp3 (één bestand per zin), src/audio/stem-index.json
// en de hulpzinnen assets/sounds/stem-*.mp3.
import { createServer } from 'vite';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i > 0 ? process.argv[i + 1] : d; };
const model = arg('model');
// --xtts <opname.wav>: boots een echte stem na (Coqui XTTS-v2), met --xtts-model <map met model.pth>
const xtts = arg('xtts'), xttsModel = arg('xtts-model'), xttsPython = arg('python', 'python3');
// --elevenlabs <voice-id>: ElevenLabs v3 (expressive). The API key is injected by the network proxy (or ELEVENLABS_API_KEY).
const eleven = arg('elevenlabs');
if (!model && !(xtts && xttsModel) && !eleven) { console.error('Geef een stem op: --model <stem.onnx>, of --xtts <opname.wav> --xtts-model <map>'); process.exit(1); }
const spreker = arg('spreker', '0'), tempo = arg('tempo', '1.1');
const stemNaam = eleven ? `eleven-v3:${eleven}` : xtts ? `xtts:${path.basename(xtts)}` : `${path.basename(model, '.onnx')}#${spreker}@${tempo}`;

// Zelfde code als zinCode() in src/audio/verhaal.ts
function zinCode(zin) {
  const s = zin.trim().replace(/\s+/g, ' ');
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193); }
  return (h >>> 0).toString(36);
}
// Uitspraakhulpjes: wat er gezegd wordt mag iets anders zijn dan wat er als ondertitel staat.
// letters and digits spelled the way you say them (only the audio, the subtitle keeps "Raak de B!" / "Raak de 17!")
const LETTER = { A: 'aa', B: 'bee', C: 'see', D: 'dee', E: 'ee', F: 'ef', G: 'gee', H: 'haa', I: 'ie', J: 'jee', K: 'kaa', L: 'el', M: 'em',
  N: 'en', O: 'oo', P: 'pee', Q: 'kuu', R: 'er', S: 'es', T: 'tee', U: 'uu', V: 'vee', W: 'wee', X: 'iks', Y: 'ei', Z: 'zet' };
const TOT20 = ['nul', 'één', 'twee', 'drie', 'vier', 'vijf', 'zes', 'zeven', 'acht', 'negen', 'tien', 'elf', 'twaalf', 'dertien', 'veertien',
  'vijftien', 'zestien', 'zeventien', 'achttien', 'negentien', 'twintig'];
const getal = n => n <= 20 ? TOT20[n] : n === 30 ? 'dertig' : n < 30 ? TOT20[n - 20].replace('één', 'een') + (/e$/.test(TOT20[n - 20]) ? 'ën' : 'en') + 'twintig' : String(n);
const uitspraak = z => z
  .replace(/\b([A-Z])\b(?![a-z'’-])/g, (_, l) => LETTER[l])
  .replace(/\b(\d{1,2})\b/g, (_, d) => getal(+d))
  .replace(/mèèè/g, 'mèh èh èh')
  .replace(/sssss/g, 'sss sss')
  .replace(/roaar/g, 'roaaar')
  .replace(/\bia ia\b/g, 'ie-aa, ie-aa');

// Hulpzinnen bij het wijzende handje (zie assets/sounds/README.md)
const HULP = {
  'stem-spelen': 'Wil je kleuren of leren? Tik maar!',
  'stem-thema': 'Kies maar een plaatje!',
  'stem-plaat': 'Welke wil jij kleuren?',
  'stem-kleur': 'Kies een kleur, en tik op de tekening!',
  'stem-vinkje': 'Klaar? Tik op het groene vinkje!'
};

const server = await createServer({ root, server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' });
const { alleZinnen } = await server.ssrLoadModule('/src/audio/alleZinnen.ts');
const zinnen = alleZinnen();
await server.close();

const uit = path.join(root, 'public/stem');
fs.mkdirSync(uit, { recursive: true });
const indexPad = path.join(root, 'src/audio/stem-index.json');
const oud = fs.existsSync(indexPad) ? JSON.parse(fs.readFileSync(indexPad, 'utf8')) : { stem: '' };
const opnieuw = process.argv.includes('--opnieuw') || oud.stem !== stemNaam;

const items = zinnen.map(z => ({ code: zinCode(z), tekst: uitspraak(z), doel: path.join(uit, zinCode(z) + '.mp3') }));
for (const [naam, tekst] of Object.entries(HULP)) items.push({ code: naam, tekst, doel: path.join(root, 'assets/sounds', naam + '.mp3') });
const te_doen = items.filter(it => opnieuw || !fs.existsSync(it.doel));
console.log(`${zinnen.length} zinnen, ${te_doen.length} op te nemen met ${stemNaam}`);

if (te_doen.length) {
  // --werkmap: tussenresultaten bewaren, zodat een onderbroken ronde verder kan waar hij was
  const werk = arg('werkmap');
  const tmp = werk ? (fs.mkdirSync(werk, { recursive: true }), werk) : fs.mkdtempSync(path.join(os.tmpdir(), 'stem-'));
  fs.writeFileSync(path.join(tmp, 'lijst.json'), JSON.stringify(te_doen));
  if (eleven) await elevenMaak(te_doen, tmp);
  else if (xtts) execFileSync(xttsPython, [path.join(root, 'tools/stem/xtts_maak.py'), path.join(tmp, 'lijst.json'), tmp, xttsModel, xtts], { stdio: 'inherit', env: { ...process.env, COQUI_TOS_AGREED: '1' } });
  else execFileSync('python3', [path.join(root, 'tools/stem/piper_maak.py'), path.join(tmp, 'lijst.json'), tmp, model, spreker, tempo], { stdio: 'inherit' });
  // stilte aan begin en eind weg (dan sluiten zinnen mooi aan), mono mp3 met een lage bitrate: spraak blijft helder
  const stilte = 'silenceremove=start_periods=1:start_threshold=-50dB,areverse,silenceremove=start_periods=1:start_threshold=-50dB,areverse,apad=pad_dur=0.06';
  for (const it of te_doen) {
    execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-i', path.join(tmp, it.code + '.wav'), '-af', stilte, '-ac', '1', '-ar', '22050', '-b:a', '32k', it.doel]);
  }
  if (!werk) fs.rmSync(tmp, { recursive: true, force: true });
}

// opruimen: opnames van zinnen die niet meer bestaan
const codes = new Set(items.map(i => i.code));
for (const f of fs.readdirSync(uit)) if (f.endsWith('.mp3') && !codes.has(f.slice(0, -4))) fs.rmSync(path.join(uit, f));
const lijst = zinnen.map(zinCode).sort();
fs.writeFileSync(indexPad, JSON.stringify({ stem: stemNaam, zinnen: lijst }) + '\n');
console.log(`Klaar: ${lijst.length} opnames in public/stem`);

/** ElevenLabs v3: an emotion tag per sentence (cheerful/curious/warm), 3 at a time (account limit), resumable via --werkmap. */
async function elevenMaak(lijst, tmp) {
  const { execFile } = await import('node:child_process');
  const run = (cmd, args) => new Promise((ok, nee) => execFile(cmd, args, { maxBuffer: 1 << 24 }, (e, so) => e ? nee(e) : ok(so)));
  const toon = t => /\?\s*$/.test(t) ? '[curious]' : /!/.test(t) ? '[excited]' : '[warmly]';
  let i = 0, klaar = 0;
  const werker = async () => {
    while (i < lijst.length) {
      const it = lijst[i++], wav = path.join(tmp, it.code + '.wav'), mp3 = path.join(tmp, it.code + '.el.mp3');
      if (fs.existsSync(wav)) { klaar++; continue; }
      const body = JSON.stringify({ text: `${toon(it.tekst)} ${it.tekst}`, model_id: 'eleven_v3', language_code: 'nl', voice_settings: { stability: 0.0 } });
      for (let poging = 1; ; poging++) {
        const code = (await run('curl', ['-s', '-m', '120', '-o', mp3, '-w', '%{http_code}', '-X', 'POST',
          `https://api.elevenlabs.io/v1/text-to-speech/${eleven}?output_format=mp3_44100_128`,
          '-H', `xi-api-key: ${process.env.ELEVENLABS_API_KEY || 'proxy-injected'}`, '-H', 'Content-Type: application/json', '--data-binary', body]).catch(() => '000')).trim();
        if (code === '200') break;
        const fout = fs.existsSync(mp3) ? fs.readFileSync(mp3, 'utf8').slice(0, 300) : '';
        if (code === '401' || code === '402' || /quota|credits/i.test(fout) || poging >= 5) throw new Error(`ElevenLabs ${code}: ${fout}`);
        await new Promise(r => setTimeout(r, 3000 * poging));
      }
      await run('ffmpeg', ['-loglevel', 'error', '-y', '-i', mp3, '-ac', '1', '-ar', '22050', wav]);
      fs.rmSync(mp3);
      if (++klaar % 50 === 0) console.log(`  ${klaar}/${lijst.length}`);
    }
  };
  await Promise.all([werker(), werker(), werker()]);
}
