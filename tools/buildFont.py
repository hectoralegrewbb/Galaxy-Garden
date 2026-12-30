"""Arma la fuente pixel del juego (5x7, con tildes y eñe) a partir de glifos en texto.

Uso: python3 tools/buildFont.py   (necesita: pip install fonttools brotli)
Un pixel de la letra mide 1/8 del cuerpo: a 8px cae justo en la grilla del juego, a 16 y 24 tambien.
Los glifos son los de This Is Argentina (src/ui/pixel/pixelGlyphs.ts), guardados en glyphs.json.
"""
import json
import pathlib

from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen

HERE = pathlib.Path(__file__).parent
PX = 128  # unidades por pixel
data = json.loads((HERE / 'glyphs.json').read_text())
rows, marked = data['rows'], data['marked']


def pixels(char):
    """Pixeles prendidos como (x, y) con y=0 en la fila de arriba de la mayuscula."""
    mark = marked.get(char)
    base = rows[mark['base'] if mark else char].split('/')
    width = max(len(r) for r in base)
    on = {(x, y) for y, r in enumerate(base) for x, c in enumerate(r) if c == '#'}
    if mark:
        upper = mark['base'].isupper()
        top, mid = (-2 if upper else 0), (width - 1) // 2
        if mark['kind'] == 'acute':
            on |= {(mid + 1, top), (mid, top + 1)}
        elif mark['kind'] == 'dieresis':
            y = -1 if upper else 0
            on |= {(0, y), (width - 1, y)}
        else:
            s = max(0, (width - 4) // 2)
            on |= {(s + 1, top), (s + 3, top), (s, top + 1), (s + 2, top + 1)}
        width = max([width] + [x + 1 for x, _ in on])
    return on, width


def draw(on):
    pen = TTGlyphPen(None)
    for y in sorted({p[1] for p in on}):
        xs = sorted(x for x, yy in on if yy == y)
        start = prev = None
        for x in xs + [None]:
            if start is None:
                start = prev = x
            elif x is not None and x == prev + 1:
                prev = x
            else:
                left, right = start * PX, (prev + 1) * PX
                top, bottom = (7 - y) * PX, (6 - y) * PX
                pen.moveTo((left, bottom)); pen.lineTo((left, top)); pen.lineTo((right, top)); pen.lineTo((right, bottom)); pen.closePath()
                start = prev = x
    return pen.glyph()


chars = [c for c in list(rows) + list(marked) if c != 'ı']
names = {c: 'uni%04X' % ord(c) for c in chars}
glyphs, metrics = {'.notdef': draw({(0, 0), (1, 0), (0, 1), (1, 1)})}, {'.notdef': (4 * PX, 0)}
for c in chars:
    on, width = pixels(c)
    glyphs[names[c]] = draw(on)
    metrics[names[c]] = ((width + 1) * PX, min([x for x, _ in on] or [0]) * PX)

fb = FontBuilder(8 * PX, isTTF=True)
fb.setupGlyphOrder(list(glyphs))
fb.setupCharacterMap({ord(c): n for c, n in names.items()})
fb.setupGlyf(glyphs)
fb.setupHorizontalMetrics(metrics)
fb.setupHorizontalHeader(ascent=9 * PX, descent=-2 * PX)
fb.setupNameTable({'familyName': 'Galaxy Pixel', 'styleName': 'Regular'})
fb.setupOS2(sTypoAscender=9 * PX, sTypoDescender=-2 * PX, usWinAscent=9 * PX, usWinDescent=2 * PX)
fb.setupPost()
fb.font.flavor = 'woff2'
out = HERE.parent / 'assets' / 'fonts' / 'galaxy-pixel.woff2'
fb.save(out)
print(out, out.stat().st_size, 'bytes,', len(chars), 'glifos')
