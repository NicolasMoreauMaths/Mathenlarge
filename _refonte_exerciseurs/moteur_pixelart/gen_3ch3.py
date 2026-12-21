from common import *
from math import gcd

FN = '3eme_ch3_exerciseur2.html'
src = open(os.path.join(C3, 'orig', FN), encoding='utf8').read()
blk = src[src.index('const P = ['):]
P = re.findall(r'\{ q:"(.*?)", ans:"(\d+)" \}', blk)
assert len(P) == 25

def facto(n):
    rows = []; f = []; p = 2
    while n > 1:
        while n % p == 0:
            rows.append((n, p)); f.append(p); n //= p
        p += 1
    rows.append((1, None))
    return rows, f

def table(n):
    rows, f = facto(n)
    cells = ''.join('<span>%d</span><span>%s</span>' % (a, b if b else '') for a, b in rows)
    return '<span class="dtab">' + cells + '</span>', f

def decomp(n, f, common):
    """écriture n = produit, facteurs communs entourés en rouge"""
    c = list(common); out = []
    for p in f:
        if p in c:
            c.remove(p); out.append('<span class="entoure">%d</span>' % p)
        else:
            out.append(str(p))
    return '%d = %s' % (n, ' × '.join(out) if out else '1')

def common_factors(fa, fb):
    c = []; fb = list(fb)
    for p in fa:
        if p in fb:
            fb.remove(p); c.append(p)
    return c

CTX = {7: 'Le carreau mesure 9 m de côté.', 12: 'Chaque morceau mesure 9 cm.', 17: '5 bouquets (de 2 roses et 5 tulipes).', 20: '6 sachets (de 3 billes rouges et 4 billes bleues).'}
tuiles = []
for i, (q, ans) in enumerate(P):
    q = q.replace('On le dallage avec', 'On le recouvre avec')
    nums = [int(x) for x in re.findall(r'<b>(\d+)', q)]
    a, b = nums[0], nums[1]
    g = gcd(a, b); assert g == int(ans), (i, a, b, g)
    ta, fa = table(a); tb, fb = table(b)
    cf = common_factors(fa, fb)
    L = [('Décompositions', ta + tb),
         ('', decomp(a, fa, cf)), ('', decomp(b, fb, cf))]
    if cf:
        L.append(('Facteurs communs', ' × '.join('<span class="entoure">%d</span>' % p for p in cf) + ' = <b>%d</b>' % g))
    else:
        L.append(('Facteurs communs', 'aucun : le seul diviseur commun est <b>1</b>'))
    L.append(('Conclusion', 'Le plus grand diviseur commun de %d et %d est <b>%d</b>.%s' % (a, b, g, (' ' + CTX[i]) if i in CTX else '')))
    # erreurs : un diviseur commun plus petit / un multiple commun / un nombre qui ne divise pas
    lcm = a * b // g
    faux = []
    if g > 1:
        small = g // max(cf)
        faux.append((small, "%d est bien un diviseur commun de %d et %d, mais pas le <b>plus grand</b> : il faut multiplier <b>tous</b> les facteurs communs (%s)." % (small, a, b, ' × '.join(map(str, cf)))))
    else:
        m_ = min(a, b)
        faux.append((m_, "%d ne divise pas %d : ce n'est pas un diviseur commun. Les décompositions n'ont aucun facteur commun, donc le plus grand diviseur commun est 1." % (m_, max(a, b))))
    faux.append((lcm, "%d est un <b>multiple</b> commun de %d et %d, pas un diviseur commun. Un diviseur commun est plus petit (ou égal) que chacun des deux nombres." % (lcm, a, b)))
    for v, _ in faux:
        assert v != g and (a % v or b % v or v < g), (i, v)
    tuiles.append({'q': q, 'ok': str(g), 'faux': [{'v': str(v), 'pourquoi': w} for v, w in faux], 'corr': corr_lines(L)})
check_tiles(FN, tuiles)
for i, t in enumerate(tuiles): print(i + 1, t['ok'], [f['v'] for f in t['faux']])

d, pal = load_redessin(FN)
rappel = """<p>Un <b>diviseur commun</b> de deux nombres divise les deux nombres sans reste.</p>
<p><b>Méthode</b> (leçon « Multiples, diviseurs et nombres premiers ») :</p>
<ul><li>On décompose chaque nombre en produit de facteurs premiers avec le tableau des <b>divisions successives</b> (on divise par 2, puis 3, puis 5, puis 7… jusqu'à obtenir 1).</li>
<li>On repère les <b>facteurs communs</b> aux deux décompositions et on les entoure en rouge.</li>
<li>Le produit des facteurs communs est le <b>plus grand diviseur commun</b>. S'il n'y en a aucun, c'est 1.</li></ul>
<p>Exemple : 24 = <span class="entoure">2</span> × <span class="entoure">2</span> × 2 × <span class="entoure">3</span> et 36 = <span class="entoure">2</span> × <span class="entoure">2</span> × <span class="entoure">3</span> × 3, donc le plus grand diviseur commun est 2 × 2 × 3 = 12.</p>"""
data = {'nom': 'une pioche', 'palette': pal, 'GRID': d['GRID'], 'tuiles': tuiles, 'rappel': rappel,
        'mots': {'case': 'case', 'verbe': 'Allume'}}
skin = skin_css(
    {'bg': '#e9edf1', 'card': '#ffffff', 'card2': '#eef2f5', 'ink': '#141a20', 'ink2': '#55616d', 'line': '#d0d8e0',
     'acc': '#0b7f62', 'acc-ink': '#fff', 'ok': '#2b8a3e', 'ok-bg': '#e8f6ec', 'ko': '#c92a2a', 'ko-bg': '#fdecec',
     'frame': '#1b2027', 'frame-line': '#39424d', 'font': "'Chakra Petch',sans-serif", 'font-t': "'Chakra Petch',sans-serif", 'gap-px': '2px'},
    {'bg': '#0d1116', 'card': '#161c23', 'card2': '#1e262f', 'ink': '#e3ebf2', 'ink2': '#9fb0bf', 'line': '#2c3742',
     'acc': '#38d9a9', 'acc-ink': '#062019', 'ok': '#69db7c', 'ok-bg': '#1d3324', 'ko': '#ff8787', 'ko-bg': '#3b1f1f',
     'frame': '#05080b', 'frame-line': '#2c3742'},
    "body{background-image:linear-gradient(180deg,rgba(11,127,98,.06),transparent 260px)}"
    ".pxb-wrap{border-radius:14px;border:3px solid #39424d;box-shadow:0 10px 30px rgba(0,0,0,.25),inset 0 0 18px rgba(56,217,169,.12)}"
    ".px-head h1{text-transform:uppercase;letter-spacing:2px}.pxt .num{color:#7fe8c6;left:-1px;top:-3px;text-shadow:0 0 3px #000}.pxt{gap:2px}.pxb{gap:9px}")
build(FN, fonts='family=Chakra+Petch:wght@400;500;600;700', skin=skin, body_cls='px-led',
      kick='Panneau lumineux · 3e · Diviseurs',
      h1='L\'écran des diviseurs',
      sub='Cherche le plus grand diviseur commun de chaque case, repère le motif de ton résultat et allume les diodes une à une. Quel dessin va s\'afficher ?',
      data=data)
print('ok', FN)
