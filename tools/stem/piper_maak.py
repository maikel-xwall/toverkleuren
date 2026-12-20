# Hulpje voor maak.mjs: leest een lijst zinnen en schrijft per zin een wav met een Piper-stem.
# Gebruik: python3 piper_maak.py <lijst.json> <map> <stem.onnx> <spreker> <tempo>
import json, sys, wave, os
from piper import PiperVoice, SynthesisConfig

lijst, map_, model, spreker, tempo = sys.argv[1], sys.argv[2], sys.argv[3], int(sys.argv[4]), float(sys.argv[5])
stem = PiperVoice.load(model)
cfg = SynthesisConfig(speaker_id=spreker if stem.config.num_speakers > 1 else None, length_scale=tempo,
                      noise_scale=0.6, noise_w_scale=0.7)
items = json.load(open(lijst, encoding='utf-8'))
for i, it in enumerate(items):
    with wave.open(os.path.join(map_, it['code'] + '.wav'), 'wb') as w:
        stem.synthesize_wav(it['tekst'], w, syn_config=cfg)
    if i % 50 == 0: print(f'{i + 1}/{len(items)}', flush=True)
