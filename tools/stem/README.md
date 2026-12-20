# Voorleesstem

The app reads stories, game instructions and hint phrases aloud with a natural Dutch neural voice. All sentences are recorded in advance, one mp3 per sentence (`public/stem/<code>.mp3`), so they also work offline. Any sentence without a recording is read by the device's own voice instead.

Current voice: **Ronnie** (Piper, `nl_NL-ronnie-medium`, license CC0), speed 1.1.

## Re-recording (after new or changed sentences)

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

## Your own voice

A self-recorded `assets/sounds/verhaal-<thema>-<id>.mp3` always takes priority over these recordings (see `assets/sounds/README.md`).
