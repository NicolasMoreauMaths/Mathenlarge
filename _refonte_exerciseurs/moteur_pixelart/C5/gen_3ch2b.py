from lib5 import *

FN = '3eme_ch2_exerciseur2.html'
src = orig_src(FN)
GRID = orig_grid(src)
P = re.findall(r"\{answer:'([^']*)',\s*expr:'(.*?) = \?'\}", src)
assert len(P) == 25

def parse(e):
    out = []
    for part in e.split(' × '):
        m = re.fullmatch(r'(\(−?\d+\)|\d+)(?:<sup>(−?\d+)</sup>)?', part)
        assert m, part
        b = int(m.group(1).strip('()').replace('−', '-'))
        x = int(m.group(2).replace('−', '-')) if m.group(2) else None
        out.append((b, x, m.group(1).replace('-', MINUS)))
    return out

def pw(b, x):
    return F(b) ** x

def bstr(b): return ('(%s)' % num(b)) if b < 0 else num(b)
def powh(b, x): return '%s<sup>%s</sup>' % (bstr(b), num(x))
def mult(b, n): return ' × '.join([bstr(b)] * n)

def simp_lines(N, D):
    """N/D (entiers, D>0) : simplification en entourant les facteurs communs"""
    g = gcd(abs(N), D)
    if g == 1 or abs(N) == 0: return []
    h, rn, rd = entoure_frac(primes(N), primes(D))
    sg = MINUS if N < 0 else ''
    return [('Je simplifie', fr2(num(N), num(D)) + ' = ' + sg + h + ' = <b>' + frac(F(N, D)) + '</b>')]

tuiles = []
for ans, e in P:
    fs = parse(e)
    res = F(1)
    for b, x, _ in fs: res *= pw(b, 1 if x is None else x)
    a = F(ans.split('/')[0]) / (F(ans.split('/')[1]) if '/' in ans else 1)
    assert res == a, (e, res, ans)                   # bon résultat vérifié
    L = []; cands = []
    if len(fs) == 1:
        b, x, _ = fs[0]; n = abs(x)
        if x < 0:
            L.append(('Définition', powh(b, x) + ' = ' + fr2('1', powh(b, n)) + ' = ' + fr2('1', mult(b, n)) + ' = <b>' + frac(res) + '</b>'))
            if b < 0: L.append(('Signe', 'exposant %s → résultat %s' % ('pair' if n % 2 == 0 else 'impair', 'positif' if res > 0 else 'négatif')))
            if b < 0:
                cands += [(-res, "Attention au signe : (%s) est à une puissance <b>%s</b>, le résultat est donc %s." % (num(b), 'paire' if n % 2 == 0 else 'impaire', 'positif' if res > 0 else 'négatif')),
                          (pw(b, n), "Tu as oublié l'inverse : %s = %s, pas %s." % (powh(b, x), fr2('1', powh(b, n)), powh(b, n)))]
            else:
                cands.append((-pw(b, n), "Piège ! Un exposant négatif ne donne pas un résultat négatif : il indique un <b>inverse</b>. %s = %s." % (powh(b, x), fr2('1', powh(b, n)))))
                if n >= 2: cands.append((F(1, b * n), "%s n'est pas %s × %d : c'est %s = %s." % (powh(b, n), num(b), n, mult(b, n), num(pw(b, n)))))
                cands += [(pw(b, n), "Tu as oublié l'inverse : %s = %s." % (powh(b, x), fr2('1', powh(b, n)))),
                          (-res, "Un exposant négatif ne rend pas le résultat négatif : %s est positif." % powh(b, x))]
        else:
            L.append(('Calcul', powh(b, x) + ' = ' + mult(b, n) + ' = <b>' + frac(res) + '</b>'))
            if b < 0: L.append(('Signe', 'exposant pair → résultat positif'))
            cands += [(-res, "Attention au signe : (%s)<sup>%d</sup> = %s, exposant pair donc résultat <b>positif</b>." % (num(b), x, mult(b, x))),
                      (F(1) / res, "L'exposant est positif : on ne prend pas d'inverse ici.")]
    else:
        vals = []; txt = []
        for b, x, raw in fs:
            if x is None: vals.append(F(b)); txt.append(num(b)); continue
            v = pw(b, x); vals.append(v)
            txt.append(frac(v) if x < 0 else num(v))
            if x < 0: L.append(('Puissance', powh(b, x) + ' = ' + fr2('1', powh(b, -x)) + ' = ' + frac(v)))
            else: L.append(('Puissance', powh(b, x) + ' = ' + mult(b, x) + ' = ' + num(v)))
        N = 1; D = 1
        for v in vals: N *= v.numerator; D *= v.denominator
        L.append(('Produit', ' × '.join(('(%s)' % t) if (t.startswith(MINUS)) else t for t in txt) + ' = ' + fr2(num(N), num(D)) + ('' if gcd(abs(N), D) > 1 else ' = <b>' + frac(res) + '</b>')))
        L += simp_lines(N, D)
        # erreurs : puissance négative remplacée par son opposé / sans inverse ; signe du produit
        for i, (b, x, raw) in enumerate(fs):
            if x is not None and x < 0:
                for alt, why in ((-pw(b, -x), "Piège ! %s ne vaut pas %s : un exposant négatif indique un <b>inverse</b>, %s = %s." % (powh(b, x), num(-pw(b, -x)), powh(b, x), frac(vals[i]))),
                                 (pw(b, -x), "Tu as oublié l'inverse : %s = %s, pas %s." % (powh(b, x), frac(vals[i]), num(pw(b, -x))))):
                    r = F(1)
                    for j, v in enumerate(vals): r *= (alt if j == i else v)
                    cands.append((r, why))
        cands.append((-res, "Attention à la règle des signes du produit : le résultat est %s." % ('positif' if res > 0 else 'négatif')))
    faux = pick(res, cands)
    q = 'Calcule et donne le résultat sous forme de fraction (ou d\'entier) :<span class="expr">' + e.replace('−', MINUS) + '</span>'
    tuiles.append({'q': q, 'ok': frac(res), 'faux': [{'v': frac(v), 'pourquoi': w} for v, w in faux], 'corr': corr_lines(L)})
check_tiles(FN, tuiles)
for i, t in enumerate(tuiles): print(i + 1, re.sub('<[^>]+>', ' ', t['ok']).split(), [re.sub('<[^>]+>', ' ', x['v']).split() for x in t['faux']])

rappel = """<p><b>Exposant négatif</b> : pour <i>a</i> ≠ 0 et <i>n</i> entier positif, <i>a</i><sup>−<i>n</i></sup> = """ + fr2('1', '<i>a</i><sup><i>n</i></sup>') + """.</p>
<p>Exemple : 2<sup>−3</sup> = """ + fr2('1', '2<sup>3</sup>') + ' = ' + fr2('1', '2 × 2 × 2') + ' = ' + fr2('1', '8') + """.</p>
<p>⚠️ Un exposant négatif ne donne <b>pas</b> un résultat négatif : 2<sup>−3</sup> ≠ −8. Il indique un <b>inverse</b>.</p>
<p>Signe : (−<i>a</i>)<sup>pair</sup> &gt; 0 et (−<i>a</i>)<sup>impair</sup> &lt; 0.</p>
<p>Pour simplifier une fraction, on <b>entoure en rouge</b> les facteurs communs : """ + fr2('4', '8') + ' = ' + entoure_frac([2, 2], [2, 2, 2])[0] + ' = ' + fr2('1', '2') + '.</p>'

palette = pal([('fond', '#f5f5f5'), ('noir', '#1a1a18'), ('gris', '#b4b4b4'), ('marron', '#7a4520'), ('vert', '#2d8a3e')])
data = {'nom': 'un koala', 'palette': palette, 'GRID': GRID, 'tuiles': tuiles, 'rappel': rappel,
        'mots': {'case': 'case', 'verbe': 'Peins'}}
skin = skin_css(
    {'bg': '#eef2f1', 'card': '#ffffff', 'card2': '#eaf0ee', 'ink': '#20302c', 'ink2': '#5e706b', 'line': '#d2ddd9',
     'acc': '#0b7285', 'acc-ink': '#fff', 'ok': '#2b8a3e', 'ok-bg': '#e7f6ea', 'ko': '#c92a2a', 'ko-bg': '#fdecec',
     'frame': '#d9cdb8', 'frame-line': '#b5a588', 'font': "'Figtree',sans-serif", 'font-t': "'Gochi Hand','Figtree',cursive", 'gap-px': '3px'},
    {'bg': '#121a19', 'card': '#1a2422', 'card2': '#222e2c', 'ink': '#e5efec', 'ink2': '#a3b7b2', 'line': '#33433f',
     'acc': '#66d9e8', 'acc-ink': '#062a30', 'ok': '#69db7c', 'ok-bg': '#173022', 'ko': '#ff8787', 'ko-bg': '#3b1f1f',
     'frame': '#4a4234', 'frame-line': '#2f2a20'},
    # habillage « galets peints » : bac de sable, pixels = galets ronds et irréguliers peints à la main
    "body{background-image:radial-gradient(ellipse 60px 40px at 10% 15%,rgba(11,114,133,.08),transparent),radial-gradient(ellipse 80px 50px at 85% 75%,rgba(122,69,32,.08),transparent)}"
    ".pxb-wrap{border-radius:24px;padding:14px;background:radial-gradient(circle at 20% 20%,rgba(255,255,255,.35),transparent 50%),var(--frame);box-shadow:0 10px 24px rgba(0,0,0,.16),inset 0 0 0 3px var(--frame-line)}"
    ".pxb{gap:6px}"
    ".px-galet .pxc{border-radius:46% 54% 50% 50% / 55% 48% 52% 45%;box-shadow:inset -2px -3px 3px rgba(0,0,0,.25),inset 2px 2px 2px rgba(255,255,255,.3),0 2px 2px rgba(0,0,0,.2)}"
    ".px-galet .pxt>.pxc:nth-child(odd){border-radius:52% 48% 45% 55% / 48% 55% 45% 52%}"
    ".px-galet .pxc::after{content:'';position:absolute;left:24%;top:18%;width:34%;height:20%;border-radius:50%;background:rgba(255,255,255,.28);pointer-events:none}"
    ".px-galet .pxt .num{color:rgba(0,0,0,.6)}"
    ".px-head h1{color:var(--acc);font-size:clamp(1.8rem,5.4vw,2.7rem)}")
build(FN, fonts='family=Gochi+Hand&family=Figtree:wght@400;600;700;800', skin=skin, body_cls='px-galet',
      kick='Galets peints · 3e · Puissances négatives',
      h1='La plage aux galets',
      sub='Calcule chaque puissance, repère le motif de ton résultat et peins les galets un à un. Quel animal apparaît sur la plage ?',
      data=data)
finish(FN)
print('ok', FN)
