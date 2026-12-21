from lib5 import *

FN = '3eme_ch4_exerciseur2.html'
src = orig_src(FN)
GRID = orig_grid(src)
P = re.findall(r'\{ q:"Calcule (l\'image|l\'antécédent) de \\\\\((−?-?\d+)\\\\\) par \\\\\((\w)\\\\\) :\\\\\[\w\(x\) = ([^\\]*)\\\\\]",\s*ans:"(-?\d+)"\s*\}', src)
assert len(P) == 25, len(P)

def coef(s):
    """'2x + 4' -> (a, b)"""
    s = s.replace(' ', '')
    m = re.fullmatch(r'([+-]?\d*)x([+-]\d+)?', s)
    a = m.group(1); a = 1 if a in ('', '+') else (-1 if a == '-' else int(a))
    return a, int(m.group(2) or 0)

def par(v): return ('(%s)' % num(v)) if v < 0 else num(v)
def ax(a): return ('' if a == 1 else (MINUS if a == -1 else num(a))) + '<i>x</i>'
def fx(f, a, b): return '<i>%s</i>(<i>x</i>) = %s' % (f, lin(a, b))
def subst(a, b, x0):
    """a × (x0) + b en écriture du prof (parenthèses autour des négatifs)"""
    s = ('%s × %s' % (num(a), par(x0))) if a not in (1, -1) else ((MINUS if a == -1 else '') + par(x0))
    if b: s += (' + ' if b > 0 else ' ' + MINUS + ' ') + num(abs(b))
    return s

tuiles = []
for kind, v, f, ex, ans in P:
    v = int(v.replace('−', '-')); a, b = coef(ex); ans = int(ans)
    L = []
    if kind == "l'image":
        res = a * v + b
        assert res == ans
        q = 'Calcule l\'<b>image</b> de %s par la fonction <i>%s</i> :<span class="expr">%s</span>' % (num(v), f, fx(f, a, b))
        steps = subst(a, b, v)
        mid = num(a * v) + ((' + ' if b > 0 else ' ' + MINUS + ' ') + num(abs(b)) if b else '')
        L.append(('Je remplace', '<i>%s</i>(%s) = %s%s = <b>%s</b>' % (f, num(v), steps, (' = ' + mid) if b and a not in (1,) else '', num(res))))
        cands = []
        if v < 0 or a < 0:
            cands.append((-(a * v) + b, "Règle des signes : %s × %s = %s. Mets bien le nombre négatif entre parenthèses." % (num(a), par(v), num(a * v))))
        if a not in (1, -1): cands.append((a + v + b, "%s veut dire %s × <i>x</i> : on <b>multiplie</b> par %s, on n'ajoute pas." % (ax(a), num(a), num(v))))
        if b: cands.append((a * v, "Tu as oublié le terme %s%s." % ('+ ' if b > 0 else MINUS + ' ', num(abs(b)))))
        if v >= 0 and a > 1: cands.append((int('%d%d' % (a, v)), "%s avec <i>x</i> = %s ne s'écrit pas %d%d : %s signifie %s × <i>x</i>, donc %s × %s." % (ax(a), num(v), a, v, ax(a), num(a), num(a), num(v))))
        if b: cands.append((a * v - b, "Attention au signe du terme constant : %s%s." % ('+ ' if b > 0 else MINUS + ' ', num(abs(b)))))
        cands.append(((v - b) / F(a), "Ici on cherche une <b>image</b> : on remplace <i>x</i> par %s, on ne résout pas d'équation." % num(v)))
    else:
        res = F(v - b, a)
        assert res == ans
        q = 'Calcule l\'<b>antécédent</b> de %s par la fonction <i>%s</i> :<span class="expr">%s</span>' % (num(v), f, fx(f, a, b))
        L.append(('Équation', '%s est la valeur d\'arrivée : je résous %s = %s' % (num(v), lin(a, b), num(v))))
        if b:
            L.append(('%s%s des deux côtés' % (MINUS if b > 0 else '+', num(abs(b))), '%s = %s' % (lin(a, 0), num(v - b))))
        if a != 1:
            L.append(('÷ %s des deux côtés' % par(a), '<i>x</i> = %s ÷ %s = <b>%s</b>' % (num(v - b), par(a), num(res))))
        L.append(('Vérification', '<i>%s</i>(%s) = %s = %s ✓' % (f, num(res), subst(a, b, int(res)), num(v))))
        cands = [(a * v + b, "Tu as calculé l'<b>image</b> de %s. Ici %s est la valeur d'<b>arrivée</b> : on résout %s = %s." % (num(v), num(v), lin(a, b), num(v)))]
        if b: cands.append((F(v + b, a), "Pour enlever %s%s, on fait l'opération inverse : %s%s des deux côtés." % ('+' if b > 0 else MINUS, num(abs(b)), MINUS if b > 0 else '+', num(abs(b)))))
        if a != 1: cands.append((F(v - b), "Tu as oublié de diviser par %s : %s = %s donne <i>x</i> = %s ÷ %s." % (num(a), lin(a, 0), num(v - b), num(v - b), par(a))))
        cands.append((F(v - b) * a, "On divise par %s (opération inverse de × %s), on ne multiplie pas." % (num(a), num(a))))
        cands.append((F(v), "%s est la valeur d'<b>arrivée</b>, déjà connue : on cherche la valeur de <b>départ</b> <i>x</i> telle que %s = %s." % (num(v), lin(a, b), num(v))))
        cands.append((-res, "Attention aux signes dans la résolution."))
    faux = pick(F(res), cands, ok=lambda x: F(x).denominator == 1)
    tuiles.append({'q': q, 'ok': num(res), 'faux': [{'v': num(x), 'pourquoi': w} for x, w in faux], 'corr': corr_lines(L)})
check_tiles(FN, tuiles)
for i, t in enumerate(tuiles): print(i + 1, re.sub('<[^>]+>', '', t['q'])[:60], t['ok'], [x['v'] for x in t['faux']])

rappel = """<p><b>Image de <i>a</i></b> : <i>a</i> est la valeur de départ. On remplace <i>x</i> par <i>a</i> (entre parenthèses s'il est négatif).<br>
<i>f</i>(<i>x</i>) = 4<i>x</i> − 2 : <i>f</i>(−3) = 4 × (−3) − 2 = −12 − 2 = −14.</p>
<p><b>Antécédent de <i>b</i></b> : <i>b</i> est la valeur d'arrivée. On résout <i>f</i>(<i>x</i>) = <i>b</i> avec la méthode des flèches, puis on vérifie.<br>
4<i>x</i> − 2 = 10 → (+2 des deux côtés) 4<i>x</i> = 12 → (÷4 des deux côtés) <i>x</i> = 3. Vérif : <i>f</i>(3) = 4 × 3 − 2 = 10 ✓</p>"""

palette = pal([('fond', '#f5f0f0'), ('noir', '#1a1a1a'), ('rouge', '#cc1a1a'), ('bleu', '#30a8e0')])
data = {'nom': 'le masque de Spider-Man', 'palette': palette, 'GRID': GRID, 'tuiles': tuiles, 'rappel': rappel,
        'mots': {'case': 'case', 'verbe': 'Tamponne'}}
skin = skin_css(
    {'bg': '#f4f1ea', 'card': '#fffdf8', 'card2': '#f1ede3', 'ink': '#24211c', 'ink2': '#68625a', 'line': '#ddd6c8',
     'acc': '#3d5a80', 'acc-ink': '#fff', 'ok': '#2b8a3e', 'ok-bg': '#e7f6ea', 'ko': '#b02a2a', 'ko-bg': '#fbe8e6',
     'frame': '#c8b48f', 'frame-line': '#9c8763', 'font': "'Work Sans',sans-serif", 'font-t': "'Rubik Dirt','Rubik','Work Sans',sans-serif", 'gap-px': '2px'},
    {'bg': '#17161a', 'card': '#211f25', 'card2': '#2a2830', 'ink': '#efecf3', 'ink2': '#b5b0bd', 'line': '#3c3944',
     'acc': '#98c1d9', 'acc-ink': '#0f2233', 'ok': '#69db7c', 'ok-bg': '#173022', 'ko': '#ff8787', 'ko-bg': '#3b1f1f',
     'frame': '#4b4233', 'frame-line': '#2f291f'},
    # habillage « atelier de tampons encreurs » : planche de bois, pixels = empreintes de tampon (encre irrégulière)
    "body{background-image:radial-gradient(circle at 5% 30%,rgba(61,90,128,.10) 0 26px,transparent 27px),radial-gradient(circle at 95% 60%,rgba(204,26,26,.08) 0 34px,transparent 35px)}"
    ".pxb-wrap{border-radius:10px;padding:16px;background:repeating-linear-gradient(0deg,rgba(0,0,0,.05) 0 2px,transparent 2px 9px),var(--frame);box-shadow:0 10px 26px rgba(0,0,0,.2),inset 0 0 0 3px var(--frame-line)}"
    ".px-tampon .pxc{border-radius:3px;box-shadow:none}"
    ".px-tampon .pxc::after{content:'';position:absolute;inset:0;pointer-events:none;border-radius:3px;"
    "background:radial-gradient(circle at 20% 30%,rgba(255,255,255,.22) 0 8%,transparent 9%),radial-gradient(circle at 70% 65%,rgba(255,255,255,.18) 0 6%,transparent 7%),radial-gradient(circle at 60% 20%,rgba(0,0,0,.10) 0 7%,transparent 8%);"
    "box-shadow:inset 0 0 0 2px rgba(0,0,0,.12),inset 0 0 6px rgba(0,0,0,.15)}"
    ".px-tampon .pxc[data-c='0']::after{opacity:.35}"
    ".px-head h1{color:var(--acc);letter-spacing:.02em}.pxa{border-style:dashed}")
build(FN, fonts='family=Rubik+Dirt&family=Work+Sans:wght@400;500;600;700;800', skin=skin, body_cls='px-tampon',
      kick='Atelier de tampons · 3e · Fonctions',
      h1='Les tampons encreurs',
      sub='Calcule l\'image ou l\'antécédent demandé, repère le motif de ton résultat et tamponne la case carré par carré. Quel visage apparaît sur la feuille ?',
      data=data)
finish(FN)
print('ok', FN)
