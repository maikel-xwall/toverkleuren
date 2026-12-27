"""Tiles for the games menu, put together from pictures of the games.  python3 tools/xwall/tegels.py"""
import base64, io
from pathlib import Path
from PIL import Image, ImageFilter

SPEL = Path(__file__).resolve().parents[2] / 'public/spel'


def tegel(spel, dingen):
    """dingen: (picture, width, x, y of the middle, angle), from back to front, on 600 x 600."""
    vel = Image.new('RGBA', (600, 600))
    for naam, b, x, y, hoek in dingen:
        q = Image.open(SPEL / spel / 'img' / naam).convert('RGBA')
        q = q.crop(q.getbbox())
        q = q.resize((b, round(q.height * b / q.width)), Image.LANCZOS).rotate(hoek, Image.BICUBIC, expand=True)
        laag = Image.new('RGBA', vel.size)
        laag.paste(q, (x - q.width // 2, y - q.height // 2))
        schaduw = Image.new('RGBA', vel.size)
        schaduw.paste((30, 20, 0, 90), (0, 9), laag.getchannel('A').point(lambda a: a * 90 // 255))
        vel = Image.alpha_composite(Image.alpha_composite(vel, schaduw.filter(ImageFilter.GaussianBlur(7))), laag)
    uit = io.BytesIO()
    vel.save(uit, 'WEBP', quality=86, method=6)
    (SPEL / spel / 'tegel.svg').write_text(
        '<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 200 200"><image width="200" height="200" href="data:image/webp;base64,'
        + base64.b64encode(uit.getvalue()).decode() + '"/></svg>\n')


tegel('fruitcrush', [
    ('blocks-Default-4.webp', 215, 480, 235, 8), ('blocks-Default-3.webp', 225, 120, 235, 10), ('blocks-Default-6.webp', 285, 300, 185, -8),
    ('blocks-Default-2.webp', 200, 205, 345, 0), ('blocks-Default-5.webp', 220, 400, 350, 0), ('promo-NL-0.webp', 585, 300, 480, 2)])
tegel('whackamole', [
    ('sMol-blauw-2.webp', 270, 160, 210, 8), ('sMol-rood-0.webp', 270, 440, 210, -8), ('mainLogo-NL-0.webp', 580, 300, 430, 0)])
