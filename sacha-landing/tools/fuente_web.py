#!/usr/bin/env python3
"""Hace assets/fonts/OktahRound-web.woff2 a partir de OktahRound-var.woff2 (necesita: pip install fonttools brotli).
1. Repara «¿» y «¡»: en el archivo original esos signos no engrosan con el resto. Se rehacen girando «?» y «!».
2. Deja solo las letras del español y de otras lenguas latinas, para que la web abra más rápido."""
import io, os
from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.ttLib.tables._g_l_y_f import GlyphCoordinates
from fontTools.ttLib.tables.TupleVariation import TupleVariation
from fontTools.varLib import instancer
from fontTools.varLib.iup import iup_delta
F = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets', 'fonts')
f = TTFont(os.path.join(F, 'OktahRound-var.woff2')); glyf, gvar, hmtx = f['glyf'], f['gvar'], f['hmtx']
for roto, sano in (('questiondown', 'question'), ('exclamdown', 'exclam')):
    base = glyf[roto].yMin; g = glyf[sano]; g.expand(glyf); assert g.numberOfContours > 0
    W, _ = hmtx[sano]; H = base + g.yMax
    xy, fines, marcas = g.getCoordinates(glyf); nuevo = glyf[roto]; nuevo.expand(glyf)
    nuevo.numberOfContours = g.numberOfContours; nuevo.endPtsOfContours = list(fines); nuevo.flags = marcas[:]
    nuevo.coordinates = GlyphCoordinates([(W - x, H - y) for x, y in xy])
    for a in ('components', 'program'):
        if hasattr(nuevo, a): delattr(nuevo, a)
    if hasattr(g, 'program'): nuevo.program = g.program
    nuevo.recalcBounds(glyf); hmtx[roto] = (W, nuevo.xMin)
    puntos = list(xy) + [(0, 0), (W, 0), (0, 0), (0, 0)]; vs = []
    for v in gvar.variations[sano]:
        d = v.coordinates if None not in v.coordinates else iup_delta(v.coordinates, puntos, list(fines))
        pp = [(x or (0, 0)) for x in d[-4:]]; dW = pp[1][0] - pp[0][0]
        vs.append(TupleVariation(dict(v.axes), [(dW - x + pp[0][0], -y) for x, y in d[:-4]] + [(0, 0), (dW, 0), (0, 0), (0, 0)]))
    gvar.variations[roto] = vs
letras = set(range(0x20, 0x7f)) | set(range(0xa0, 0x180)) | {0x2009, 0x200a, 0x2013, 0x2014, 0x2018, 0x2019, 0x201a, 0x201c, 0x201d, 0x201e, 0x2022, 0x2026, 0x202f, 0x2039, 0x203a, 0x20ac, 0x2122, 0x2190, 0x2191, 0x2192, 0x2193, 0x2212}
o = subset.Options(); o.layout_features = ['kern', 'liga', 'calt', 'ccmp', 'locl', 'mark', 'mkmk', 'tnum', 'lnum', 'pnum', 'case']; o.hinting = False; o.name_IDs = ['*']; o.notdef_outline = True
s = subset.Subsetter(o); s.populate(unicodes=letras); s.subset(f)
b = io.BytesIO(); f.flavor = None; f.save(b); b.seek(0)
f = instancer.instantiateVariableFont(TTFont(b), {'ital': 0}); f.flavor = 'woff2'
s = os.path.join(F, 'OktahRound-web.woff2'); f.save(s); print(os.path.getsize(s) // 1024, 'KB,', len(f.getGlyphOrder()), 'letras y signos')
