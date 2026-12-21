# Helper for maak.mjs --xtts: speaks each sentence with an imitated voice (Coqui XTTS-v2).
# Speech recognition (faster-whisper) checks every sentence. If a word stutters, hangs or is
# wrong, it makes the sentence again, up to 3 attempts, and keeps the best one.
# Usage: python xtts_maak.py <list.json> <dir> <modeldir> <reference.wav>[,<another.wav>...]
import json, os, re, sys, unicodedata
import numpy as np, torch, torchaudio
from TTS.tts.configs.xtts_config import XttsConfig
from TTS.tts.models.xtts import Xtts

lijst, map_, M, refs = sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4].split(',')
POGINGEN = int(os.environ.get('STEM_POGINGEN', '3'))
# STEM_HERCONTROLE=1: check existing sentences again too and remake bad ones (keeps the best one)
HERCONTROLE = os.environ.get('STEM_HERCONTROLE') == '1'
cfg = XttsConfig(); cfg.load_json(os.path.join(M, 'config.json'))
m = Xtts.init_from_config(cfg); m.load_checkpoint(cfg, checkpoint_dir=M, use_deepspeed=False); m.eval()
torch.set_num_threads(os.cpu_count() or 4)
lat, emb = m.get_conditioning_latents(audio_path=refs, gpt_cond_len=30, gpt_cond_chunk_len=6, max_ref_length=60)

try:
    from faster_whisper import WhisperModel
    oor = WhisperModel(os.environ.get('WHISPER', 'small'), device='cpu', compute_type='int8',
                       download_root=os.environ.get('WHISPER_MAP'))
except Exception as e:  # no check available: first attempt is good enough
    print('no speech recognition:', e); oor = None

def woorden(s):
    s = unicodedata.normalize('NFKD', s.lower())
    s = ''.join(c for c in s if not unicodedata.combining(c))
    return re.findall(r"[a-z0-9]+", s.replace("'", '').replace('-', ''))

def afstand(a, b):  # word edit distance
    d = list(range(len(b) + 1))
    for i in range(1, len(a) + 1):
        p, d[0] = d[0], i
        for j in range(1, len(b) + 1):
            p, d[j] = d[j], min(d[j] + 1, d[j - 1] + 1, p + (a[i - 1] != b[j - 1]))
    return d[len(b)]

def bijsnijden(wav, sr):
    """Removes loose clicks/breaths at the start and end (XTTS sometimes puts them before/after short sentences)."""
    h = sr // 100
    e = np.sqrt((wav[: len(wav) // h * h].reshape(-1, h) ** 2).mean(1))
    if not len(e) or e.max() == 0: return wav
    aan = e > max(0.01, e.max() * 0.04)
    segs = []
    for i, x in enumerate(aan):
        if x:
            if segs and i - segs[-1][1] <= 25: segs[-1][1] = i + 1
            else: segs.append([i, i + 1])
    def los(s):
        d = s[1] - s[0]; p = e[s[0]:s[1]].max()
        return d < 12 or (d < 25 and p < e.max() * 0.3)
    while len(segs) > 1 and los(segs[0]): segs.pop(0)
    while len(segs) > 1 and los(segs[-1]): segs.pop()
    if not segs: return wav
    a, b = segs[0][0], segs[-1][1]
    for _ in range(15):
        if a > 0 and e[a - 1] > 0.006: a -= 1
    for _ in range(40):
        if b < len(e) and e[b] > 0.006: b += 1
    return wav[max(0, (a - 3) * h): min(len(wav), (b + 8) * h)]

def score(wav, tekst, pad):
    """Lower is better: wrong words + long pauses in the middle + unnatural tempo."""
    sr = 24000
    letters = len(re.sub(r'[^a-zA-Z]', '', tekst)) or 1
    duur = len(wav) / sr
    tempo = letters / duur
    s = 0.0
    if tempo < 7: s += (7 - tempo) * 0.15     # dragging or hanging
    if tempo > 20: s += (tempo - 20) * 0.15   # rushed or words skipped
    # pauses longer than 0.45 s inside the sentence (stuttering)
    fr = wav[: len(wav) // 480 * 480].reshape(-1, 480)
    stil = np.sqrt((fr ** 2).mean(1)) < 0.01
    binnen = stil[np.argmax(~stil): len(stil) - np.argmax(~stil[::-1])]
    run = best = 0
    for x in binnen: run = run + 1 if x else 0; best = max(best, run)
    if best * 0.02 > 0.45: s += (best * 0.02 - 0.45) * 2
    if oor is not None:
        a16 = torchaudio.functional.resample(torch.from_numpy(wav), 24000, 16000).numpy()
        segs, _ = oor.transcribe(a16, language='nl', beam_size=3, vad_filter=False)
        gehoord = woorden(' '.join(x.text for x in segs))
        doel = woorden(tekst)
        s += afstand(doel, gehoord) / max(1, len(doel))
    return s

items = json.load(open(lijst, encoding='utf-8'))
torch.manual_seed(7)
for i, it in enumerate(items):
    uit = os.path.join(map_, it['code'] + '.wav')
    beste = None
    if os.path.exists(uit):  # already made in an earlier (interrupted) round
        w, _ = torchaudio.load(uit); w = bijsnijden(w[0].numpy(), 24000)
        torchaudio.save(uit, torch.from_numpy(np.ascontiguousarray(w)).unsqueeze(0), 24000)
        if not HERCONTROLE: continue
        sc = score(w, it['tekst'], uit)
        if sc <= 0.5: continue
        bewaar = uit + '.oud.wav'; os.replace(uit, bewaar); beste = (sc, bewaar)
    for poging in range(POGINGEN):
        with torch.inference_mode():
            out = m.inference(it['tekst'], 'nl', lat, emb, temperature=0.35 + 0.1 * poging, top_p=0.75, top_k=40,
                              repetition_penalty=8.0, length_penalty=1.0, speed=1.0, enable_text_splitting=False)
        wav = bijsnijden(np.asarray(out['wav'], dtype=np.float32), 24000)
        tmp = uit + f'.{poging}.wav'
        torchaudio.save(tmp, torch.from_numpy(wav).unsqueeze(0), 24000)
        sc = score(wav, it['tekst'], tmp)
        if beste is None or sc < beste[0]: beste = (sc, tmp)
        if sc <= 0.15: break
    os.replace(beste[1], uit)
    for p in [uit + f'.{x}.wav' for x in range(POGINGEN)] + [uit + '.oud.wav']:
        if os.path.exists(p): os.remove(p)
    if beste[0] > 0.3: print(f'  attention ({beste[0]:.2f}): {it["tekst"]}', flush=True)
    if i % 25 == 0: print(f'{i + 1}/{len(items)}', flush=True)
