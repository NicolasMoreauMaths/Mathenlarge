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
        'mots': {'case': 'case', 'verbe': 'Colorie'}}
skin = skin_css(
    {'bg': '#e9ecf2', 'card': '#ffffff', 'card2': '#eef1f7', 'ink': '#1b1f2a', 'ink2': '#5a6275', 'line': '#cfd5e2',
     'acc': '#3b5bdb', 'acc-ink': '#fff', 'ok': '#2b8a3e', 'ok-bg': '#e7f5ea', 'ko': '#d6336c', 'ko-bg': '#fdeaf1',
     'frame': '#2a2f3d', 'frame-line': '#11141c', 'font': "'Chakra Petch',sans-serif", 'font-t': "'Press Start 2P','Chakra Petch',monospace", 'gap-px': '0px',
     'fc': '#c92a2a'},
    {'bg': '#0e1018', 'card': '#171a26', 'card2': '#1f2333', 'ink': '#e8ebf5', 'ink2': '#9aa3bb', 'line': '#2d3347',
     'acc': '#7c9cff', 'acc-ink': '#0b1030', 'ok': '#69db7c', 'ok-bg': '#173022', 'ko': '#ff7aa8', 'ko-bg': '#3a1828',
     'frame': '#05060a', 'frame-line': '#000', 'fc': '#ff8787'},
    # habillage « jeu vidéo rétro » : console à écran cathodique, pixels biseautés, lignes de balayage
    "body{background-image:linear-gradient(rgba(59,91,219,.06) 1px,transparent 1px),linear-gradient(90deg,rgba(59,91,219,.06) 1px,transparent 1px);background-size:24px 24px}"
    ".px-head h1{font-size:clamp(1.05rem,3.6vw,1.6rem);line-height:1.5;text-shadow:3px 3px 0 color-mix(in srgb,var(--acc) 35%,transparent)}"
    ".pxb-wrap{position:relative;border-radius:22px;padding:18px;background:linear-gradient(160deg,#3a4052,#1d2130);box-shadow:0 14px 30px rgba(0,0,0,.3),inset 0 0 0 3px #4c5468}"
    ".pxb-wrap::after{content:'';position:absolute;inset:18px;border-radius:6px;pointer-events:none;background:repeating-linear-gradient(0deg,rgba(0,0,0,.10) 0 1px,transparent 1px 3px);box-shadow:inset 0 0 30px rgba(0,0,0,.35)}"
    ".px-retro .pxc{box-shadow:inset 2px 2px 0 rgba(255,255,255,.28),inset -2px -2px 0 rgba(0,0,0,.28)}"
    ".px-retro .pxt .num{color:rgba(255,255,255,.75);text-shadow:0 0 2px #000}"
    ".pxbtn,.pxcard,.pxa,.tool,.pxnav{border-radius:4px}.pxbtn.main{box-shadow:0 4px 0 color-mix(in srgb,var(--acc) 60%,#000)}"
    ".pxa{box-shadow:6px 6px 0 var(--line)}.fc{color:var(--fc)}")
build(FN, fonts='family=Press+Start+2P&family=Chakra+Petch:wght@400;600;700', skin=skin, body_cls='px-retro',
      kick='Salle d\u2019arcade · 4e · Factorisation',
      h1='Niveau 2 : Factorisation',
      sub='Factorise chaque expression, repère le motif de ta réponse et colorie la case pixel par pixel. Quel personnage se cache dans la console ?',
      data=data)
finish(FN)
print('ok', FN)
