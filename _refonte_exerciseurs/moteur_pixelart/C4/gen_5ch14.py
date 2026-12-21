from c4 import *
FN = '5eme_ch14_exerciseur3.html'
s = old_src(FN)
P = re.findall(r'\{cat:"(.*?)",\s*q:"(.*?)",\s*ans:"(.*?)"\}', s)
assert len(P) == 25
def grp(n): return '{:,}'.format(n).replace(',', ' ')
def hm(sec, unit=None):
    """durée (s) -> texte ; unit force une unité unique ('min', 's', 'h', 'j')"""
    if unit == 's': return grp(sec) + ' s'
    if unit == 'min': assert sec % 60 == 0; return grp(sec // 60) + ' min'
    if unit == 'j': assert sec % 86400 == 0; return str(sec // 86400) + ' j'
    assert sec % 60 == 0; m_ = sec // 60; h, mm = divmod(m_, 60)
    if h and mm: return '%d h %d min' % (h, mm)
    if h: return '%d h' % h
    return '%d min' % mm
H, M = 3600, 60
def t(h, m): return h * H + m * M
def hh(x): return '%d h %02d' % (x // H, x % H // M)
# --- correction d'une durée entre deux horaires : SOUSTRACTION arrivée − départ,
#     heures avec heures, minutes avec minutes ; on emprunte 1 h = 60 min si besoin (méthode du prof, 5eme_ch14_exercice2) ---
def hmin(h, m): return '%d h %02d min' % (h, m)
def corr_int(a, b):
    ha, ma = a // H, a % H // M; hb, mb = b // H, b % H // M
    L = [('Durée', 'arrivée − départ = %s − %s' % (hmin(hb, mb), hmin(ha, ma)))]
    if mb < ma:
        L.append(('Emprunt', '%d &lt; %d : on emprunte 1 h = 60 min → %s = %s' % (mb, ma, hmin(hb, mb), hmin(hb - 1, mb + 60))))
        hb, mb = hb - 1, mb + 60
    dh, dm = hb - ha, mb - ma
    assert dh * H + dm * M == b - a
    fin = (' = <b>%d min</b>' % dm) if dh == 0 else (' = <b>%d h</b>' % dh if dm == 0 else '')
    L.append(('Calcul', '%s − %s = %s%s' % (hmin(hb, mb), hmin(ha, ma), hmin(dh, dm), fin)))
    return lines(*L)
def ptab(u1, u2, r1, r2, a, b):
    return '<table class="ptab"><tr><td></td><td>%s</td><td>%s</td></tr><tr><td>Égalité</td><td>%s</td><td>%s</td></tr><tr><td>Durée</td><td>%s</td><td>%s</td></tr></table>' % (u1, u2, r1, r2, a, b)
def corr_conv(val, u_from, u_to, res_txt, extra=''):
    ref = {('s', 'min'): ('min', 's', '1', '60'), ('min', 's'): ('min', 's', '1', '60'), ('min', 'h'): ('h', 'min', '1', '60'),
           ('h', 'min'): ('h', 'min', '1', '60'), ('h', 'j'): ('j', 'h', '1', '24'), ('s', 'h'): ('h', 's', '1', '3 600')}[(u_from, u_to)]
    c1, c2, r1, r2 = ref
    if u_from == c1: tab = ptab(c1, c2, r1, r2, grp(val), '?'); calc = '? = %s × %s ÷ %s' % (grp(val), r2, r1)
    else: tab = ptab(c1, c2, r1, r2, '?', grp(val)); calc = '? = %s × %s ÷ %s' % (grp(val), r1, r2)
    return tab + lines(('Produit en croix', calc)) + extra + '<div style="margin-top:4px"><b>Résultat : %s</b></div>' % res_txt
D100 = "Attention : 1 h = <b>60</b> min (et 1 min = 60 s), pas 100. On ne calcule pas les durées comme des nombres décimaux."
X = []
# 1
a, b = t(10, 5), t(10, 20); X.append((b - a, None, corr_int(a, b), [(25 * M, "Tu as additionné 5 et 20. Pour une durée, on fait arrivée − départ : 20 − 5 = 15 min."), (20 * M, "On part de 10 h 05, pas de 10 h 00 : 20 − 5 = 15 min.")]))
# 2
X.append((1200, 'min', corr_conv(1200, 's', 'min', '20 min'), [(12 * M, D100), (72000 * M, "Tu as multiplié par 60. Pour passer des secondes aux minutes (unité plus grande), on <b>divise</b> par 60.")]))
# 3
a, b = t(9, 0), t(12, 0); X.append((b - a, None, corr_int(a, b), [(2 * H, "On soustrait les heures : 12 h − 9 h = 3 h (et 0 min − 0 min = 0 min)."), (4 * H, "On soustrait les heures : 12 h − 9 h = 3 h (et 0 min − 0 min = 0 min).")]))
# 4
X.append((1800, 'min', corr_conv(1800, 's', 'min', '30 min'), [(18 * M, D100), (108000 * M, "Tu as multiplié par 60. Pour passer des secondes aux minutes, on <b>divise</b> par 60.")]))
# 5
a, b = t(14, 10), t(14, 55); X.append((b - a, None, corr_int(a, b), [(65 * M, "65 min", "Tu as additionné 10 et 55. Pour une durée, on fait arrivée − départ : 55 − 10 = 45 min."), (55 * M, "On part de 14 h 10, pas de 14 h 00 : 55 − 10 = 45 min.")]))
# 6
X.append((3600, None, corr_conv(3600, 's', 'h', '1 h'), [(36 * H, "1 h = 3 600 s (60 × 60), pas 100 s. 3 600 s ÷ 3 600 = 1 h."), (60 * H, "3 600 s = 60 <b>min</b>, et 60 min = 1 h. Attention à l'unité demandée (heures).")]))
# 7
a, b = t(8, 30), t(9, 45); X.append((b - a, None, corr_int(a, b), [(15 * M, "Tu as oublié les heures : 9 h 45 min − 8 h 30 min → 9 − 8 = 1 h et 45 − 30 = 15 min, soit 1 h 15 min."), (t(1, 45), "Tu as gardé les 45 min de l'arrivée : il faut aussi soustraire les minutes, 45 − 30 = 15 min. Durée : 1 h 15 min.")]))
# 8
a, b = t(14, 32), t(15, 21); X.append((b - a, None, corr_int(a, b), [(89 * M, "89 min", D100 + " (1521 − 1432 = 89 n'a pas de sens ici)"), (t(1, 11), "Tu as fait 32 − 21 au lieu de 21 − 32. Comme 21 &lt; 32, on emprunte 1 h = 60 min : 15 h 21 min = 14 h 81 min, puis 14 h 81 min − 14 h 32 min = 49 min.")]))
# 9
a, b = t(20, 15), t(22, 45); X.append((b - a, None, corr_int(a, b), [(2 * H, "Tu as oublié les minutes : 22 h 45 min − 20 h 15 min → 22 − 20 = 2 h et 45 − 15 = 30 min."), (30 * M, "Tu as oublié les heures : 22 − 20 = 2 h, en plus de 45 − 15 = 30 min.")]))
# 10
X.append((5400, None, corr_conv(5400, 's', 'min', '90 min = 60 min + 30 min = 1 h 30 min'), [(t(1, 50), "5 400 s = 90 min = 1,5 h, mais 1,5 h = 1 h <b>30</b> min (0,5 h = 30 min), pas 1 h 50 min."), (54 * M, D100)]))
# 11
a, b = t(8, 0), t(11, 45); X.append((b - a, None, corr_int(a, b), [(3 * H, "Tu as oublié les minutes : 11 h 45 min − 8 h 00 min → 11 − 8 = 3 h et 45 − 0 = 45 min."), (t(4, 15), "Heures avec heures, minutes avec minutes : 11 − 8 = 3 h et 45 − 0 = 45 min, soit 3 h 45 min.")]))
# 12
X.append((150 * M, None, corr_conv(150, 'min', 'h', '2,5 h = 2 h 30 min', lines(('', '150 = 2 × 60 + 30'))), [(t(1, 50), D100 + " 150 min = 2 × 60 min + 30 min."), (t(2, 50), "150 min = 2,5 h, mais 0,5 h = <b>30</b> min (pas 50 min).")]))
# 13
a, b = t(15, 8), t(15, 57); X.append((b - a, None, corr_int(a, b), [(65 * M, "65 min", "Tu as additionné 8 et 57. Pour une durée, on fait arrivée − départ : 57 − 8 = 49 min."), (t(1, 49), "Les heures sont les mêmes : 15 − 15 = 0 h. Il reste 57 − 8 = 49 min.")]))
# 14
X.append((75 * M, None, corr_conv(75, 'min', 'h', '1 h 15 min', lines(('', '75 = 60 + 15'))), [(t(1, 25), "75 min = 1,25 h, mais 0,25 h = <b>15</b> min (pas 25 min)."), (t(7, 30), "75 min, ce n'est pas 7 h 30 : 75 = 60 + 15, donc 1 h et 15 min.")]))
# 15
a, b = t(16, 45), t(18, 45); X.append((b - a, None, corr_int(a, b), [(t(2, 45), "Minutes avec minutes : 45 − 45 = 0 min. Heures avec heures : 18 − 16 = 2 h."), (H, "On soustrait les heures : 18 − 16 = 2 h (et 45 − 45 = 0 min).")]))
# 16
X.append((120, 's', corr_conv(2, 'min', 's', '120 s'), [(200, D100), (30, "Tu as divisé : 60 ÷ 2 = 30. Pour passer des minutes aux secondes (unité plus petite), on <b>multiplie</b> par 60.")]))
# 17
a, b = t(19, 46), t(21, 10); X.append((b - a, 'min', corr_int(a, b) + lines(('En minutes', '1 h 24 min = 60 min + 24 min = <b>84 min</b>')), [(164 * M, D100 + " (2110 − 1946 = 164 n'a pas de sens ici)"), (96 * M, "Tu as fait 46 − 10 au lieu de 10 − 46. Comme 10 &lt; 46, on emprunte 1 h = 60 min : 21 h 10 min = 20 h 70 min, puis 20 h 70 min − 19 h 46 min = 1 h 24 min = 84 min.")]))
# 18
X.append((5400, 's', corr_conv(90, 'min', 's', '5 400 s', lines(('', '1 h 30 min = 60 min + 30 min = 90 min'))), [(1800, "Tu n'as converti que les 30 min : il faut d'abord écrire 1 h 30 min = 90 min, puis 90 × 60 = 5 400 s."), (9000, D100 + " 1 h 30 min = 90 min.")]))
# 19
X.append((84 * M, 'min', lines(('', '1 h = 60 min'), ('', '1 h 24 min = 60 min + 24 min = <b>84 min</b>')), [(124 * M, D100 + " 1 h = 60 min, donc 60 + 24 = 84."), (25 * M, "Tu as oublié de convertir l'heure : 1 h = 60 min, à ajouter aux 24 min.")]))
# 20
X.append((3 * H, 'min', corr_conv(3, 'h', 'min', '180 min'), [(300 * M, D100), (20 * M, "Tu as divisé : 60 ÷ 3 = 20. Pour passer des heures aux minutes, on <b>multiplie</b> par 60.")]))
# 21
a, b = t(14, 15), t(17, 15); X.append((b - a, None, corr_int(a, b), [(t(3, 30), "Minutes avec minutes : 15 − 15 = 0 min. Heures avec heures : 17 − 14 = 3 h."), (4 * H, "On soustrait les heures : 17 − 14 = 3 h (et 15 − 15 = 0 min).")]))
# 22
X.append((240, 'min', corr_conv(240, 's', 'min', '4 min'), [(144, "2,4 min", D100 + " (240 ÷ 100 = 2,4 n'a pas de sens ici)"), (14400 * M, "Tu as multiplié par 60. Pour passer des secondes aux minutes, on <b>divise</b> par 60.")]))
# 23
X.append((90 * M, 'min', lines(('', '1 h = 60 min'), ('', '1 h 30 min = 60 min + 30 min = <b>90 min</b>')), [(130 * M, D100 + " 1 h = 60 min, donc 60 + 30 = 90."), (31 * M, "Tu as oublié de convertir l'heure : 1 h = 60 min, à ajouter aux 30 min.")]))
# 24
X.append((48 * H, 'j', corr_conv(48, 'h', 'j', '2 j'), [(86400 * 4, "1 jour = <b>24</b> h (pas 12 h) : 48 ÷ 24 = 2."), (86400, "48 h, c'est 24 h + 24 h, donc 2 jours (1 jour = 24 h).")]))
# 25
a, b = t(9, 20), t(12, 20); X.append((b - a, None, corr_int(a, b), [(t(3, 20), "Minutes avec minutes : 20 − 20 = 0 min. Heures avec heures : 12 − 9 = 3 h."), (2 * H, "On soustrait les heures : 12 − 9 = 3 h (et 20 − 20 = 0 min).")]))
FMT = {None: None}
tuiles = []
for i, ((cat, q, ans), (good, unit, corr, errs)) in enumerate(zip(P, X)):
    g = hm(good, unit)
    assert g == ans, (i + 1, g, ans)
    faux = []
    for e_ in errs:
        v, w = e_[0], e_[-1]
        assert v != good and v > 0, (i + 1, v)
        sh = e_[1] if len(e_) == 3 else hm(v, unit)
        faux.append({'v': sh, 'pourquoi': w})
    qh = '<b style="color:var(--acc)">' + cat + '</b> · ' + q
    tuiles.append({'q': qh, 'ok': g, 'faux': faux, 'corr': corr})
finish(FN, tuiles)
G = old_grid(FN); C = old_colors(FN)
# image en 2 couleurs : une 3e couleur (gris) est ajoutée pour que les 3 motifs proposés soient différents
pal = [{'nom': 'blanc', 'hex': C[0]}, {'nom': 'noir', 'hex': C[1]}, {'nom': 'gris', 'hex': '#9c9a92'}]
REMAP = [[1, 0, 2], [2, 0, 1]]   # motif inversé (comme l'ancien) et motif gris
check_pats(G, 3, REMAP)
rappel = """<p><b>Égalités à connaître</b> : 1 min = 60 s &nbsp;·&nbsp; 1 h = 60 min &nbsp;·&nbsp; 1 j = 24 h. (Pas 100 !)</p>
<p><b>Convertir</b> (leçon « Pourcentages, durées, échelles ») : tableau à deux colonnes, l'égalité de référence en première ligne, puis produit en croix.</p>
<table class="ptab"><tr><td></td><td>h</td><td>min</td></tr><tr><td>Égalité</td><td>1</td><td>60</td></tr><tr><td>Durée</td><td>?</td><td>90</td></tr></table>
<p style="text-align:center">? = 90 × 1 ÷ 60 = 1,5 h = 1 h 30 min</p>
<p><b>Durée entre deux horaires</b> : arrivée − départ, heures avec heures et minutes avec minutes. Si les minutes ne suffisent pas, on emprunte 1 h = 60 min. Ex. de 14 h 32 à 15 h 21 : 21 &lt; 32, donc 15 h 21 min = 14 h 81 min ; 14 h 81 min − 14 h 32 min = 0 h 49 min = <b>49 min</b>.</p>"""
data = {'nom': 'un panda', 'palette': pal, 'GRID': G, 'remap': REMAP, 'tuiles': tuiles, 'rappel': rappel,
        'mots': {'case': 'case', 'verbe': 'Verse'}}
skin = skin_css(
    {'bg': '#f3e6cc', 'card': '#fffaf0', 'card2': '#f7ecd6', 'ink': '#3b2f1e', 'ink2': '#76654b', 'line': '#e4d3b0',
     'acc': '#b5651d', 'acc-ink': '#fff', 'ok': '#2f8a4a', 'ok-bg': '#e6f4ea', 'ko': '#c2362f', 'ko-bg': '#fbe9e7',
     'frame': '#e0c896', 'frame-line': '#b8995e', 'font': "'Lexend',sans-serif", 'font-t': "'Fraunces',serif"},
    {'bg': '#1d1810', 'card': '#28211a', 'card2': '#332a20', 'ink': '#f5ead6', 'ink2': '#cbb894', 'line': '#4b3f2e',
     'acc': '#f0b066', 'acc-ink': '#2a1806', 'ok': '#6fd98b', 'ok-bg': '#1c3324', 'ko': '#ff8a80', 'ko-bg': '#3b1f1c',
     'frame': '#cdb47e', 'frame-line': '#8f7748'},
    # art du sable : grain fin sur chaque pixel
    ".px-sable .pxc{box-shadow:inset 0 0 0 .5px rgba(0,0,0,.08)}"
    ".px-sable .pxc::after{content:'';position:absolute;inset:0;pointer-events:none;"
    "background:radial-gradient(rgba(255,255,255,.35) .7px,transparent 1px) 0 0/3px 3px,radial-gradient(rgba(0,0,0,.18) .7px,transparent 1px) 1.5px 1px/4px 4px}"
    ".pxb-wrap{border-radius:40px 40px 40px 40px/18px 18px 18px 18px;border-top:12px solid #8a5a2b;border-bottom:12px solid #8a5a2b;padding:16px 12px}"
    "body{background-image:radial-gradient(rgba(181,101,29,.10) 1px,transparent 1.3px);background-size:7px 7px}"
    ".px-head h1{color:var(--acc);font-weight:800}")
build(FN, fonts='family=Fraunces:wght@800&family=Lexend:wght@400;600;700', skin=skin, body_cls='px-sable',
      kick='Atelier du sablier · 5e · Durées',
      h1='Le tableau de sable des durées',
      sub='Calcule chaque durée, repère le motif de ta réponse, puis verse le sable dans la case toi-même. Quel animal va apparaître ?',
      data=data)
print('ok', FN)
