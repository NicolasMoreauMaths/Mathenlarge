from c4 import *
FN = '4eme_ch9_exerciseur2.html'
s = old_src(FN)
P = re.findall(r'\{enonce:"(.*?)",vals:\[(.*?)\],question:"(.*?)"\}', s)
OLD = re.findall(r'\{ti:(\d+),v:"([^"]+)",ans:true', s)
assert len(P) == 25 and len(OLD) == 25
def med(v):
    w = sorted(v); n = len(w)
    return F(w[n//2]) if n % 2 else F(w[n//2 - 1] + w[n//2], 2)
def finite(x):  # décimal fini à 2 chiffres max
    return (x * 100).denominator == 1
tuiles = []
for i, (en, vs, qq) in enumerate(P):
    v = [int(x) for x in vs.split(',')]; w = sorted(v); n = len(v)
    m_ = med(v); assert nb(m_) == OLD[i][1], (i, m_, OLD[i])
    hint = re.search(r'\((.*?)\)', en)
    q = 'Série de %d valeurs :<span class="expr">%s</span>Quelle est la <b>médiane</b> ?' % (n, ' ; '.join(map(str, v)))
    if hint: q += '<span class="hint">Effectif ' + hint.group(1).replace(' —', ' :') + '</span>'
    L = [('Ranger', ' ; '.join(('<b>%d</b>' % x) if (n % 2 and k == n//2) or (n % 2 == 0 and k in (n//2 - 1, n//2)) else str(x) for k, x in enumerate(w)))]
    if n % 2:
        L.append(('Effectif', '%d (impair) → la valeur du milieu est la %d<sup>e</sup>' % (n, n//2 + 1)))
    else:
        a, b = w[n//2 - 1], w[n//2]
        L.append(('Effectif', '%d (pair) → valeurs centrales %d et %d' % (n, a, b)))
        L.append(('Moyenne', fr('%d + %d' % (a, b), 2) + ' = ' + fr(a + b, 2) + ' = ' + nb(m_)))
    corr = lines(*L) + '<div style="margin-top:4px"><b>La médiane est %s.</b></div>' % nb(m_)
    cand = []
    um = med_unsorted = (F(v[n//2]) if n % 2 else F(v[n//2 - 1] + v[n//2], 2))
    cand.append((um, nb(um), "Tu n'as pas <b>rangé</b> la série dans l'ordre croissant avant de prendre le milieu. Étape 1 : %s." % ' ; '.join(map(str, w))))
    mo = F(sum(v), n)
    if finite(mo):
        cand.append((mo, nb(mo), "Tu as calculé la <b>moyenne</b> de toute la série (%d ÷ %d). La médiane, c'est la valeur du milieu de la série rangée." % (sum(v), n)))
    if n % 2 == 0:
        a, b = w[n//2 - 1], w[n//2]
        cand.append((F(a), str(a), "%d est une des deux valeurs centrales. Effectif pair : la médiane est la <b>moyenne</b> des deux valeurs centrales %d et %d." % (a, a, b)))
        cand.append((F(b), str(b), "%d est une des deux valeurs centrales. Effectif pair : la médiane est la <b>moyenne</b> des deux valeurs centrales %d et %d." % (b, a, b)))
    else:
        c = w[n//2]
        if n >= 3:
            cand.append((F(w[n//2 - 1] + w[n//2], 2) if True else 0, nb(F(w[n//2 - 1] + w[n//2], 2)), "Effectif impair (%d valeurs) : il y a une seule valeur au milieu, la %d<sup>e</sup>. On ne fait pas de moyenne." % (n, n//2 + 1)))
            cand.append((F(w[n//2 + 1]), str(w[n//2 + 1]), "Effectif %d : la valeur du milieu est la %d<sup>e</sup> de la série rangée (autant de valeurs avant qu'après)." % (n, n//2 + 1)))
    faux = pick2(m_, cand)
    tuiles.append({'q': q, 'ok': nb(m_), 'faux': faux, 'corr': corr})
finish(FN, tuiles)
G = old_grid(FN); C = old_colors(FN)
pal = [{'nom': n_, 'hex': h} for n_, h in zip(['bleu nuit', 'noir', 'gris', 'blanc', 'beige', 'jaune'], C)]
REMAP = [[1, 2, 0, 2, 2, 2], [2, 0, 1, 1, 1, 1]]   # remplacements de l'ancien fichier
check_pats(G, 6, REMAP, k=2)
rappel = """<p><b>Médiane</b> (leçon « Statistiques », partie IV) : nombre qui partage la série <b>rangée</b> en deux groupes de même effectif.</p>
<ol style="padding-left:20px"><li>On <b>range</b> les valeurs par ordre croissant.</li>
<li>Effectif <b>impair</b> : la médiane est la <b>valeur du milieu</b>.</li>
<li>Effectif <b>pair</b> : la médiane est la <b>moyenne des deux valeurs centrales</b>.</li></ol>
<p>Ex. 6 ; 4 ; 13 ; 10 → 4 ; <b>6</b> ; <b>10</b> ; 13 → """ + fr('6 + 10', 2) + """ = 8.</p>"""
data = {'nom': 'Batman', 'palette': pal, 'GRID': G, 'k': 2, 'remap': REMAP, 'tuiles': tuiles, 'rappel': rappel,
        'mots': {'case': 'case', 'verbe': 'Encre'}}
skin = skin_css(
    {'bg': '#fff8e1', 'card': '#ffffff', 'card2': '#fff3c4', 'ink': '#141414', 'ink2': '#4a4a4a', 'line': '#141414',
     'acc': '#d62828', 'acc-ink': '#fff', 'ok': '#1f8a3a', 'ok-bg': '#e3f6e8', 'ko': '#d62828', 'ko-bg': '#ffe3e0',
     'frame': '#ffd23f', 'frame-line': '#141414', 'font': "'Comic Neue',sans-serif", 'font-t': "'Bangers',cursive"},
    {'bg': '#14161f', 'card': '#1f2230', 'card2': '#2a2e40', 'ink': '#f5f2e8', 'ink2': '#c4c0b2', 'line': '#e8e2cf',
     'acc': '#ffd23f', 'acc-ink': '#1a1400', 'ok': '#6fe08a', 'ok-bg': '#163222', 'ko': '#ff7b6b', 'ko-bg': '#3c1f1c',
     'frame': '#ffd23f', 'frame-line': '#141414'},
    ".pxt,.loupe,.mot{grid-template-columns:repeat(2,1fr)}.big-img{grid-template-columns:repeat(10,1fr)}"
    # bande dessinée : trame de points (Ben-Day), contours encrés
    ".px-bd .pxc{box-shadow:inset 0 0 0 1px rgba(0,0,0,.55)}"
    ".px-bd .pxc::after{content:'';position:absolute;inset:0;background:radial-gradient(rgba(0,0,0,.22) 1.1px,transparent 1.4px) 0 0/5px 5px;pointer-events:none}"
    ".px-bd .pxt{outline-width:3px}"
    ".pxb-wrap{border:4px solid #141414;border-radius:6px;box-shadow:8px 8px 0 #141414;background:var(--frame)}"
    ".pxa,.pxbtn,.pill,.pxcard,.pxdlg{border-color:#141414!important;box-shadow:4px 4px 0 rgba(20,20,20,.85)}"
    "[data-theme='dark'] .pxa,[data-theme='dark'] .pxbtn,[data-theme='dark'] .pill,[data-theme='dark'] .pxcard,[data-theme='dark'] .pxdlg{border-color:#e8e2cf!important;box-shadow:4px 4px 0 rgba(0,0,0,.8)}"
    "body{background-image:radial-gradient(rgba(214,40,40,.13) 1.6px,transparent 2px);background-size:12px 12px}"
    ".px-head h1{font-weight:400;letter-spacing:.06em;color:var(--acc);text-shadow:3px 3px 0 #141414;font-size:clamp(2rem,6vw,3rem)}"
    ".pxq .expr{letter-spacing:.05em}")
build(FN, fonts='family=Bangers&family=Comic+Neue:wght@400;700', skin=skin, body_cls='px-bd',
      kick='Planche de BD · 4e · La médiane',
      h1='La planche de la médiane',
      sub='Range chaque série, trouve sa médiane, repère le motif de ton résultat, puis encre la case toi-même. Quel héros va apparaître ?',
      data=data)
# moteur v1.1 (cases 2×2) à la place du v1
out = os.path.join(REPO, FN); h = open(out, encoding='utf8').read()
js1 = open(os.path.join(C3, 'engine.js'), encoding='utf8').read(); js2 = open(os.path.join(C3, 'engine_k.js'), encoding='utf8').read()
assert h.count(js1) == 1; open(out, 'w', encoding='utf8').write(h.replace(js1, js2))
print('ok', FN)
