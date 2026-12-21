from c4 import *
FN = '5eme_ch19_exerciseur2.html'
s = old_src(FN)
P = re.findall(r"\{ type:'(\w+)', answer:'([^']+)',\s*html:`(.*?)`", s, re.S)
assert len(P) == 25
def clean(h):
    h = h.replace('<div class="choices" id="ch"></div>', '').replace('stat-table', 'ptab')
    h = h.replace('<p class="q-text">', '<div>').replace('</p>', '</div>').replace('<br><br>', '<br>')
    h = h.replace('< 1 km', '&lt; 1 km').replace('> 5 km', '&gt; 5 km')
    return re.sub(r'\s+', ' ', h).strip()
def sm(L): return sum(L)
VOC = {'Population': "La <b>population</b> est l'ensemble étudié (tous les individus).",
       'Individu': "Un <b>individu</b> est UN des éléments étudiés (un élève…).",
       'Valeur': "Une <b>valeur</b> est ce qu'on relève pour chaque individu (une note, une pointure…).",
       'Effectif': "L'<b>effectif</b> d'une valeur est le nombre de fois où elle apparaît.",
       'Fréquence': "La <b>fréquence</b> est le quotient effectif ÷ effectif total.",
       'Effectif total': "L'<b>effectif total</b> est la somme de tous les effectifs (le nombre total d'individus)."}
def voc(good, w1, w2):
    return (good, [(w1, "Ce n'est pas « %s ». %s" % (w1.lower(), VOC[w1])), (w2, "Ce n'est pas « %s ». %s" % (w2.lower(), VOC[w2]))],
            lines(('Réponse', '<b>%s</b>' % good)) + '<div>' + VOC[good] + '</div>')
def tot(vals, good, w):
    assert sm(vals) == good
    return (str(good), w, lines(('Effectif total', ' + '.join(map(str, vals)) + ' = <b>%d</b>' % good)))
def moy(vals, good, w):
    assert F(sm(vals), len(vals)) == F(good)
    return (nb(F(good)), w, lines(('Somme', ' + '.join(map(str, vals)) + ' = %d' % sm(vals)), ('Nombre de valeurs', str(len(vals))), ('Moyenne', fr(sm(vals), len(vals)) + ' = <b>%s</b>' % nb(F(good)))))
def pond(notes, coefs, good, w):
    S = sum(a * b for a, b in zip(notes, coefs)); C = sum(coefs)
    assert F(S, C) == F(good)
    return (nb(F(good)), w, lines(('Somme des produits', ' + '.join('%d × %d' % (a, b) for a, b in zip(notes, coefs)) + ' = %d' % S),
                                 ('Somme des coefficients', ' + '.join(map(str, coefs)) + ' = %d' % C),
                                 ('Moyenne', fr(S, C) + ' = <b>%s</b>' % nb(F(good)))))
def freq(e, t, w):
    return (nb(F(e, t)), w, lines(('Fréquence', fr('effectif', 'effectif total') + ' = ' + fr(e, t) + ' = <b>%s</b>' % nb(F(e, t)))))
FREQ1 = "%s est l'<b>effectif</b>. La fréquence, c'est effectif ÷ effectif total."
INV = "Tu as divisé l'effectif total par l'effectif. C'est l'inverse : fréquence = effectif ÷ effectif total."
SUMW = "Tu as fait la somme, mais tu n'as pas <b>divisé</b> par le nombre de valeurs."
X = [
 voc('Population', 'Individu', 'Effectif'),
 voc('Individu', 'Population', 'Valeur'),
 voc('Valeur', 'Effectif', 'Population'),
 voc('Effectif', 'Valeur', 'Fréquence'),
 voc('Effectif total', 'Effectif', 'Population'),
 ('6', [('8', "8 est l'effectif du football. Lis la colonne <b>Danse</b>."), ('20', "20 est l'effectif total. On demande seulement la danse.")], lines(('Lecture', 'colonne Danse, ligne Effectif : <b>6</b>'))),
 tot([8, 5, 4, 3], 20, [('8', "8 est le plus grand effectif (football). L'effectif total est la <b>somme</b> de tous les effectifs."), ('4', "4 est le nombre de sports (de colonnes). On additionne les effectifs.")]),
 tot([3, 2, 4, 3], 12, [('4', "4 est le nombre d'activités. On additionne les effectifs."), ('3', "3 est un des effectifs. L'effectif total est la <b>somme</b> de tous les effectifs.")]),
 freq(5, 25, [('5', FREQ1 % '5'), ('0,05', "5 ÷ 25 = 0,2 (et non 5 ÷ 100). On divise par l'effectif total 25.")]),
 voc('Effectif total', 'Effectif', 'Fréquence'),
 freq(5, 20, [('5', FREQ1 % '5'), ('4', INV)]),
 moy([17, 19, 21, 19], 19, [('76', SUMW), ('15,2', "Il y a <b>4</b> courses : on divise par 4 (et non par 5).")]),
 moy([6, 9, 7, 10, 8], 8, [('40', SUMW), ('10', "Il y a <b>5</b> jours : on divise par 5 (et non par 4).")]),
 moy([12, 18, 16, 14], 15, [('60', SUMW), ('20', "Il y a <b>4</b> matchs : on divise par 4 (et non par 3).")]),
 moy([2, 4, 6, 4, 4], 4, [('20', SUMW), ('5', "Il y a <b>5</b> jours : on divise par 5 (et non par 4).")]),
 tot([15, 12, 8, 5], 40, [('15', "15 est le plus grand effectif (chien). L'effectif total est la <b>somme</b> des effectifs."), ('4', "4 est le nombre de valeurs (d'animaux). On additionne les effectifs.")]),
 pond([3, 7, 5], [1, 1, 2], 5, [('20', "Tu n'as pas divisé par la somme des coefficients (4)."), ('3,75', "Tu as oublié de <b>multiplier chaque note par son coefficient</b> : 3 + 7 + 5 = 15 et 15 ÷ 4 = 3,75.")]),
 pond([1, 3, 5], [1, 2, 1], 3, [('12', "Tu n'as pas divisé par la somme des coefficients (4)."), ('2,25', "Tu as oublié de <b>multiplier chaque note par son coefficient</b> : 1 + 3 + 5 = 9 et 9 ÷ 4 = 2,25.")]),
 pond([7, 6, 8], [2, 1, 1], 7, [('28', "Tu n'as pas divisé par la somme des coefficients (4)."), ('5,25', "Tu as oublié de <b>multiplier chaque note par son coefficient</b> : 7 + 6 + 8 = 21 et 21 ÷ 4 = 5,25.")]),
 pond([9, 8, 10], [2, 1, 1], 9, [('36', "Tu n'as pas divisé par la somme des coefficients (4)."), ('6,75', "Tu as oublié de <b>multiplier chaque note par son coefficient</b> : 9 + 8 + 10 = 27 et 27 ÷ 4 = 6,75.")]),
 tot([22, 15, 8], 45, [('22', "22 est le plus grand effectif (anglais). L'effectif total est la <b>somme</b> des effectifs."), ('3', "3 est le nombre de langues. On additionne les effectifs.")]),
 pond([9, 10, 13], [3, 2, 1], 10, [('60', "Tu n'as pas divisé par la somme des coefficients (6)."), ('20', "On divise par la <b>somme des coefficients</b> (3 + 2 + 1 = 6), pas par le nombre de notes (3).")]),
 freq(8, 20, [('8', FREQ1 % '8'), ('2,5', INV)]),
 freq(10, 25, [('10', FREQ1 % '10'), ('2,5', INV)]),
 tot([18, 12, 11, 7], 48, [('18', "18 est le plus grand effectif (à pied). L'effectif total est la <b>somme</b> des effectifs."), ('4', "4 est le nombre de moyens de transport. On additionne les effectifs.")]),
]
# vérification des mauvaises réponses calculées
assert F(15, 4) == F(375, 100) and F(9, 4) == F(225, 100) and F(21, 4) == F(525, 100) and F(27, 4) == F(675, 100) and F(60, 3) == 20
assert F(76, 5) == F(152, 10) and F(40, 4) == 10 and F(60, 3) == 20 and F(20, 4) == 5 and F(20, 8) == F(25, 10) and F(25, 10) == F(25, 10)
OLD = {'Eff. total': 'Effectif total'}
FIX = {15: (None, '40'), 20: (None, '45'), 24: (None, '48')}
TXT = {
 3: '<div>Dans une série de notes, la note 12 apparaît 7 fois.<br>Comment appelle-t-on ce nombre <strong>7</strong> associé à la note 12 ?</div>',
 15: '<div>Un sondage porte sur les animaux de compagnie des élèves d\'une classe. On a relevé : chien (15), chat (12), lapin (8), autre (5).<br>Que vaut l\'<strong>effectif total</strong> de cette série ?</div>',
 20: '<div>Dans un sondage sur les langues étrangères étudiées par des élèves, on recense : anglais (22), espagnol (15), allemand (8).<br>Quelle est la valeur de l\'<strong>effectif total</strong> ?</div>',
 24: '<div>Une enquête recense les transports utilisés par des élèves pour aller au collège : à pied (18), vélo (12), bus (11), voiture (7).<br>Quelle est la valeur de l\'<strong>effectif total</strong> ?</div>',
}
TY = {'voc': 'Vocabulaire', 'tab': 'Lire un tableau', 'moy': 'Moyenne', 'pond': 'Moyenne pondérée', 'freq': 'Fréquence'}
tuiles = []
for i, ((ty, ans, h), (good, faux, corr)) in enumerate(zip(P, X)):
    exp = FIX[i][1] if i in FIX else OLD.get(ans, ans)
    assert good == exp, (i + 1, good, exp)
    if ty == 'voc' and i in FIX: ty = 'tab'
    if ty == 'moy' and 'Coeff' in h: ty = 'pond'
    q = '<b style="color:var(--acc)">' + TY[ty] + '</b> · ' + TXT.get(i, clean(h))
    vals = [good] + [v for v, _ in faux]; assert len(set(vals)) == 3
    tuiles.append({'q': q, 'ok': good, 'faux': [{'v': v, 'pourquoi': w} for v, w in faux], 'corr': corr})
finish(FN, tuiles)
G = old_grid(FN); C = old_colors(FN)
pal = [{'nom': n_, 'hex': h} for n_, h in zip(['blanc', 'fuchsia', 'rose clair', 'noir', 'cyan'], C)]
check_pats(G, 5)
rappel = """<p><b>Vocabulaire</b> (leçon « Statistiques ») : on étudie une <b>population</b> (ensemble d'<b>individus</b>) ; chaque individu a une <b>valeur</b>. L'<b>effectif</b> d'une valeur = nombre de fois où elle apparaît ; l'<b>effectif total</b> = somme des effectifs.</p>
<p><b>Fréquence</b> = """ + fr('effectif de la valeur', 'effectif total') + """ &nbsp; ex. """ + fr(8, 25) + """ = 0,32.</p>
<p><b>Moyenne</b> = """ + fr('somme de toutes les valeurs', 'effectif total') + """.</p>
<p><b>Moyenne pondérée</b> = """ + fr('somme des (valeur × coefficient)', 'somme des coefficients') + """.</p>"""
data = {'nom': 'Pinkie Pie (My Little Pony)', 'palette': pal, 'GRID': G, 'tuiles': tuiles, 'rappel': rappel,
        'mots': {'case': 'case', 'verbe': 'Allume'}}
skin = skin_css(
    {'bg': '#f6eef8', 'card': '#ffffff', 'card2': '#f8eff9', 'ink': '#2a1d33', 'ink2': '#6a5776', 'line': '#e6d6ec',
     'acc': '#c2187a', 'acc-ink': '#fff', 'ok': '#2b8a3e', 'ok-bg': '#e6f5ea', 'ko': '#c92a2a', 'ko-bg': '#fdecec',
     'frame': '#241a33', 'frame-line': '#120c1c', 'font': "'Baloo 2',sans-serif", 'font-t': "'Monoton',cursive"},
    {'bg': '#120c1a', 'card': '#1d1428', 'card2': '#271b35', 'ink': '#f6eef8', 'ink2': '#c4b2cf', 'line': '#3c2b4d',
     'acc': '#ff5cb8', 'acc-ink': '#2a0518', 'ok': '#69db7c', 'ok-bg': '#183022', 'ko': '#ff8787', 'ko-bg': '#3a1f22',
     'frame': '#241a33', 'frame-line': '#000'},
    # enseigne au néon : tubes arrondis lumineux sur fond nuit
    ".px-neon{--gap-px:2px}"
    ".px-neon .pxc{border-radius:30%;box-shadow:0 0 5px color-mix(in srgb,var(--c) 75%,transparent),inset 0 0 0 1px rgba(255,255,255,.35)}"
    ".px-neon .pxc::after{content:'';position:absolute;inset:28% 30%;border-radius:40%;background:rgba(255,255,255,.35);filter:blur(1px);pointer-events:none}"
    ".px-neon .pxc[data-c='0']{box-shadow:inset 0 0 0 1px rgba(255,255,255,.25);opacity:.9}"
    ".px-neon .pxt .num{color:rgba(255,255,255,.55)}"
    ".pxb-wrap{border-radius:22px;box-shadow:0 0 0 3px #ff5cb8,0 0 22px rgba(255,92,184,.55),0 12px 30px rgba(0,0,0,.3)}"
    "body{background-image:radial-gradient(circle at 15% 10%,rgba(255,92,184,.12),transparent 40%),radial-gradient(circle at 85% 30%,rgba(126,232,248,.14),transparent 40%)}"
    ".px-head h1{font-weight:400;color:var(--acc);text-shadow:0 0 10px rgba(255,92,184,.45);font-size:clamp(1.4rem,5.2vw,2.3rem)}"
    ".pxa-top .tag,.pxdlg h2{font-family:'Baloo 2',sans-serif;font-weight:800}")
build(FN, fonts='family=Monoton&family=Baloo+2:wght@400;600;700;800', skin=skin, body_cls='px-neon',
      kick='Enseigne au néon · 5e · Statistiques',
      h1='Le néon des stats',
      sub='Résous l\'exercice de chaque case, repère le motif de ta réponse, puis allume les tubes toi-même. Qui va s\'illuminer ?',
      data=data)
print('ok', FN)
