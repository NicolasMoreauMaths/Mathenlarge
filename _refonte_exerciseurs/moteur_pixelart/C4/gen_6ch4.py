from c4 import *
FN = '6eme_ch4_exerciseur2.html'
s = old_src(FN)
P = re.findall(r"\{answer:'(\d+)',\s*expr:'(.*?)'\}", s)
assert len(P) == 25
RED = '<span class="miss">?</span>'
def parse(e):
    e = e.replace('\\\\', '\\').replace('\\color{red}{?}', 'X')
    v = re.findall(r'\\dfrac\{(.*?)\}\{(.*?)\}', e)
    return [x for pair in v for x in pair]  # a b c d
tuiles = []
for ans, e in P:
    a, b, c, d = parse(e)
    pos = [a, b, c, d].index('{X}') if '{X}' in [a, b, c, d] else [a, b, c, d].index('X')
    vals = [None if i == pos else int(x) for i, x in enumerate([a, b, c, d])]
    x = int(ans); full = vals[:]; full[pos] = x
    assert F(full[0], full[1]) == F(full[2], full[3]), (e, x)
    # fraction complète / incomplète
    fi, pi = (0, 2) if pos >= 2 else (2, 0)       # indices de début (num) des 2 fractions
    row = pos - pi                                 # 0 = numérateur manquant, 1 = dénominateur manquant
    known_row = 1 - row
    f_known = full[fi + known_row]; p_known = full[pi + known_row]   # même ligne, connus des 2 côtés
    f_other = full[fi + row]
    if p_known % f_known == 0:
        k = p_known // f_known; op = '×'; assert f_other * k == x
    else:
        k = f_known // p_known; op = '÷'; assert f_known % p_known == 0 and f_other // k == x and f_other % k == 0
    lig = 'dénominateur' if known_row == 1 else 'numérateur'
    lig2 = 'numérateur' if known_row == 1 else 'dénominateur'
    # écriture de la question
    def frq(i):
        n = RED if i == pos else str(full[i]); m_ = RED if i + 1 == pos else str(full[i + 1])
        return '<span class="fr"><span>%s</span><span>%s</span></span>' % (n, m_)
    q = 'Trouve le nombre manquant :<span class="expr">' + frq(0) + ' = ' + frq(2) + '</span>'
    # correction : fraction complète -> fraction cherchée
    top = ('%d %s %d' % (full[fi], op, k), '%d %s %d' % (full[fi + 1], op, k))
    corr = lines(('Repérer', 'au %s : %d %s %d = %d' % (lig, f_known, op, k, p_known)),
                 ('Même chose', 'on fait la <b>même opération</b> au %s' % lig2),
                 ('Calcul', fr(full[fi], full[fi + 1]) + ' = ' + fr(*top) + ' = ' + fr(full[pi], full[pi + 1]))) + \
           '<div style="margin-top:4px"><b>Le nombre manquant est %d.</b></div>' % x
    diff = p_known - f_known
    verb = 'ajouté' if diff > 0 else 'enlevé'
    cand = []
    xa = f_other + diff
    cand.append((xa, str(xa), "Tu as %s %d au %s, puis la même chose au %s. Mais on ne passe pas d'une fraction égale à l'autre en ajoutant ou en enlevant : on <b>multiplie ou divise</b> le numérateur et le dénominateur par le même nombre (ici %s %d)." % (verb, abs(diff), lig, lig2, op, k)))
    if op == '÷':
        xb = f_other * k
        cand.append((xb, str(xb), "Tu as multiplié par %d alors qu'il faut <b>diviser</b> : %d ÷ %d = %d, donc on divise aussi %d par %d." % (k, f_known, k, p_known, f_other, k)))
    else:
        if f_other % k == 0:
            xb = f_other // k
            cand.append((xb, str(xb), "Tu as divisé par %d alors qu'il faut <b>multiplier</b> : %d × %d = %d, donc on multiplie aussi %d par %d." % (k, f_known, k, p_known, f_other, k)))
        xc = f_other + k
        cand.append((xc, str(xc), "Tu as ajouté %d au lieu de <b>multiplier par %d</b> : %d %s %d = %d." % (k, k, f_other, op, k, x)))
    xd = p_known * k if op == '×' else None
    if xd: cand.append((xd, str(xd), "Tu as multiplié le mauvais nombre : c'est %d (l'autre terme de la fraction connue) qu'il faut multiplier par %d." % (f_other, k)))
    for dlt in (1, -1, 2):
        cand.append((x + dlt, str(x + dlt), "Erreur de calcul : %d %s %d = %d." % (f_other, op, k, x)))
    faux = pick2(x, [c_ for c_ in cand if c_[0] > 0])
    tuiles.append({'q': q, 'ok': str(x), 'faux': faux, 'corr': corr})
finish(FN, tuiles)
G = old_grid(FN); C = old_colors(FN)
pal = [{'nom': n, 'hex': h} for n, h in zip(['crème', 'noir', 'chocolat', 'beige', 'bleu'], C)]
check_pats(G, len(pal))
rappel = """<p><b>Égalité de fractions</b> (leçon « Fraction nombre », partie III) :</p>
<p>Si on <b>multiplie</b> ou si on <b>divise</b> le numérateur et le dénominateur d'une fraction par un <b>même nombre non nul</b>, on obtient une fraction égale.</p>
<p style="text-align:center">""" + fr('3', '4') + ' = ' + fr('3 × 2', '4 × 2') + ' = ' + fr(6, 8) + ' &nbsp;&nbsp; ' + fr(8, 12) + ' = ' + fr('8 ÷ 4', '12 ÷ 4') + ' = ' + fr(2, 3) + """</p>
<p>⚠️ Il faut toujours faire <b>la même opération en haut et en bas</b>. On n'ajoute pas et on n'enlève pas !</p>
<p>Méthode : 1) je regarde la ligne où les deux nombres sont connus et je trouve par combien on multiplie (ou divise) ; 2) je fais pareil sur l'autre ligne.</p>"""
data = {'nom': 'un chat siamois', 'palette': pal, 'GRID': G, 'tuiles': tuiles, 'rappel': rappel,
        'mots': {'case': 'maille', 'verbe': 'Tricote'}}
skin = skin_css(
    {'bg': '#f4ece4', 'card': '#fffaf5', 'card2': '#f7ede3', 'ink': '#3a2a22', 'ink2': '#7a6557', 'line': '#e6d5c5',
     'acc': '#a8572e', 'acc-ink': '#fff', 'ok': '#2f8a4a', 'ok-bg': '#e6f4ea', 'ko': '#c2362f', 'ko-bg': '#fbe9e7',
     'frame': '#e9d9c8', 'frame-line': '#cdb29a', 'font': "'Nunito',sans-serif", 'font-t': "'Pacifico',cursive"},
    {'bg': '#211915', 'card': '#2c221d', 'card2': '#372a23', 'ink': '#f4e9df', 'ink2': '#c9b5a5', 'line': '#4d3d33',
     'acc': '#f0a070', 'acc-ink': '#2a160b', 'ok': '#6fd98b', 'ok-bg': '#1c3324', 'ko': '#ff8a80', 'ko-bg': '#3b1f1c',
     'frame': '#dccab6', 'frame-line': '#a88f78'},
    # mailles de tricot : deux « V » en jersey
    ".px-tricot .pxc{box-shadow:none}"
    ".px-tricot .pxc::before,.px-tricot .pxc::after{content:'';position:absolute;top:4%;bottom:4%;width:52%;border-radius:50% 50% 45% 45%/60% 60% 40% 40%;background:inherit;"
    "box-shadow:inset 0 0 0 1px rgba(0,0,0,.18),inset 2px -2px 3px rgba(0,0,0,.18),inset -1px 2px 2px rgba(255,255,255,.25);pointer-events:none}"
    ".px-tricot .pxc::before{left:-1%;transform:skewY(28deg)}.px-tricot .pxc::after{right:-1%;transform:skewY(-28deg)}"
    ".px-tricot .pxc{background:color-mix(in srgb,var(--c) 82%,#000)}"
    ".px-tricot .pxc::before,.px-tricot .pxc::after{background:var(--c)}"
    "body{background-image:repeating-linear-gradient(45deg,rgba(168,87,46,.05) 0 6px,transparent 6px 12px),repeating-linear-gradient(-45deg,rgba(168,87,46,.05) 0 6px,transparent 6px 12px)}"
    ".pxb-wrap{border:4px solid var(--acc);border-radius:22px;box-shadow:0 0 0 6px var(--frame),0 12px 30px rgba(0,0,0,.15)}"
    ".px-head h1{color:var(--acc);font-weight:400}"
    ".miss{display:inline-block;min-width:1.3em;padding:0 4px;border:2px dashed #d9480f;border-radius:6px;color:#d9480f;font-weight:900}"
    ".pxq .expr .fr{font-size:1.25em}")
build(FN, fonts='family=Pacifico&family=Nunito:wght@400;600;700;800', skin=skin, body_cls='px-tricot',
      kick='Atelier tricot · 6e · Égalités de fractions',
      h1='Le pull des fractions égales',
      sub='Trouve le nombre manquant de chaque maille, repère le motif de ton résultat, puis tricote la maille toi-même. Quel animal va apparaître sur le pull ?',
      data=data)
print('ok', FN)
