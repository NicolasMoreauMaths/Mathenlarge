import re, json, os
from fractions import Fraction as F

C3 = os.path.dirname(os.path.abspath(__file__))
REPO = '/home/user/Mathenlarge'
MINUS = '\u2212'

def fr(n, d=None):
    if d is None:
        x = F(n)
        if x.denominator == 1:
            return nb(x.numerator)
        n, d = x.numerator, x.denominator
    return '<span class="fr"><span>%s</span><span>%s</span></span>' % (nb(n), nb(d))

def nb(x):
    """nombre en écriture française (virgule, signe moins typographique)"""
    if isinstance(x, F):
        if x.denominator == 1:
            x = x.numerator
        else:
            # décimal fini attendu
            s = '%.6f' % (x.numerator / x.denominator)
            s = s.rstrip('0').rstrip('.')
            assert F(s) == x, x
            x = s
    s = str(x)
    if s.startswith('-'):
        s = MINUS + s[1:]
    return s.replace('.', ',')

def m(s):
    """écriture mathématique ascii -> HTML : lettres en italique, ^2 en exposant,
    - en signe moins, * en ×, espaces autour de + et − binaires"""
    s = s.replace('*', '\u00d7')
    s = re.sub(r'\s*([+])\s*', r' \1 ', s)
    s = re.sub(r'(?<=[\w)²])\s*-\s*', ' - ', s)
    s = s.replace('-', MINUS)
    s = re.sub(r'\s+', ' ', s).strip()
    s = s.replace('( ', '(').replace(' )', ')')
    s = re.sub(r'([a-z])', r'<i>\1</i>', s)
    s = re.sub(r'\^(\d)', r'<sup>\1</sup>', s)
    return '<span class="m">' + s + '</span>'

def corr_lines(lines):
    """lines = [(étiquette, contenu html)]"""
    return ''.join('<div class="ln"><span class="lb">%s</span><span>%s</span></div>' % (a, b) for a, b in lines)

def head_parts(fname):
    src = open(os.path.join(C3, 'orig', fname), encoding='utf8').read()
    title = re.search(r'<title>.*?</title>', src, re.S).group(0)
    m = re.search(r'<!-- seo-auto:start -->.*?<!-- seo-auto:end -->', src, re.S)
    seo = m.group(0) if m else ''   # C5 : 4eme_ch10_exerciseur2 n'avait pas de bloc seo-auto
    return title, seo

THEME_JS = """<script>
  // Thème partagé avec le reste du site (clé mathenlarge-theme)
  (function(){
    var t = null;
    try { t = localStorage.getItem('mathenlarge-theme'); } catch(e) {}
    if (!t && window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches) t = 'dark';
    document.documentElement.setAttribute('data-theme', t === 'dark' ? 'dark' : 'light');
  })();
</script>"""

def skin_css(light, dark, extra=''):
    v = lambda d: ';'.join('--%s:%s' % kv for kv in d.items())
    return ':root{%s}\n[data-theme="dark"]{%s}\n%s\n' % (v(light), v(dark), extra)

def build(fname, *, fonts, skin, body_cls, kick, h1, sub, data):
    title, seo = head_parts(fname)
    css = open(os.path.join(C3, 'engine.css'), encoding='utf8').read()
    js = open(os.path.join(C3, 'engine.js'), encoding='utf8').read()
    pj = json.dumps(data, ensure_ascii=False, indent=1).replace('</', '<\\/')
    html = f"""<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover">
{title}
{seo}
{THEME_JS}
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?{fonts}&display=swap" rel="stylesheet">
<style>
{css}
/* ---- habillage propre à ce fichier ---- */
{skin}
</style>
</head>
<body class="{body_cls}">
<a class="pill home" href="index.html" aria-label="Retour au menu du site">🏠 Menu</a>
<button class="pill theme" id="themeBtn" aria-label="Changer de thème">🌙</button>
<header class="px-head">
  <div class="kick">{kick}</div>
  <h1>{h1}</h1>
  <p>{sub}</p>
</header>
<main id="pxApp"></main>
<script>
/* Données de ce pixel art (structure décrite en tête du moteur ci-dessous) */
const PIXEL = {pj};
</script>
<script>
{js}
</script>
</body>
</html>
"""
    open(os.path.join(REPO, fname), 'w', encoding='utf8').write(html)
    return html

def load_redessin(fname):
    d = json.load(open(os.path.join(REPO, '_refonte_exerciseurs/redessin', fname.replace('.html', '.json')), encoding='utf8'))
    pal = [{'nom': p['nom'], 'hex': p['hex']} for p in sorted(d['palette'], key=lambda p: p['index'])]
    return d, pal

def check_tiles(fname, tuiles):
    assert len(tuiles) == 25, fname
    for i, t in enumerate(tuiles):
        vals = [t['ok']] + [w['v'] for w in t['faux']]
        assert len(t['faux']) == 2, (fname, i)
        assert len(set(vals)) == 3, (fname, i, vals)
        for w in t['faux']:
            assert w['pourquoi'].strip(), (fname, i)
        assert t['corr'].strip() and t['q'].strip()
