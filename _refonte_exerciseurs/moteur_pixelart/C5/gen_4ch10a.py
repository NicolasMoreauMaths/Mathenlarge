from lib5 import *

FN = '4eme_ch10_exerciseur1.html'
src = orig_src(FN)
GRID = orig_grid(src)
keys = re.findall(r'\{k:"([+-])\((.*?)\)"\}', src)
assert len(keys) == 25

def parse(inner):
    """'x-3' -> [(coef, 'x'|''), ...] dans l'ordre d'écriture"""
    out = []
    for sg, c, x in re.findall(r'([+-]?)(\d*)(x?)', inner):
        if not c and not x: continue
        v = int(c) if c else 1
        out.append((-v if sg == '-' else v, x))
    return out

def term(c, x, first):
    """terme html ; first : pas de + devant un premier terme positif"""
    a = abs(c)
    body = ('' if (x and a == 1) else str(a)) + ('<i>x</i>' if x else '')
    if first: return (MINUS if c < 0 else '') + body
    return (' + ' if c > 0 else ' ' + MINUS + ' ') + body

def expr(ts):
    return '<span class="m">' + ''.join(term(c, x, i == 0) for i, (c, x) in enumerate(ts)) + '</span>'

def signed(ts, cls):
    """écriture avec tous les signes explicites colorés : (+x −3)"""
    return '<span class="m">' + ' '.join('<b class="%s">%s</b>%s' % (cls, '+' if c > 0 else MINUS,
            ('' if (x and abs(c) == 1) else str(abs(c))) + ('<i>x</i>' if x else '')) for c, x in ts) + '</span>'

def val(ts):  # (coef de x, constante)
    return (sum(c for c, x in ts if x), sum(c for c, x in ts if not x))

def nm(c, x):
    return ('' if (x and abs(c) == 1) else str(abs(c))) + ('<i>x</i>' if x else '')

tuiles = []
for sg, inner in keys:
    ts = parse(inner)
    assert len(ts) == 2
    good = ts if sg == '+' else [(-c, x) for c, x in ts]
    e1 = [(-good[0][0], good[0][1]), good[1]]     # 1er signe modifié à tort / oublié
    e2 = [good[0], (-good[1][0], good[1][1])]     # 2e signe modifié à tort / oublié
    V = val(good)
    # vérification du bon résultat : -(a+b) = -a - b, +(a+b) = a + b, pour plusieurs x
    for xv in range(-3, 4):
        inside = sum(c * (xv if x else 1) for c, x in ts)
        assert (inside if sg == '+' else -inside) == V[0] * xv + V[1]
    a0, a1 = nm(*ts[0]), nm(*ts[1])
    if sg == '+':
        why1 = "Devant la parenthèse, il y a un <b>+</b> : <b>on garde tout</b>. Ici tu as changé le signe de <b>%s</b>." % a0
        why2 = "Devant la parenthèse, il y a un <b>+</b> : <b>on garde tout</b>. Ici tu as changé le signe de <b>%s</b>." % a1
    else:
        why1 = "Devant la parenthèse, il y a un <b>−</b> : <b>on change tout</b>, les deux signes. Ici tu n'as pas changé le signe de <b>%s</b>." % a0
        why2 = "Devant la parenthèse, il y a un <b>−</b> : <b>on change tout</b>, les deux signes. Ici tu n'as pas changé le signe de <b>%s</b>." % a1
    faux = []
    for e, why in ((e1, why1), (e2, why2)):
        assert val(e) != V and val(e) not in [val(f) for f, _ in faux]
        faux.append((e, why))
    assert val(e1) != val(e2)
    cls = 'sg-p' if sg == '+' else 'sg-m'
    S = '+' if sg == '+' else MINUS
    q = ('Supprime les parenthèses :<span class="expr"><b class="%s">%s</b>(%s)</span>' % (cls, S, expr(ts)[16:-7])
         + '<span class="hint">Mémo : + ( ) → on garde tout · − ( ) → on change tout</span>')
    L = [('Signe devant', '<b class="%s">%s</b> → %s' % (cls, S, 'on garde tout' if sg == '+' else 'on change <b>tous</b> les signes')),
         ('J\'écris', '<b class="%s">%s</b>(%s)' % (cls, S, signed(ts, cls if sg == '-' else 'sg-0'))),
         ('Résultat', '= <b>%s</b>' % expr(good))]
    tuiles.append({'q': q, 'ok': expr(good), 'faux': [{'v': expr(e), 'pourquoi': w} for e, w in faux], 'corr': corr_lines(L)})
check_tiles(FN, tuiles)
for i, t in enumerate(tuiles): print(i + 1, re.sub('<[^>]+>', '', t['ok']), [re.sub('<[^>]+>', '', f['v']) for f in t['faux']])

rappel = """<p><b>Signe devant une parenthèse</b> (leçon 4e, chapitre 10) :</p>
<ul><li><b class="sg-p">+</b>(<i>a</i> + <i>b</i>) = <i>a</i> + <i>b</i> → les signes ne changent pas : <b>on garde tout</b>.</li>
<li><b class="sg-m">−</b>(<i>a</i> + <i>b</i>) = −<i>a</i> − <i>b</i> → <b>on change tout</b>.</li>
<li><b class="sg-m">−</b>(<i>a</i> − <i>b</i>) = −<i>a</i> + <i>b</i> → on change tout.</li></ul>
<p>Astuce : écris d'abord tous les signes dans la parenthèse. Exemple : 3 <b class="sg-m">−</b>(<b class="sg-m">+</b>2<i>x</i> <b class="sg-m">+</b>1) = 3 − 2<i>x</i> − 1.</p>"""

palette = pal([('fond', '#f0ede4'), ('jaune', '#f9e07a'), ('noir', '#1a1a1a'), ('rose', '#f0a0c0'), ('orange', '#e87840')])
data = {'nom': 'un poussin', 'palette': palette, 'GRID': GRID, 'tuiles': tuiles, 'rappel': rappel,
        'mots': {'case': 'pièce', 'verbe': 'Couds'}}
skin = skin_css(
    {'bg': '#f6efe4', 'card': '#fffaf2', 'card2': '#f3e8d8', 'ink': '#3a2a1e', 'ink2': '#7a6452', 'line': '#e5d4bd',
     'acc': '#b5473a', 'acc-ink': '#fff', 'ok': '#2f7d4a', 'ok-bg': '#e6f4e9', 'ko': '#c0392b', 'ko-bg': '#fbe9e6',
     'frame': '#8fb5c9', 'frame-line': '#6b93a8', 'font': "'Nunito',sans-serif", 'font-t': "'Caveat Brush','Nunito',cursive", 'gap-px': '0px',
     'sgp': '#1b7a40', 'sgm': '#c0392b'},
    {'bg': '#1f1a17', 'card': '#2a2420', 'card2': '#342c26', 'ink': '#f4ebe1', 'ink2': '#c7b6a5', 'line': '#4a3e35',
     'acc': '#f08a7a', 'acc-ink': '#2a120e', 'ok': '#6fd08c', 'ok-bg': '#1c3325', 'ko': '#ff8a80', 'ko-bg': '#3d1f1c',
     'frame': '#3f6476', 'frame-line': '#2c4a59', 'sgp': '#6fd08c', 'sgm': '#ff8a80'},
    # habillage patchwork : fond en toile de lin, cadre en bordure de quilt, pixels = carrés de tissu surpiqués
    "body{background-image:repeating-linear-gradient(0deg,rgba(120,90,60,.05) 0 1px,transparent 1px 4px),repeating-linear-gradient(90deg,rgba(120,90,60,.05) 0 1px,transparent 1px 4px)}"
    ".pxb-wrap{border-radius:10px;padding:16px;background:repeating-linear-gradient(45deg,var(--frame) 0 10px,var(--frame-line) 10px 20px);"
    "box-shadow:0 10px 26px rgba(0,0,0,.18),inset 0 0 0 5px rgba(255,255,255,.35)}"
    ".pxb{outline:2px dashed rgba(255,255,255,.75);outline-offset:5px}"
    ".px-quilt .pxc{background-image:repeating-linear-gradient(45deg,rgba(255,255,255,.10) 0 1px,transparent 1px 3px),repeating-linear-gradient(-45deg,rgba(0,0,0,.06) 0 1px,transparent 1px 3px)}"
    ".px-quilt .pxc::after{content:'';position:absolute;inset:12%;border:1px dashed rgba(255,255,255,.55);border-radius:2px;pointer-events:none}"
    ".px-quilt .pxc[data-c='0']::after{border-color:rgba(0,0,0,.12)}.px-quilt .pxc[data-c='1']::after{border-color:rgba(150,110,0,.35)}"
    ".pxa{border-style:dashed}.px-head h1{color:var(--acc);letter-spacing:.02em}"
    ".sg-p{color:var(--sgp)}.sg-m{color:var(--sgm)}.sg-0{color:inherit}")
build(FN, fonts='family=Caveat+Brush&family=Nunito:wght@400;600;700;800', skin=skin, body_cls='px-quilt',
      kick='Atelier patchwork · 4e · Calcul littéral',
      h1='Le quilt des parenthèses',
      sub='Supprime les parenthèses, repère le motif de ton résultat et couds chaque pièce du quilt carré par carré. Quel dessin va apparaître ?',
      data=data)
finish(FN)
print('ok', FN)
