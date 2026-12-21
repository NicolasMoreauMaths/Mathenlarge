from lib5 import *

FN = '3eme_ch16_exerciseur2.html'
src = orig_src(FN)
GRID = orig_grid(src)
P = re.findall(r'vals:\[([\d,]+)\]', src)
OLD = re.findall(r'val:"(\d+)",\s*ans:true', src)
assert len(P) == 25 and len(OLD) == 25

tuiles = []
for i, s in enumerate(P):
    v = [int(x) for x in s.split(',')]
    M, m = max(v), min(v); res = M - m
    assert res == int(OLD[i])                     # même bon résultat que l'ancien
    s2 = sorted(v)[1]
    cands = [(abs(v[-1] - v[0]), "Tu as fait « dernière valeur − première valeur ». La série n'est pas rangée : on prend la <b>plus grande</b> (%d) et la <b>plus petite</b> (%d)." % (M, m)),
             (M, "Tu as oublié de soustraire la plus petite valeur : étendue = plus grande − plus petite = %d − %d." % (M, m)),
             (M + m, "On ne fait pas une somme : l'étendue est une <b>différence</b>, plus grande − plus petite."),
             (M - s2, "%d n'est pas la plus petite valeur de la série : la plus petite est %d." % (s2, m))]
    faux = pick(res, cands)
    L = [('Plus grande', '<b>%d</b>' % M), ('Plus petite', '<b>%d</b>' % m), ('Étendue', '%d − %d = <b>%d</b>' % (M, m, res))]
    q = 'Série de %d valeurs :<span class="expr">%s</span>Quelle est l\'étendue de cette série ?' % (len(v), ' ; '.join(map(str, v)))
    tuiles.append({'q': q, 'ok': str(res), 'faux': [{'v': num(x), 'pourquoi': w} for x, w in faux], 'corr': corr_lines(L)})
check_tiles(FN, tuiles)
for i, t in enumerate(tuiles): print(i + 1, t['ok'], [x['v'] for x in t['faux']])

rappel = """<p>L'<b>étendue</b> d'une série est la différence entre la plus grande et la plus petite valeur. Elle mesure la dispersion (l'écart entre les extrêmes).</p>
<p>Exemple : 5 ; 12 ; 1 ; 0,1 ; 1,2. Plus grande valeur : 12. Plus petite : 0,1.<br>Étendue = 12 − 0,1 = 11,9.</p>
<p>⚠️ La série n'est pas forcément rangée : cherche bien les extrêmes dans toute la liste.</p>"""

palette = pal([('fond', '#f5f0f0'), ('rose foncé', '#e08080'), ('rose clair', '#f5c0c0'), ('noir', '#1a1a1a'), ('beige', '#e8b870')])
data = {'nom': 'un lapin', 'palette': palette, 'GRID': GRID, 'tuiles': tuiles, 'rappel': rappel,
        'mots': {'case': 'caisse', 'verbe': 'Peins'}}
skin = skin_css(
    {'bg': '#f3efe6', 'card': '#fffdf8', 'card2': '#f2ece0', 'ink': '#2c2620', 'ink2': '#6e6457', 'line': '#e0d6c4',
     'acc': '#2f6f6a', 'acc-ink': '#fff', 'ok': '#2b8a3e', 'ok-bg': '#e7f6ea', 'ko': '#b02a2a', 'ko-bg': '#fbe8e6',
     'frame': '#d8b98c', 'frame-line': '#b08b58', 'font': "'Lato',sans-serif", 'font-t': "'Bree Serif','Lato',serif", 'gap-px': '2px'},
    {'bg': '#17150f', 'card': '#211e17', 'card2': '#2b271e', 'ink': '#f2ece0', 'ink2': '#bdb39f', 'line': '#403a2d',
     'acc': '#7fd1c7', 'acc-ink': '#0b2522', 'ok': '#69db7c', 'ok-bg': '#173022', 'ko': '#ff8787', 'ko-bg': '#3b1f1f',
     'frame': '#5a4630', 'frame-line': '#3a2c1c'},
    # habillage « cubes en bois » : caisse de jouets, pixels = petits cubes de bois peints (veinure + biseau)
    "body{background-image:repeating-linear-gradient(95deg,rgba(176,139,88,.07) 0 2px,transparent 2px 14px)}"
    ".pxb-wrap{border-radius:12px;padding:16px;background:repeating-linear-gradient(92deg,rgba(0,0,0,.06) 0 2px,transparent 2px 11px),var(--frame);box-shadow:0 12px 26px rgba(0,0,0,.2),inset 0 0 0 4px var(--frame-line),inset 0 6px 10px rgba(0,0,0,.15)}"
    ".pxb{gap:5px}"
    ".px-bois .pxc{border-radius:3px;box-shadow:inset 2px 2px 0 rgba(255,255,255,.35),inset -2px -2px 0 rgba(0,0,0,.22),0 1px 2px rgba(0,0,0,.25)}"
    ".px-bois .pxc::after{content:'';position:absolute;inset:0;border-radius:3px;pointer-events:none;background:repeating-linear-gradient(80deg,rgba(0,0,0,.06) 0 1px,transparent 1px 4px),radial-gradient(ellipse 30% 18% at 65% 40%,rgba(0,0,0,.08),transparent)}"
    ".px-bois .pxt .num{color:rgba(0,0,0,.55)}"
    ".px-head h1{color:var(--acc)}")
build(FN, fonts='family=Bree+Serif&family=Lato:wght@400;700;900', skin=skin, body_cls='px-bois',
      kick='Caisse de jouets · 3e · Statistiques',
      h1='Les cubes de l\u2019étendue',
      sub='Calcule l\u2019étendue de chaque série, repère le motif de ton résultat et peins les cubes de la caisse un par un. Quel animal apparaît ?',
      data=data)
finish(FN)
print('ok', FN)
