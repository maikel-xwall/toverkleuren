#!/usr/bin/env python3
"""Makes the web version of an X-Wall game from its Construct project (.c3p).

  python3 tools/xwall/maak.py fruitcrush "V6_Fruit Crush.c3p"
  python3 tools/xwall/maak.py whackamole "V6_WhackAMole.c3p"

Writes public/spel/<game>/: spel.json (screens, pictures and Dutch texts), img/, snd/, the fonts and the
game's own scripts. The engine that runs it is public/spel/xwall/motor.js; the events are in <game>/main.js.
Needs ffmpeg, Pillow, fontTools and brotli. Never copied: link.txt, other texts and pictures the game does not show.
"""
import io, json, re, subprocess, sys, tempfile, zipfile
from pathlib import Path
from xml.etree import ElementTree
from PIL import Image
from fontTools import subset

SPEL = {
    'fruitcrush': dict(
        # objects that only appear during play
        extra=['blocks', 'sJuice', 'sEffect', 'sGoud', 'sShock', 'sLine', 'sLine2', 'SpriteFont'],
        weg=['MoreGames', 'over', 'preloaderText', 'loaderAnimation', 'FX_glow', 'stars', 'Sprite', 'LoaderText'],
        lagen_weg=['mg'], schermen_weg=['LO_Loader', 'LO_Globals'],
        scripts=['game.js', 'effects.js', 'settings.js', 'player.js', 'utilities.js'],
        muziek=['muziek_basis', 'muziek_congas', 'muziek_trommels'],
        geluid=['aap', 'clock', 'combo_2', 'combo_3', 'combo_4', 'goud', 'koorts', *[f'marimba_{i}' for i in range(10)], 'papegaai', 'sap', 'schil'],
        fonts={'Rubik-Black.ttf': 'Rubik-Black', 'Rubik-Medium.ttf': 'Rubik-Medium', 'Rubik-Bold.ttf': 'Rubik-Bold'},
        teksten=['Blue', 'pink', 'draw'], groot={'blocks': 320, 'sLiaan': 620}),
    'whackamole': dict(
        extra=['sMol', 'sFx', 'sHammer', 'sMask', 'SpriteFont', 'FXWaterStars', 'Text'],
        weg=['MoreGames', 'over', 'preloaderText', 'loaderAnimation', 'Logo11', 'Particles2', 'LoaderText'],
        lagen_weg=['moregames'], schermen_weg=['LO_Loader', 'LO_Global'],
        scripts=['spel.js'],
        muziek=['game_music', 'menu_music'],
        geluid=['bonk', 'combo_2', 'combo_3', 'combo_4', 'eindfluit', 'giechel', 'goud', 'klang', 'knal', 'konijn', 'koorts', 'modder', 'mol_op', 'Miss_2', 'Won_2', 'tick', 'whoosh_swish_med_05'],
        fonts={'Rubik-Bold.ttf': 'Rubik-Bold', 'RUBIK-EXTRABOLD.TTF': 'Rubik-ExtraBold', 'Rubik-Medium.ttf': 'Rubik-Medium', 'Rubik-Regular.ttf': 'Rubik-Regular'},
        teksten=['redWon', 'blueWon', 'wam_gelijk', 'wam_koorts'], groot={}),
}
CIJFERS = '0123456789+-'
hier = Path(__file__).resolve().parents[2]


def main(naam, bron):
    s = SPEL[naam]
    zf = zipfile.ZipFile(bron)
    inhoud = {i.filename.replace('\\', '/'): i for i in zf.infolist() if not i.is_dir()}
    lees = lambda n: zf.read(inhoud[n])
    js = lambda n: json.loads(lees(n))
    uit = hier / 'public/spel' / naam
    for m in ('img', 'snd'):
        (uit / m).mkdir(parents=True, exist_ok=True)
        for f in (uit / m).iterdir(): f.unlink()

    soorten = {(d := js(n))['name']: d for n in inhoud if n.startswith('objectTypes/') and '.uistate' not in n}
    project = js('project.c3proj')
    B, H = project['viewportWidth'], project['viewportHeight']

    schermen, standaard, gebruikt, teksten = {}, {}, set(s['extra']), set(s['teksten'])
    for n in sorted(inhoud):
        if not n.startswith('layouts/') or '.uistate' in n or n.startswith('layouts/uistate'): continue
        d = js(n)
        lagen = []
        for l in d['layers']:
            dingen = []
            for i in l['instances']:
                t, w, p = i['type'], i['world'], i.get('properties', {})
                if t not in soorten: continue
                r = ding(t, w, p, i)
                if t in s['extra'] and (t not in standaard or d['name'] in s['schermen_weg']) and w['width'] > 10: standaard[t] = r
                if t in s['weg'] or l['name'] in s['lagen_weg'] or d['name'] in s['schermen_weg']: continue
                x0, y0 = w['x'] - w['originX'] * w['width'], w['y'] - w['originY'] * w['height']
                if not w['angle'] and (x0 >= B or y0 >= H or x0 + w['width'] <= 0 or y0 + w['height'] <= 0): continue
                dingen.append(r)
                if t != 'inst': gebruikt.add(t)
                if r.get('iv', {}).get('types'): teksten.add(r['iv']['types'])
            if l['name'] not in s['lagen_weg']: lagen.append({'n': l['name'], 'i': dingen})
        if d['name'] not in s['schermen_weg']: schermen[d['name']] = lagen

    # pictures (inst: the invisible places of the grid, without a picture)
    typen = {'inst': {'k': 'Sprite'}} if 'inst' in soorten else {}
    for t in sorted(gebruikt):
        d = soorten[t]
        soort = d['plugin-id']
        q = {'k': soort}
        if t in standaard: q['std'] = standaard[t]
        q['iv'] = {v['name']: {'number': 0, 'boolean': False}.get(v['type'], '') for v in d.get('instanceVariables', [])}
        if d.get('animations'):
            q['a'] = {}
            for a in d['animations']['items']:
                if len(a['name']) == 2 and a['name'].isupper() and a['name'] != 'NL': continue      # titles in other languages
                rij = []
                for nr, f in enumerate(a['frames']):
                    basis = f"images/{t.lower()}-{a['name'].lower()}-{nr:03d}"
                    rij.append(plaatje(lees, inhoud, uit, basis, f"{t}-{a['name']}-{nr}", s['groot'].get(t)) + [round(f['originX'], 4), round(f['originY'], 4)])
                q['a'][a['name']] = rij
        elif soort == 'Spritefont2':
            q['cijfers'] = cijfers(lees, inhoud, uit, t, standaard[t], js, s)
        elif d.get('image'):
            q['a'] = {'': [plaatje(lees, inhoud, uit, f'images/{t.lower()}', t, None) + [0, 0]]}
        typen[t] = q

    alle = {n.get('name'): n.text or '' for n in ElementTree.fromstring(lees('files/translate.xml')).iter('string')}
    mist = [t for t in teksten if t not in alle]
    assert not mist, mist
    tekst = {t: alle[t] for t in sorted(teksten)}
    if 'hitTheWall' in tekst: tekst['hitTheWall'] = 'Tik op het scherm om te beginnen'     # here there is no wall
    (uit / 'spel.json').write_text(json.dumps({'b': B, 'h': H, 'schermen': schermen, 'typen': typen, 'tekst': tekst}, ensure_ascii=False, separators=(',', ':')))

    (uit / 'xwall.svg').write_bytes(lees('files/xWall_SVG.svg'))
    for f in s['scripts']:
        code = lees('scripts/' + f).decode('utf-8-sig')
        code = re.sub(r'^[ \t]*console\.(log|table)\(.*\);[ \t]*\r?\n', '', code, flags=re.M)
        (uit / f).write_text(code.replace('\r\n', '\n'))
    for f, familie in s['fonts'].items(): lettertype(lees('fonts/' + f), uit / (familie.lower() + '.woff2'))
    for g in s['geluid'] + s['muziek']:
        bronnen = [n for n in inhoud if re.fullmatch(rf'(sounds|music)/{re.escape(g)}\.(webm|ogg)', n)]
        assert bronnen, g
        with tempfile.NamedTemporaryFile(suffix=Path(bronnen[0]).suffix) as tmp:
            tmp.write(lees(bronnen[0])); tmp.flush()
            subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', tmp.name, '-map_metadata', '-1', '-vn', '-c:a', 'libmp3lame', '-b:a', '80k' if g in s['muziek'] else '64k', uit / 'snd' / (g.replace(' ', '_') + '.mp3')], check=True)
    print(naam, len(list((uit / 'img').iterdir())), 'pictures,', sum(f.stat().st_size for f in uit.rglob('*') if f.is_file()) // 1024, 'KB')


def ding(t, w, p, i):
    r = {'t': t, 'x': round(w['x'], 2), 'y': round(w['y'], 2), 'w': round(w['width'], 2), 'h': round(w['height'], 2), 'ox': round(w['originX'], 4), 'oy': round(w['originY'], 4)}
    if w['angle']: r['g'] = round(w['angle'], 4)
    if w['color'] != [1, 1, 1, 1]: r['c'] = [round(c, 3) for c in w['color']]
    if p.get('initial-animation'): r['a'] = p['initial-animation']
    if p.get('initial-frame'): r['f'] = p['initial-frame']
    if p.get('initially-visible') is False: r['v'] = 0
    if i.get('instanceVariables'): r['iv'] = i['instanceVariables']
    if 'text' in p:
        r['tx'] = p['text']
        if 'font' in p: r['pt'], r['fc'], r['ff'] = p['size'], [round(c, 3) for c in p['color'][:3]], p['font']
        r['ha'], r['va'] = p['horizontal-alignment'], p['vertical-alignment']
    return r


def plaatje(lees, inhoud, uit, basis, naam, groot):
    n = next(basis + e for e in ('.png', '.webp', '.jpg') if basis + e in inhoud)
    im = Image.open(io.BytesIO(lees(n)))
    b, h = im.size
    if 'A' in im.mode or 'transparency' in im.info: im = im.convert('RGBA')
    else: im = im.convert('RGB')
    if groot and max(b, h) > groot: im.thumbnail((groot, groot), Image.LANCZOS)
    f = re.sub(r'[^A-Za-z0-9_-]+', '_', naam) + '.webp'
    im.save(uit / 'img' / f, quality=84, method=6, alpha_quality=92)
    return [f, b, h]


def cijfers(lees, inhoud, uit, t, std, js, s):
    """Only the digits, plus and minus from the big letter sheet."""
    for n in inhoud:
        if not n.startswith('layouts/') or 'uistate' in n: continue
        for l in js(n)['layers']:
            for i in l['instances']:
                if i['type'] == t: p = i['properties']
    b, h, tekens = p['character-width'], p['character-height'], p['character-set']
    vel = Image.open(io.BytesIO(lees(f'images/{t.lower()}.png'))).convert('RGBA')
    per = vel.width // b
    breed = {c: w for w, cs in json.loads(p['spacing-data']) for c in cs}
    nieuw = Image.new('RGBA', (b * len(CIJFERS), h))
    for k, c in enumerate(CIJFERS):
        q = tekens.index(c)
        nieuw.paste(vel.crop((q % per * b, q // per * h, q % per * b + b, q // per * h + h)), (k * b, 0))
    nieuw.save(uit / 'img' / f'{t}.webp', quality=90, method=6)
    return {'f': f'{t}.webp', 'b': b, 'h': h, 'tekens': CIJFERS, 'breed': [breed.get(c, b) for c in CIJFERS]}


def lettertype(data, doel):
    o = subset.Options(); o.flavor = 'woff2'; o.layout_features = ['kern', 'liga']
    f = subset.load_font(io.BytesIO(data), o)
    q = subset.Subsetter(o); q.populate(unicodes=[*range(0x20, 0x7f), *range(0xa0, 0x180), 0x2019, 0x2026]); q.subset(f)
    subset.save_font(f, str(doel), o)


main(sys.argv[1], sys.argv[2])
