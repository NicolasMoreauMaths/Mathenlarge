from c4 import *
FN = '5eme_ch5_exerciseur5.html'
s = old_src(FN)
P = json.loads(re.search(r'const P=(\[.*?\]);', s).group(1))
def isp(n): return n > 1 and all(n % k for k in range(2, int(n**.5) + 1))
def divs(n): return [k for k in range(1, n + 1) if n % k == 0]
def facto(n):
    f = []; k = 2
    while n > 1:
        while n % k == 0: f.append(k); n //= k
        k += 1
    return f
def dtab(n):
    rows = []; m_ = n
    for p in facto(n): rows.append((m_, p)); m_ //= p
    rows.append((1, ''))
    return '<span class="dtab">' + ''.join('<span>%s</span><span>%s</span>' % r for r in rows) + '</span>'
def eucl(a, b): q, r = divmod(a, b); return '%d = %d × %d + %d &nbsp;(avec %d &lt; %d)' % (a, b, q, r, r, b)
def gcd_(a, b): return max(set(divs(a)) & set(divs(b)))
def primes(a, b): return [k for k in range(a, b + 1) if isp(k)]
X = {}
X[1] = (len(facto(48)), [(4, "48 = 2 × 2 × 2 × 6 n'est pas fini : 6 n'est pas premier (6 = 2 × 3). On continue le tableau jusqu'à 1."),
                         (2, "On compte <b>tous</b> les facteurs avec leurs répétitions, pas seulement les nombres premiers différents (2 et 3).")],
        dtab(48) + '<div>48 = 2 × 2 × 2 × 2 × 3 → <b>5 facteurs</b></div>')
X[2] = (15 // 5, [(75, "Tu as multiplié : 15 × 5 = 75. Ici on divise : 15 ÷ 5 = 3 car 5 × 3 = 15."), (10, "Tu as soustrait : 15 − 5 = 10. Ici on divise : 5 × 3 = 15.")], lines(('', '5 × 3 = 15 donc 15 ÷ 5 = <b>3</b>')))
assert facto(49)[0] == 7
X[3] = (7, [(1, "1 n'est pas un nombre premier (il n'a qu'un seul diviseur)."), (3, "49 n'est pas divisible par 3 : 4 + 9 = 13 n'est pas un multiple de 3.")],
        lines(('2 ?', '49 est impair : non'), ('3 ?', '4 + 9 = 13 : non'), ('5 ?', 'ne finit pas par 0 ou 5 : non'), ('7 ?', '49 = 7 × 7 : <b>oui</b>')) + dtab(49))
X[4] = (len(primes(2, 3)), [(0, "« Inclus » : 2 et 3 font partie de la liste, et ils sont tous les deux premiers."), (1, "2 est premier aussi : ses seuls diviseurs sont 1 et 2 (c'est le seul nombre premier pair).")],
        lines(('', '2 : diviseurs 1 et 2 → premier'), ('', '3 : diviseurs 1 et 3 → premier'), ('', '<b>2 nombres premiers</b>')))
X[5] = (facto(35)[0], [(7, "7 est un facteur premier de 35, mais pas le plus petit : 35 = 5 × 7."), (1, "1 n'est pas premier. On teste 2, 3, 5… dans l'ordre.")],
        lines(('2 ?', '35 est impair : non'), ('3 ?', '3 + 5 = 8 : non'), ('5 ?', 'finit par 5 : <b>oui</b>, 35 = 5 × 7')))
X[6] = (max(primes(2, 5)), [(3, "3 est premier mais pas le plus grand : 5 est premier et plus petit que 6."), (4, "4 n'est pas premier : 4 = 2 × 2.")],
        lines(('', 'Inférieurs à 6 : 5, 4, 3, 2'), ('', '5 : diviseurs 1 et 5 → premier → <b>5</b>')))
X[7] = (28 % 10, [(2, "2 est le <b>quotient</b>, pas le reste."), (18, "Le reste doit être <b>plus petit que le diviseur</b> 10 : on peut encore enlever 10.")], lines(('', eucl(28, 10)), ('', 'Le reste est <b>8</b>.')))
X[8] = (gcd_(27, 45), [(3, "3 divise bien 27 et 45, mais ce n'est pas le <b>plus grand</b> diviseur commun."), (5, "5 divise 45 mais pas 27.")],
        lines(('27', ' ; '.join(map(str, divs(27)))), ('45', ' ; '.join(map(str, divs(45)))), ('commun', 'le plus grand diviseur commun est <b>9</b>')))
X[9] = (46 // 2, [(22, "Erreur de calcul : 2 × 22 = 44, pas 46."), (92, "Tu as multiplié : 46 × 2 = 92. Ici on divise.")], lines(('', '2 × 23 = 46 donc 46 ÷ 2 = <b>23</b>')))
X[10] = (len(primes(2, 11)), [(4, "« Inclus » : 2 et 11 comptent, et 11 est premier."), (6, "9 n'est pas premier : 9 = 3 × 3.")], lines(('', 'Premiers : 2 ; 3 ; 5 ; 7 ; 11 → <b>5</b>'), ('', '4, 6, 8, 9, 10 ne sont pas premiers')))
assert [d for d in range(10) if (120 + d) % 7 == 0] == [6]
X[11] = (6, [(7, "127 = 7 × 18 + 1 : le reste n'est pas 0, donc 127 n'est pas divisible par 7."), (0, "120 = 7 × 17 + 1 : le reste n'est pas 0.")], lines(('', '126 = 7 × 18 + 0 → reste 0 → divisible par 7'), ('', 'Le chiffre est <b>6</b>.')))
X[12] = (65 % 23, [(2, "2 est le <b>quotient</b>, pas le reste."), (42, "Le reste doit être plus petit que 23 : on peut encore enlever 23 (42 − 23 = 19).")], lines(('', eucl(65, 23)), ('', 'Le reste est <b>19</b>.')))
X[13] = (33 // 3, [(10, "Erreur de calcul : 3 × 10 = 30, pas 33."), (99, "Tu as multiplié : 33 × 3 = 99. Ici on divise.")], lines(('', '3 × 11 = 33 donc 33 ÷ 3 = <b>11</b>')))
X[14] = (len(primes(1, 29)), [(11, "1 n'est pas premier : il n'a qu'un seul diviseur."), (9, "Tu en as oublié un : 2 est premier, et 29 aussi (inclus).")], lines(('', 'Premiers : 2 ; 3 ; 5 ; 7 ; 11 ; 13 ; 17 ; 19 ; 23 ; 29'), ('', '→ <b>10</b> nombres premiers')))
L15 = [72, 54, 18, 50, 45, 90]
X[15] = (sum(1 for n in L15 if n % 9 == 0), [(6, "50 n'est pas divisible par 9 : 5 + 0 = 5 n'est pas un multiple de 9."), (4, "90 est divisible par 9 : 9 + 0 = 9.")],
         lines(*[('', '%d : %s = %d → %s' % (n, ' + '.join(str(n)), sum(map(int, str(n))), 'oui' if n % 9 == 0 else 'non')) for n in L15]) + '<div>→ <b>5</b> nombres (critère : somme des chiffres multiple de 9)</div>')
X[16] = (12 // 3, [(36, "Tu as multiplié : 12 × 3 = 36. Ici on divise."), (9, "Tu as soustrait : 12 − 3 = 9. Ici on divise.")], lines(('', '3 × 4 = 12 donc 12 ÷ 3 = <b>4</b>')))
X[17] = (max(primes(2, 17)), [(19, "19 est premier mais il est plus grand que 18."), (15, "15 n'est pas premier : 15 = 3 × 5.")], lines(('', '17 : diviseurs 1 et 17 → premier, et 17 &lt; 18'), ('', 'Réponse : <b>17</b>')))
X[18] = (47 % 17, [(2, "2 est le <b>quotient</b>, pas le reste."), (30, "Le reste doit être plus petit que 17 : on peut encore enlever 17.")], lines(('', eucl(47, 17)), ('', 'Le reste est <b>13</b>.')))
X[19] = (15 // 3, [(45, "Tu as multiplié : 15 × 3 = 45. Ici on divise."), (12, "Tu as soustrait : 15 − 3 = 12. Ici on divise.")], lines(('', '3 × 5 = 15 donc 15 ÷ 3 = <b>5</b>')))
assert [d for d in range(10) if (100 + d) % 7 == 0] == [5]
X[20] = (5, [(7, "107 = 7 × 15 + 2 : le reste n'est pas 0."), (0, "100 = 7 × 14 + 2 : le reste n'est pas 0.")], lines(('', '105 = 7 × 15 + 0 → divisible par 7'), ('', 'Le chiffre est <b>5</b>.')))
X[21] = (gcd_(45, 55), [(11, "11 divise 55 mais pas 45."), (15, "15 divise 45 mais pas 55.")], lines(('45', ' ; '.join(map(str, divs(45)))), ('55', ' ; '.join(map(str, divs(55)))), ('commun', 'le plus grand est <b>5</b>')))
X[22] = (gcd_(36, 48), [(6, "6 divise bien 36 et 48, mais ce n'est pas le <b>plus grand</b> diviseur commun."), (4, "4 divise 36 et 48, mais 12 aussi, et 12 est plus grand.")],
         lines(('36', ' ; '.join(map(str, divs(36)))), ('48', ' ; '.join(map(str, divs(48)))), ('commun', 'le plus grand est <b>12</b>')))
X[23] = (primes(1, 20)[2], [(3, "1 n'est pas premier : la liste commence à 2. 2 ; 3 ; 5 → le 3<sup>e</sup> est 5."), (7, "7 est le 4<sup>e</sup> : 2 ; 3 ; 5 ; 7.")], lines(('', 'Nombres premiers : 2 ; 3 ; <b>5</b> ; 7 ; 11…')))
X[24] = (max(primes(2, 6)), [(7, "7 est premier mais il n'est pas <b>inférieur</b> à 7."), (6, "6 n'est pas premier : 6 = 2 × 3.")], lines(('', 'Inférieurs à 7 : 6, 5… → 5 est premier → <b>5</b>')))
X[25] = (len(divs(81)), [(3, "N'oublie pas 1 et 81 : tout nombre est divisible par 1 et par lui-même."), (4, "Liste complète : 1 ; 3 ; 9 ; 27 ; 81 (81 = 3 × 27 = 9 × 9).")], lines(('', 'Diviseurs de 81 : 1 ; 3 ; 9 ; 27 ; 81'), ('', '→ <b>5</b> diviseurs')))
# vérifications des mauvaises réponses qui dépendent d'un calcul
assert len(set(facto(48))) == 2 and 49 % 3 and 127 % 7 and 120 % 7 and 107 % 7 and 100 % 7 and 27 % 5 and 45 % 11 and 55 % 15
assert 27 % 3 == 0 == 45 % 3 and 36 % 6 == 0 == 48 % 6 and 36 % 4 == 0 == 48 % 4 and not isp(4) and not isp(15) and not isp(6) and not isp(9)
tuiles = []
for p in P:
    n = p['num']; good, faux, corr = X[n]
    assert good == p['answer'], (n, good)
    for v, _ in faux: assert v != good
    q = p['q'].replace('▢', '<span class="miss">▢</span>')
    tuiles.append({'q': q, 'ok': str(good), 'faux': [{'v': str(v), 'pourquoi': w} for v, w in faux], 'corr': corr})
finish(FN, tuiles)
G = old_grid(FN); C = old_colors(FN)
pal = [{'nom': n, 'hex': h} for n, h in zip(['fond', 'rouge', 'fuchsia', 'rose', 'orange', 'noir', 'mandarine'], C)]
check_pats(G, len(pal))
rappel = """<p><b>Division euclidienne</b> : dividende = diviseur × quotient + reste, avec <b>reste &lt; diviseur</b>. Ex. 29 = 3 × 9 + 2.</p>
<p><b>Divisible</b> : le reste de la division euclidienne est 0. Critères : par 2 (unités 0, 2, 4, 6, 8), par 5 (0 ou 5), par 10 (0), par 3 / par 9 (somme des chiffres multiple de 3 / de 9).</p>
<p><b>Nombre premier</b> : exactement deux diviseurs, 1 et lui-même (1 n'est pas premier). 2 ; 3 ; 5 ; 7 ; 11 ; 13 ; 17 ; 19 ; 23 ; 29…</p>
<p><b>Décomposition en facteurs premiers</b> : tableau des divisions successives par le plus petit nombre premier possible.</p>
<p style="text-align:center">""" + dtab(132) + """<br>132 = 2 × 2 × 3 × 11</p>"""
data = {'nom': 'un perroquet', 'palette': pal, 'GRID': G, 'tuiles': tuiles, 'rappel': rappel,
        'mots': {'case': 'dalle', 'verbe': 'Pose'}}
skin = skin_css(
    {'bg': '#f1ebe1', 'card': '#fffdf9', 'card2': '#f5eee4', 'ink': '#2c2a26', 'ink2': '#6c665c', 'line': '#e0d6c6',
     'acc': '#0f6e6a', 'acc-ink': '#fff', 'ok': '#2b8a3e', 'ok-bg': '#e6f5ea', 'ko': '#c92a2a', 'ko-bg': '#fdecec',
     'frame': '#d9cdb8', 'frame-line': '#b9a98d', 'font': "'Karla',sans-serif", 'font-t': "'Abril Fatface',serif"},
    {'bg': '#191714', 'card': '#24211d', 'card2': '#2e2a25', 'ink': '#f1ebe1', 'ink2': '#c2b8a8', 'line': '#433d35',
     'acc': '#5fd0c8', 'acc-ink': '#062624', 'ok': '#69db7c', 'ok-bg': '#183022', 'ko': '#ff8787', 'ko-bg': '#3a1f22',
     'frame': '#cbbfa9', 'frame-line': '#8f8068'},
    ".px-ciment{--gap-px:2px}"
    ".px-ciment .pxt{background:#efe8da;padding:1px}"
    ".px-ciment .pxc{border-radius:1px;box-shadow:inset 0 0 0 1px rgba(0,0,0,.12)}"
    ".px-ciment .pxc::after{content:'';position:absolute;inset:22%;border-radius:50%;background:radial-gradient(circle,rgba(255,255,255,.28) 0 30%,transparent 32%),conic-gradient(from 45deg,rgba(0,0,0,.09) 0 25%,rgba(255,255,255,.12) 0 50%,rgba(0,0,0,.09) 0 75%,rgba(255,255,255,.12) 0);pointer-events:none}"
    ".pxb-wrap{border-radius:6px;background:repeating-conic-gradient(var(--frame) 0 25%,var(--frame-line) 0 50%) 0 0/22px 22px;padding:16px}"
    ".pxb{background:#efe8da;padding:3px;border-radius:3px}"
    "body{background-image:radial-gradient(circle at 12px 12px,rgba(15,110,106,.10) 3px,transparent 3.5px);background-size:24px 24px}"
    ".px-head h1{color:var(--acc);letter-spacing:.02em}"
    ".miss{display:inline-block;padding:0 3px;border:2px dashed var(--acc);border-radius:4px;color:var(--acc);font-weight:900}")
build(FN, fonts='family=Abril+Fatface&family=Karla:wght@400;600;700;800', skin=skin, body_cls='px-ciment',
      kick='Atelier carreaux de ciment · 5e · Multiples, diviseurs, nombres premiers',
      h1='Le carrelage des diviseurs',
      sub='Réponds à la question de chaque dalle, repère le motif de ta réponse, puis pose les carreaux toi-même. Quel oiseau va apparaître ?',
      data=data)
print('ok', FN)
