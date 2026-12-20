# Hulpje voor maak.mjs --xtts: spreekt elke zin uit met een nagebootste stem (Coqui XTTS-v2).
# Gebruik: python xtts_maak.py <lijst.json> <map> <modelmap> <referentie.wav>[,<nog een.wav>...]
import json, os, sys, torch, torchaudio
from TTS.tts.configs.xtts_config import XttsConfig
from TTS.tts.models.xtts import Xtts

lijst, map_, M, refs = sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4].split(',')
cfg = XttsConfig(); cfg.load_json(os.path.join(M, 'config.json'))
m = Xtts.init_from_config(cfg); m.load_checkpoint(cfg, checkpoint_dir=M, use_deepspeed=False); m.eval()
torch.set_num_threads(os.cpu_count() or 4)
lat, emb = m.get_conditioning_latents(audio_path=refs)
items = json.load(open(lijst, encoding='utf-8'))
torch.manual_seed(7)
for i, it in enumerate(items):
    with torch.inference_mode():
        out = m.inference(it['tekst'], 'nl', lat, emb, temperature=0.6, repetition_penalty=5.0, enable_text_splitting=False)
    torchaudio.save(os.path.join(map_, it['code'] + '.wav'), torch.tensor(out['wav']).unsqueeze(0), 24000)
    if i % 25 == 0: print(f'{i + 1}/{len(items)}', flush=True)
