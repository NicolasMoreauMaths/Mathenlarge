from common import *
from prio import tok, ev, steps, show
import re, json

FN = '5eme_ch3_exerciseur2.html'
src = open(os.path.join(C3, 'orig', FN), encoding='utf8').read()
P = json.loads(re.search(r'const P=(\[.*?\]);', src).group(1))

NOPAR = "Tu as oublié les parenthèses. Règle : on effectue <b>d'abord les calculs entre parenthèses</b>."
G2D = "Tu as calculé de gauche à droite sans regarder les opérations. Règle : <b>× et ÷ passent avant + et −</b> (sauf parenthèses)."
ADD1 = "Tu as fait l'addition avant la multiplication. Règle : <b>× et ÷ passent avant + et −</b>."
SUB1 = "Tu as fait la soustraction avant la multiplication. Règle : <b>× et ÷ passent avant + et −</b>."
DIV1 = "Tu as fait l'addition avant la division. Règle : <b>× et ÷ passent avant + et −</b>."
MULDIV = "Tu as multiplié au lieu de diviser : le signe ÷ demande une <b>division</b>."

# (valeur affichée, recette python de l'erreur, explication)
W = {
 1: [('29.5', '11+37/2', NOPAR), ('19', '(11+27)/2', "Erreur d'addition : 11 + 37 = 48 (et non 38).")],
 2: [('34', '8+52/2', NOPAR), ('25', '(8+42)/2', "Erreur d'addition : 8 + 52 = 60 (et non 50).")],
 3: [('38', '(16+(9-6))*2', G2D), ('13', '16+9-6*2', NOPAR)],
 4: [('24', '13+11', "Erreur de division : 45 ÷ 3 = 15 (et non 13)."), ('36', '25+11', "Erreur de division : 45 ÷ 3 = 15 (et non 25).")],
 5: [('22', '1+3*3+12', NOPAR), ('60', '(1+3)*(3+12)', ADD1)],
 6: [('0', '9*(3-3)', SUB1), ('30', '9*3+3', "Le signe est « − » : 27 − 3 = 24. Tu as ajouté 3 au lieu de le soustraire.")],
 7: [('31', '1+8*3+6', NOPAR), ('81', '(1+8)*(3+6)', ADD1)],
 8: [('150', '(22+(9-6))*6', G2D), ('43', '22+21', "Erreur de table : 3 × 6 = 18 (et non 21).")],
 9: [('20', '6+14', "Erreur de division : 36 ÷ 9 = 4 (et non 6)."), ('50', '36+14', "Tu as oublié la division : il faut d'abord calculer 36 ÷ 9 = 4.")],
 10: [('36', '3*14-6', NOPAR), ('21', '3*7', "Erreur de soustraction : 14 − 6 = 8 (et non 7).")],
 11: [('33', '33', "Erreur de division : 90 ÷ 3 = 30 (et non 33)."), ('270', '9*10*3', MULDIV)],
 12: [('22', '(27+39)/3', G2D), ('144', '27+39*3', MULDIV)],
 13: [('30', '5*(7-1)', SUB1), ('36', '5*7+1', "Le signe est « − » : 35 − 1 = 34. Tu as ajouté 1 au lieu de le soustraire.")],
 14: [('32', '7*8-24', "Erreur de table : 8 × 8 = 64 (et non 56)."), ('88', '8*8+24', "Le signe est « − » : 64 − 24 = 40. Tu as ajouté au lieu de soustraire.")],
 15: [('22', '2+5*3+5', NOPAR), ('56', '(2+5)*(3+5)', ADD1)],
 16: [('36', '(8+(7-3))*3', G2D), ('6', '8+7-3*3', NOPAR)],
 17: [('72', '(4*5+4)*3', G2D), ('108', '4*(5+4)*3', ADD1)],
 18: [('34', '3+7*3+10', NOPAR), ('130', '(3+7)*(3+10)', ADD1)],
 19: [('6', '60/(3+7)', DIV1), ('187', '60*3+7', MULDIV)],
 20: [('24.5', '(1+48)/2', G2D), ('97', '1+48*2', MULDIV)],
 21: [('48', '(4+(5-1))*6', G2D), ('3', '4+5-1*6', NOPAR)],
 22: [('126', '(48-6)*3', G2D), ('66', '48+6*3', "Le signe est « − » : 48 − 18 = 30. Tu as ajouté au lieu de soustraire.")],
 23: [('23', '3+4*3+8', NOPAR), ('77', '(3+4)*(3+8)', ADD1)],
 24: [('42', '(4*4+5)*2', G2D), ('72', '4*(4+5)*2', ADD1)],
 25: [('180', '(3*6+2)*9', G2D), ('216', '3*(6+2)*9', ADD1)],
}

tuiles = []
for p in P:
    n, e, a = p['num'], p['expr'], p['answer']
    assert ev(tok(e)) == a, p
    lines = [('', 'A = ' + e)] + [(lab, '= ' + s) for lab, s in steps(e)]
    corr = corr_lines(lines) + '<div style="margin-top:4px"><b>Résultat : %s</b></div>' % a
    faux = []
    for v, rec, why in W[n]:
        assert abs(eval(rec) - float(v)) < 1e-9, (n, v, rec)
        assert F(v) != a, (n, v)
        faux.append({'v': nb(F(v)), 'pourquoi': why})
    tuiles.append({'q': 'Calcule en respectant les priorités :<span class="expr">' + e.replace('-', MINUS) + ' = ?</span>',
                   'ok': str(a), 'faux': faux, 'corr': corr})
check_tiles(FN, tuiles)

d, pal = load_redessin(FN)
rappel = """<p><b>Ordre des priorités</b> (leçon « Enchaînement d'opérations ») :</p>
<ul><li><b>1<sup>er</sup></b> : les calculs entre <b>parenthèses</b> (les plus internes d'abord) ;</li>
<li><b>2<sup>e</sup></b> : les <b>multiplications et divisions</b>, de gauche à droite ;</li>
<li><b>3<sup>e</sup></b> : les <b>additions et soustractions</b>, de gauche à droite.</li></ul>
<p>Exemple : 8 + 3 × (5 + 2)<br>( ) d'abord : = 8 + 3 × 7<br>× avant + : = 8 + 21<br>= 29</p>
<p>❌ Ne pas faire : 3 + 4 × 5 = 7 × 5. On calcule 4 × 5 = 20 d'abord, donc 3 + 20 = 23.</p>"""
data = {'nom': 'un sapin de Noël décoré', 'palette': pal, 'GRID': d['GRID'], 'tuiles': tuiles,
        'rappel': rappel, 'mots': {'case': 'case', 'verbe': 'Brode'}}

skin = skin_css(
    {'bg': '#f3ede2', 'card': '#fffdf8', 'card2': '#f6efe3', 'ink': '#2b2320', 'ink2': '#6d5f55', 'line': '#e2d6c4',
     'acc': '#b0283a', 'acc-ink': '#fff', 'ok': '#2b8a3e', 'ok-bg': '#e8f6ec', 'ko': '#c92a2a', 'ko-bg': '#fdecec',
     'frame': '#e8dfcf', 'frame-line': '#d5c7ae', 'font': "'Nunito',sans-serif", 'font-t': "'Kalam',cursive"},
    {'bg': '#1f1a18', 'card': '#2a2321', 'card2': '#342b28', 'ink': '#f1e9e1', 'ink2': '#c2b3a6', 'line': '#4a3f3a',
     'acc': '#ff8a97', 'acc-ink': '#2a1015', 'ok': '#69db7c', 'ok-bg': '#1d3324', 'ko': '#ff8787', 'ko-bg': '#3b1f1f',
     'frame': '#d9cfbd', 'frame-line': '#a89880'},
    "body{background-image:radial-gradient(rgba(120,90,60,.13) 1px,transparent 1.4px);background-size:9px 9px}"
    ".pxb-wrap{border:3px dashed var(--acc);outline:6px solid var(--frame);outline-offset:-12px}"
    ".px-head h1{color:var(--acc)}")
build(FN, fonts='family=Kalam:wght@700&family=Nunito:wght@400;600;700;800', skin=skin, body_cls='px-croix',
      kick='Atelier de broderie · 5e · Enchaînement d\'opérations',
      h1='Le canevas des priorités',
      sub='Calcule chaque case en respectant les priorités, repère le motif de ton résultat, puis brode la case point par point. Quel dessin va apparaître ?',
      data=data)
print('ok', FN)
