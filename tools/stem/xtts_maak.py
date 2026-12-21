# Helper for maak.mjs --xtts: speaks each sentence with an imitated voice (Coqui XTTS-v2).
# Speech recognition (faster-whisper) checks every sentence. If a word stutters, hangs or is
# wrong, it makes the sentence again, up to 4 attempts, and keeps the best one.
# Usage: python xtts_maak.py <list.json> <dir> <modeldir> <reference.wav>[,<another.wav>...]
import json, os, re, sys, unicodedata
import numpy as np, torch, torchaudio
from TTS.tts.configs.xtts_config import XttsConfig
from TTS.tts.models.xtts import Xtts

lijst, map_, M, refs = sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4].split(',')
POGINGEN = int(os.environ.get('STEM_POGINGEN', '3'))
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
    if os.path.exists(uit): continue  # al gemaakt in een eerdere (onderbroken) ronde
    beste = None
    for poging in range(POGINGEN):
        with torch.inference_mode():
            out = m.inference(it['tekst'], 'nl', lat, emb, temperature=0.35 + 0.1 * poging, top_p=0.75, top_k=40,
                              repetition_penalty=8.0, length_penalty=1.0, speed=1.0, enable_text_splitting=False)
        wav = np.asarray(out['wav'], dtype=np.float32)
        tmp = uit + f'.{poging}.wav'
        torchaudio.save(tmp, torch.from_numpy(wav).unsqueeze(0), 24000)
        sc = score(wav, it['tekst'], tmp)
        if beste is None or sc < beste[0]: beste = (sc, tmp)
        if sc <= 0.15: break
    os.replace(beste[1], uit)
    for poging in range(POGINGEN):
        p = uit + f'.{poging}.wav'
        if os.path.exists(p): os.remove(p)
    if beste[0] > 0.3: print(f'  attention ({beste[0]:.2f}): {it["tekst"]}', flush=True)
    if i % 25 == 0: print(f'{i + 1}/{len(items)}', flush=True)
