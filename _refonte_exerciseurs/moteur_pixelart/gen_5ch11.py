from common import *
import random

FN = '5eme_ch11_exerciseur5.html'
BL = '<span style="color:#1a6fa0;font-weight:800">%s</span>'   # couleurs de la leçon
GR = '<span style="color:#1b7a40;font-weight:800">%s</span>'
RD = '<span style="color:#c0392b;font-weight:800">%s</span>'
X = lambda s: m(s)

# type, consigne, expression (ascii, sert aussi à la vérification), indice, bonne réponse,
# 2 mauvaises (valeur, explication), correction [(étiquette, html)]
D = [
 ('s', "Un carré a un côté de longueur <i>a</i>. Écris son périmètre de façon simplifiée.", 'a+a+a+a', "Périmètre = somme des 4 côtés", '4a',
  [('2a', "Le carré a <b>4</b> côtés : on ajoute 4 fois <i>a</i>, donc 4<i>a</i>."),
   ('8a', "On ajoute <i>a</i> quatre fois : <i>a</i> + <i>a</i> + <i>a</i> + <i>a</i> = 4 × <i>a</i> = 4<i>a</i>, pas 8<i>a</i>.")],
  [('Addition répétée', X('a+a+a+a') + ' = 4 × ' + X('a')), ('', '= ' + RD % X('4a'))]),
 ('s', "Simplifie l'expression.", 'x*x', '', 'x^2',
  [('2x', "<i>x</i> × <i>x</i> est une <b>multiplication</b> répétée : c'est <i>x</i><sup>2</sup>. Attention : 2<i>x</i> = <i>x</i> + <i>x</i>."),
   ('x+2', "Il n'y a pas d'addition : <i>x</i> × <i>x</i> = <i>x</i><sup>2</sup>.")],
  [('Multiplication répétée', X('x*x') + ' = ' + RD % X('x^2'))]),
 ('s', "Simplifie l'expression.", '2*a*b', '', '2ab',
  [('2a+b', "Il n'y a que des multiplications : on supprime les signes ×, on n'ajoute pas de +."),
   ('ab', "Le facteur 2 ne disparaît pas : 2 × <i>a</i> × <i>b</i> = 2<i>ab</i>.")],
  [('On supprime les ×', X('2*a*b') + ' = ' + RD % X('2ab'))]),
 ('s', "Simplifie l'expression.", '2*y*3*y', '', '6y^2',
  [('5y^2', "On <b>multiplie</b> les nombres : 2 × 3 = 6 (et non 2 + 3 = 5)."),
   ('6y', "<i>y</i> × <i>y</i> = <i>y</i><sup>2</sup>, pas <i>y</i>.")],
  [('On regroupe', '2 × 3 × ' + X('y*y')), ('Nombres, puis lettres', '= 6 × ' + X('y^2') + ' = ' + RD % X('6y^2'))]),
 ('s', "Simplifie l'expression.", '5*n*0', '', '0',
  [('5n', "Tu as oublié le facteur 0 : un produit qui contient 0 vaut 0."),
   ('50n', "On ne « colle » pas les nombres 5 et 0 : on les multiplie, 5 × 0 = 0, et 0 × <i>n</i> = 0.")],
  [('On regroupe', '5 × 0 × ' + X('n')), ('', '= 0 × ' + X('n') + ' = ' + RD % '0')]),
 ('s', "Simplifie l'expression (ne pas développer).", '8*(x+2)', "On écrit le produit sans le signe ×", '8(x+2)',
  [('8x+2', "On demande seulement de supprimer le signe × : la parenthèse reste telle quelle. (Et pour développer, 8 multiplierait aussi le 2.)"),
   ('8+x+2', "Supprimer le signe × ne veut pas dire le remplacer par + : 8 × (<i>x</i> + 2) = 8(<i>x</i> + 2).")],
  [('On supprime le ×', X('8*(x+2)') + ' = ' + RD % X('8(x+2)')), ('', 'La parenthèse reste : on ne développe pas.')]),
 ('s', "Traduis ce programme de calcul par une expression littérale.<br><b>Choisir <i>x</i> → × 3 → + 1</b>", '3*x+1', "Applique les opérations dans l'ordre", '3x+1',
  [('3x+3', "Après « × 3 », le programme ajoute <b>1</b>, pas 3."),
   ('2x+1', "Le programme multiplie par <b>3</b> : on obtient 3<i>x</i>.")],
  [('× 3', X('x') + ' × 3 = ' + X('3x')), ('+ 1', RD % X('3x+1'))]),
 ('s', "Traduis ce programme de calcul par une expression littérale.<br><b>Choisir <i>x</i> → × 2 → − 5</b>", '2*x-5', "Applique les opérations dans l'ordre", '2x-5',
  [('2x+5', "Le programme <b>soustrait</b> 5 : on écrit − 5."),
   ('2x-3', "Le programme soustrait <b>5</b>, pas 3.")],
  [('× 2', X('x') + ' × 2 = ' + X('2x')), ('− 5', RD % X('2x-5'))]),
 ('r', "Réduis l'expression.", '2x+3x', '', '5x',
  [('4x', "On additionne les coefficients : 2 + 3 = 5."),
   ('6x', "Pour réduire, on <b>additionne</b> les coefficients (2 + 3 = 5), on ne les multiplie pas.")],
  [('Termes en x', BL % X('2x') + ' + ' + BL % X('3x')), ('', '= (2 + 3)' + X('x') + ' = ' + RD % X('5x'))]),
 ('r', "Réduis l'expression.", '8x-7x', '', 'x',
  [('2x', "8 − 7 = 1, donc 8<i>x</i> − 7<i>x</i> = 1<i>x</i> = <i>x</i>."),
   ('0', "Il reste un <i>x</i> : 8<i>x</i> − 7<i>x</i> = (8 − 7)<i>x</i> = 1<i>x</i> = <i>x</i>.")],
  [('Termes en x', BL % X('8x') + ' − ' + BL % X('7x')), ('', '= (8 − 7)' + X('x') + ' = 1' + X('x') + ' = ' + RD % X('x'))]),
 ('r', "Réduis l'expression.", '2x+2y+8x', "Regroupe les termes en x d'un côté", '10x+2y',
  [('10x+10y', "2<i>y</i> n'a pas de terme semblable : il reste 2<i>y</i>. On ne mélange pas les <i>x</i> et les <i>y</i>."),
   ('2x+10y', "8<i>x</i> va avec 2<i>x</i> (même lettre <i>x</i>), pas avec 2<i>y</i>.")],
  [('Regroupe', BL % X('2x') + ' + ' + BL % X('8x') + ' + ' + GR % X('2y')), ('', '= ' + RD % X('10x+2y'))]),
 ('r', "Réduis l'expression.", '9x+3y+2z+8x+5y-z', "Regroupe les termes semblables", '17x+8y+z',
  [('17x+8y-z', "2<i>z</i> − <i>z</i> = 2<i>z</i> − 1<i>z</i> = 1<i>z</i> = + <i>z</i>."),
   ('17x+5y+z', "Il y a deux termes en <i>y</i> : 3<i>y</i> + 5<i>y</i> = 8<i>y</i>.")],
  [('Regroupe', BL % X('9x') + ' + ' + BL % X('8x') + ' + ' + GR % X('3y') + ' + ' + GR % X('5y') + ' + ' + RD % X('2z') + ' − ' + RD % X('z')),
   ('', '= ' + BL % X('17x') + ' + ' + GR % X('8y') + ' + ' + RD % X('z'))]),
 ('r', "Un triangle a des côtés de longueurs 4<i>x</i> + 3, <i>x</i> − 1 et 2<i>x</i> + 6. Quel est son périmètre réduit ?", '(4x+3)+(x-1)+(2x+6)', "Périmètre = somme des 3 côtés, puis réduis", '7x+8',
  [('7x+5', "Pour les nombres, on regroupe les positifs puis les négatifs : 3 + 6 = 9, puis 9 − 1 = 8."),
   ('6x+8', "<i>x</i> = 1<i>x</i> : 4<i>x</i> + 1<i>x</i> + 2<i>x</i> = 7<i>x</i>.")],
  [('Périmètre', X('4x+3+x-1+2x+6')), ('Regroupe', BL % X('4x') + ' + ' + BL % X('1x') + ' + ' + BL % X('2x') + ' + ' + GR % '3' + ' + ' + GR % '6' + ' − ' + GR % '1'),
   ('', '= ' + BL % X('7x') + ' + 9 − 1 = ' + RD % X('7x+8'))]),
 ('r', "Réduis l'expression.", '5a+3b-2a+b', '', '3a+4b',
  [('4a+3b', "Tu as inversé : 5<i>a</i> − 2<i>a</i> = 3<i>a</i> et 3<i>b</i> + <i>b</i> = 4<i>b</i>."),
   ('3a+3b', "<i>b</i> = 1<i>b</i> : 3<i>b</i> + 1<i>b</i> = 4<i>b</i>.")],
  [('Regroupe', BL % X('5a') + ' − ' + BL % X('2a') + ' + ' + GR % X('3b') + ' + ' + GR % X('1b')), ('', '= ' + RD % X('3a+4b'))]),
 ('r', "Réduis l'expression.", '7m+3n-2m+n', '', '5m+4n',
  [('4m+5n', "Tu as inversé : 7<i>m</i> − 2<i>m</i> = 5<i>m</i> et 3<i>n</i> + <i>n</i> = 4<i>n</i>."),
   ('5m+5n', "<i>n</i> = 1<i>n</i> : 3<i>n</i> + 1<i>n</i> = 4<i>n</i>.")],
  [('Regroupe', BL % X('7m') + ' − ' + BL % X('2m') + ' + ' + GR % X('3n') + ' + ' + GR % X('1n')), ('', '= ' + RD % X('5m+4n'))]),
 ('r', "Un rectangle a pour longueur <i>y</i> + 4 et pour largeur <i>y</i>. Écris son périmètre réduit.", '2*(y+4)+2*y', "Périmètre = 2 × longueur + 2 × largeur", '4y+8',
  [('2y+4', "Le périmètre compte <b>deux</b> longueurs et <b>deux</b> largeurs : 2 × (<i>y</i> + 4) + 2 × <i>y</i>."),
   ('4y+4', "Le 2 multiplie aussi le 4 : 2 × (<i>y</i> + 4) = 2<i>y</i> + 8.")],
  [('Distribue', X('2y+8+2y')), ('Regroupe', BL % X('2y') + ' + ' + BL % X('2y') + ' + 8'), ('', '= ' + RD % X('4y+8'))]),
 ('r', "Réduis l'expression.", '6x+4+2x-1', '', '8x+3',
  [('8x+7', "Les nombres sans lettre sont + 4 et − 1 : 4 − 1 = 3."),
   ('3x+8', "Les termes en <i>x</i> : 6<i>x</i> + 2<i>x</i> = 8<i>x</i> ; les nombres : 4 − 1 = 3. On obtient 8<i>x</i> + 3.")],
  [('Regroupe', BL % X('6x') + ' + ' + BL % X('2x') + ' + ' + GR % '4' + ' − ' + GR % '1'), ('', '= ' + RD % X('8x+3'))]),
 ('d', "Développe l'expression.", '12*(x+2)', '', '12x+24',
  [('12x+2', "Le facteur 12 se distribue sur <b>chaque</b> terme : 12 × 2 = 24."),
   ('12x-24', "Dans la parenthèse il y a + 2 : 12 × 2 = + 24.")],
  [('Distribue', RD % '12' + ' × ' + X('x') + ' + ' + RD % '12' + ' × 2'), ('', '= ' + RD % X('12x+24'))]),
 ('d', "Développe l'expression.", '5*(x-3)', '', '5x-15',
  [('5x+15', "Dans la parenthèse il y a − 3 : 5 × 3 = 15 et on garde le signe −."),
   ('5x-3', "Le facteur 5 se distribue sur <b>chaque</b> terme : 5 × 3 = 15.")],
  [('Distribue', RD % '5' + ' × ' + X('x') + ' − ' + RD % '5' + ' × 3'), ('', '= ' + RD % X('5x-15'))]),
 ('d', "Développe l'expression.", 'a*(b+c)', '', 'ab+ac',
  [('ab-ac', "Dans la parenthèse il y a +<i>c</i> : on obtient + <i>ac</i>."),
   ('a+bc', "<i>a</i> multiplie <b>chaque</b> terme : <i>a</i> × <i>b</i> + <i>a</i> × <i>c</i>.")],
  [('Distribue', RD % X('a') + ' × ' + X('b') + ' + ' + RD % X('a') + ' × ' + X('c')), ('', '= ' + RD % X('ab+ac'))]),
 ('d', "Développe l'expression.", '3*(x+4)', '', '3x+12',
  [('3x+4', "Le facteur 3 se distribue sur <b>chaque</b> terme : 3 × 4 = 12."),
   ('3x-12', "Dans la parenthèse il y a + 4 : 3 × 4 = + 12.")],
  [('Distribue', RD % '3' + ' × ' + X('x') + ' + ' + RD % '3' + ' × 4'), ('', '= ' + RD % X('3x+12'))]),
 ('d', "Développe l'expression.", '4*(2x-1)', '', '8x-4',
  [('8x+4', "Dans la parenthèse il y a − 1 : 4 × 1 = 4 et on garde le signe −."),
   ('4x-8', "4 × 2<i>x</i> = 8<i>x</i> et 4 × 1 = 4 : on ne mélange pas les termes.")],
  [('Distribue', RD % '4' + ' × ' + X('2x') + ' − ' + RD % '4' + ' × 1'), ('', '= ' + RD % X('8x-4'))]),
 ('d', "Un rectangle a une longueur <i>a</i> + <i>b</i> et une largeur 6. Calcule et développe son aire.", '6*(a+b)', "Aire = longueur × largeur, puis développe", '6a+6b',
  [('6a-6b', "Dans la parenthèse il y a + <i>b</i> : 6 × <i>b</i> = + 6<i>b</i>."),
   ('6ab', "6 × (<i>a</i> + <i>b</i>) n'est pas 6 × <i>a</i> × <i>b</i> : 6 se distribue sur <i>a</i> ET sur <i>b</i>.")],
  [('Aire', '6 × (' + X('a+b') + ')'), ('Distribue', RD % '6' + ' × ' + X('a') + ' + ' + RD % '6' + ' × ' + X('b')), ('', '= ' + RD % X('6a+6b'))]),
 ('d', "Développe l'expression.", '2*(3x+5)', '', '6x+10',
  [('6x-10', "Dans la parenthèse il y a + 5 : 2 × 5 = + 10."),
   ('6x+5', "Le facteur 2 se distribue sur <b>chaque</b> terme : 2 × 5 = 10.")],
  [('Distribue', RD % '2' + ' × ' + X('3x') + ' + ' + RD % '2' + ' × 5'), ('', '= ' + RD % X('6x+10'))]),
 ('d', "Développe l'expression.", '7*(x-2)', '', '7x-14',
  [('7x+14', "Dans la parenthèse il y a − 2 : 7 × 2 = 14 et on garde le signe −."),
   ('7x-2', "Le facteur 7 se distribue sur <b>chaque</b> terme : 7 × 2 = 14.")],
  [('Distribue', RD % '7' + ' × ' + X('x') + ' − ' + RD % '7' + ' × 2'), ('', '= ' + RD % X('7x-14'))]),
]

# ---------- vérification numérique (valeurs aléatoires des lettres) ----------
def py(e):
    e = e.replace('^', '**')
    e = re.sub(r'(\d)([a-z(])', r'\1*\2', e)
    e = re.sub(r'([a-z)])([a-z(])', r'\1*\2', e)
    e = re.sub(r'([a-z)])([a-z(])', r'\1*\2', e)
    return e
def val(e, env): return eval(py(e), {}, env)
random.seed(1)
envs = [{k: F(random.randint(-9, 9), random.randint(1, 5)) for k in 'abcmnxyz'} for _ in range(6)]
TYPE = {'s': 'Simplifier', 'r': 'Réduire', 'd': 'Développer'}
tuiles = []
for i, (ty, ask, e, hint, ok, faux, corr) in enumerate(D):
    for env in envs:
        assert val(e, env) == val(ok, env), (i, e, ok)
    for v, _ in faux:
        assert any(val(v, env) != val(ok, env) for env in envs), (i, v)
    shown = m(e) if i not in (6, 7) else ''
    q = '<b style="color:var(--acc)">' + TYPE[ty] + '</b> · ' + ask
    if shown: q += '<span class="expr">' + shown + ' = ?</span>'
    if hint: q += '<span class="hint">💡 ' + hint + '</span>'
    tuiles.append({'q': q, 'ok': m(ok), 'faux': [{'v': m(v), 'pourquoi': w} for v, w in faux],
                   'corr': corr_lines(corr)})
check_tiles(FN, tuiles)

d, pal = load_redessin(FN)
rappel = """<p><b>Simplifier</b> : on peut supprimer le signe × devant une lettre ou une parenthèse : 2 × <i>b</i> = 2<i>b</i> ; 4 × (<i>a</i> + 3) = 4(<i>a</i> + 3). On regroupe les nombres puis les lettres : 2<i>x</i> × 3<i>x</i> = 6<i>x</i><sup>2</sup>.</p>
<p>⚠️ <i>x</i><sup>2</sup> = <i>x</i> × <i>x</i> mais 2<i>x</i> = <i>x</i> + <i>x</i>.</p>
<p><b>Réduire</b> : on regroupe les termes semblables (même lettre) : 2<i>x</i> + 3<i>x</i> = 5<i>x</i>. Un <i>x</i> seul vaut 1<i>x</i>.</p>
<p><b>Développer</b> : <span style="color:#c0392b">k</span>(<i>a</i> + <i>b</i>) = <span style="color:#c0392b">k</span><i>a</i> + <span style="color:#c0392b">k</span><i>b</i> et <span style="color:#c0392b">k</span>(<i>a</i> − <i>b</i>) = <span style="color:#c0392b">k</span><i>a</i> − <span style="color:#c0392b">k</span><i>b</i> : le facteur se distribue sur chaque terme.</p>"""
data = {'nom': 'un cœur rouge brillant', 'palette': pal, 'GRID': d['GRID'], 'tuiles': tuiles, 'rappel': rappel,
        'mots': {'case': 'case', 'verbe': 'Remplis'}}
skin = skin_css(
    {'bg': '#fdf2f6', 'card': '#ffffff', 'card2': '#fdeef4', 'ink': '#2d1b26', 'ink2': '#76596a', 'line': '#f0d3e0',
     'acc': '#c2255c', 'acc-ink': '#fff', 'ok': '#2b8a3e', 'ok-bg': '#e8f6ec', 'ko': '#c92a2a', 'ko-bg': '#fdecec',
     'frame': '#e9e3ec', 'frame-line': '#d8cddf', 'font': "'Baloo 2',sans-serif", 'font-t': "'Baloo 2',sans-serif"},
    {'bg': '#1d1520', 'card': '#2a1f2d', 'card2': '#342738', 'ink': '#f6e8f0', 'ink2': '#c9afc0', 'line': '#4c3a50',
     'acc': '#f783ac', 'acc-ink': '#2b0b17', 'ok': '#69db7c', 'ok-bg': '#1d3324', 'ko': '#ff8787', 'ko-bg': '#3b1f1f',
     'frame': '#cfc6d6', 'frame-line': '#9d8fa8'},
    "body{background-image:radial-gradient(circle at 20% 10%,rgba(247,131,172,.18),transparent 40%),radial-gradient(circle at 85% 80%,rgba(116,192,252,.16),transparent 45%)}"
    ".pxb-wrap{border-radius:26px}.pxt{gap:1px}.px-head h1{font-weight:800;letter-spacing:-.5px}"
    ".pxb-wrap{background-image:radial-gradient(rgba(0,0,0,.07) 1.5px,transparent 2px);background-size:12px 12px}")
build(FN, fonts='family=Baloo+2:wght@500;600;700;800', skin=skin, body_cls='px-perle',
      kick='Plaque de perles · 5e · Calcul littéral',
      h1='Perles littérales',
      sub='Simplifie, réduis ou développe l\'expression de chaque case, repère le motif de ton résultat et pose tes perles une à une. Quel dessin se cache sur la plaque ?',
      data=data)
print('ok', FN)
