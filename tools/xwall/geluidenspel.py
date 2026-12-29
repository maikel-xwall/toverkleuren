#!/usr/bin/env python3
"""Makes the web version of the X-Wall game Geluidenspel from its Construct project (.c3p).

  python3 tools/xwall/geluidenspel.py "GeluidenSpel V5.c3p"

Writes public/spel/geluidenspel/: the game's own scripts (unchanged copies), its sound lists, pictures and
letters, the tile and the sounds as mp3 in .bin packs: fx (sound effects), muziek, and one pack of voices per language.
index.html and web.js there are written by hand: they stand in for Construct. Needs ffmpeg and Pillow.
The packs carry a checksum in their name (pakken.json has the list), so a phone never mixes an old pack with a new game.
A pack: 4 bytes length (little endian), JSON {name: [start, size]}, then the mp3 files.
"""
import base64, hashlib, io, json, struct, subprocess, sys, zipfile
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from PIL import Image

TALEN = ('nl', 'en', 'de', 'fr', 'es')
UIT = Path(__file__).resolve().parents[2] / 'public/spel/geluidenspel'


def pak(naam):
    if naam.startswith('v2_music'): return 'muziek'
    for taal in TALEN:
        if naam.startswith(f'v3_{taal}_'): return taal
    return 'fx'


def mp3(naam, data):
    kant = ['-ac', '2', '-b:a', '96k'] if pak(naam) == 'muziek' else ['-ac', '1', '-ar', '44100', '-b:a', '80k' if pak(naam) == 'fx' else '56k']
    return subprocess.run(['ffmpeg', '-v', 'error', '-i', '-', *kant, '-map_metadata', '-1', '-f', 'mp3', '-'], input=data, capture_output=True, check=True).stdout


def tegel(lees):
    """The tile in the list of games: four photo panels, like the title screen."""
    vel = Image.new('RGB', (480, 480))
    for naam, kleur, x, y, breed, dx, dy in (('haan', '#FFC629', 0, 0, 360, 10, 26), ('trompet', '#2D74E0', 240, 0, 330, -16, 66),
                                             ('koe', '#F2583A', 0, 240, 440, 8, 34), ('papegaai', '#2C9C5E', 240, 240, 330, 0, 24)):
        vak = Image.new('RGB', (240, 240), kleur)
        q = Image.open(io.BytesIO(lees(f'files/v4_{naam}.webp'))).convert('RGBA')
        q = q.resize((breed, round(q.height * breed / q.width)), Image.LANCZOS)
        vak.paste(q, (dx, dy), q); vel.paste(vak, (x, y))
    b = io.BytesIO(); vel.save(b, 'WEBP', quality=84, method=6)
    (UIT / 'tegel.svg').write_text('<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 200 200"><clipPath id="r"><rect x="8" y="8" width="184" height="184" rx="26"/></clipPath>'
                                   '<image x="8" y="8" width="184" height="184" clip-path="url(#r)" href="data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode() + '"/></svg>\n')


def main(bron):
    zf = zipfile.ZipFile(bron)
    lees = zf.read
    UIT.mkdir(parents=True, exist_ok=True)
    for f in (*UIT.glob('*.bin'), *UIT.glob('v2_*.png'), *UIT.glob('v4_*')): f.unlink()
    for n in ('content', 'experience', 'beeld', 'voice'): (UIT / f'{n}.js').write_bytes(lees(f'scripts/{n}.js'))
    for n in ('v2_audio_map', 'v3_voice_map'): (UIT / f'{n}.json').write_text(json.dumps(json.loads(lees(f'files/{n}.json')), ensure_ascii=False, separators=(',', ':')))
    beelden = sorted(n[6:] for n in zf.namelist() if n.startswith('files/v4_') and n.endswith(('.webp', '.woff2')))
    for n in beelden: (UIT / n).write_bytes(lees('files/' + n))
    (UIT / 'beelden.json').write_text(json.dumps([n for n in beelden if n.endswith('.webp')], separators=(',', ':')))
    klanken = sorted(n[6:] for n in zf.namelist() if n.startswith('files/') and n.endswith('.webm'))
    with ThreadPoolExecutor() as p: data = dict(zip(klanken, p.map(lambda n: mp3(n, lees('files/' + n)), klanken)))
    pakken = {}
    for naam in ('fx', 'muziek', *TALEN):
        lijst, blok = {}, b''
        for n in klanken:
            if pak(n) == naam: lijst[n] = [len(blok), len(data[n])]; blok += data[n]
        kop = json.dumps(lijst, separators=(',', ':')).encode()
        alles = struct.pack('<I', len(kop)) + kop + blok
        pakken[naam] = f'{naam}_{hashlib.sha256(alles).hexdigest()[:8]}.bin'
        (UIT / pakken[naam]).write_bytes(alles)
        print(naam, len(lijst), 'klanken', (len(blok) + len(kop)) // 1024, 'kB')
    (UIT / 'pakken.json').write_text(json.dumps(pakken, separators=(',', ':')))
    tegel(lees)


main(sys.argv[1])
