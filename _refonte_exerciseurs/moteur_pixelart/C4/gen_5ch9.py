from c4 import *
FN = '5eme_ch9_exerciseur5.html'
s = old_src(FN)
P = re.findall(r"\{type:'(\w+)', expr:'(.*?)',\s*res:(-?\d+)\}", s)
assert len(P) == 25
def parse(e):
    """-> [(op, val, entre_parentheses)] ; op '+' ou '-' (op du 1er terme : '+')"""
    e = e.replace('−', '-').replace(' ', '')
    out = []; i = 0; op = '+'
    if e[0] == '-' : op = '-'; i = 1
    while i < len(e):
        if e[i] == '(':
            j = e.index(')', i); out.append((op, int(e[i+1:j]), True)); i = j + 1
        else:
            m_ = re.match(r'\d+', e[i:]); out.append((op, int(m_.group(0)), False)); i += len(m_.group(0))
        if i < len(e): op = e[i]; i += 1
    return out
def sgn(v): return ('+' if v > 0 else MINUS) + str(abs(v)) if v != 0 else '0'
def rel(v): return nb(v)
def val(terms): return sum(v if op == '+' else -v for op, v, _ in terms)
tuiles = []
for ty, e, res in P:
    res = int(res); T_ = parse(e)
    assert val(T_) == res, e
    # étapes (convention de la leçon)
    L = [('', 'A = ' + e.replace('-', MINUS))]
    has_sub = any(op == '-' and par for op, v, par in T_)
    signed = [v if op == '+' else -v for op, v, _ in T_]
    if has_sub:
        L.append(('− → + opposé', 'A = ' + ' + '.join('(' + sgn(x) + ')' for x in signed)))
    flat = ' '.join((sgn(x) if i else (nb(x))) for i, x in enumerate(signed))
    L.append(('sans parenthèses', 'A = ' + flat))
    pos = [x for x in signed if x > 0]; neg = [x for x in signed if x < 0]
    if pos and neg:
        sp, sn = sum(pos), sum(neg)
        if len(signed) > 2:
            L.append(('regrouper', 'A = ' + ' + '.join(str(x) for x in pos) + ' ' + ' '.join(sgn(x) for x in neg)))
        L.append(('positifs / négatifs', 'A = ' + sgn(sp) + ' ' + sgn(sn) + (' &nbsp;<small>(signes contraires : %s l\'emporte, %d − %d = %d)</small>' % ('le positif' if sp > -sn else 'le négatif', max(sp, -sn), min(sp, -sn), abs(res)) if res else ' &nbsp;<small>(opposés)</small>')))
    else:
        L.append(('même signe', '<small>on ajoute les distances à zéro : %s</small>' % ' + '.join(str(abs(x)) for x in signed)))
    L.append(('résultat', '<b>A = ' + nb(res) + '</b>'))
    corr = corr_lines(L)
    cand = []
    if res != 0:
        if pos and neg:
            w = "Erreur de signe : positifs %s, négatifs %s. C'est %s qui est le plus loin de zéro, donc le résultat est <b>%s</b>." % (sgn(sum(pos)), sgn(sum(neg)), 'le positif' if res > 0 else 'le négatif', 'positif' if res > 0 else 'négatif')
        else:
            w = "Erreur de signe : après transformation, les nombres sont tous %s, donc la somme est <b>%s</b>." % (('positifs', 'positive') if res > 0 else ('négatifs', 'négative'))
        cand.append((-res, nb(-res), w))
    else:
        cand.append((-2 * pos[0], nb(-2 * pos[0]), "(−6) et (+6) sont <b>opposés</b> : leur somme vaut 0. Tu as ajouté les distances à zéro au lieu de faire leur différence."))
    if has_sub:
        w2 = (T_[0][1] if T_[0][0] == '+' else -T_[0][1]) + sum(v for op, v, _ in T_[1:])
        cand.append((w2, nb(w2), "Tu as oublié de transformer la soustraction : <b>soustraire, c'est ajouter l'opposé</b> (−(+6) devient +(−6), −(−3) devient +(+3))."))
    if pos and neg:
        w4 = sum(abs(x) for x in signed)
        if len(signed) == 2:
            w3 = w4 * (1 if res >= 0 else -1)
            cand.append((w3, nb(w3), "Pour deux nombres de <b>signes contraires</b>, on fait la <b>différence</b> des distances à zéro, pas la somme."))
        cand.append((w4, nb(w4), "Tu as ignoré les signes −. Regroupe les positifs d'un côté, les négatifs de l'autre, puis conclus."))
    else:
        w5 = abs(abs(signed[0]) - sum(abs(x) for x in signed[1:]))
        cand.append((w5, nb(w5), "Les deux nombres sont de <b>même signe</b> : on <b>ajoute</b> les distances à zéro (et on garde le signe)."))
    for d_ in (1, -1):
        cand.append((res + d_, nb(res + d_), "Erreur de calcul dans le dernier regroupement."))
    faux = pick2(res, cand)
    q = 'Calcule :<span class="expr">' + e.replace('-', MINUS) + ' = ?</span>'
    tuiles.append({'q': q, 'ok': nb(res), 'faux': faux, 'corr': corr})
finish(FN, tuiles)
G = old_grid(FN); C = old_colors(FN)
pal = [{'nom': n, 'hex': h} for n, h in zip(['blanc', 'noir', 'orange'], C)]
check_pats(G, 3)
rappel = """<p><b>Additionner et soustraire des relatifs</b> (leçon « Nombres relatifs ») :</p>
<ul><li>On transforme les soustractions en additions : <b>soustraire, c'est ajouter l'opposé</b> : (+5) − (−8) = (+5) + (+8).</li>
<li>On enlève les signes + et les parenthèses.</li>
<li>On <b>regroupe les positifs ensemble et les négatifs ensemble</b>, puis on conclut.</li></ul>
<p><b>Deux nombres de même signe</b> : on garde le signe et on ajoute les distances à zéro : (−5) + (−6) = −11.</p>
<p><b>Signes contraires</b> : signe du nombre le plus loin de zéro, et différence des distances à zéro : (+8) + (−9) = −1.</p>"""
data = {'nom': 'une oie', 'palette': pal, 'GRID': G, 'tuiles': tuiles, 'rappel': rappel,
        'mots': {'case': 'vitre', 'verbe': 'Peins'}}
skin = skin_css(
    {'bg': '#e9eef2', 'card': '#ffffff', 'card2': '#eef3f7', 'ink': '#1d2731', 'ink2': '#566573', 'line': '#d3dde6',
     'acc': '#1f5f8b', 'acc-ink': '#fff', 'ok': '#2b8a3e', 'ok-bg': '#e6f5ea', 'ko': '#c92a2a', 'ko-bg': '#fdecec',
     'frame': '#2b2f33', 'frame-line': '#111', 'font': "'Source Sans 3',sans-serif", 'font-t': "'Cinzel Decorative',serif"},
    {'bg': '#10161c', 'card': '#18212a', 'card2': '#202b36', 'ink': '#e8eef4', 'ink2': '#a9b7c4', 'line': '#33424f',
     'acc': '#7cc0f0', 'acc-ink': '#0c1a26', 'ok': '#69db7c', 'ok-bg': '#183022', 'ko': '#ff8787', 'ko-bg': '#3a1f22',
     'frame': '#2b2f33', 'frame-line': '#000'},
    # vitrail : plomb sombre entre les verres, reflet lumineux
    ".px-vitrail{--gap-px:2px}"
    ".px-vitrail .pxt{background:#26292c;padding:1px}"
    ".px-vitrail .pxc{border-radius:2px;box-shadow:inset 0 0 0 1px rgba(0,0,0,.35)}"
    ".px-vitrail .pxc::after{content:'';position:absolute;inset:0;background:linear-gradient(150deg,rgba(255,255,255,.45),rgba(255,255,255,0) 45%,rgba(0,0,0,.12));pointer-events:none}"
    ".px-vitrail .pxt .num{color:rgba(255,255,255,.55)}"
    ".pxb-wrap{border-radius:140px 140px 18px 18px;padding:26px 14px 14px;background:linear-gradient(#3a3f44,#24282c);box-shadow:0 12px 30px rgba(0,0,0,.25),inset 0 0 0 3px #555c63}"
    "body{background-image:radial-gradient(circle at 50% -10%,rgba(31,95,139,.18),transparent 60%)}"
    ".px-head h1{color:var(--acc)}")
build(FN, fonts='family=Cinzel+Decorative:wght@700&family=Source+Sans+3:wght@400;600;700;800', skin=skin, body_cls='px-vitrail',
      kick='Atelier du vitrailliste · 5e · Nombres relatifs',
      h1='Le vitrail des relatifs',
      sub='Calcule chaque somme, repère le motif de ton résultat, puis peins la vitre toi-même. Quel animal va apparaître dans la rosace ?',
      data=data)
print('ok', FN)
