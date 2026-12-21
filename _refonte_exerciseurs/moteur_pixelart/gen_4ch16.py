from common import *

FN = '4eme_ch16_exerciseur2.html'
src = open(os.path.join(C3, 'orig', FN), encoding='utf8').read()
blk = src[src.index('const P = ['):]
P = re.findall(r'enonce:"(.*?)",\s*question:"(.*?)"', blk)
assert len(P) == 25
def ev(s): return s.replace('événement', 'évènement').replace('Événement', 'Évènement')
A_ = 'A'; AB = '<span style="text-decoration:overline">A</span>'
TOT = "On divise par le nombre <b>total</b> d'issues, pas par le nombre d'issues qui ne réalisent pas l'évènement."
CONTR = "C'est la probabilité de l'évènement contraire. Relis bien l'évènement demandé."
IMPOS = "0 est la probabilité d'un évènement <b>impossible</b> ; ici l'évènement se réalise toujours."
SUP1 = "Une probabilité est toujours comprise entre 0 et 1."

def cert(why_half):
    return (F(1), [(F(1, 2), why_half), (F(0), IMPOS)])

# bonne réponse, [(mauvaise, explication)], correction
S = [
 (F(1, 3), [(F(1, 2), "2 issues réalisent A (3 et 6) et 4 ne la réalisent pas : " + TOT), (F(2, 3), CONTR)],
  [('Issues de A', '3 et 6 : 2 issues sur 6'), ('', 'P(A) = ' + fr(2, 6) + ' = <b>' + fr(1, 3) + '</b>')]),
 (F(2, 3), [(F(1, 3), "C'est P(A). Pour l'évènement contraire, on utilise P(" + AB + ") = 1 − P(A)."), (F(1, 2), "Ā est réalisé par 1, 2, 4 et 5 : 4 issues sur 6, ce n'est pas « une chance sur deux ».")],
  [('P(A)', fr(2, 6) + ' = ' + fr(1, 3) + ' (issues 3 et 6)'), ('Contraire', 'P(' + AB + ') = 1 − ' + fr(1, 3) + ' = <b>' + fr(2, 3) + '</b>')]),
 cert("Toutes les billes sont rouges ou bleues : A se réalise à coup sûr. Ce n'est pas « une chance sur deux »."),
 (F(3, 4), [(F(1, 4), "C'est P(A), la probabilité de tirer le 4. On demande l'évènement contraire."), (F(1, 3), "1 issue contre 3 : " + TOT)],
  [('P(A)', fr(1, 4)), ('Contraire', 'P(' + AB + ') = 1 − ' + fr(1, 4) + ' = <b>' + fr(3, 4) + '</b>')]),
 (F(1, 4), [(F(3, 4), CONTR), (F(1, 3), "1 issue favorable, 3 autres : " + TOT)],
  [('Issue de A', 'le 1 : 1 issue sur 4'), ('', 'P(A) = <b>' + fr(1, 4) + '</b>')]),
 cert("Toutes les faces (1 à 6) réalisent A : l'évènement est certain."),
 (F(1, 2), [(F(1, 3), "Il y a 3 billes rouges sur 6 billes en tout : " + fr(3, 6) + " = " + fr(1, 2) + "."), (F(1), "3 rouges pour 3 bleues : " + TOT)],
  [('Issues de A', '3 billes rouges sur 6 billes'), ('', 'P(A) = ' + fr(3, 6) + ' = <b>' + fr(1, 2) + '</b>')]),
 cert("Pile OU Face : l'une des deux faces sort toujours. L'évènement est certain."),
 (F(2, 5), [(F(3, 5), "C'est la probabilité d'obtenir un nombre impair (évènement contraire)."), (F(2, 3), "2 issues favorables, 3 autres : " + TOT)],
  [('Issues de A', '2 et 4 : 2 issues sur 5'), ('', 'P(A) = <b>' + fr(2, 5) + '</b>')]),
 cert("Toutes les lettres tirées viennent du mot MATHS : l'évènement est certain."),
 (F(5, 6), [(F(1, 6), "C'est P(A), la probabilité d'obtenir un 1. On demande l'évènement contraire."), (F(1, 5), "1 face contre 5 : " + TOT)],
  [('P(A)', fr(1, 6)), ('Contraire', 'P(' + AB + ') = 1 − ' + fr(1, 6) + ' = <b>' + fr(5, 6) + '</b>')]),
 (F(4, 5), [(F(1, 5), "C'est P(A), la probabilité de tirer la boule 3. On demande l'évènement contraire."), (F(1, 4), "1 boule contre 4 : " + TOT)],
  [('P(A)', fr(1, 5)), ('Contraire', 'P(' + AB + ') = 1 − ' + fr(1, 5) + ' = <b>' + fr(4, 5) + '</b>')]),
 (F(1), [(F(5, 6), "Toutes les faces 1, 2, 3, 4, 5, 6 sont strictement positives : aucune n'est exclue."), (F(0), IMPOS)],
  [('Issues de A', '1, 2, 3, 4, 5, 6 : toutes'), ('', 'Évènement certain : P(A) = <b>1</b>')]),
 (F(5, 6), [(F(1, 6), "C'est P(A), la probabilité d'obtenir un 6. On demande l'évènement contraire."), (F(1, 5), "1 face contre 5 : " + TOT)],
  [('P(A)', fr(1, 6)), ('Contraire', 'P(' + AB + ') = 1 − ' + fr(1, 6) + ' = <b>' + fr(5, 6) + '</b>')]),
 (F(4, 5), [(F(1, 5), "C'est P(A), la probabilité de tirer le lundi. On demande l'évènement contraire."), (F(1, 4), "1 jour contre 4 : " + TOT)],
  [('P(A)', fr(1, 5)), ('Contraire', 'P(' + AB + ') = 1 − ' + fr(1, 5) + ' = <b>' + fr(4, 5) + '</b>')]),
 (F(4, 5), [(F(1, 5), "C'est la probabilité de tomber SUR le secteur 2. On demande de ne PAS tomber dessus."), (F(1, 4), "1 secteur contre 4 : " + TOT)],
  [('Issues de A', '1, 3, 4, 5 : 4 issues sur 5'), ('', 'P(A) = <b>' + fr(4, 5) + '</b>')]),
 (F(5, 6), [(F(1, 6), "C'est la probabilité d'obtenir 3. On demande un nombre DIFFÉRENT de 3."), (F(1, 5), "1 face contre 5 : " + TOT)],
  [('Issues de A', '1, 2, 4, 5, 6 : 5 issues sur 6'), ('', 'P(A) = <b>' + fr(5, 6) + '</b>')]),
 (F(3, 5), [(F(2, 5), "C'est la probabilité de tirer une bille jaune."), (F(3, 2), SUP1 + " 3 vertes pour 2 jaunes : " + TOT)],
  [('Issues de A', '3 billes vertes sur 5 billes'), ('', 'P(A) = <b>' + fr(3, 5) + '</b>')]),
 (F(4, 5), [(F(1, 5), "C'est P(A), la probabilité de tirer le O. On demande l'évènement contraire."), (F(1, 4), "1 lettre contre 4 : " + TOT)],
  [('P(A)', fr(1, 5)), ('Contraire', 'P(' + AB + ') = 1 − ' + fr(1, 5) + ' = <b>' + fr(4, 5) + '</b>')]),
 (F(5, 6), [(F(1, 6), "C'est P(A), la probabilité d'obtenir un 4. On demande l'évènement contraire."), (F(1, 5), "1 face contre 5 : " + TOT)],
  [('P(A)', fr(1, 6)), ('Contraire', 'P(' + AB + ') = 1 − ' + fr(1, 6) + ' = <b>' + fr(5, 6) + '</b>')]),
 (F(1, 6), [(F(5, 6), CONTR), (F(1, 5), "1 face contre 5 : " + TOT)],
  [('Issue de A', 'le 5 : 1 issue sur 6'), ('', 'P(A) = <b>' + fr(1, 6) + '</b>')]),
 cert("Toutes les billes sont blanches ou noires : A se réalise à coup sûr. Ce n'est pas « une chance sur deux »."),
 cert("Pile OU Face : l'une des deux faces sort toujours. L'évènement est certain."),
 cert("Le sac ne contient que des jetons rouges : on tire forcément un jeton rouge."),
 (F(1, 5), [(F(4, 5), CONTR), (F(1, 4), "1 lettre contre 4 : " + TOT)],
  [('Issue de A', 'la lettre A : 1 issue sur 5'), ('', 'P(A) = <b>' + fr(1, 5) + '</b>')]),
]
CERT_CORR = [('Certain ?', "Oui : l'évènement se réalise à chaque fois."), ('', 'Évènement certain : P(A) = <b>1</b>')]
OLD = [F(1,3),F(2,3),1,F(3,4),F(1,4),1,F(1,2),1,F(2,5),1,F(5,6),F(4,5),1,F(5,6),F(4,5),F(4,5),F(5,6),F(3,5),F(4,5),F(5,6),F(1,6),1,1,1,F(1,5)]
tuiles = []
for i, ((en, qu), s) in enumerate(zip(P, S)):
    ok, faux = s[0], s[1]
    corr = s[2] if len(s) > 2 else CERT_CORR
    assert ok == OLD[i], i
    for v, _ in faux: assert v != ok
    q = '<span style="font-size:.93rem">' + ev(en) + '</span><br><b>' + ev(qu).replace('Ā', AB) + '</b>'
    tuiles.append({'q': q, 'ok': fr(ok), 'faux': [{'v': fr(v), 'pourquoi': w} for v, w in faux], 'corr': corr_lines(corr)})
check_tiles(FN, tuiles)
d, pal = load_redessin(FN)
rappel = """<p><b>Cas équiprobable</b> : P(A) = <span class="fr"><span>nombre d'issues qui réalisent A</span><span>nombre total d'issues</span></span></p>
<p>Une probabilité est comprise entre <b>0</b> et <b>1</b>. Évènement <b>impossible</b> : probabilité 0. Évènement <b>certain</b> : probabilité 1.</p>
<p><b>Évènement contraire</b> : P(A) + P(""" + AB + """) = 1, donc P(""" + AB + """) = 1 − P(A).</p>
<p>Exemple : dé à 6 faces, A « obtenir un 6 » : P(A) = """ + fr(1, 6) + """ et P(""" + AB + """) = 1 − """ + fr(1, 6) + ' = ' + fr(5, 6) + "</p>"
data = {'nom': 'un trèfle à quatre feuilles', 'palette': pal, 'GRID': d['GRID'], 'tuiles': tuiles, 'rappel': rappel,
        'mots': {'case': 'case', 'verbe': 'Construis'}}
skin = skin_css(
    {'bg': '#edf2f8', 'card': '#ffffff', 'card2': '#eef3fa', 'ink': '#18222e', 'ink2': '#566577', 'line': '#d3deea',
     'acc': '#1864ab', 'acc-ink': '#fff', 'ok': '#2b8a3e', 'ok-bg': '#e8f6ec', 'ko': '#c92a2a', 'ko-bg': '#fdecec',
     'frame': '#c9d3de', 'frame-line': '#aab7c6', 'font': "'Fredoka',sans-serif", 'font-t': "'Fredoka',sans-serif", 'gap-px': '1px'},
    {'bg': '#121820', 'card': '#1c2430', 'card2': '#243040', 'ink': '#e7eef6', 'ink2': '#a9b8c9', 'line': '#334255',
     'acc': '#74c0fc', 'acc-ink': '#0b1d2e', 'ok': '#69db7c', 'ok-bg': '#1d3324', 'ko': '#ff8787', 'ko-bg': '#3b1f1f',
     'frame': '#8a97a6', 'frame-line': '#6b7888'},
    "body{background-image:linear-gradient(rgba(24,100,171,.06) 2px,transparent 2px),linear-gradient(90deg,rgba(24,100,171,.06) 2px,transparent 2px);background-size:40px 20px}"
    ".pxb-wrap{border-radius:10px;border-bottom:8px solid var(--frame-line)}.px-head h1{font-weight:700;color:var(--acc)}"
    ".pxbtn,.pxcard,.tool{border-radius:8px;box-shadow:0 3px 0 var(--line)}")
build(FN, fonts='family=Fredoka:wght@400;500;600;700', skin=skin, body_cls='px-brique',
      kick='Briques à construire · 4e · Probabilités',
      h1='Le mur des probabilités',
      sub='Lis l\'expérience, calcule la probabilité, repère le motif de ton résultat et construis chaque case brique par brique. Quel dessin va apparaître ?',
      data=data)
print('ok', FN)
