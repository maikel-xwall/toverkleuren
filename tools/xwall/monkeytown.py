"""The four Monkey Town games, taken from their Construct projects.

python3 tools/xwall/monkeytown.py <folder with the .c3p files>      (needs Pillow, fonttools with brotli, and ffmpeg)

Per game it writes public/spel/<id>/: the scripts of the project (unchanged), pak.json + pak_<hash>.bin (pictures as webp,
sounds and music as mp3), index.html and tegel.svg. The engine is public/spel/monkeytown/motor.js.
"""
import base64, hashlib, io, json, re, subprocess, sys, tempfile, zipfile
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from xml.etree import ElementTree
from PIL import Image, ImageFilter

SPEL = Path(__file__).resolve().parents[2] / 'public/spel'
GAMES = {  # id: (start of the file name, title, colour around the picture)
    'bananabash': ('Banana Bash', 'Banana Bash', '#0f6b5c'),
    'candycatch': ('Candy Catch', 'Candy Catch', '#7cc4ee'),
    'colorsplash': ('Color Splash', 'Color Splash', '#dff0c0'),
    'junglerescue': ('Jungle Rescue', 'Jungle Rescue', '#4aa8c8'),
}
TEKST = {'hitTheWall': 'Tik om te beginnen'}       # there is no wall on a phone
TEGEL = {  # (picture, width, x and y of the middle, angle) from back to front, on 600 x 600
    'bananabash': [('i_banana', 230, 105, 180, -12), ('i_banana', 230, 495, 175, 14), ('o_stand', 330, 300, 255, 0), ('l_NL', 560, 300, 470, 0)],
    'candycatch': [('i_apple', 180, 95, 165, -8), ('i_lolly', 150, 505, 150, 12), ('i_donut', 170, 95, 340, 10), ('i_cake', 170, 505, 335, 6), ('o_stand', 320, 300, 245, 0), ('l_NL', 580, 300, 485, 0)],
    'colorsplash': [('splat:#ff6fb5', 300, 130, 180, 0), ('splat:#ffc928', 290, 480, 160, 60), ('splat:#3fb6ff', 280, 480, 350, 20), ('splat:#6fd04c', 260, 110, 370, 80), ('o_stand', 320, 300, 245, 0), ('l_NL', 560, 300, 480, 0)],
    'junglerescue': [('n_parrot', 190, 100, 180, -6), ('n_toucan', 190, 500, 180, 6), ('n_leopard', 200, 95, 370, 0), ('n_alligator', 210, 505, 370, 0), ('o_stand', 320, 300, 245, 0), ('l_NL', 560, 300, 480, 0)],
}
PAGINA = '''<!DOCTYPE html>
<html lang="nl"><head><meta charset="utf-8"><title>{titel}</title><meta name="viewport" content="width=device-width,initial-scale=1">
<style>html,body{{margin:0;height:100%;background:{kleur};overflow:hidden;overscroll-behavior:none}}canvas{{position:absolute;touch-action:none;cursor:pointer;display:block;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}}#l{{position:absolute;left:25%;right:25%;top:50%;height:14px;border-radius:7px;background:#0005;overflow:hidden}}#balk{{height:100%;width:0;background:#fff}}#l.fout{{height:auto;padding:16px;background:#fff;color:#3a2a55;font:18px sans-serif;text-align:center}}</style></head>
<body><canvas id="c" width="1920" height="1080" aria-label="{titel}"></canvas><div id="l"><div id="balk"></div></div>
<script type="module" src="../monkeytown/motor.js"></script></body></html>
'''


def mp3(data, *hoe):
    with tempfile.NamedTemporaryFile(suffix='.webm') as f:
        f.write(data); f.flush()
        return subprocess.run(['ffmpeg', '-v', 'error', '-i', f.name, '-map_metadata', '-1', *hoe, '-c:a', 'libmp3lame', '-write_xing', '1', '-f', 'mp3', '-'], capture_output=True, check=True).stdout


def webp(img, naam):
    uit = io.BytesIO()
    if max(img.size) <= 40: img.save(uit, 'WEBP', lossless=True)
    else: img.save(uit, 'WEBP', quality=80 if naam.startswith(('bg', 'g_', 'c_')) else 86, method=6)
    return uit.getvalue()


def tegel(id_, beeld):
    vel = Image.new('RGBA', (600, 600))
    for naam, b, x, y, hoek in TEGEL[id_]:
        naam, _, tint = naam.partition(':')
        q = beeld[naam].convert('RGBA')
        if tint: q = Image.composite(Image.new('RGBA', q.size, tint), Image.new('RGBA', q.size), q.getchannel('A'))
        q = q.crop(q.getbbox()); q = q.resize((b, round(q.height * b / q.width)), Image.LANCZOS)
        if naam == 'o_stand' and q.height > 440: q = q.resize((round(q.width * 440 / q.height), 440), Image.LANCZOS)
        q = q.rotate(hoek, Image.BICUBIC, expand=True); laag = Image.new('RGBA', vel.size); laag.paste(q, (x - q.width // 2, y - q.height // 2))
        schaduw = Image.new('RGBA', vel.size); schaduw.paste((30, 20, 0, 90), (0, 9), laag.getchannel('A').point(lambda a: a * 90 // 255))
        vel = Image.alpha_composite(Image.alpha_composite(vel, schaduw.filter(ImageFilter.GaussianBlur(7))), laag)
    uit = io.BytesIO(); vel.save(uit, 'WEBP', quality=86, method=6)
    (SPEL / id_ / 'tegel.svg').write_text('<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 200 200"><image width="200" height="200" href="data:image/webp;base64,' + base64.b64encode(uit.getvalue()).decode() + '"/></svg>\n')


def maak(id_, c3p, titel, kleur):
    z = zipfile.ZipFile(c3p); namen = {n.replace('\\', '/'): n for n in z.namelist()}; lees = lambda n: z.read(namen[n])
    map_ = SPEL / id_; map_.mkdir(exist_ok=True)
    for f in map_.iterdir(): f.unlink()
    for n in namen:
        if re.fullmatch(r'scripts/[\w.]+\.js', n): (map_ / n[8:]).write_bytes(lees(n).replace(b'\r\n', b'\n'))
    lijst = []; los = {}
    for n in namen:
        if not re.fullmatch(r'objectTypes/MonkeyTown/mt\w+\.json', n): continue
        o = json.loads(lees(n))
        for a in (o.get('animations') or {}).get('items', []):
            if a['name'].startswith('l_') and a['name'] not in ('l_NL', 'l_mt'): continue
            for i, f in enumerate(a['frames']):
                stam = f"images/{o['name'].lower()}-{a['name'].lower()}-{i:03d}."; img = Image.open(io.BytesIO(lees(next(m for m in namen if m.startswith(stam))))); img.load()
                lijst.append((a['name'], [round(f['originX'], 5), round(f['originY'], 5)], img)); los.setdefault(a['name'], img)
    img = Image.open(io.BytesIO(lees('images/moregames-default-000.png'))); img.load(); lijst.append(('knop', [.5, .5], img))
    blob = bytearray(); pak = {'beeld': {}, 'geluid': {}, 'muziek': {}}
    def erbij(d): blob.extend(d); return [len(blob) - len(d), len(d)]
    with ThreadPoolExecutor() as p:
        for (n, oor, _), d in zip(lijst, p.map(lambda q: webp(q[2], q[0]), lijst)): pak['beeld'].setdefault(n, {'o': oor, 'f': []})['f'].append(erbij(d))
        gel = sorted(n for n in namen if re.fullmatch(r'sounds/\w+\.webm', n)); mus = sorted(n for n in namen if re.fullmatch(r'music/\w+\.webm', n))
        for n, d in zip(gel, p.map(lambda q: mp3(lees(q), '-ac', '1', '-ar', '44100', '-b:a', '64k'), gel)): pak['geluid'][Path(n).stem] = erbij(d)
        for n, d in zip(mus, p.map(lambda q: mp3(lees(q), '-ar', '44100', '-b:a', '80k'), mus)): pak['muziek'][Path(n).stem] = erbij(d)
    nl = next(l for l in ElementTree.fromstring(lees('files/monkeytown_v2.xml')) if l.get('code') == 'NL')
    pak['tekst'] = {s.get('name'): s.text for s in nl} | TEKST
    pak['bestand'] = f'pak_{hashlib.sha256(blob).hexdigest()[:8]}.bin'; pak['grootte'] = len(blob)
    (map_ / pak['bestand']).write_bytes(blob); (map_ / 'pak.json').write_text(json.dumps(pak, ensure_ascii=False, separators=(',', ':')) + '\n')
    (map_ / 'index.html').write_text(PAGINA.format(titel=titel, kleur=kleur)); tegel(id_, los)
    print(f"{titel}: {len(lijst)} pictures, {len(gel)} sounds, {len(blob) / 1e6:.1f} MB"); return z, namen


if __name__ == '__main__':
    bron = Path(sys.argv[1])
    for id_, (begin, titel, kleur) in GAMES.items():
        z, namen = maak(id_, next(p for p in sorted(bron.glob('*.c3p')) if p.name.startswith(begin)), titel, kleur)
    samen = SPEL / 'monkeytown'
    (samen / 'xwall.svg').write_text(z.read(namen['files/xWall_SVG.svg']).decode().replace('fill:#fff', 'fill:#995d34'))
    with tempfile.NamedTemporaryFile(suffix='.ttf') as f:
        f.write(z.read(namen['fonts/LuckiestGuy.ttf'])); f.flush()
        subprocess.run([sys.executable, '-m', 'fontTools.subset', f.name, '--unicodes=U+0020-007E,U+00A0-00FF,U+2018-201D,U+2026', '--flavor=woff2', f'--output-file={samen / "luckiestguy.woff2"}'], check=True)
