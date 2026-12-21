from common import *

FN = '3eme_ch9_exerciseur2.html'
src = open(os.path.join(C3, 'orig', FN), encoding='utf8').read()
blk = src[src.index('const P = ['):]
P = re.findall(r'\{ q:"(.*?)", h:"(.*?)", ans:"(-?\d+)" \}', blk)
assert len(P) == 25

def parse(fx):
    """'4x' '6' '-x + 4' '7x - 2' -> (a, b)"""
    s = fx.replace(' ', '')
    mt = re.fullmatch(r'([+-]?\d*)x([+-]\d+)?', s)
    if mt:
        c = mt.group(1); a = -1 if c == '-' else 1 if c in ('', '+') else int(c)
        return a, int(mt.group(2) or 0)
    return 0, int(s)

def tex(s):  # \(f\) -> f en italique ; \[ ... \] -> bloc
    s = re.sub(r'\\\[(.*?)\\\]', lambda m_: '<span class="expr">' + fx_html(m_.group(1)) + '</span>', s)
    s = re.sub(r'\\\((.*?)\\\)', lambda m_: fx_html(m_.group(1)), s)
    return s
def fx_html(s):
    s = s.replace('{?}', '?').replace('\\', '')
    out = re.sub(r'([a-hx])', r'<i>\1</i>', s)
    out = out.replace('-', MINUS)
    return '<span class="m">' + out + '</span>'

tuiles = []
for i, (q, h, ans) in enumerate(P):
    q = q.replace("\\\\", "\\"); h = h.replace("\\\\", "\\")
    name, fx = re.search(r'\\\[(\w)\(x\) = (.*?)\\\]', q).groups()
    a, b = parse(fx)
    asks_a = 'coefficient directeur' in q
    good = a if asks_a else b
    assert good == int(ans), (i, a, b, ans)
    F_ = '<i>%s</i>(<i>x</i>)' % name
    kind = 'constante' if a == 0 else 'linéaire' if b == 0 else 'affine'
    cand = []
    if asks_a:
        if a == 0:
            cand += [(b, "%s est le nombre seul : c'est l'ordonnée à l'origine <i>b</i>. Il n'y a pas de <i>x</i>, donc le coefficient directeur est <i>a</i> = 0." % nb(b)),
                     (1, "Quand il n'y a pas de <i>x</i>, le coefficient n'est pas 1 : %s = 0<i>x</i> + %s, donc <i>a</i> = 0." % (F_, nb(b)))]
        else:
            if b != 0 and b != a: cand.append((b, "%s est le nombre ajouté : c'est l'ordonnée à l'origine <i>b</i>. Le coefficient directeur est le nombre qui <b>multiplie</b> <i>x</i>." % nb(b)))
            cand.append((-a, "Attention au signe : le coefficient directeur est %s (avec son signe)." % nb(a)))
            if abs(a) == 1: cand.append((0, "<i>x</i> seul, c'est 1 × <i>x</i> : le coefficient n'est pas 0."))
    else:
        if b == 0:
            cand += [(a, "%s est le nombre qui multiplie <i>x</i> : c'est le coefficient directeur <i>a</i>. Ici rien n'est ajouté, donc <i>b</i> = 0." % nb(a)),
                     (1, "Il n'y a aucun nombre ajouté : %s est linéaire, donc <i>b</i> = 0 (et non 1)." % F_)]
        else:
            if a != b: cand.append((a, "%s est le nombre qui multiplie <i>x</i> : c'est le coefficient directeur <i>a</i>. L'ordonnée à l'origine est le nombre <b>ajouté</b>." % nb(a)))
            cand.append((-b, "Attention au signe : l'ordonnée à l'origine est %s (avec son signe)." % nb(b)))
    faux = []; seen = {good}
    for v, w in cand:
        if v in seen: continue
        seen.add(v); faux.append({'v': nb(v), 'pourquoi': w})
        if len(faux) == 2: break
    assert len(faux) == 2, (i, fx)
    bs = '+ ' + nb(b) if b > 0 else ('− ' + nb(-b) if b < 0 else '+ 0')
    L = [('Forme', F_ + ' = <i>a</i><i>x</i> + <i>b</i>'),
         ('Ici', F_ + ' = ' + nb(a) + ' × <i>x</i> ' + bs + (' (fonction %s)' % kind if kind != 'affine' else '')),
         ('Donc', '<i>a</i> = %s (nombre qui multiplie <i>x</i>) et <i>b</i> = %s (nombre ajouté)' % (nb(a), nb(b))),
         ('Réponse', ('coefficient directeur <b><i>a</i> = %s</b>' % nb(a)) if asks_a else ('ordonnée à l\'origine <b><i>b</i> = %s</b>' % nb(b)))]
    qq = tex(q) + '<span class="hint">💡 ' + tex(h) + '</span>'
    tuiles.append({'q': qq, 'ok': nb(good), 'faux': faux, 'corr': corr_lines(L)})
check_tiles(FN, tuiles)
for i, t in enumerate(tuiles): print(i + 1, re.sub('<[^>]+>', '', P[i][0])[:60], t['ok'], [f['v'] for f in t['faux']])

d, pal = load_redessin(FN)
rappel = """<p>Pour une fonction affine <i>f</i>(<i>x</i>) = <i>a</i><i>x</i> + <i>b</i> :</p>
<ul><li><i>a</i> est le <b>coefficient directeur</b> : le nombre qui <b>multiplie</b> <i>x</i> ;</li>
<li><i>b</i> est l'<b>ordonnée à l'origine</b> : le nombre <b>ajouté</b> à <i>a</i><i>x</i> (c'est <i>f</i>(0)).</li></ul>
<p>Fonction <b>linéaire</b> <i>f</i>(<i>x</i>) = <i>a</i><i>x</i> : <i>b</i> = 0. Fonction <b>constante</b> <i>f</i>(<i>x</i>) = <i>b</i> : <i>a</i> = 0.</p>
<p>⚠️ On garde les signes : <i>f</i>(<i>x</i>) = −<i>x</i> + 4 donne <i>a</i> = −1 et <i>b</i> = 4 ; <i>g</i>(<i>x</i>) = 7<i>x</i> − 2 donne <i>b</i> = −2.</p>"""
data = {'nom': 'un perroquet ara sur sa branche', 'palette': pal, 'GRID': d['GRID'], 'tuiles': tuiles, 'rappel': rappel,
        'mots': {'case': 'case', 'verbe': 'Colle'}}
skin = skin_css(
    {'bg': '#f5efe4', 'card': '#fffdf8', 'card2': '#f6eee2', 'ink': '#2a2420', 'ink2': '#6b6056', 'line': '#e6dac8',
     'acc': '#d9480f', 'acc-ink': '#fff', 'ok': '#2b8a3e', 'ok-bg': '#e8f6ec', 'ko': '#c92a2a', 'ko-bg': '#fdecec',
     'frame': '#e2d6c3', 'frame-line': '#cbbba2', 'font': "'Nunito',sans-serif", 'font-t': "'Zen Maru Gothic',sans-serif", 'gap-px': '1px'},
    {'bg': '#1a1714', 'card': '#25211d', 'card2': '#2f2924', 'ink': '#f3ece3', 'ink2': '#c4b8aa', 'line': '#463d35',
     'acc': '#ff922b', 'acc-ink': '#2a1300', 'ok': '#69db7c', 'ok-bg': '#1d3324', 'ko': '#ff8787', 'ko-bg': '#3b1f1f',
     'frame': '#cbbba2', 'frame-line': '#9c8c74'},
    "body{background-image:repeating-linear-gradient(-35deg,rgba(217,72,15,.045) 0 18px,transparent 18px 36px)}"
    ".pxb-wrap{border-radius:3px;transform:rotate(-.4deg);box-shadow:6px 8px 0 rgba(217,72,15,.18),0 10px 28px rgba(0,0,0,.14)}"
    ".px-head h1{font-weight:900}")
build(FN, fonts='family=Zen+Maru+Gothic:wght@700;900&family=Nunito:wght@400;600;700;800', skin=skin, body_cls='px-papier',
      kick='Papiers découpés · 3e · Fonctions affines',
      h1='Le collage des fonctions affines',
      sub='Trouve le coefficient directeur ou l\'ordonnée à l\'origine, repère le motif de ton résultat et colle les petits carrés de papier un à un. Quel dessin va apparaître ?',
      data=data)
print('ok', FN)
