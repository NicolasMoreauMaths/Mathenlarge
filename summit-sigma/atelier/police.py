"""Complète la police Jersey 10 (licence OFL) avec les signes de maths qui lui manquent, et l'enregistre sous le nom « Sigma Pixel ».
    python3 atelier/police.py <jersey-10-latin.woff2> <jersey-10-latin-ext.woff2>"""
import os, sys
from fontTools.merge import Merger
from fontTools.ttLib import TTFont
from fontTools.pens.ttGlyphPen import TTGlyphPen
f = TTFont(sys.argv[1]); extra = TTFont(sys.argv[2])
cmap = f.getBestCmap(); upm = f["head"].unitsPerEm; q = 75   # le carreau de la police : un pixel à 18,67 px
G = {
 "²": (6, [".XXX.", "XX.XX", "...XX", "..XX.", ".XX..", "XXXXX"]), "³": (6, ["XXXX.", "...XX", ".XXX.", "...XX", "...XX", "XXXX."]),
 "√": (0, ["......XXXX", "......XX..", "......XX..", ".....XX...", ".....XX...", "XXX..XX...", ".XX..XX...", ".XX.XX....", "..XXXX....", "..XXX.....", "...XX....."]),
 "Σ": (0, ["XXXXXXXX", "XX....XX", ".XX.....", "..XX....", "...XX...", "....XX..", "...XX...", "..XX....", ".XX.....", "XX....XX", "XXXXXXXX"]),
 "≤": (1, ["....XX", "..XXX.", "XXX...", "XXX...", "..XXX.", "....XX", "......", "XXXXXX"]), "≥": (1, ["XX....", ".XXX..", "...XXX", "...XXX", ".XXX..", "XX....", "......", "XXXXXX"]),
 "↑": (1, ["...XX...", "..XXXX..", ".XXXXXX.", "XX.XX.XX", "...XX...", "...XX...", "...XX...", "...XX..."]), "↓": (1, ["...XX...", "...XX...", "...XX...", "...XX...", "XX.XX.XX", ".XXXXXX.", "..XXXX..", "...XX..."]),
 "←": (2, ["...XX....", "..XX.....", ".XXXXXXXX", ".XXXXXXXX", "..XX.....", "...XX...."]), "→": (2, ["....XX...", ".....XX..", "XXXXXXXX.", "XXXXXXXX.", ".....XX..", "....XX..."]),
}
def glyph(rows, up):
    p = TTGlyphPen(None); n = len(rows)
    for r, row in enumerate(rows):
        c = 0
        while c < len(row):
            if row[c] != "X": c += 1; continue
            d = c
            while d < len(row) and row[d] == "X": d += 1
            x0, x1, y1 = (c + 1) * q, (d + 1) * q, (up + n - r) * q; y0 = y1 - q
            p.moveTo((x0, y0)); p.lineTo((x0, y1)); p.lineTo((x1, y1)); p.lineTo((x1, y0)); p.closePath(); c = d
    return p.glyph()
order = f.getGlyphOrder()
for ch, (up, rows) in G.items():
    if ord(ch) in cmap and ch not in "²³": continue   # les exposants d'origine se confondent en petit
    name = "uni%04X" % ord(ch); order.append(name) if name not in order else None; f["glyf"].glyphs[name] = glyph(rows, up); f["hmtx"].metrics[name] = ((max(map(len, rows)) + 2) * q, q)
    for t in f["cmap"].tables:
        if t.isUnicode(): t.cmap[ord(ch)] = name
ext = extra.getBestCmap()
f.setGlyphOrder(order); f["maxp"].numGlyphs = len(order)
for n in f["name"].names:
    if n.nameID in (1, 3, 4, 6, 16): n.string = "SigmaPixel" if n.nameID == 6 else "Sigma Pixel"
for t in ("GSUB", "GPOS", "GDEF", "STAT"):
    if t in f: del f[t]
f.flavor = "woff2"; out = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "public/polices/sigma-pixel.woff2"); f.save(out)
print(os.path.getsize(out), "manque :", [c for c in "œŒ×÷−²³√Σ≤≥↑↓←→…’«»éèêàùçîôÉÀ·" if ord(c) not in TTFont(out).getBestCmap()], "ext œ", 0x153 in ext)
