from lib5 import *

FN = '4eme_ch10_exerciseur2.html'
src = orig_src(FN)
GRID = orig_grid(src)
devs = re.findall(r'\{dev:"([^"]*)"\}', src)
assert len(devs) == 25

def parse(s):
    """'2x² + 10x' -> polynôme {degré: coef}"""
    P = {}
    for c, x, e in re.findall(r'(\d*)(x?)(²?)', s.replace(' ', '')):
        if not c and not x: continue
        d = 2 if e else (1 if x else 0)
        P[d] = P.get(d, 0) + (int(c) if c else 1)
    return P

def expand(k, m, c):
    """k·x^m·(x + c) -> polynôme"""
    P = {}
    for d, v in ((m + 1, k), (m, k * c)):
        if v: P[d] = P.get(d, 0) + v
    return P

def poly_html(P):
    out = []
    for d in sorted(P, reverse=True):
        v = P[d]; a = abs(v)
        t = ('' if (a == 1 and d) else str(a)) + ('<i>x</i>' if d else '') + ('²' if d == 2 else '')
        out.append(t if not out else (('+ ' if v > 0 else MINUS + ' ') + t))
        if v < 0 and len(out) == 1: out[0] = MINUS + t
    return '<span class="m">' + ' '.join(out) + '</span>'

def fact_html(k, m, c, red=False):
    K = ('' if (k == 1 and m) else str(k)) + ('<i>x</i>' if m else '')
    if red: K = '<b class="fc">' + K + '</b>'
    return '<span class="m">' + K + '(<i>x</i> ' + ('+ ' if c > 0 else MINUS + ' ') + str(abs(c)) + ')</span>'

tuiles = []
for s in devs:
    P = parse(s)
    if 2 in P:                      # a x² + b x = a x (x + b/a)
        a, b = P[2], P[1]; k, m = a, 1
    else:                           # a x + b = a (x + b/a)
        a, b = P[1], P[0]; k, m = a, 0
    assert b % a == 0; c = b // a
    assert expand(k, m, c) == P, s          # bon résultat vérifié en redéveloppant
    Kt = ('' if (k == 1 and m) else str(k)) + ('<i>x</i>' if m else '')
    cands = []
    if m == 0:
        cands.append(((k, 0, b), "Tu as mis %d en facteur mais tu n'as pas divisé le 2e terme par %d : %d = %d × <b>%d</b>." % (k, k, b, k, c)))
        cands.append(((k, 1, c), "Le facteur commun ne contient pas <i>x</i> : le terme %d n'a pas de <i>x</i>. Seul %d est commun aux deux termes." % (b, k)))
    elif k > 1:
        cands.append(((k, 1, b), "Tu as mis %s en facteur mais tu n'as pas divisé le 2e terme : %d<i>x</i> = %s × <b>%d</b>." % (Kt, b, Kt, c)))
        cands.append(((k, 0, c), "Tu as oublié <i>x</i> dans le facteur commun : les deux termes contiennent <i>x</i>, le facteur commun est %s." % Kt))
    else:
        cands.append(((b, 1, 1), "%d<i>x</i> n'est pas un facteur commun : <i>x</i>² = <i>x</i> × <i>x</i> ne contient pas %d. Le seul facteur commun est <i>x</i>." % (b, b)))
        cands.append(((1, 1, -c), "Erreur de signe : le 2e terme %d<i>x</i> est positif, donc on écrit <b>+</b> %d dans la parenthèse." % (b, c)))
    faux = []
    for (kk, mm, cc), why in cands:
        E = expand(kk, mm, cc)
        assert E != P                         # la mauvaise réponse n'est PAS égale à l'expression
        why += ' Vérifie en redéveloppant : %s = %s, pas %s.' % (fact_html(kk, mm, cc), poly_html(E), poly_html(P))
        faux.append({'v': fact_html(kk, mm, cc), 'pourquoi': why})
    assert expand(*[int(x) for x in (0, 0, 0)]) is not None
    deco = ('<b class="fc">%s</b> × <i>x</i> + <b class="fc">%s</b> × %d' % (Kt, Kt, c))
    L = [('Je décompose', poly_html(P) + ' = ' + deco),
         ('Facteur commun', '<b class="fc">%s</b>' % Kt),
         ('Je factorise', '= <b>' + fact_html(k, m, c, True) + '</b>'),
         ('Vérif', fact_html(k, m, c) + ' = ' + poly_html(expand(k, m, c)) + ' ✓')]
    q = 'Factorise :<span class="expr">' + poly_html(P) + '</span>'
    tuiles.append({'q': q, 'ok': fact_html(k, m, c), 'faux': faux, 'corr': corr_lines(L)})
check_tiles(FN, tuiles)
for i, t in enumerate(tuiles): print(i + 1, re.sub('<[^>]+>', '', t['q'])[11:], '→', re.sub('<[^>]+>', '', t['ok']), [re.sub('<[^>]+>', '', f['v']) for f in t['faux']])

rappel = """<p><b>Factoriser</b>, c'est transformer une somme en <b>produit</b> (l'inverse de développer).</p>
<p><b class="fc">k</b><i>a</i> + <b class="fc">k</b><i>b</i> = <b class="fc">k</b>(<i>a</i> + <i>b</i>) : <b class="fc">k</b> est le <b>facteur commun</b>.</p>
<p>On cherche le plus grand nombre qui divise tous les coefficients, et la partie littérale présente dans tous les termes.</p>
<p>Exemple : 7<i>x</i>² + 14<i>x</i> = <b class="fc">7<i>x</i></b> × <i>x</i> + <b class="fc">7<i>x</i></b> × 2 = 7<i>x</i>(<i>x</i> + 2).<br>
Vérif : 7<i>x</i>(<i>x</i> + 2) = 7<i>x</i>² + 14<i>x</i> ✓ — on vérifie toujours en redéveloppant.</p>"""

palette = pal([('fond', '#f0f0ec'), ('noir', '#1a1a18'), ('vert foncé', '#3a7a42'), ('vert clair', '#8dc84a')])
data = {'nom': 'un Creeper', 'palette': palette, 'GRID': GRID, 'tuiles': tuiles, 'rappel': rappel,
        'mots': {'case': 'jardinière', 'verbe': 'Plante'}}
skin = skin_css(
    {'bg': '#f1f4ea', 'card': '#ffffff', 'card2': '#eef3e4', 'ink': '#1f2a1c', 'ink2': '#5b6b55', 'line': '#d5e0c8',
     'acc': '#2f7d32', 'acc-ink': '#fff', 'ok': '#1f7a3a', 'ok-bg': '#e5f4e8', 'ko': '#c92a2a', 'ko-bg': '#fdecec',
     'frame': '#8a6a4a', 'frame-line': '#5e452d', 'font': "'Mulish',sans-serif", 'font-t': "'Amatic SC','Mulish',sans-serif", 'gap-px': '1px',
     'fc': '#c92a2a'},
    {'bg': '#121811', 'card': '#1a2218', 'card2': '#222c20', 'ink': '#e7f0e1', 'ink2': '#a7b8a0', 'line': '#33422f',
     'acc': '#8ce99a', 'acc-ink': '#0d2410', 'ok': '#69db7c', 'ok-bg': '#173022', 'ko': '#ff8787', 'ko-bg': '#3b1f1f',
     'frame': '#4a3826', 'frame-line': '#2e2216', 'fc': '#ff8787'},
    # habillage « mur végétal » : jardinière en bois, pixels = touffes de mousse et de feuillage
    "body{background-image:radial-gradient(ellipse at 0% 0%,rgba(47,125,50,.12),transparent 40%),radial-gradient(ellipse at 100% 100%,rgba(138,106,74,.14),transparent 45%)}"
    ".pxb-wrap{border-radius:8px;padding:16px;background:repeating-linear-gradient(90deg,var(--frame) 0 22px,var(--frame-line) 22px 24px);box-shadow:0 12px 28px rgba(0,0,0,.22),inset 0 0 0 3px var(--frame-line)}"
    ".px-mousse .pxc{border-radius:30%;box-shadow:inset 0 -3px 4px rgba(0,0,0,.22),inset 0 2px 2px rgba(255,255,255,.25)}"
    ".px-mousse .pxc::after{content:'';position:absolute;inset:0;border-radius:30%;pointer-events:none;background:radial-gradient(circle at 30% 30%,rgba(255,255,255,.22) 0 12%,transparent 13%),radial-gradient(circle at 68% 42%,rgba(0,0,0,.14) 0 10%,transparent 11%),radial-gradient(circle at 45% 72%,rgba(255,255,255,.16) 0 9%,transparent 10%)}"
    ".px-mousse .pxc[data-c='0']::after{opacity:.4}"
    ".px-mousse .pxt .num{color:rgba(255,255,255,.85);text-shadow:0 0 2px #000}"
    ".px-head h1{font-size:clamp(2rem,6vw,3rem);color:var(--acc)}.fc{color:var(--fc)}")
build(FN, fonts='family=Amatic+SC:wght@700&family=Mulish:wght@400;600;700;800', skin=skin, body_cls='px-mousse',
      kick='Jardinerie · 4e · Factorisation',
      h1='Le mur végétal',
      sub='Factorise chaque expression, repère le motif de ta réponse et plante chaque touffe de mousse une par une. Quelle silhouette pousse sur le mur ?',
      data=data)
finish(FN)
print('ok', FN)
