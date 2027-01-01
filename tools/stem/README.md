# Voorleesstem

The app reads stories, game instructions and hint phrases aloud with a natural Dutch neural voice. All sentences are recorded in advance, one mp3 per sentence (`public/stem/<code>.mp3`), so they also work offline. Any sentence without a recording is read by the device's own voice instead.

Current voice: **a parent's own voice**, imitated with Coqui XTTS-v2 from a short recording. The XTTS-v2 model falls under the Coqui Public Model License (non-commercial use only). The recording itself is deliberately **not** in the repo.

Fallback voice: **Ronnie** (Piper, `nl_NL-ronnie-medium`, license CC0, speed 1.1). See below.

Exception: the sentences of Pratende poes (`src/ui/games/poes-zinnen.ts`) are spoken by the cat itself: ElevenLabs voice Melanie, raised with `verdraai()` from `src/ui/games/poes/stem.ts`. Recording everything again with another voice replaces them too, so restore those mp3s from git afterwards.

## Re-recording with Ronnie (Piper)

```bash
pip install piper-tts        # once; ffmpeg must be installed as well
curl -L -o /tmp/ronnie.onnx      https://huggingface.co/rhasspy/piper-voices/resolve/main/nl/nl_NL/ronnie/medium/nl_NL-ronnie-medium.onnx
curl -L -o /tmp/ronnie.onnx.json https://huggingface.co/rhasspy/piper-voices/resolve/main/nl/nl_NL/ronnie/medium/nl_NL-ronnie-medium.onnx.json
node tools/stem/maak.mjs --model /tmp/ronnie.onnx --tempo 1.1
```

- Only missing sentences are recorded. Use `--opnieuw` to record everything again; this also happens automatically when you change the voice or speed.
- `src/audio/alleZinnen.ts` lists every sentence: the stories from all page JSON files, the colour phrase, the games, the stickers and the reward book. If you add a new spoken sentence in the code, add it there too.
- Fix pronunciation in `uitspraak()` in `maak.mjs`. Only the audio changes; the subtitle stays the same.
- The script also writes the hint phrases `assets/sounds/stem-*.mp3`.

## Re-recording with an imitated voice (XTTS-v2)

```bash
python -m venv xtts && xtts/bin/pip install "coqui-tts[codec]" faster-whisper
# download the coqui/XTTS-v2 model (config.json, model.pth, vocab.json, speakers_xtts.pth) to ./xtts-model
# and faster-whisper "small" (Systran/faster-whisper-small) to ./whisper-small
WHISPER=./whisper-small node tools/stem/maak.mjs --xtts recording.wav --xtts-model ./xtts-model \
  --python xtts/bin/python --werkmap ./stem-werk
```

- `recording.wav`: 30–60 seconds of clean speech, ideally without background noise.
- Speech recognition checks every sentence. If a word is wrong, or the sentence stutters or hangs, it is made again (up to 3 attempts) and the best one is kept. Loose clicks at the start and end are trimmed off.
- `--werkmap` keeps intermediate results, so an interrupted run can continue. With `STEM_HERCONTROLE=1 ... --opnieuw`, existing sentences are checked again too.
- About 5 sentences per minute on a CPU; all sentences take roughly 3–4 hours.

## Your own recording

A self-recorded `assets/sounds/verhaal-<thema>-<id>.mp3` always takes priority over these recordings (see `assets/sounds/README.md`).
