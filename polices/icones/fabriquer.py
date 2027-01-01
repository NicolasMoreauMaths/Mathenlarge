"""Fabrique icones.woff2 : les dessins Phosphor (MIT) rangés aux places des emojis.
   pip install fonttools brotli ; python3 fabriquer.py <dossier assets de @phosphor-icons/core>
   Deux couches par dessin : un aplat de couleur, puis le contour dans la couleur du texte (format COLR v0)."""
import re, sys, pathlib
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.pens.cu2quPen import Cu2QuPen
from fontTools.pens.transformPen import TransformPen
from fontTools.svgLib.path import parse_path
A = pathlib.Path(sys.argv[1]); ICI = pathlib.Path(__file__).parent
PAL = dict(jaune='#f6b72e', rouge='#ea5a4b', vert='#3bb273', bleu='#4a93e8', violet='#a07be0', gris='#9aa7b8', brun='#c68a52', rose='#f08cae')
# emoji : (dessin, couleur de l'aplat) ; None = un seul trait, sans aplat
M = {
 '💡': ('lightbulb', 'jaune'), '📖': ('book-open', 'bleu'), '⭐': ('star', 'jaune'), '🌟': ('star', 'jaune'), '★': ('star!', None), '☆': ('star', None),
 '🎉': ('confetti', 'rose'), '⚠': ('warning', 'jaune'), '📌': ('push-pin', 'rouge'), '📍': ('map-pin', 'rouge'), '✏': ('pencil-simple', 'jaune'), '✎': ('pencil-simple', 'jaune'), '✍': ('pen-nib', 'bleu'), '🖊': ('pen', 'bleu'),
 '📐': ('triangle', 'violet'), '📏': ('ruler', 'jaune'), '💪': ('barbell', 'bleu'), '☀': ('sun', 'jaune'), '🌙': ('moon', 'violet'), '👍': ('thumbs-up', 'vert'), '🔒': ('lock-simple', 'gris'), '🔓': ('lock-simple-open', 'vert'),
 '🏆': ('trophy', 'jaune'), '🏅': ('medal', 'jaune'), '🥇': ('medal', 'jaune'), '✅': ('check-circle', 'vert'), '❌': ('x-circle', 'rouge'), '🚫': ('prohibit', 'rouge'), '✓': ('check', None), '✔': ('check', None), '✗': ('x', None), '✘': ('x', None), '✕': ('x', None), '✖': ('x', None),
 '📘': ('book', 'bleu'), '📗': ('book', 'vert'), '📙': ('book', 'jaune'), '📕': ('book', 'rouge'), '📒': ('notebook', 'jaune'), '📚': ('books', 'brun'), '🎯': ('target', 'rouge'), '↩': ('arrow-u-up-left', None), '📋': ('clipboard-text', 'brun'), '🔁': ('repeat', None), '🔄': ('arrows-clockwise', None), '↻': ('arrow-clockwise', None), '↺': ('arrow-counter-clockwise', None), '🔀': ('shuffle', None),
 '🔢': ('hash', None), '⚡': ('lightning', 'jaune'), '🧩': ('puzzle-piece', 'vert'), '📊': ('chart-bar', 'bleu'), '📈': ('chart-line-up', None), '📉': ('chart-line-down', None), '🎓': ('graduation-cap', 'violet'), '🔍': ('magnifying-glass', 'bleu'), '🔎': ('magnifying-glass', 'bleu'), '🧮': ('calculator', 'bleu'), '🖩': ('calculator', 'bleu'), '📝': ('note-pencil', 'jaune'), '📄': ('file-text', 'gris'), '📜': ('scroll', 'brun'),
 '🔑': ('key', 'jaune'), '🗝': ('key', 'jaune'), '👆': ('hand-pointing', 'jaune'), '👉': ('hand-pointing', 'jaune'), '🖌': ('paint-brush', 'rose'), '🎨': ('palette', 'rose'), '⚖': ('scales', 'jaune'), '🎮': ('game-controller', 'violet'), '🧠': ('brain', 'rose'), '🧽': ('eraser', 'rose'), '⏱': ('timer', 'bleu'), '⏰': ('alarm', 'rouge'), '⏳': ('hourglass', 'jaune'), '📦': ('package', 'brun'), '🪣': ('paint-bucket', 'bleu'), '🔥': ('fire', 'rouge'),
 '✨': ('sparkle', 'jaune'), '🎲': ('dice-five', 'rouge'), '⚙': ('gear', 'gris'), '🔧': ('wrench', 'gris'), '🛠': ('wrench', 'gris'), '👏': ('hands-clapping', 'jaune'), '🧭': ('compass', 'rouge'), '✂': ('scissors', 'rouge'), '⏸': ('pause', 'gris'), '⏹': ('stop', 'gris'), '⏭': ('skip-forward', 'gris'), '🌍': ('globe-hemisphere-west', 'bleu'), '🗺': ('map-trifold', 'vert'), '🔬': ('microscope', 'violet'), '🧪': ('flask', 'vert'), '⚗': ('flask', 'vert'), '🔗': ('link', None), '📎': ('paperclip', None), '🚀': ('rocket-launch', 'rouge'), '💬': ('chat-circle-dots', 'bleu'), '🤔': ('question', 'jaune'), '❓': ('question', 'rouge'), '🏁': ('flag-checkered', 'gris'), '🚩': ('flag', 'rouge'), '👁': ('eye', 'bleu'), '👀': ('eyes', 'bleu'), '💰': ('coins', 'jaune'), '🪙': ('coin', 'jaune'), '🔋': ('battery-high', 'vert'), '🏛': ('bank', 'brun'), '🌡': ('thermometer', 'rouge'), '📱': ('device-mobile', 'gris'), '💻': ('laptop', 'gris'), '⌨': ('keyboard', 'gris'), '🗑': ('trash', 'gris'), '📥': ('download-simple', 'bleu'), '🖨': ('printer', 'gris'), '🖼': ('image', 'bleu'), '🏷': ('tag', 'jaune'), '🗂': ('folders', 'jaune'), '🎒': ('backpack', 'rouge'), '⌫': ('backspace', 'gris'), '⛶': ('corners-out', None), '🏫': ('chalkboard-teacher', 'vert'), '👑': ('crown', 'jaune'), '🛰': ('planet', 'violet'), '📡': ('broadcast', 'bleu'),
}
EM, glyphs, couches, cmap, larg = 1000, {}, {}, {}, {}
def lire(f):
    return re.findall(r'<path d="([^"]+)"( opacity="0\.2")?', f.read_text())
def tracer(d):
    g = TTGlyphPen(None); k = 1290 / 256; parse_path(d, TransformPen(Cu2QuPen(g, 1.0, reverse_direction=False), (k, 0, 0, -k, 0, 990))); return g.glyph()   # un peu plus grand que le texte, comme un emoji
vide = TTGlyphPen(None).glyph(); glyphs['.notdef'] = vide; larg['.notdef'] = 600; glyphs['vs16'] = vide; larg['vs16'] = 0; cmap[0xFE0F] = 'vs16'
coul = list(PAL)
for e, (nom, c) in M.items():
    plein = nom.endswith('!'); nom = nom.rstrip('!'); n = 'u%X' % ord(e); cmap[ord(e)] = n; d = A / 'duotone' / (nom + '-duotone.svg'); t = A / ('fill' if plein else 'bold') / (nom + ('-fill.svg' if plein else '-bold.svg'))
    trait = tracer(' '.join(p for p, o in lire(t))); glyphs[n] = trait; larg[n] = 1290; L = []
    if c:
        fond = [p for p, o in lire(d) if o]
        if fond: glyphs[n + '.f'] = tracer(' '.join(fond)); larg[n + '.f'] = 1290; L.append((n + '.f', coul.index(c)))
    glyphs[n + '.t'] = trait; larg[n + '.t'] = 1290; L.append((n + '.t', 0xFFFF)); couches[n] = L
# La maison : dessin en couleurs de la série Fluent Emoji (Microsoft, MIT), une couche par forme, sans contour.
maison = re.findall(r'<path fill="(#[0-9a-f]{6})"[^>]*? d="([^"]+)"', (ICI / 'maison.svg').read_text()); n = 'u1F3E0'; cmap[0x1F3E0] = n; k = 1290 / 32; couches[n] = []
def forme(d):
    g = TTGlyphPen(None); parse_path(d, TransformPen(Cu2QuPen(g, 1.0), (k, 0, 0, -k, 0, 1000))); return g.glyph()
for i, (c, d) in enumerate(maison):
    PAL['m%d' % i] = c; glyphs['%s.%d' % (n, i)] = forme(d); larg['%s.%d' % (n, i)] = 1290; couches[n].append(('%s.%d' % (n, i), len(PAL) - 1))
glyphs[n] = forme(' '.join(d for c, d in maison)); larg[n] = 1290
fb = FontBuilder(EM, isTTF=True); fb.setupGlyphOrder(list(glyphs)); fb.setupCharacterMap(cmap); fb.setupGlyf(glyphs)
fb.setupHorizontalMetrics({g: (larg[g], getattr(glyphs[g], 'xMin', 0) or 0) for g in glyphs}); fb.setupHorizontalHeader(ascent=950, descent=-250)
fb.setupNameTable(dict(familyName='Icones Mathenlarge', styleName='Regular', licenseDescription='Dessins Phosphor Icons et Fluent Emoji, licence MIT')); fb.setupOS2(sTypoAscender=950, sTypoDescender=-250, usWinAscent=950, usWinDescent=250); fb.setupPost()
fb.setupCOLR(couches, version=0); h = lambda x: tuple(int(x[i:i + 2], 16) / 255 for i in (1, 3, 5)) + (1,); fb.setupCPAL([[h(x) for x in PAL.values()]])
fb.font.flavor = 'woff2'; fb.save(ICI / 'icones.woff2')
plage = ','.join('U+%X' % x for x in sorted(cmap)); print(len(M), (ICI / 'icones.woff2').stat().st_size)
p = ICI.parent.parent / 'icones-police.js'
if p.exists(): p.write_text(re.sub(r"PLAGE = '[^']*'", "PLAGE = '%s'" % plage, p.read_text(encoding='utf8')), encoding='utf8')
