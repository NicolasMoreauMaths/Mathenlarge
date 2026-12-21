from c4 import *
from functools import reduce
FN = '4eme_ch4_exerciseur6.html'
s = old_src(FN)
P = re.findall(r"\{type:'(\w)', k:\"(.*?)\"\}", s)
assert len(P) == 25
def parse(k):
    k = k.replace('\\\\', '\\')
    op = 'd' if '\\div' in k else 'm'
    parts = re.split(r'\\times|\\div', k)
    return op, [int(x.strip().strip('()')) for x in parts]
def show(nums, op):
    o = ' × ' if op == 'm' else ' ÷ '
    return o.join(('(' + nb(x) + ')') if x < 0 and i > 0 else (('(' + nb(x) + ')') if x < 0 else nb(x)) for i, x in enumerate(nums))
tuiles = []
for ty, k in P:
    op, nums = parse(k)
    if op == 'm': res = reduce(lambda a, b: a * b, nums)
    else:
        assert nums[0] % nums[1] == 0; res = nums[0] // nums[1]
    nm = sum(1 for x in nums if x < 0)
    absv = [abs(x) for x in nums]
    sign_txt = '%d signe%s − → %s → résultat %s' % (nm, 's' if nm > 1 else '', 'pair' if nm % 2 == 0 else 'impair', 'positif' if res > 0 else 'négatif')
    if op == 'm':
        val_txt = ' × '.join(map(str, absv)) + ' = ' + str(abs(res))
    else:
        val_txt = '%d ÷ %d = %d' % (absv[0], absv[1], abs(res))
    corr = lines(('Signe', sign_txt), ('Valeur', val_txt), ('Résultat', '<b>' + show(nums, op) + ' = ' + nb(res) + '</b>'))
    cand = [(-res, nb(-res), "Erreur de signe. On <b>compte les signes −</b> : il y en a %d, c'est un nombre %s, donc le résultat est %s." % (nm, 'pair' if nm % 2 == 0 else 'impair', 'positif' if res > 0 else 'négatif'))]
    if op == 'm' and len(nums) == 2:
        sm = sum(nums)
        cand.append((sm, nb(sm), "Tu as additionné les deux nombres. Ici c'est une <b>multiplication</b> : on trouve le signe en comptant les −, puis on multiplie %s." % val_txt))
    elif op == 'm':
        j = max(range(len(nums)), key=lambda i: abs(nums[i]))
        rest = nums[:j] + nums[j+1:]
        part = reduce(lambda a, b: a * b, rest)
        w = "Tu as oublié un facteur (× %s). Il faut multiplier <b>tous</b> les facteurs : %s." % (("(" + nb(nums[j]) + ")") if nums[j] < 0 else nb(nums[j]), val_txt)
        cand.append((part, nb(part), w)); cand.append((-part, nb(-part), w))
        sm = sum(nums)
        cand.append((sm, nb(sm), "Tu as additionné les nombres. Ici ce sont des <b>multiplications</b> : signe d'abord (on compte les −), puis %s." % val_txt))
    else:
        pr = nums[0] * nums[1]
        cand.append((pr, nb(pr), "Tu as multiplié au lieu de <b>diviser</b> : %s." % val_txt))
    faux = pick2(res, cand)
    q = 'Calcule :<span class="expr">' + show(nums, op) + ' = ?</span>'
    tuiles.append({'q': q, 'ok': nb(res), 'faux': faux, 'corr': corr})
finish(FN, tuiles)
G = old_grid(FN); C = old_colors(FN)
pal = [{'nom': n, 'hex': h} for n, h in zip(['fond', 'rose', 'vert foncé', 'vert clair'], C)]
check_pats(G, 4)
rappel = """<p><b>Signe d'un produit ou d'un quotient</b> (leçon « Nombres relatifs », 4e) :</p>
<ul><li>On <b>compte les signes −</b> : nombre <b>pair</b> (0, 2, 4…) → résultat <b>positif</b> ; nombre <b>impair</b> (1, 3, 5…) → résultat <b>négatif</b>.</li>
<li>Ensuite on multiplie (ou on divise) les nombres <b>sans tenir compte des signes</b>.</li></ul>
<p>Exemples : −4 × (−5) : 2 signes − → pair → +20 &nbsp;·&nbsp; −48 ÷ 6 : 1 signe − → impair → −8<br>
(−4) × (−5) × 2 × (−8) : 3 signes − → négatif ; 4 × 5 × 2 × 8 = 320 → −320.</p>"""
data = {'nom': 'une fleur', 'palette': pal, 'GRID': G, 'tuiles': tuiles, 'rappel': rappel,
        'mots': {'case': 'pièce', 'verbe': 'Découpe'}}
skin = skin_css(
    {'bg': '#eef0e6', 'card': '#fcfdf8', 'card2': '#f0f3e8', 'ink': '#263022', 'ink2': '#5f6b58', 'line': '#d7dccb',
     'acc': '#b83b6b', 'acc-ink': '#fff', 'ok': '#2b8a3e', 'ok-bg': '#e6f5ea', 'ko': '#c92a2a', 'ko-bg': '#fdecec',
     'frame': '#cfd8bf', 'frame-line': '#a9b693', 'font': "'Quicksand',sans-serif", 'font-t': "'Chewy',cursive"},
    {'bg': '#161a14', 'card': '#20261d', 'card2': '#2a3126', 'ink': '#eef2e8', 'ink2': '#b5c0ab', 'line': '#3c4636',
     'acc': '#ff8fbc', 'acc-ink': '#2d0a19', 'ok': '#69db7c', 'ok-bg': '#183022', 'ko': '#ff8787', 'ko-bg': '#3a1f22',
     'frame': '#b9c4a6', 'frame-line': '#7f8c6a'},
    # feutrine : pièces de tissu cousues (point avant en pointillés), grain doux
    ".px-feutrine{--gap-px:2px}"
    ".px-feutrine .pxc{border-radius:4px;box-shadow:inset 0 0 0 1px rgba(0,0,0,.10),0 1px 1px rgba(0,0,0,.15)}"
    ".px-feutrine .pxc::after{content:'';position:absolute;inset:16%;border:1.5px dashed rgba(255,255,255,.55);border-radius:3px;pointer-events:none}"
    ".px-feutrine .pxc::before{content:'';position:absolute;inset:0;border-radius:4px;background:radial-gradient(rgba(0,0,0,.07) 1px,transparent 1.2px) 0 0/4px 4px;pointer-events:none}"
    ".px-feutrine .pxc[data-c='0']::after{border-color:rgba(0,0,0,.12)}"
    ".pxb-wrap{border-radius:26px;border:3px dashed var(--acc);outline:7px solid var(--frame);outline-offset:-14px}"
    "body{background-image:radial-gradient(rgba(60,163,112,.10) 1.2px,transparent 1.5px);background-size:10px 10px}"
    ".px-head h1{color:var(--acc);font-weight:400;letter-spacing:.02em}")
build(FN, fonts='family=Chewy&family=Quicksand:wght@500;600;700', skin=skin, body_cls='px-feutrine',
      kick='Atelier feutrine · 4e · Relatifs : × et ÷',
      h1='Le tableau en feutrine',
      sub='Calcule chaque produit ou quotient, repère le motif de ton résultat, puis découpe et colle la pièce toi-même. Qu\'est-ce qui va pousser ?',
      data=data)
print('ok', FN)
