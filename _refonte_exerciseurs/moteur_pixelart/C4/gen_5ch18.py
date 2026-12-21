from c4 import *
FN = '5eme_ch18_exerciseur2.html'
s = old_src(FN)
P = re.findall(r'\{enonce:"(.*?)",\s*question:"(.*?)", n:(\d+), d:(\d+)\}', s)
assert len(P) == 25
URNE = ['R'] * 3 + ['B'] * 3 + ['V'] * 2
DE = [1, 2, 3, 4, 5, 6]
# (univers, issues favorables, texte des issues favorables, texte du total)
SPEC = [
 (URNE, lambda x: x == 'R', '3 billes rouges', '8 billes'),
 (URNE, lambda x: x != 'V', '3 rouges + 3 bleues = 6 billes', '8 billes'),
 (DE, lambda x: x <= 6, '1, 2, 3, 4, 5, 6 (toutes)', '6 faces'),
 (list(range(1, 9)), lambda x: x != 5, '1, 2, 3, 4, 6, 7, 8 (7 jetons)', '8 jetons'),
 (URNE, lambda x: x != 'B', '3 rouges + 2 vertes = 5 billes', '8 billes'),
 (DE, lambda x: x % 3 != 0, '1, 2, 4, 5 (4 faces)', '6 faces'),
 ([1, 2, 3, 4], lambda x: x == 7, 'aucune (il n\'y a pas de 7)', '4 cartes'),
 ([1, 2, 3, 4], lambda x: x == 1, 'le 1 (1 carte)', '4 cartes'),
 (DE, lambda x: x == 9, 'aucune (il n\'y a pas de 9)', '6 faces'),
 (DE, lambda x: x % 2 == 0, '2, 4, 6 (3 faces)', '6 faces'),
 (['P', 'F'], lambda x: True, 'pile et face (les 2)', '2 faces'),
 (DE, lambda x: x == 3, 'le 3 (1 face)', '6 faces'),
 (DE, lambda x: 1 <= x <= 6, '1, 2, 3, 4, 5, 6 (tous)', '6 chiffres'),
 (DE, lambda x: x == 5, 'le 5 (1 face)', '6 faces'),
 (list('ABCDEF'), lambda x: True, 'les 6 lettres', '6 lettres'),
 (list('ABCDEF'), lambda x: x not in 'AE', 'B, C, D, F (4 lettres)', '6 lettres'),
 (list('ABCDEF'), lambda x: x == 'Z', 'aucune (pas de Z)', '6 lettres'),
 ([1, 2, 3, 4], lambda x: x == 3, 'le 3 (1 carte)', '4 cartes'),
 (list('ABCDEF'), lambda x: x == 'X', 'aucune (pas de X)', '6 lettres'),
 (DE, lambda x: x % 2 == 1, '1, 3, 5 (3 faces)', '6 faces'),
 ([1, 2, 3, 4], lambda x: x >= 2, '2, 3, 4 (3 cartes)', '4 cartes'),
 (DE, lambda x: x % 3 == 0, '3, 6 (2 faces)', '6 faces'),
 (['R'] * 5 + ['B'] * 5, lambda x: True, 'les 10 boules', '10 boules'),
 (DE, lambda x: x > 4, '5, 6 (2 faces)', '6 faces'),
 (DE, lambda x: x <= 5, '1, 2, 3, 4, 5 (5 faces)', '6 faces'),
]
def pf(x):
    x = F(x)
    return nb(x) if x.denominator == 1 else fr(x.numerator, x.denominator)
tuiles = []; fixed = []
for i, ((en, qu, n, d), (U, fav, ftxt, ttxt)) in enumerate(zip(P, SPEC)):
    k = sum(1 for x in U if fav(x)); N = len(U); p = F(k, N)
    if p != F(int(n), int(d)): fixed.append((i + 1, '%s/%s' % (n, d), str(p)))
    raw = fr(k, N) if 0 < k < N else nb(k) + ('/' + str(N) if False else '')
    calc = (fr(k, N) + (' = ' + pf(p) if F(k, N).denominator != N or k in (0, N) else '')) if 0 < k < N else (fr(k, N) + ' = ' + pf(p))
    corr = lines(('Total', ttxt + ' → <b>%d</b> possibilités' % N), ('Favorables', ftxt + ' → <b>%d</b>' % k), ('Probabilité', calc))
    if k == 0: corr += '<div><small>Événement <b>impossible</b> : probabilité 0.</small></div>'
    if k == N: corr += '<div><small>Événement <b>certain</b> : probabilité 1.</small></div>'
    cand = []
    if 0 < k < N:
        cand.append((1 - p, pf(1 - p), "Tu as calculé la probabilité du <b>contraire</b>. Compte bien les issues demandées : %s." % ftxt))
        cand.append((F(k, N - k), pf(F(k, N - k)), "Tu as divisé par le nombre d'issues <b>défavorables</b> (%d). On divise par le nombre <b>total</b> de possibilités (%d)." % (N - k, N)))
        if k > 1: cand.append((F(k - 1, N), pf(F(k - 1, N)), "Tu as oublié une issue favorable : %s → %d issues." % (ftxt, k)))
        cand.append((F(1, N), pf(F(1, N)), "Il y a %d issues favorables, pas une seule." % k))
    elif k == 0:
        cand.append((F(1), '1', "Probabilité 1 = événement <b>certain</b>. Ici l'événement est <b>impossible</b> : probabilité 0."))
        cand.append((F(1, N), pf(F(1, N)), "Il n'y a <b>aucune</b> issue favorable : 0 sur %d, donc la probabilité est 0." % N))
    else:
        cand.append((F(0), '0', "Probabilité 0 = événement <b>impossible</b>. Ici toutes les issues conviennent : événement <b>certain</b>, probabilité 1."))
        cand.append((F(1, N), pf(F(1, N)), "Toutes les issues sont favorables (%d sur %d), pas une seule." % (N, N)))
    faux = pick2(p, [c_ for c_ in cand if 0 <= c_[0] <= 1])
    q = en + '<span class="hint" style="font-style:normal;font-size:1rem;color:inherit;margin-top:8px"><b>' + qu + '</b></span>'
    tuiles.append({'q': q, 'ok': pf(p), 'faux': faux, 'corr': corr})
print('corrigés :', fixed)
finish(FN, tuiles)
G = old_grid(FN); C = old_colors(FN)
pal = [{'nom': n_, 'hex': h} for n_, h in zip(['blanc', 'noir', 'orange', 'cyan'], C)]
REMAP = [[1, 2, 0, 2], [2, 0, 1, 1]]   # remplacements de l'ancien fichier
check_pats(G, 4, REMAP)
rappel = """<p><b>Probabilité</b> (leçon « Probabilités ») : un nombre entre 0 et 1.</p>
<p>Quand toutes les possibilités sont <b>équiprobables</b> :</p>
<p style="text-align:center">probabilité = """ + fr('nombre de possibilités favorables', 'nombre total de possibilités') + """</p>
<p>Ex. dé à 6 faces, « nombre pair » : 2, 4, 6 → """ + fr(3, 6) + ' = ' + fr(1, 2) + """.</p>
<p>Événement <b>impossible</b> → 0 ; événement <b>certain</b> → 1. La somme des probabilités de toutes les possibilités vaut 1.</p>"""
data = {'nom': 'un personnage d\'Among Us', 'palette': pal, 'GRID': G, 'remap': REMAP, 'tuiles': tuiles, 'rappel': rappel,
        'mots': {'case': 'plaque', 'verbe': 'Peins'}}
skin = skin_css(
    {'bg': '#dfe5ea', 'card': '#f9fbfc', 'card2': '#eaeff3', 'ink': '#1a2129', 'ink2': '#556270', 'line': '#c9d3dc',
     'acc': '#d2640f', 'acc-ink': '#fff', 'ok': '#2b8a3e', 'ok-bg': '#e6f5ea', 'ko': '#c92a2a', 'ko-bg': '#fdecec',
     'frame': '#7d8792', 'frame-line': '#4b545e', 'font': "'Exo 2',sans-serif", 'font-t': "'Orbitron',sans-serif"},
    {'bg': '#0b0f17', 'card': '#151b26', 'card2': '#1d2533', 'ink': '#e6edf5', 'ink2': '#9fb0c2', 'line': '#2d3848',
     'acc': '#ff9a3c', 'acc-ink': '#2a1300', 'ok': '#69db7c', 'ok-bg': '#183022', 'ko': '#ff8787', 'ko-bg': '#3a1f22',
     'frame': '#5d6773', 'frame-line': '#2f363f'},
    # station spatiale : plaques de métal peintes, rivets dans les coins
    ".px-plaque{--gap-px:1px}"
    ".px-plaque .pxc{border-radius:2px;box-shadow:inset 1px 1px 0 rgba(255,255,255,.3),inset -1px -1px 0 rgba(0,0,0,.25)}"
    ".px-plaque .pxc::after{content:'';position:absolute;inset:12%;pointer-events:none;"
    "background:radial-gradient(circle at 0 0,rgba(0,0,0,.35) 1px,transparent 1.6px),radial-gradient(circle at 100% 0,rgba(0,0,0,.35) 1px,transparent 1.6px),"
    "radial-gradient(circle at 0 100%,rgba(0,0,0,.35) 1px,transparent 1.6px),radial-gradient(circle at 100% 100%,rgba(0,0,0,.35) 1px,transparent 1.6px)}"
    ".pxb-wrap{border-radius:38px;padding:20px 16px;background:radial-gradient(ellipse at 50% 30%,#98a2ad,#5b646e);"
    "box-shadow:0 0 0 6px #3c444d,0 0 0 9px #9aa4ae,0 14px 34px rgba(0,0,0,.3)}"
    "body{background-image:radial-gradient(1.2px 1.2px at 20% 30%,rgba(40,60,90,.35),transparent),radial-gradient(1px 1px at 70% 60%,rgba(40,60,90,.3),transparent),radial-gradient(1.4px 1.4px at 45% 85%,rgba(40,60,90,.3),transparent);background-size:140px 140px}"
    "[data-theme='dark'] body{background-image:radial-gradient(1.2px 1.2px at 20% 30%,#fff,transparent),radial-gradient(1px 1px at 70% 60%,#cfe3ff,transparent),radial-gradient(1.4px 1.4px at 45% 85%,#fff,transparent)}"
    ".px-head h1{color:var(--acc);letter-spacing:.04em}")
build(FN, fonts='family=Orbitron:wght@700;800&family=Exo+2:wght@400;600;700;800', skin=skin, body_cls='px-plaque',
      kick='Station spatiale · 5e · Probabilités',
      h1='Le hublot des probabilités',
      sub='Calcule chaque probabilité, repère le motif de ton résultat, puis peins la plaque toi-même. Qui va apparaître dans le hublot ?',
      data=data)
print('ok', FN)
