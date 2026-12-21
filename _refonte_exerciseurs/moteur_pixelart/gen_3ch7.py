from common import *

FN = '3eme_ch7_exerciseur6.html'
src = open(os.path.join(C3, 'orig', FN), encoding='utf8').read()
blk = src[src.index('const P = ['):src.index('const L = [')]
items = re.findall(r'\{type:"(\w+)".*?answer:(\d+)\}', blk, re.S)
raw_items = re.findall(r'\{type:"\w+".*?answer:\d+\}', blk, re.S)
assert len(raw_items) == 25

# passage à l'unité : n objets -> c ; question m objets ; (singulier, unité du résultat, phrase réponse)
U = {
 2: (5, 15, 3, '1 bille', 'g', '3 billes pèsent 9 g.'),
 4: (1, 3, 3, '1 cahier', '€', '3 cahiers coûtent 9 €.'),
 6: (5, 15, 8, '1 crayon', '€', '8 crayons coûtent 24 €.'),
 8: (1, 6, 4, '1 minute', 'L', 'En 4 minutes, le robinet remplit 24 L.'),
 9: (3, 15, 4, '1 mètre', '€', '4 mètres coûtent 20 €.'),
 12: (4, 8, 12, '1 pizza', 'tomates', 'Il faut 24 tomates pour 12 pizzas.'),
 13: (2, 6, 8, '1 bouteille', 'L', '8 bouteilles contiennent 24 L.'),
 16: (5, 20, 3, '1 boîte', 'bonbons', '3 boîtes contiennent 12 bonbons.'),
 17: (1, 3, 8, '1 heure', '€', 'En 8 heures, on gagne 24 €.'),
 21: (10, 30, 2, '1 bille', 'g', '2 billes pèsent 6 g.'),
 24: (5, 15, 2, '1 stylo', '€', '2 stylos coûtent 6 €.'),
}
ADD = "La proportionnalité n'est pas une addition : on ne rajoute pas l'écart. On utilise le <b>produit en croix</b>."
def table_html(rows):
    return '<table class="ptab">' + ''.join('<tr>' + ''.join('<td>%s</td>' % c for c in r) + '</tr>' for r in rows) + '</table>'

tuiles = []
for i, r in enumerate(raw_items):
    ty = re.search(r'type:"(\w+)"', r).group(1); ans = int(re.search(r'answer:(\d+)', r).group(1))
    faux = []
    if ty == 'tableau':
        rows = json.loads('[' + re.search(r'rows:\[(.*)\],\s*answer', r, re.S).group(1) + ']')
        (l1, a1, a2), (l2, b1, b2) = rows
        if b2 == '?':
            x1, x2, y1 = int(a1), int(a2), int(b1)
            res = F(x2 * y1, x1); cross = '%d × %d ÷ %d' % (x2, y1, x1)
            cand = [(y1 + (x2 - x1), ADD + ' Ici on a ajouté %d − %d = %d.' % (x2, x1, x2 - x1)),
                    (F(x1 * y1, x2), "Tu n'as pas multiplié les bonnes cases : on multiplie <b>en diagonale</b> (%d × %d), puis on divise par la valeur restante (%d)." % (x2, y1, x1)),
                    (x2 * y1, "Tu as oublié de diviser : après le produit en diagonale %d × %d, on divise par %d." % (x2, y1, x1))]
        else:
            y1, y2, x1 = int(b1), int(b2), int(a1)
            res = F(x1 * y2, y1); cross = '%d × %d ÷ %d' % (x1, y2, y1)
            cand = [(x1 + (y2 - y1), ADD + ' Ici on a ajouté %d − %d = %d.' % (y2, y1, y2 - y1)),
                    (F(y1 * x1, y2), "Tu n'as pas multiplié les bonnes cases : on multiplie <b>en diagonale</b> (%d × %d), puis on divise par la valeur restante (%d)." % (x1, y2, y1)),
                    (x1 * y2, "Tu as oublié de diviser : après le produit en diagonale %d × %d, on divise par %d." % (x1, y2, y1))]
        assert res == ans, (i, res, ans)
        q = 'Complète ce tableau de proportionnalité :' + table_html(rows)
        L = [('Grandeurs', '%s et %s sont proportionnels.' % (l1.split(' (')[0], l2.split(' (')[0].lower())),
             ('Méthode', 'J\'utilise le <b>produit en croix</b>.'),
             ('Calcul', '? = ' + cross + ' = <b>%d</b>' % ans)]
    else:
        n, c, mq, sing, uc, phrase = U[i]
        res = F(c, n) * mq; assert res == ans, (i, res, ans)
        en = re.search(r'enonce:"(.*?)"', r).group(1); qu = re.search(r'question:"(.*?)"', r).group(1)
        q = en + '<br>' + qu
        unit = F(c, n)
        cand = [(unit, "Tu t'es arrêté au passage à l'unité : %s correspond à %s %s. Il faut encore multiplier par %d." % (sing, nb(unit), uc, mq)),
                (c + (mq - n), ADD.replace('le <b>produit en croix</b>', 'le <b>passage à l\'unité</b>') + ' Ici on a ajouté %d − %d.' % (mq, n) if mq > n else "La proportionnalité n'est pas une soustraction de l'écart : on passe par l'unité."),
                (c * mq, "Tu as multiplié %d par %d sans passer par l'unité : il faut d'abord diviser par %d." % (c, mq, n))]
        L = [('Méthode', 'J\'utilise le <b>passage à l\'unité</b>.')]
        if n != 1: L.append(('Pour %s' % sing, '%d ÷ %d = %s %s' % (c, n, nb(unit), uc)))
        else: L.append(('Pour %s' % sing, '%s %s' % (nb(unit), uc)))
        L.append(('Pour %d' % mq, '%d × %s = <b>%d</b> %s' % (mq, nb(unit), ans, uc)))
        L.append(('Réponse', phrase))
    cand.sort(key=lambda c: F(c[0]).denominator != 1)
    seen = {F(ans)}
    for v, why in cand:
        v = F(v)
        if v <= 0 or v in seen: continue
        try: nb(v)
        except AssertionError: continue
        seen.add(v); faux.append({'v': nb(v), 'pourquoi': why})
        if len(faux) == 2: break
    assert len(faux) == 2, (i, cand)
    tuiles.append({'q': q, 'ok': str(ans), 'faux': faux, 'corr': corr_lines(L)})
check_tiles(FN, tuiles)
for i, t in enumerate(tuiles): print(i + 1, t['ok'], [f['v'] for f in t['faux']])

d, pal = load_redessin(FN)
rappel = """<p>On rédige en 4 étapes : on nomme les deux grandeurs proportionnelles, on cite la méthode, on écrit les calculs, on conclut par une phrase.</p>
<p><b>Passage à l'unité</b> : 2 stylos coûtent 5 €. 5 ÷ 2 = 2,5 € pour 1 stylo, puis 3 × 2,5 = 7,5 € pour 3 stylos.</p>
<p><b>Produit en croix</b> : on multiplie les deux valeurs en diagonale, puis on divise par la troisième valeur connue.</p>
<table class="ptab"><tr><td>Nombre de stylos</td><td>2</td><td>3</td></tr><tr><td>Prix (€)</td><td>5</td><td>?</td></tr></table>
<p style="text-align:center">? = 3 × 5 ÷ 2 = 7,5 €</p>
<p>⚠️ La proportionnalité n'est pas une addition : si on passe de 2 à 4 stylos, on ne rajoute pas 2 € !</p>"""
data = {'nom': 'une fraise', 'palette': pal, 'GRID': d['GRID'], 'tuiles': tuiles, 'rappel': rappel,
        'mots': {'case': 'case', 'verbe': 'Peins'}}
skin = skin_css(
    {'bg': '#f7f3ec', 'card': '#fffefb', 'card2': '#f4eee4', 'ink': '#25201b', 'ink2': '#6a6156', 'line': '#e4dccf',
     'acc': '#6741d9', 'acc-ink': '#fff', 'ok': '#2b8a3e', 'ok-bg': '#e8f6ec', 'ko': '#c92a2a', 'ko-bg': '#fdecec',
     'frame': '#7a5537', 'frame-line': '#5c3d24', 'font': "'Work Sans',sans-serif", 'font-t': "'Lora',serif", 'gap-px': '0px'},
    {'bg': '#17151b', 'card': '#211e26', 'card2': '#2a2631', 'ink': '#efeaf6', 'ink2': '#b9b0c6', 'line': '#3b3545',
     'acc': '#b197fc', 'acc-ink': '#1c1030', 'ok': '#69db7c', 'ok-bg': '#1d3324', 'ko': '#ff8787', 'ko-bg': '#3b1f1f',
     'frame': '#5c3d24', 'frame-line': '#3f2916'},
    "body{background-image:radial-gradient(ellipse at 10% 0%,rgba(103,65,217,.10),transparent 45%),radial-gradient(ellipse at 100% 60%,rgba(240,140,0,.10),transparent 40%)}"
    ".pxb-wrap{border-radius:4px;padding:16px;box-shadow:0 12px 30px rgba(0,0,0,.25),inset 0 0 0 4px #a07a55,inset 0 0 0 8px var(--frame)}"
    ".px-head h1{font-style:italic}")
build(FN, fonts='family=Lora:ital,wght@0,600;1,600;1,700&family=Work+Sans:wght@400;500;600;700;800', skin=skin, body_cls='px-peinture',
      kick='Atelier de peinture · 3e · Proportionnalité',
      h1='La toile proportionnelle',
      sub='Résous chaque petit problème, repère le motif de ton résultat et peins la case touche par touche. Quel tableau va apparaître ?',
      data=data)
print('ok', FN)
