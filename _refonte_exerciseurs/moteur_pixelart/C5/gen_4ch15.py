from lib5 import *

FN = '4eme_ch15_exerciseur2.html'
src = orig_src(FN)
G0 = orig_grid(src)
# ancien code : 0 = blanc, 1 = rouge, 2 = noir, et la grille démarrait TOUTE NOIRE.
# Le moteur démarre sur la couleur 0 (« fond ») : on met donc le noir en 0 (même départ que l'ancien).
MAP = {0: 2, 1: 1, 2: 0}
GRID = [[MAP[v] for v in r] for r in G0]
P = re.findall(r"\{type:'([md])',k:\"\\\\frac\{(\d+)\}\{(\d+)\}\\\\(?:times|div)\\\\frac\{(\d+)\}\{(\d+)\}\"\}", src)
assert len(P) == 25, len(P)
ANS = re.findall(r'\{ti:(\d+), ?k:"\\\\frac\{(\d+)\}\{(\d+)\}",ans:true\}|\{ti:(\d+), ?k:"(\d+)",ans:true\}', src)
oldans = []
for m in ANS:
    oldans.append(F(int(m[1]), int(m[2])) if m[1] else F(int(m[4])))
assert len(oldans) == 25

def f(a, b): return fr2(str(a), str(b))

tuiles = []
for i, (ty, a, b, c, d) in enumerate(P):
    a, b, c, d = map(int, (a, b, c, d))
    if ty == 'm':
        res = F(a, b) * F(c, d); n1, d1 = a, b; n2, d2 = c, d
        cands = [(F(a + c, b + d), "On n'additionne pas : pour multiplier deux fractions, on multiplie les numérateurs entre eux et les dénominateurs entre eux."),
                 (F(a * d, b * c), "Tu as retourné la 2e fraction comme pour une division. Pour une multiplication, on ne retourne rien.")]
        lines = [('Règle', 'on multiplie les numérateurs entre eux et les dénominateurs entre eux.')]
        expr = f(a, b) + ' × ' + f(c, d)
    else:
        res = F(a, b) / F(c, d); n1, d1 = a, b; n2, d2 = d, c
        cands = [(F(a * c, b * d), "Tu as multiplié sans retourner la fraction : diviser par %s, c'est multiplier par son inverse %s." % (f(c, d), f(d, c))),
                 (F(b * c, a * d), "Tu as retourné la mauvaise fraction : on retourne celle qui suit le signe ÷ (%s devient %s), pas la première." % (f(c, d), f(d, c)))]
        lines = [('Règle', 'diviser par %s, c\'est multiplier par son inverse %s.' % (f(c, d), f(d, c))),
                 ('Je retourne', f(a, b) + ' ÷ ' + f(c, d) + ' = ' + f(a, b) + ' × ' + f(d, c))]
        expr = f(a, b) + ' ÷ ' + f(c, d)
    assert res == oldans[i], (i, res, oldans[i])          # même bon résultat que l'ancien
    assert res == F(n1 * n2, d1 * d2)
    faux = pick(res, cands)
    # décompositions en facteurs premiers, facteurs communs ENTOURÉS (jamais barrés)
    nums = sorted({n1, n2, d1, d2} - {1})
    deco = ' ; '.join('%d = %s' % (x, prod(primes(x))) for x in nums if len(primes(x)) > 1)
    if deco: lines.append(('Je décompose', deco))
    h, rn, rd = entoure_frac(primes(n1) + primes(n2), primes(d1) + primes(d2))
    lines.append(('J\'entoure', f('%d × %d' % (n1, n2), '%d × %d' % (d1, d2)) + ' = ' + h))
    vn = 1
    for p_ in rn: vn *= p_
    vd = 1
    for p_ in rd: vd *= p_
    assert F(vn, vd) == res and vd == res.denominator   # il ne reste que la fraction irréductible
    lines.append(('Il reste', (fr2(prod(rn), prod(rd)) + ' = ' if len(rn) > 1 or len(rd) > 1 else '') + '<b>' + frac(res) + '</b>'))
    q = ('Calcule et simplifie :' if ty == 'm' else 'Calcule et simplifie :') + '<span class="expr">' + expr + '</span>'
    tuiles.append({'q': q, 'ok': frac(res), 'faux': [{'v': frac(v), 'pourquoi': w} for v, w in faux], 'corr': corr_lines(lines)})
check_tiles(FN, tuiles)
for i, t in enumerate(tuiles): print(i + 1, re.sub('<[^>]+>', ' ', t['ok']), [re.sub('<[^>]+>', ' ', x['v']) for x in t['faux']])

rappel = """<p><b>Multiplier</b> : on multiplie les numérateurs entre eux et les dénominateurs entre eux.
<span style="display:block;text-align:center;margin:4px 0">""" + fr2('<i>a</i>', '<i>b</i>') + ' × ' + fr2('<i>c</i>', '<i>d</i>') + ' = ' + fr2('<i>a</i> × <i>c</i>', '<i>b</i> × <i>d</i>') + """</span></p>
<p><b>Diviser</b> par une fraction, c'est multiplier par son <b>inverse</b> : on retourne la fraction qui suit le signe ÷.</p>
<p><b>Simplifier</b> : on décompose en facteurs premiers, on <b>entoure en rouge</b> les facteurs communs au numérateur et au dénominateur, puis on ne garde que ce qui reste.</p>
<p style="text-align:center">""" + fr2('2 × 3', '3 × 4') + ' = ' + entoure_frac([2, 3], [3, 2, 2])[0] + ' = ' + fr2('1', '2') + '</p>'

palette = pal([('noir', '#1a1a1a'), ('rouge', '#e8150a'), ('blanc', '#ffffff')])
data = {'nom': 'une Pokéball', 'palette': palette, 'GRID': GRID, 'tuiles': tuiles, 'rappel': rappel,
        'mots': {'case': 'case', 'verbe': 'Colorie'}}
skin = skin_css(
    {'bg': '#fff3f6', 'card': '#ffffff', 'card2': '#fdeef3', 'ink': '#3b1f2b', 'ink2': '#85606f', 'line': '#f3d2de',
     'acc': '#d6336c', 'acc-ink': '#fff', 'ok': '#2b8a3e', 'ok-bg': '#e7f6ea', 'ko': '#c92a2a', 'ko-bg': '#fdecec',
     'frame': '#ffd8e5', 'frame-line': '#f7a8c4', 'font': "'Quicksand',sans-serif", 'font-t': "'Chewy','Quicksand',cursive", 'gap-px': '2px'},
    {'bg': '#1d1418', 'card': '#281c22', 'card2': '#33242c', 'ink': '#fbe9f0', 'ink2': '#c9a8b6', 'line': '#4a3340',
     'acc': '#ff8fb5', 'acc-ink': '#2b0d18', 'ok': '#69db7c', 'ok-bg': '#183022', 'ko': '#ff8787', 'ko-bg': '#3b1f1f',
     'frame': '#3d2631', 'frame-line': '#5a3646'},
    # habillage « boîte de bonbons » : rayures sucre d'orge, pixels = bonbons ronds brillants
    "body{background-image:radial-gradient(circle at 12px 12px,rgba(214,51,108,.10) 3px,transparent 4px),radial-gradient(circle at 36px 30px,rgba(56,178,172,.10) 3px,transparent 4px);background-size:48px 44px}"
    ".pxb-wrap{border-radius:26px;padding:16px;background:var(--frame);box-shadow:0 12px 28px rgba(214,51,108,.18),inset 0 0 0 6px #fff,inset 0 0 0 12px var(--frame-line)}"
    "[data-theme='dark'] .pxb-wrap{box-shadow:0 12px 28px rgba(0,0,0,.4),inset 0 0 0 6px #5a3646,inset 0 0 0 12px #2a1a21}"
    ".pxb{gap:6px}"
    ".px-bonbon .pxc{border-radius:50%;box-shadow:inset -2px -3px 4px rgba(0,0,0,.28),0 1px 2px rgba(0,0,0,.18)}"
    ".px-bonbon .pxc::after{content:'';position:absolute;left:22%;top:16%;width:30%;height:22%;border-radius:50%;background:rgba(255,255,255,.55);transform:rotate(-30deg);pointer-events:none}"
    ".px-bonbon .pxc[data-c='0']::after{background:rgba(255,255,255,.28)}"
    ".px-bonbon .pxt .num{color:#fff;text-shadow:0 0 2px #000}"
    ".px-head h1{color:var(--acc)}.pxbtn,.pxcard{border-radius:999px}.pxcard{border-radius:18px}")
build(FN, fonts='family=Chewy&family=Quicksand:wght@400;500;600;700', skin=skin, body_cls='px-bonbon',
      kick='Confiserie · 4e · Fractions × et ÷',
      h1='La boîte de bonbons',
      sub='Calcule chaque produit ou quotient, simplifie, repère le motif de ton résultat et range les bonbons un par un. Quel dessin apparaît dans la boîte ?',
      data=data)
finish(FN)
print('ok', FN)
