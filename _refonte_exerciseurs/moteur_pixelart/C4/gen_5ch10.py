from c4 import *
from math import gcd
FN = '5eme_ch10_exerciseur5.html'
s = old_src(FN)
P = re.findall(r'\{cat:"(.*?)",\s*q:"(.*?)",\s*ans:"(.*?)"\}', s)
assert len(P) == 25
def spf(n): return next(k for k in range(2, n + 1) if n % k == 0)
def R(a, b): return '%d:%d' % (a, b)
def steps(a, b):
    L = []
    while gcd(a, b) > 1:
        p = spf(gcd(a, b)); L.append(('÷ %d' % p, '%s → %s' % (R(a, b), R(a // p, b // p)))); a //= p; b //= p
    L.append(('', '%d et %d n\'ont plus de diviseur commun → on s\'arrête' % (a, b)))
    return L, (a, b)
def simp_tile(a, b, ctx=None):
    L, (x, y) = steps(a, b)
    g = gcd(a, b); cand = []
    if ctx: cand += ctx
    if g != spf(g):
        p = spf(g); cand.append(((a // p, b // p), R(a // p, b // p), "Ce n'est pas fini : %d et %d ont encore un diviseur commun. On continue jusqu'à ce que les termes n'aient plus de diviseur commun." % (a // p, b // p)))
    cand.append(((y, x), R(y, x), "Tu as inversé les termes : l'<b>ordre</b> compte dans un ratio. %s se simplifie en %s." % (R(a, b), R(x, y))))
    wdiv = "Il faut diviser <b>chaque terme</b> par le même nombre : %d ÷ %d = %d <b>et</b> %d ÷ %d = %d." % (a, g, x, b, g, y)
    cand.append(((x, b), R(x, b), wdiv)); cand.append(((a, y), R(a, y), wdiv))
    faux = []
    seen = {(x, y)}
    for v, sh, w in cand:
        if v in seen: continue
        seen.add(v); faux.append({'v': sh, 'pourquoi': w})
        if len(faux) == 2: break
    assert len(faux) == 2, (a, b)
    return R(x, y), faux, corr_lines(L) + '<div style="margin-top:4px"><b>%s = %s</b></div>' % (R(a, b), R(x, y))
tuiles = []
for cat, q, ans in P:
    q = q.replace('\\\\(', '').replace('\\\\)', '')
    m1 = re.fullmatch(r'Simplifie le ratio (\d+):(\d+)\.', q)
    m2 = re.fullmatch(r'Les ratios (\d+):(\d+) et (\d+):(\d+) sont-ils proportionnels \?', q)
    if m1:
        a, b = map(int, m1.groups()); ok, faux, corr = simp_tile(a, b)
        qh = 'Simplifie le ratio :<span class="expr">%s</span>' % R(a, b)
    elif m2:
        r1, r2, n1, n2 = map(int, m2.groups())
        q1, q2 = F(n1, r1), F(n2, r2); yes = q1 == q2
        assert ('Oui' if yes else 'Non') == ans
        def d2(x):
            return nb(x) if (x * 100).denominator == 1 else '≈ ' + ('%.2f' % float(x)).replace('.', ',')
        tab = '<table class="ptab"><tr><td>Ratio</td><td>%d</td><td>%d</td></tr><tr><td>Nombres</td><td>%d</td><td>%d</td></tr></table>' % (r1, r2, n1, n2)
        corr = tab + lines(('Quotients', '%d ÷ %d = %s &nbsp;et&nbsp; %d ÷ %d = %s' % (n1, r1, d2(q1), n2, r2, d2(q2))),
                           ('Conclusion', ('quotients égaux → <b>oui</b>, %d et %d sont dans le ratio %s' if yes else 'quotients différents → <b>non</b>, %d et %d ne sont pas dans le ratio %s') % (n1, n2, R(r1, r2))))
        qh = 'Les nombres <b>%d</b> et <b>%d</b> sont-ils dans le ratio <b>%s</b> ?' % (n1, n2, R(r1, r2))
        dif = (n1 - r1 == n2 - r2)
        if yes:
            ok = 'Oui'
            faux = [{'v': 'Non', 'pourquoi': "Compare les <b>quotients</b> : %d ÷ %d = %s et %d ÷ %d = %s. Ils sont égaux." % (n1, r1, d2(q1), n2, r2, d2(q2))},
                    {'v': 'Impossible à savoir', 'pourquoi': "On peut le savoir : on dresse le tableau (ratio / nombres) et on compare les quotients."}]
        else:
            ok = 'Non'
            faux = [{'v': 'Oui', 'pourquoi': "Les nombres ont l'air « proches », mais il faut calculer les <b>quotients</b> : %s et %s sont différents." % (d2(q1), d2(q2))},
                    {'v': 'Impossible à savoir', 'pourquoi': "On peut le savoir : on dresse le tableau (ratio / nombres) et on compare les quotients."}]
    else:
        nums = list(map(int, re.findall(r'\d+', q)))
        qh = q
        if 'billes' in q:   # 5 rouges, 20 bleues ; rouges:bleues
            a, b = 5, 20; ctx = [((1, 5), '1:5', "Le ratio demandé compare les rouges et les <b>bleues</b> (5:20), pas les rouges et le total (5:25).")]
        elif 'sucre' in q:
            a, b = 3, 12; ctx = [((1, 5), '1:5', "Le ratio compare sucre et farine (3:12), pas sucre et total (3:15).")]
        elif 'sirop pour 8' in q:
            a, b = 2, 8; ctx = [((1, 5), '1:5', "Le ratio compare sirop et eau (2:8), pas sirop et total (2:10).")]
        elif 'téléphone' in q:
            a, b = 15, 30; ctx = [((1, 1), '1:1', "Le ratio demandé est avec téléphone : <b>total</b> (15:30), pas avec : sans (15:15).")]
        elif 'aiment les maths' in q:
            a, b = 18, 30; ctx = [((3, 2), '3:2', "Le ratio demandé est fans : <b>total</b> (18:30), pas fans : non-fans (18:12).")]
        elif 'pommes' in q:
            a, b = 15, 24; ctx = [((5, 3), '5:3', "Le ratio demandé est pommes : <b>total</b> (15:24), pas pommes : autres fruits (15:9).")]
        elif '16 cl' in q:
            a, b = 16, 24; ctx = [((2, 5), '2:5', "Le ratio compare sirop et eau (16:24), pas sirop et total (16:40).")]
        else: raise Exception(q)
        ok, faux, corr = simp_tile(a, b, ctx)
        corr = lines(('Ratio', R(a, b))) + corr
    assert ok == ans, (q, ok, ans)
    tuiles.append({'q': qh, 'ok': ok, 'faux': faux, 'corr': corr})
# vérif des « mauvais ratios » de contexte : différents (en valeur) du bon
for t in tuiles:
    if ':' in t['ok']:
        a, b = map(int, t['ok'].split(':'))
        for w in t['faux']:
            c, d = map(int, w['v'].split(':'))
            assert F(a, b) != F(c, d) or (c, d) != (a, b) and gcd(c, d) > 1, (t['ok'], w['v'])
finish(FN, tuiles)
G = old_grid(FN); C = old_colors(FN)
pal = [{'nom': n_, 'hex': h} for n_, h in zip(['fond', 'rouge', 'noir', 'peau', 'marron', 'bleu'], C)]
REMAP = [[1, 0, 4, 5, 2, 3], [4, 5, 3, 2, 0, 1]]   # remplacements de l'ancien fichier
check_pats(G, 6, REMAP)
rappel = """<p><b>Ratios</b> (leçon « Proportionnalité », partie Ratios) :</p>
<p><b>Simplifier</b> : on divise <b>chaque terme</b> par un même nombre, progressivement, jusqu'à ce que les termes n'aient plus de diviseur commun.<br>
÷ 2 : 20:12 → 10:6 &nbsp; ÷ 2 : 10:6 → 5:3.</p>
<p><b>Vérifier si des nombres sont dans un ratio</b> : tableau (ratio / nombres), on calcule les quotients nombre ÷ terme du ratio. Égaux → oui ; différents → non.</p>
<table class="ptab"><tr><td>Ratio</td><td>2</td><td>3</td></tr><tr><td>Nombres</td><td>6</td><td>9</td></tr></table>
<p style="text-align:center">6 ÷ 2 = 3 et 9 ÷ 3 = 3 → oui.</p>
<p>⚠️ L'ordre des termes compte : « rouges:bleues » n'est pas « bleues:rouges ».</p>"""
data = {'nom': 'Mario', 'palette': pal, 'GRID': G, 'remap': REMAP, 'tuiles': tuiles, 'rappel': rappel,
        'mots': {'case': 'case', 'verbe': 'Bombe'}}
skin = skin_css(
    {'bg': '#e7e5e1', 'card': '#ffffff', 'card2': '#f0eeea', 'ink': '#1f1f22', 'ink2': '#5d5d63', 'line': '#d6d3cd',
     'acc': '#e0368a', 'acc-ink': '#fff', 'ok': '#2b8a3e', 'ok-bg': '#e6f5ea', 'ko': '#c92a2a', 'ko-bg': '#fdecec',
     'frame': '#b9b6b0', 'frame-line': '#8e8b85', 'font': "'Rubik',sans-serif", 'font-t': "'Permanent Marker',cursive"},
    {'bg': '#141416', 'card': '#1e1e22', 'card2': '#28282d', 'ink': '#efefef', 'ink2': '#b3b3ba', 'line': '#3a3a42',
     'acc': '#ff7ab8', 'acc-ink': '#2a0616', 'ok': '#69db7c', 'ok-bg': '#183022', 'ko': '#ff8787', 'ko-bg': '#3a1f22',
     'frame': '#9d9a94', 'frame-line': '#6c6a65'},
    # fresque au pochoir sur béton : bord adouci de la bombe de peinture
    ".px-bombe .pxc{box-shadow:none;border-radius:2px}"
    ".px-bombe .pxc::after{content:'';position:absolute;inset:-1px;border-radius:3px;box-shadow:inset 0 0 3px 1px rgba(255,255,255,.18),inset 0 0 0 .5px rgba(0,0,0,.12);"
    "background:radial-gradient(rgba(0,0,0,.10) .6px,transparent .9px) 0 0/3px 3px;pointer-events:none}"
    ".pxb-wrap{border-radius:4px;padding:16px;background:linear-gradient(160deg,#c9c6c0,#a9a6a0);"
    "box-shadow:0 10px 26px rgba(0,0,0,.2),inset 0 0 0 2px rgba(0,0,0,.08)}"
    ".pxb{background:#d8d5cf;padding:4px;border-radius:2px;box-shadow:inset 0 0 18px rgba(0,0,0,.12)}"
    "body{background-image:radial-gradient(rgba(0,0,0,.05) 1px,transparent 1.5px),radial-gradient(rgba(224,54,138,.06) 2px,transparent 2.5px);background-size:6px 6px,23px 23px}"
    ".px-head h1{color:var(--acc);font-weight:400;transform:rotate(-1.5deg);text-shadow:2px 2px 0 rgba(0,0,0,.15)}")
build(FN, fonts='family=Permanent+Marker&family=Rubik:wght@400;600;700;800', skin=skin, body_cls='px-bombe',
      kick='Fresque au pochoir · 5e · Ratios',
      h1='La fresque des ratios',
      sub='Résous la question de chaque case, repère le motif de ta réponse, puis bombe la case toi-même. Quel personnage va apparaître sur le mur ?',
      data=data)
print('ok', FN)
