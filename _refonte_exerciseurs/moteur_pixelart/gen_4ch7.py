from common import *
from math import gcd

FN = '4eme_ch7_exerciseur2.html'
src = open(os.path.join(C3, 'orig', FN), encoding='utf8').read()
line = re.search(r'const P=(\[.*?\]);', src).group(1)
P = json.loads(line)
SG = {'+': '+', '-': MINUS}
def lcm(a, b): return a * b // gcd(a, b)
def mults(n, upto):
    k = []; v = n
    while v <= upto:
        k.append(v); v += n
    return k

def raw(n, d):  # fraction telle que l'élève l'écrirait (non simplifiée)
    return fr(n) if d == 1 else fr(n, d)

tuiles = []
for p in P:
    a, b, c, d, op = p['a'], p['b'], p['c'], p['d'], p['op']
    res = F(a, b) + F(c, d) if op == '+' else F(a, b) - F(c, d)
    assert res == F(p['an'], p['ad']), p
    D = lcm(b, d); x = a * D // b; y = c * D // d
    num = x + y if op == '+' else x - y
    o = SG[op]; verb = 'additionné' if op == '+' else 'soustrait'
    # ---- erreurs typiques ----
    cand = []
    nd_n = a + c if op == '+' else a - c; nd_d = b + d if op == '+' else b - d
    if nd_n > 0 and nd_d > 0:
        cand.append((nd_n, nd_d, "Tu as %s les numérateurs entre eux <b>et les dénominateurs entre eux</b>. On ne fait jamais ça : on met d'abord les deux fractions au même dénominateur, puis on garde ce dénominateur." % verb))
    n2 = a + c if op == '+' else a - c
    if n2 > 0:
        cand.append((n2, D, "Tu as changé les dénominateurs en %d sans multiplier les numérateurs. Ce qu'on fait au dénominateur, on le fait au numérateur !" % D))
    if b != D:
        n3 = a + y if op == '+' else a - y
        if n3 > 0: cand.append((n3, D, "Tu as oublié de transformer le numérateur de %s : %s." % (fr(a, b), fr(a, b) + ' = ' + fr(f'{a} × {D//b}', f'{b} × {D//b}') + ' = ' + fr(x, D))))
    if d != D:
        n4 = x + c if op == '+' else x - c
        if n4 > 0: cand.append((n4, D, "Tu as oublié de transformer le numérateur de %s : %s." % (fr(c, d), fr(c, d) + ' = ' + fr(f'{c} × {D//d}', f'{d} × {D//d}') + ' = ' + fr(y, D))))
    nB = a * d + c * b if op == '+' else a * d - c * b
    if b * d != D and nB > 0:
        g = gcd(nB, b * d)
        # même valeur : exclue ci-dessous
        cand.append((nB, b * d, ''))
    faux = []; seen = {res}
    for n_, d_, why in cand:
        v = F(n_, d_)
        if v in seen or not why: continue
        seen.add(v); faux.append({'v': raw(n_, d_), 'pourquoi': why})
        if len(faux) == 2: break
    g0 = gcd(num, D)
    extra = []
    if g0 > 1:
        extra.append((num // g0, D, "Pour simplifier %s, on divise le numérateur <b>et</b> le dénominateur par %d (pas seulement le numérateur)." % (fr(num, D), g0)))
        extra.append((num, D // g0, "Pour simplifier %s, on divise le numérateur <b>et</b> le dénominateur par %d (pas seulement le dénominateur)." % (fr(num, D), g0)))
    if num > 1: extra.append((num - 1, D, "Vérifie le calcul des numérateurs : %d %s %d = %d." % (x, o, y, num)))
    for k in (1, 2, 3):
        extra.append((num + k, D, "Vérifie le calcul des numérateurs : %d %s %d = %d." % (x, o, y, num)))
    for n_, d_, why in extra:
        if len(faux) == 2: break
        v = F(n_, d_)
        if v in seen: continue
        seen.add(v); faux.append({'v': raw(n_, d_), 'pourquoi': why})
    assert len(faux) == 2, p
    for f_ in faux: pass
    # ---- correction (méthode de la leçon) ----
    L = []
    top = max(D, max(b, d))
    if b == d:
        L.append(('Même dénominateur', 'on %s directement les numérateurs.' % ('additionne' if op == '+' else 'soustrait')))
    else:
        mb = mults(b, D); md = mults(d, D)
        L.append(('Multiples de %d' % b, ', '.join(('<b>%d</b>' % v) if v == D else str(v) for v in mb) + '…'))
        L.append(('Multiples de %d' % d, ', '.join(('<b>%d</b>' % v) if v == D else str(v) for v in md) + '…'))
        L.append(('Dénominateur commun', '<b>%d</b>' % D))
        if b != D: L.append(('Conversion', fr(a, b) + ' = ' + fr(f'{a} × {D//b}', f'{b} × {D//b}') + ' = ' + fr(x, D)))
        if d != D: L.append(('Conversion', fr(c, d) + ' = ' + fr(f'{c} × {D//d}', f'{d} × {D//d}') + ' = ' + fr(y, D)))
    L.append(('Calcul', fr(a, b) + ' ' + o + ' ' + fr(c, d) + ' = ' + fr(x, D) + ' ' + o + ' ' + fr(y, D) + ' = ' + fr(f'{x} {o} {y}', D) + ' = ' + fr(num, D)))
    g = gcd(num, D)
    if g > 1:
        L.append(('Simplification', fr(num, D) + ' = ' + fr(f'{num//g} × <span class="entoure">{g}</span>', f'{D//g} × <span class="entoure">{g}</span>') + ' = <b>' + fr(num // g, D // g) + '</b>'))
    else:
        L.append(('', '%d et %d n\'ont pas de diviseur commun : <b>irréductible</b>.' % (num, D)))
    tuiles.append({'q': 'Calcule et donne le résultat sous forme irréductible :<span class="expr">' + fr(a, b) + ' ' + o + ' ' + fr(c, d) + ' = ?</span>',
                   'ok': fr(res.numerator, res.denominator), 'faux': faux, 'corr': corr_lines(L)})
    # vérifs
    assert F(num // g, D // g) == res
    for f_ in faux:
        pass
check_tiles(FN, tuiles)
for t, p in zip(tuiles, P):
    print(p['num'], p['a'], p['b'], p['op'], p['c'], p['d'], '->', p['an'], '/', p['ad'], '| faux:', [re.sub('<[^>]+>', ' ', f['v']).split() for f in t['faux']])

d, pal = load_redessin(FN)
rappel = """<p><b>Additionner ou soustraire deux fractions</b> (leçon « Calcul de fractions ») :</p>
<ul><li>On cherche un <b>dénominateur commun</b> : on écrit la liste des multiples de chaque dénominateur et on prend le premier multiple commun.</li>
<li>On <b>convertit</b> chaque fraction : ce qu'on multiplie en bas, on le multiplie en haut.</li>
<li>On additionne (ou soustrait) <b>uniquement les numérateurs</b> et on <b>garde</b> le dénominateur commun.</li>
<li>On <b>simplifie</b> si possible.</li></ul>
<p>⚠️ On n'additionne jamais les dénominateurs : """ + fr(1, 2) + ' + ' + fr(1, 3) + ' ≠ ' + fr(2, 5) + """.</p>
<p>Exemple : """ + fr(5, 6) + ' − ' + fr(1, 4) + ' = ' + fr(10, 12) + ' − ' + fr(3, 12) + ' = ' + fr(7, 12) + "</p>"
data = {'nom': 'un crâne de pirate au bandana', 'palette': pal, 'GRID': d['GRID'], 'tuiles': tuiles, 'rappel': rappel,
        'mots': {'case': 'case', 'verbe': 'Garnis'}}
skin = skin_css(
    {'bg': '#efe6da', 'card': '#fffaf3', 'card2': '#f5ebde', 'ink': '#2e231b', 'ink2': '#6e5a49', 'line': '#e0cfba',
     'acc': '#a8481f', 'acc-ink': '#fff', 'ok': '#2b8a3e', 'ok-bg': '#e8f6ec', 'ko': '#c92a2a', 'ko-bg': '#fdecec',
     'frame': '#b9ab98', 'frame-line': '#8f806c', 'font': "'Source Sans 3',sans-serif", 'font-t': "'Marcellus',serif", 'gap-px': '2px'},
    {'bg': '#1c1814', 'card': '#28221c', 'card2': '#322a22', 'ink': '#f2e8dc', 'ink2': '#c4b3a0', 'line': '#4a3e33',
     'acc': '#f0955f', 'acc-ink': '#2a1408', 'ok': '#69db7c', 'ok-bg': '#1d3324', 'ko': '#ff8787', 'ko-bg': '#3b1f1f',
     'frame': '#8f806c', 'frame-line': '#6b5d4c'},
    "body{background-image:linear-gradient(45deg,rgba(168,72,31,.05) 25%,transparent 25%,transparent 75%,rgba(168,72,31,.05) 75%),linear-gradient(45deg,rgba(168,72,31,.05) 25%,transparent 25%,transparent 75%,rgba(168,72,31,.05) 75%);background-size:28px 28px;background-position:0 0,14px 14px}"
    ".pxb-wrap{border-radius:6px;border:6px double var(--acc)}.px-head h1{letter-spacing:.5px}.pxb{gap:5px}")
build(FN, fonts='family=Marcellus&family=Source+Sans+3:wght@400;600;700;800', skin=skin, body_cls='px-tesselle',
      kick='Atelier de mosaïque · 4e · Calcul de fractions',
      h1='La mosaïque des fractions',
      sub='Mets les fractions au même dénominateur, calcule, repère le motif de ton résultat et pose les tesselles de chaque case. Quel dessin va apparaître ?',
      data=data)
print('ok', FN)
