"""D1 (vague 4) : 4eme_ch10_exerciseur3 — Pixel Art « Signe devant une parenthèse ».
Moteur pixel art commun v1.2 (engine.css / engine.js du dossier parent, recopiés à l'identique).
Image (poussin 15×15), couleurs et 25 calculs d'origine gardés (ce fichier était, dans l'ancien site,
une copie exacte du script de 4eme_ch10_exerciseur1). Habillage propre : fresque de cubes casse-tête.
Lancer depuis n'importe où : python3 gen_4ch10c.py"""
import os, re, sys, json
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.dirname(HERE))          # common.py v1.2 (moteur_pixelart/)
import common
from common import *

FN = '4eme_ch10_exerciseur3.html'
src = open(os.path.join(HERE, 'orig', FN), encoding='utf8').read()

# l'ancien fichier n'a pas de bloc seo-auto : on garde seulement le <title>
def head_parts(fname):
    s = open(os.path.join(HERE, 'orig', fname), encoding='utf8').read()
    title = re.search(r'<title>.*?</title>', s, re.S).group(0)
    m = re.search(r'<!-- seo-auto:start -->.*?<!-- seo-auto:end -->', s, re.S)
    return title, (m.group(0) if m else '')
common.head_parts = head_parts

g = re.search(r'const GRID\s*=\s*(\[.*?\]);', src, re.S).group(1)
GRID = json.loads(re.sub(r',\s*\]', ']', g))
assert len(GRID) == 15 and all(len(r) == 15 for r in GRID)
keys = re.findall(r'\{k:"([+-])\((.*?)\)"\}', src)
assert len(keys) == 25

# bons résultats de l'ancien (légende ENTRIES, ans:true) : contrôle croisé
old_ok = [k for k in re.findall(r'k:"([^"]*)",\s*ans:true', src)]
assert len(old_ok) == 25

def parse(inner):
    out = []
    for sg, c, x in re.findall(r'([+-]?)(\d*)(x?)', inner):
        if not c and not x: continue
        v = int(c) if c else 1
        out.append((-v if sg == '-' else v, x))
    return out

def term(c, x, first):
    a = abs(c)
    body = ('' if (x and a == 1) else str(a)) + ('<i>x</i>' if x else '')
    if first: return (MINUS if c < 0 else '') + body
    return (' + ' if c > 0 else ' ' + MINUS + ' ') + body

def expr(ts):
    return '<span class="m">' + ''.join(term(c, x, i == 0) for i, (c, x) in enumerate(ts)) + '</span>'

def signed(ts, cls):
    return '<span class="m">' + ' '.join('<b class="%s">%s</b>%s' % (cls, '+' if c > 0 else MINUS,
            ('' if (x and abs(c) == 1) else str(abs(c))) + ('<i>x</i>' if x else '')) for c, x in ts) + '</span>'

def val(ts):  # (coefficient de x, constante) : deux expressions sont égales ssi mêmes valeurs
    return (sum(c for c, x in ts if x), sum(c for c, x in ts if not x))

def val_txt(k):  # 'x-3', '-4+x' -> (a, b)
    return val(parse(k))

def nm(c, x):
    return ('' if (x and abs(c) == 1) else str(abs(c))) + ('<i>x</i>' if x else '')

tuiles = []
for n, (sg, inner) in enumerate(keys):
    ts = parse(inner)
    assert len(ts) == 2
    good = ts if sg == '+' else [(-c, x) for c, x in ts]
    e1 = [(-good[0][0], good[0][1]), good[1]]     # signe du 1er terme faux
    e2 = [good[0], (-good[1][0], good[1][1])]     # signe du 2e terme faux
    V = val(good)
    assert V == val_txt(old_ok[n]), (n, V, old_ok[n])
    for xv in range(-5, 6):                       # vérification numérique du bon résultat
        inside = sum(c * (xv if x else 1) for c, x in ts)
        assert (inside if sg == '+' else -inside) == V[0] * xv + V[1]
    a0, a1 = nm(*ts[0]), nm(*ts[1])
    if sg == '+':
        w = "Devant la parenthèse, il y a un <b>+</b> : <b>on garde tout</b>. Ici tu as changé le signe de <b>%s</b>."
    else:
        w = "Devant la parenthèse, il y a un <b>−</b> : <b>on change tout</b>, les deux signes. Ici tu n'as pas changé le signe de <b>%s</b>."
    faux = [(e1, w % a0), (e2, w % a1)]
    vals = [V] + [val(e) for e, _ in faux]
    assert len(set(vals)) == 3, (n, vals)          # 3 expressions vraiment différentes (pour tout x)
    for e, _ in faux:                              # … et différentes du bon résultat pour x = 0 ou x = 1
        assert any(V[0] * xv + V[1] != val(e)[0] * xv + val(e)[1] for xv in (0, 1))
    cls = 'sg-p' if sg == '+' else 'sg-m'
    S = '+' if sg == '+' else MINUS
    q = ('Supprime les parenthèses :<span class="expr"><b class="%s">%s</b>(%s)</span>' % (cls, S, expr(ts)[16:-7])
         + '<span class="hint">Mémo : + ( ) → on garde tout · − ( ) → on change tout</span>')
    L = [('Signe devant', '<b class="%s">%s</b> → %s' % (cls, S, 'on garde tout' if sg == '+' else 'on change <b>tous</b> les signes')),
         ('J\'écris', '<b class="%s">%s</b>(%s)' % (cls, S, signed(ts, cls if sg == '-' else 'sg-0'))),
         ('Résultat', '= <b>%s</b>' % expr(good))]
    tuiles.append({'q': q, 'ok': expr(good), 'faux': [{'v': expr(e), 'pourquoi': wy} for e, wy in faux], 'corr': corr_lines(L)})
check_tiles(FN, tuiles)
for i, t in enumerate(tuiles):
    print(i + 1, ''.join(keys[i]), '→', re.sub('<[^>]+>', '', t['ok']), [re.sub('<[^>]+>', '', f['v']) for f in t['faux']])

rappel = """<p><b>Signe devant une parenthèse</b> (leçon 4e, chapitre 10) :</p>
<ul><li><b class="sg-p">+</b>(<i>a</i> + <i>b</i>) = <i>a</i> + <i>b</i> → les signes ne changent pas : <b>on garde tout</b>.</li>
<li><b class="sg-m">−</b>(<i>a</i> + <i>b</i>) = −<i>a</i> − <i>b</i> → <b>on change tout</b>.</li>
<li><b class="sg-m">−</b>(<i>a</i> − <i>b</i>) = −<i>a</i> + <i>b</i> → on change tout.</li></ul>
<p>Astuce : écris d'abord tous les signes dans la parenthèse. Exemple : <b class="sg-m">−</b>(<b class="sg-m">+</b>2<i>x</i> <b class="sg-m">−</b>7) = −2<i>x</i> + 7.</p>"""

palette = [{'nom': n, 'hex': h} for n, h in
           [('fond', '#f0ede4'), ('jaune', '#f9e07a'), ('noir', '#1a1a1a'), ('rose', '#f0a0c0'), ('orange', '#e87840')]]
data = {'nom': 'un poussin', 'palette': palette, 'GRID': GRID, 'tuiles': tuiles, 'rappel': rappel,
        'mots': {'case': 'face', 'verbe': 'Colorie'}}

skin = skin_css(
    {'bg': '#e9ecf1', 'card': '#ffffff', 'card2': '#eef1f6', 'ink': '#1b2230', 'ink2': '#566175', 'line': '#d3d9e3',
     'acc': '#1d4fd8', 'acc-ink': '#fff', 'ok': '#1f8a4c', 'ok-bg': '#e4f5eb', 'ko': '#c62828', 'ko-bg': '#fdeaea',
     'frame': '#17181c', 'frame-line': '#2f3138', 'font': "'Rubik',system-ui,sans-serif",
     'font-t': "'Rubik Mono One','Rubik',sans-serif", 'gap-px': '2px', 'sgp': '#1f8a4c', 'sgm': '#c62828'},
    {'bg': '#121620', 'card': '#1c2230', 'card2': '#252d3d', 'ink': '#eef2f8', 'ink2': '#a9b4c6', 'line': '#343e52',
     'acc': '#7fa6ff', 'acc-ink': '#0c1530', 'ok': '#5fd38d', 'ok-bg': '#173225', 'ko': '#ff8a80', 'ko-bg': '#3b1c1c',
     'frame': '#08090b', 'frame-line': '#2a2d35', 'sgp': '#5fd38d', 'sgm': '#ff8a80'},
    # habillage « fresque de cubes » : mur de galerie, chaque case = une face de cube 3×3 en plastique noir,
    # chaque pixel = un autocollant brillant aux coins arrondis
    "body{background-color:var(--bg);background-image:linear-gradient(90deg,rgba(29,79,216,.05) 1px,transparent 1px),linear-gradient(rgba(29,79,216,.05) 1px,transparent 1px);background-size:44px 44px}"
    ".px-head h1{letter-spacing:.01em;font-size:clamp(1.25rem,4.4vw,2.1rem);text-transform:uppercase}"
    ".px-head h1 .c1{color:#d62828}.px-head h1 .c2{color:#f59f00}.px-head h1 .c3{color:#1d4fd8}.px-head h1 .c4{color:#1f8a4c}"
    "[data-theme='dark'] .px-head h1 .c3{color:#7fa6ff}"
    ".pxb-wrap{border-radius:14px;padding:10px;background:linear-gradient(145deg,#2a2c33,#0e0f12);box-shadow:0 14px 30px rgba(10,20,40,.28),inset 0 0 0 2px #3a3d46}"
    ".pxb{gap:5px}"
    ".px-cube .pxt{background:#101114;padding:2px;border-radius:5px;box-shadow:inset 0 0 0 1px #2b2d34}"
    ".px-cube .pxc{border-radius:2.5px;box-shadow:inset 0 0 0 .5px rgba(0,0,0,.25)}"
    ".px-cube .pxc::after{content:'';position:absolute;inset:0;border-radius:inherit;background:linear-gradient(135deg,rgba(255,255,255,.34),rgba(255,255,255,0) 46%,rgba(0,0,0,.08));pointer-events:none}"
    ".px-cube .pxt .num{color:#fff;background:rgba(16,17,20,.78);border-radius:0 0 4px 0;padding:0 3px 1px 2px;top:2px;left:2px;font-size:8.5px}"
    ".px-cube .big-img{padding:5px;gap:2px;background:#101114}"
    ".px-cube .mot{gap:1px;background:#101114;padding:1px}"
    ".pxcard{border-radius:10px}.pxbtn{border-radius:10px}"
    ".sg-p{color:var(--sgp)}.sg-m{color:var(--sgm)}.sg-0{color:inherit}")

h1 = '<span class="c1">La</span> <span class="c2">fresque</span> <span class="c3">des</span> <span class="c4">cubes</span>'
build(FN, fonts='family=Rubik+Mono+One&family=Rubik:wght@400;500;700;800', skin=skin, body_cls='px-cube',
      kick='Mosaïque de cubes · 4e · Calcul littéral',
      h1=h1,
      sub='Supprime les parenthèses, repère le motif de ton résultat et colore chaque face de cube, autocollant par autocollant. Quel dessin va apparaître sur le mur ?',
      data=data)

# en-tête du site : ligne curseur.js en tête de <head> et liens KaTeX locaux de l'ancien fichier
p = os.path.join(REPO, FN)
h = open(p, encoding='utf8').read()
h = h.replace('<head>\n', '<head>\n<script src="curseur.js" defer></script>\n', 1)
kx = re.findall(r'<link[^>]*href="katex/[^"]*"[^>]*>|<script[^>]*src="katex/[^"]*"[^>]*></script>', src)
assert kx
h = h.replace('</title>\n', '</title>\n' + '\n'.join(kx) + '\n', 1)
open(p, 'w', encoding='utf8').write(h)

# contrôles de conformité
assert re.search(r'<title>.*?</title>', src, re.S).group(0) in h
assert h.count('🏠 Menu') == 1 and 'curseur.js' in h.split('<meta')[0]
low = h.lower()
for u in re.findall(r'(?:src|href)="(https?://[^"]+)"', h):
    assert 'fonts.googleapis.com' in u or 'fonts.gstatic.com' in u, u
eng_css = open(os.path.join(os.path.dirname(HERE), 'engine.css'), encoding='utf8').read()
eng_js = open(os.path.join(os.path.dirname(HERE), 'engine.js'), encoding='utf8').read()
assert eng_css in h and eng_js in h
print('ok', FN)
