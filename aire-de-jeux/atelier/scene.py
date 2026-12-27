"""L'aire de jeux, construite en 17 étapes (une par question réussie), puis l'inauguration (étape 18).
Ce fichier ne fait que poser les objets : chacun est rangé à son étape, avec O.a_l_etape(n).
Un objet du chantier peut disparaître : retire(objets, n) l'enlève à partir de l'étape n."""
import bpy, math, random
from mathutils import Vector, Matrix
import outils as O

FIN = {}                                  # objet -> étape à partir de laquelle il n'est plus là
BALANCOIRES = []                          # pivots des deux balançoires (pour l'animation de la fin)
GLISSE = {}                               # la glissière : haut, bas, et l'enfant qui descend
def retire(objets, n):
    for o in objets: FIN[o] = n
def depuis(k):
    """Tous les objets rangés depuis le repère k (pris avec repere())."""
    return O.E.get(O.etape, [])[k:]
def repere(): return len(O.E.get(O.etape, []))

# ─── les mesures du terrain ───
X0, X1, Y0, Y1 = -5.5, 8.1, -4.4, 3.75                    # le terrain de l'aire de jeux
RH, RV = 4.75, -6.6                                       # la route du fond (y) et la route de gauche (x) : elles se croisent en A
PORTAIL = (.9, -4.2)
PORTIQUE = (.5, 2.35)
TOUR = (6.25, 2.0)
CAGE = (5.25, -1.95)
KIOSQUE = (-3.55, 2.3)
TABLE = (-2.35, -.2)
TA, TB, TC = (-4.85, -1.0), (-4.85, -3.75), (-1.5, -3.75)  # le parterre triangulaire ABC

def fait(M):
    sol(M); chantier(M)
    O.a_l_etape(1); pelouse(M)
    O.a_l_etape(2); arbres(M)
    O.a_l_etape(3); cage(M)
    O.a_l_etape(4); portique(M)
    O.a_l_etape(5); parterre(M)
    O.a_l_etape(6); fleurs(M)
    O.a_l_etape(7); tour(M)
    O.a_l_etape(8); glissiere(M)
    O.a_l_etape(9); barre_et_sable(M)
    O.a_l_etape(10); cloture(M)
    O.a_l_etape(11); portail(M)
    O.a_l_etape(12); allee(M)
    O.a_l_etape(13); bancs(M)
    O.a_l_etape(14); table(M, TABLE, .35)
    O.a_l_etape(15); kiosque(M)
    O.a_l_etape(16); lampadaires(M)
    O.a_l_etape(17); fanions(M)
    O.a_l_etape(18); visiteurs(M)
    ouvrier(M)

def matieres():
    m, b = O.mat, O.bois
    return dict(
        socle=m('socle', '#e3e8ee', .8), talus=m('talus', '#e2c08c', .9), terre=O.tachete('terre', '#c8a577', '#b89365', 1.6), herbe=O.tachete('herbe', '#8ccc5e', '#7dc254', 1.3),
        herbe2=m('herbe2', '#7fc257', .95), route=m('route', '#5d6675', .9), pave=m('pave', '#e9e2d4', .9), blanc=m('blanc', '#fbf7ee', .55), noir=m('noir', '#1d2430', .5),
        gravier=O.tachete('gravier', '#f1e2c2', '#e8d6b0', 5), terreau=O.tachete('terreau', '#7d5536', '#6c472c', 6), sable=O.tachete('sable', '#f6dea6', '#f0d394', 5),
        chene=b('chene', '#c98a45', '#dba05b'), pin=b('pin', '#e8b36a', '#f3cc8d'), fonce=b('fonce', '#9a623a', '#aa7146'), peint=b('peint', '#fbf7ee', '#f3ecdc', .12),
        bleu=m('bleu', '#2f7fe0', .35), rouge=m('rouge', '#f2545b', .35), jaune=m('jaune', '#ffc531', .35), vert=m('vert', '#2fae6a', .4), orange=m('orange', '#ff8a3c', .3), violet=m('violet', '#8a63d9', .4), rose=m('rose', '#ff7fa6', .4),
        acier=m('acier', '#c9d2da', .28, Metallic=.85), chaine=m('chaine', '#59636e', .35, Metallic=.8), fonte=m('fonte', '#1f5a3c', .4), ardoise=m('ardoise', '#3f5670', .55),
        email=m('email', '#1c6b48', .18), creme=m('creme', '#fff4d8', .4), globe=m('globe', '#fff6d6', .3, **{'Emission Color': O.lin('#ffe9a8'), 'Emission Strength': 1.6}),
        signal=m('signal', '#ff6a2b', .5), tube=m('tube', '#aeb9c4', .3, Metallic=.8))

# ═══════════ 0 : le socle, les deux routes et le chantier ═══════════
def sol(M):
    O.a_l_etape(0)
    O.plaque(O.arrondi(-8.75, 8.75, -5.05, 6.05, 1.3), -.95, -.36, M['socle'], .1)
    O.plaque(O.arrondi(-8.55, 8.55, -4.85, 5.85, 1.15), -.36, 0, M['talus'], .05)
    O.plaque(O.arrondi(-8.5, 8.5, -4.8, 5.8, 1.1), 0, .035, M['herbe2'], .02)
    # les deux routes, perpendiculaires
    O.boite((0, RH, .03), (17, 1.5, .05), M['route'], .01); O.boite((RV, (-4.8+RH-.75)/2, .03), (1.5, RH-.75+4.8, .05), M['route'], .01); O.boite((RV, (RH+.75+5.8)/2, .03), (1.5, 5.8-RH-.75, .05), M['route'], .01)
    for i in range(14):
        x = -8.0+i*1.2
        if abs(x-RV) > 1.0: O.boite((x, RH, .058), (.55, .06, .01), M['blanc'], .003)
    for i in range(9):
        y = -4.3+i*1.05
        if abs(y-RH) > 1.0: O.boite((RV, y, .058), (.06, .5, .01), M['blanc'], .003)
    for k in range(5):                                     # passage piéton devant le terrain
        O.boite((RV-.56+k*.28, 2.75, .058), (.15, .8, .01), M['blanc'], .003)
    # les trottoirs, entre les routes et le terrain
    O.boite(((RV+.75+8.5)/2, RH-.92, .06), (8.5-RV-.75, .34, .12), M['pave'], .03)
    O.boite((RV+.92, (-4.8+RH-.75)/2, .06), (.34, RH-.75+4.8, .12), M['pave'], .03)
    # le terrain : de la terre, tant que la pelouse n'est pas posée
    O.plaque(O.arrondi(X0, X1, Y0, Y1, .5), .03, .075, M['terre'], .02)

def chantier(M):
    """Ce qui attend sur le terrain, et qui disparaît quand on s'en sert."""
    O.a_l_etape(0)
    k = repere()                                           # les barrières, jusqu'à la pose du portail
    for x, r in ((-.2, .15), (1.0, -.1), (2.15, .12)): O.prends('road', 'construction-barrier', (x, -4.05, .07), 4.6, r+math.pi/2)
    for x, y in ((-1.1, -3.9), (2.9, -3.95)): O.prends('road', 'construction-cone', (x, y, .07), 3.6)
    retire(depuis(k), 11)
    k = repere()                                           # les tubes du soudeur
    for i in range(5): O.barre((3.3, -3.5+i*.11, .13+.0*i), (5.6, -3.5+i*.11, .13), .05, M['tube'])
    for i in range(4): O.barre((3.3, -3.445+i*.11, .225), (5.6, -3.445+i*.11, .225), .05, M['tube'])
    retire(depuis(k), 3)
    k = repere()                                           # les planches du menuisier
    for j in range(3):
        for i in range(4): O.poutre((-3.2, 0.2+i*.2, .12+j*.09), (-1.0, 0.2+i*.2, .12+j*.09), .17, .07, M['pin'])
    for x in (-2.9, -1.3): O.poutre((x, .08, .04), (x, .96, .04), .1, .07, M['fonce'])
    retire(depuis(k), 13)
    k = repere()                                           # les rouleaux de pelouse
    for i, (x, y) in enumerate(((6.3, -3.3), (6.75, -3.3), (6.52, -3.3))):
        O.cyl((x, y, .3 if i < 2 else .68), .22, 1.1, M['herbe'], rot=(math.pi/2, 0, 0)); O.cyl((x, y, .3 if i < 2 else .68), .12, 1.12, M['terreau'], rot=(math.pi/2, 0, 0))
    retire(depuis(k), 1)
    k = repere()                                           # les piquets et le cordeau du géomètre
    P = [(X0+.35, Y0+.35), (X1-.35, Y0+.35), (X1-.35, Y1-.35), (X0+.35, Y1-.35)]
    for x, y in P: O.poutre((x, y, .05), (x, y, .5), .06, .06, M['pin']); O.boite((x, y, .5), (.075, .075, .08), M['rouge'], .01)
    for a, b in zip(P, P[1:]+P[:1]): O.barre((*a, .42), (*b, .42), .012, M['signal'], seg=8)
    retire(depuis(k), 10)
    k = repere()                                           # le tas de gravier, pour l'allée
    O.cyl((-.9, -1.6, .3), .75, .46, M['gravier'], r2=.12, seg=24); O.cyl((-.35, -2.0, .2), .45, .26, M['gravier'], r2=.08, seg=20)
    retire(depuis(k), 12)
    k = repere()                                           # les lisses blanches de la clôture
    for j in range(2):
        for i in range(5): O.poutre((6.0, .4+i*.13, .12+j*.1), (7.7, .4+i*.13, .12+j*.1), .1, .08, M['peint'])
    retire(depuis(k), 10)
    # le panneau du chantier, au coin des deux routes
    k = repere()
    for x in (-4.6, -3.0): O.poutre((x, 3.2, .05), (x, 3.2, 1.75), .09, .09, M['pin'])
    O.boite((-3.8, 3.14, 1.3), (2.0, .06, .95), M['creme'], .03); O.boite((-3.8, 3.105, 1.3), (1.86, .02, .81), M['email'], .01)
    O.texte('ICI, BIENTÔT', (-3.8, 3.09, 1.47), .2, M['creme']); O.texte('UNE AIRE DE JEUX', (-3.8, 3.09, 1.15), .165, M['creme'])
    retire(depuis(k), 15)

# ═══════════ 1 et 2 : la pelouse, les arbres ═══════════
def pelouse(M):
    O.plaque(O.arrondi(X0, X1, Y0, Y1, .5), .03, .1, M['herbe'], .03)
    for x, y, f in ((-4.9, 3.1, 'grass_large'), (7.5, 1.0, 'grass'), (3.3, -4.0, 'grass_large'), (-.6, 1.5, 'grass'), (7.4, -2.9, 'grass_large'), (2.5, -2.2, 'grass')):
        O.prends('nat', f, (x, y, .1), 1.5, x)

ARBRES = ((-4.9, 3.1, 'tree_default', 2.5), (-1.55, 3.2, 'tree_oak', 2.3), (2.75, 3.25, 'tree_detailed', 2.5), (7.45, 3.1, 'tree_default', 2.4), (7.5, -.4, 'tree_oak', 2.2),
          (-8.0, -3.4, 'tree_detailed', 2.2), (-8.0, -1.1, 'tree_default', 2.0), (-8.05, 1.2, 'tree_oak', 2.2), (7.6, 5.5, 'tree_default', 1.9), (-1.0, 5.55, 'tree_detailed', 1.8), (3.3, 5.5, 'tree_oak', 1.9))
def arbres(M):
    for i, (x, y, f, s) in enumerate(ARBRES): O.prends('nat', f, (x, y, .09), s, i*1.7)
    for x, y in ((-5.0, -4.0), (7.55, -4.0), (-7.9, .6), (-7.4, 5.5), (5.6, 5.55), (-4.6, 5.55)): O.prends('nat', 'plant_bushLarge', (x, y, .08), 1.7, x)

# ═══════════ 3 et 4 : le soudeur ═══════════
def cage(M):
    """La structure à grimper : sur chaque face, deux barres qui se croisent."""
    cx, cy = CAGE; a, b, h = 1.1, .8, 1.75; r = .05
    C = [(cx-a, cy-b), (cx+a, cy-b), (cx+a, cy+b), (cx-a, cy+b)]
    for x, y in C: O.barre((x, y, .08), (x, y, h), r, M['bleu']); O.boule((x, y, h), r*1.7, M['bleu'])
    for (p, q) in zip(C, C[1:]+C[:1]):
        O.barre((*p, h), (*q, h), r, M['bleu']); O.barre((*p, .9), (*q, .9), r*.85, M['bleu'])
    for (p, q), m in zip(zip(C, C[1:]+C[:1]), ('jaune', 'rouge', 'jaune', 'rouge')):          # les croisillons
        O.barre((*p, .9), (*q, h), r*.8, M[m]); O.barre((*q, .9), (*p, h), r*.8, M[m])
        O.boule(((p[0]+q[0])/2, (p[1]+q[1])/2, (h+.9)/2), r*1.6, M['acier'])
    for i in range(1, 6): x = cx-a+i*2*a/6; O.barre((x, cy-b, h), (x, cy+b, h), r*.75, M['rouge' if i % 2 else 'jaune'])   # l'échelle du haut
    for i in range(1, 4): z = .08+i*.2; O.barre((cx-a, cy-b, z), (cx-a, cy+b, z), r*.7, M['acier'])                        # les barreaux pour monter

def portique(M):
    """Le portique des deux balançoires. La traverse de chaque côté est parallèle au sol."""
    cx, cy = PORTIQUE; L, h, e = 1.65, 2.25, .85
    O.barre((cx-L-.12, cy, h), (cx+L+.12, cy, h), .065, M['rouge'])
    for s in (-1, 1):
        x = cx+s*L
        for t in (-1, 1): O.barre((x, cy+t*e, .08), (x, cy, h), .06, M['bleu'])
        k = .42; O.barre((x, cy-e*(1-k), .08+(h-.08)*k), (x, cy+e*(1-k), .08+(h-.08)*k), .045, M['jaune'])
        O.boule((x, cy, h), .1, M['rouge'])
    for dx in (-.75, .75):
        p = bpy.data.objects.new('pivot', None); O.S.collection.objects.link(p); p.location = (cx+dx, cy, h); O.note(p); k = repere()
        for t in (-.21, .21): O.barre((cx+dx+t, cy, h-.03), (cx+dx+t, cy, .56), .014, M['chaine'], seg=8)
        O.boite((cx+dx, cy, .53), (.52, .2, .05), M['noir'], .02)
        for o in depuis(k): o.parent = p; o.matrix_parent_inverse = Matrix.Translation(-p.location)
        BALANCOIRES.append(p)

# ═══════════ 5 et 6 : le jardinier ═══════════
def parterre(M):
    """Le parterre triangulaire ABC et la bordure [MN], parallèle à (BC) : AM = 2/3 de AB et AN = 2/3 de AC."""
    A, B, C = Vector(TA), Vector(TB), Vector(TC); m = A+(B-A)*2/3; n = A+(C-A)*2/3
    O.plaque([tuple(A), tuple(B), tuple(C)], .08, .2, M['terreau'], .02)
    for p, q in ((A, B), (B, C), (C, A)): O.poutre((p.x, p.y, .17), (q.x, q.y, .17), .09, .2, M['chene'])
    O.poutre((m.x, m.y, .19), (n.x, n.y, .19), .07, .16, M['pin'])
    for p in (A, B, C): O.cyl((p.x, p.y, .2), .08, .3, M['fonce'], seg=12)

def dans_triangle(a, b, c, n, marge=.22):
    P = []
    while len(P) < n:
        u, v = random.random(), random.random()
        if u+v > 1: u, v = 1-u, 1-v
        if min(u, v, 1-u-v) < marge/3: continue
        p = a+(b-a)*u+(c-a)*v
        if all((p-q).length > .3 for q in P): P.append(p)
    return P
def fleurs(M):
    A, B, C = Vector(TA), Vector(TB), Vector(TC); m = A+(B-A)*2/3; n = A+(C-A)*2/3
    random.seed(5)
    for i, p in enumerate(dans_triangle(A, m, n, 9)): O.prends('nat', ('flower_yellowA', 'flower_yellowB', 'flower_purpleA')[i % 3], (p.x, p.y, .19), 1.7, i)
    for i, p in enumerate(dans_triangle(m, B, C, 8)+dans_triangle(m, C, n, 6)): O.prends('nat', ('flower_redA', 'flower_redB', 'flower_purpleB', 'flower_redC')[i % 4], (p.x, p.y, .19), 1.7, i*2)
    for x, y in ((-4.45, -3.35), (-2.35, -3.4)): O.prends('nat', 'plant_bushSmall', (x, y, .19), 1.3, x)
    for i, p in enumerate(dans_triangle(A, m, n, 10, .18)): corolle(M, p, ('jaune', 'blanc', 'jaune', 'orange')[i % 4])
    for i, p in enumerate(dans_triangle(m, B, C, 12, .18)+dans_triangle(m, C, n, 9, .18)): corolle(M, p, ('rouge', 'rose', 'violet')[i % 3])
def corolle(M, p, c):
    h = .3+random.random()*.14; O.barre((p.x, p.y, .19), (p.x, p.y, .19+h), .016, M['vert'], seg=6)
    O.boule((p.x, p.y, .19+h), .085, M[c], (1, 1, .7)); O.boule((p.x, p.y, .19+h+.035), .035, M['jaune' if c != 'jaune' else 'orange'])

# ═══════════ 7, 8 et 9 : le toboggan ═══════════
HP = 1.9                                                    # hauteur de la plateforme
def tour(M):
    cx, cy = TOUR; d = .55
    for sx in (-1, 1):
        for sy in (-1, 1): O.poutre((cx+sx*d, cy+sy*d, .08), (cx+sx*d, cy+sy*d, 3.0), .13, .13, M['chene'])
    for i in range(6): O.poutre((cx-d-.06, cy-d+.09+i*.2, HP), (cx+d+.06, cy-d+.09+i*.2, HP), .19, .07, M['pin'])
    for sy in (-1, 1):                                      # les garde-corps de devant et de derrière
        O.boite((cx, cy+sy*d, HP+.42), (2*d-.13, .05, .55), M['jaune'], .02); O.poutre((cx-d, cy+sy*d, HP+.76), (cx+d, cy+sy*d, HP+.76), .09, .07, M['chene'])
    for sx in (-1, 1):
        for z in (.9,): O.poutre((cx+sx*d, cy-d, z), (cx+sx*d, cy+d, z), .08, .07, M['chene'])
    # le toit
    me = bpy.data.meshes.new('toit'); a = d+.28; z = 3.0
    me.from_pydata([(cx-a, cy-a, z), (cx+a, cy-a, z), (cx+a, cy+a, z), (cx-a, cy+a, z), (cx, cy, z+.75)], [], [(0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4), (3, 2, 1, 0)])
    o = bpy.data.objects.new('toit', me); O.S.collection.objects.link(o); me.materials.append(M['rouge']); O.note(o); O.boule((cx, cy, z+.78), .07, M['jaune'])
    # l'échelle, verticale comme dans l'énoncé
    for sy in (-1, 1): O.poutre((cx+d+.1, cy+sy*.27, .08), (cx+d+.1, cy+sy*.27, HP+.05), .07, .09, M['fonce'])
    for i in range(7): O.barre((cx+d+.1, cy-.27, .32+i*.25), (cx+d+.1, cy+.27, .32+i*.25), .03, M['acier'], seg=10)

def glissiere(M):
    cx, cy = TOUR; haut = Vector((cx-.55, cy, HP+.02)); bas = Vector((2.75, cy, .34)); bout = Vector((2.25, cy, .3))
    n = (bas-haut).cross(Vector((0, 1, 0))).normalized(); n = -n if n.z < 0 else n
    O.poutre(haut, bas, .62, .06, M['orange'], haut=n); O.poutre(bas, bout, .62, .06, M['orange'], haut=(0, 0, 1))
    for sy in (-1, 1):
        d = Vector((0, sy*.31, .09)); O.barre(haut+d, bas+d, .05, M['rouge']); O.barre(bas+d, bout+d, .05, M['rouge']); O.boule(bas+d, .05, M['rouge']); O.boule(bout+d, .05, M['rouge'])
    for sy in (-1, 1): O.barre((bout.x+.15, cy+sy*.24, .08), (bout.x+.15, cy+sy*.24, .29), .04, M['acier'], seg=10)
    GLISSE.update(haut=haut, bas=bas, bout=bout, n=n)

def barre_et_sable(M):
    cx, cy = TOUR; x = 4.55; haut, bas = Vector((cx-.55, cy, HP+.02)), Vector((2.75, cy, .34)); z = bas.z+(haut.z-bas.z)*(x-bas.x)/(haut.x-bas.x)
    for sy in (-1, 1): O.barre((x, cy+sy*.24, .08), (x, cy+sy*.24, z-.03), .045, M['acier']); O.cyl((x, cy+sy*.24, .1), .09, .05, M['acier'], seg=16)
    O.barre((x, cy-.24, z*.55), (x, cy+.24, z*.55), .03, M['acier'], seg=10)
    # le bac à sable, à l'arrivée
    c = (2.05, cy); R = 1.0; n = 14
    O.cyl((c[0], c[1], .115), R, .05, M['sable'], seg=48)
    for i in range(n):
        a0, a1 = 2*math.pi*i/n, 2*math.pi*(i+1)/n
        O.poutre((c[0]+R*math.cos(a0), c[1]+R*math.sin(a0), .14), (c[0]+R*math.cos(a1), c[1]+R*math.sin(a1), .14), .1, .16, M['chene' if i % 2 else 'pin'])

# ═══════════ 10, 11 et 12 : le géomètre ═══════════
def lisse(a, b, M, portillon=None):
    """Un pan de clôture de a à b : des poteaux et deux lisses blanches."""
    a, b = Vector((*a, 0)), Vector((*b, 0)); L = (b-a).length; n = max(1, round(L/.9)); d = (b-a)/n
    for i in range(n+1): p = a+d*i; O.poutre((p.x, p.y, .08), (p.x, p.y, .68), .1, .1, M['peint']); O.boite((p.x, p.y, .7), (.13, .13, .05), M['peint'], .015)
    for z in (.3, .54): O.poutre((a.x, a.y, z), (b.x, b.y, z), .04, .09, M['peint'])
def cloture(M):
    x0, x1, y0, y1 = X0+.22, X1-.22, Y0+.2, Y1-.2; g, d = PORTAIL[0]-.72, PORTAIL[0]+.72
    lisse((x0, y1), (x1, y1), M); lisse((x0, y0), (x0, y1), M); lisse((x1, y0), (x1, y1), M); lisse((x0, y0), (g, y0), M); lisse((d, y0), (x1, y0), M)

def portail(M):
    cx, cy = PORTAIL
    for s in (-1, 1): O.poutre((cx+s*.72, cy, .08), (cx+s*.72, cy, 2.2), .17, .17, M['chene']); O.boite((cx+s*.72, cy, 2.23), (.24, .24, .07), M['fonce'], .02)
    O.boite((cx, cy, 2.0), (1.95, .09, .52), M['creme'], .04); O.boite((cx, cy-.05, 2.0), (1.8, .02, .38), M['email'], .01)
    O.texte('AIRE DE JEUX', (cx, cy-.065, 2.0), .175, M['creme'])
    for s in (-1, 1): O.poutre((cx+s*.72, cy, 1.55), (cx+s*.3, cy, 1.74), .07, .08, M['fonce'])

def allee(M):
    cx = PORTAIL[0]
    O.plaque(O.arrondi(cx-.5, cx+.5, Y0+.02, 1.15, .25), .08, .125, M['gravier'], .02)
    O.cyl((cx, -.9, .112), 1.3, .03, M['gravier'], seg=56)
    for i in range(16):
        a = 2*math.pi*i/16; O.boite((cx+1.3*math.cos(a), -.9+1.3*math.sin(a), .12), (.2, .12, .07), M['pave'], .03, rot=(0, 0, a+math.pi/2))

# ═══════════ 13, 14 et 15 : le menuisier ═══════════
def banc(M, c, rot):
    k = repere(); x, y = 0, 0
    for i in range(3): O.poutre((-.6, -.14+i*.14, .42), (.6, -.14+i*.14, .42), .12, .04, M['pin'])
    for i in range(2): O.poutre((-.6, .2, .58+i*.16), (.6, .2, .58+i*.16), .04, .12, M['pin'], haut=(0, 1, 0))
    for sx in (-.45, .45):
        O.boite((sx, 0, .23), (.06, .34, .34), M['fonte'], .02); O.poutre((sx, .2, .38), (sx, .2, .82), .05, .05, M['fonte'])
    e = bpy.data.objects.new('banc', None); O.S.collection.objects.link(e)
    for o in depuis(k): o.parent = e
    e.location = (c[0], c[1], .09); e.rotation_euler = (0, 0, rot); O.note(e); return e
def bancs(M):
    cx = PORTAIL[0]
    banc(M, (cx-1.55, -.9), math.pi/2); banc(M, (cx+1.55, -.9), -math.pi/2); banc(M, (4.2, .25), math.pi)

def table(M, c, rot):
    """La table de pique-nique : deux pieds croisés de chaque côté, un plateau parallèle au sol."""
    k = repere()
    for i in range(5): O.poutre((-.8, -.32+i*.16, .78), (.8, -.32+i*.16, .78), .145, .045, M['pin'])
    for sy in (-1, 1):
        for i in range(2): O.poutre((-.8, sy*(.62+i*.15), .44), (.8, sy*(.62+i*.15), .44), .135, .04, M['pin'])
    for sx in (-.55, .55):
        O.poutre((sx, -.42, 0), (sx, .3, .755), .05, .1, M['fonce'], haut=(1, 0, 0)); O.poutre((sx, .42, 0), (sx, -.3, .755), .05, .1, M['fonce'], haut=(1, 0, 0))
        O.poutre((sx+.04, -.74, .4), (sx+.04, .74, .4), .05, .08, M['fonce'], haut=(1, 0, 0))
    e = bpy.data.objects.new('table', None); O.S.collection.objects.link(e)
    for o in depuis(k): o.parent = e
    e.location = (c[0], c[1], .1); e.rotation_euler = (0, 0, rot); O.note(e); return e

def kiosque(M):
    """Le kiosque : à chaque poteau, un support triangulaire tient le toit."""
    cx, cy = KIOSQUE; a, b, h = 1.3, 1.0, 2.15
    O.boite((cx, cy, .15), (2*a+.5, 2*b+.5, .14), M['fonce'], .03)
    for i in range(10): O.poutre((cx-a-.22, cy-b-.2+i*(2*b+.4)/9, .235), (cx+a+.22, cy-b-.2+i*(2*b+.4)/9, .235), .23, .04, M['pin'])
    for sx in (-1, 1):
        for sy in (-1, 1):
            x, y = cx+sx*a, cy+sy*b; O.poutre((x, y, .22), (x, y, h), .14, .14, M['chene'])
            O.poutre((x, y, h-.5), (x-sx*.5, y, h-.02), .07, .09, M['chene'], haut=(0, 1, 0)); O.poutre((x, y, h-.5), (x, y-sy*.45, h-.02), .07, .09, M['chene'], haut=(1, 0, 0))
    for sy in (-1, 1): O.poutre((cx-a-.15, cy+sy*b, h+.06), (cx+a+.15, cy+sy*b, h+.06), .14, .14, M['chene'])
    for sx in (-1, 1): O.poutre((cx+sx*a, cy-b-.15, h+.06), (cx+sx*a, cy+b+.15, h+.06), .14, .14, M['chene'])
    # le garde-corps, sur trois côtés
    for (p, q) in (((cx-a, cy+b), (cx+a, cy+b)), ((cx-a, cy-b), (cx-a, cy+b)), ((cx+a, cy-b), (cx+a, cy+b))):
        for z in (.55, .9): O.poutre((*p, z), (*q, z), .05, .08, M['peint'])
        n = 7 if p[1] == q[1] else 5
        for i in range(1, n): t = i/n; O.poutre((p[0]+(q[0]-p[0])*t, p[1]+(q[1]-p[1])*t, .3), (p[0]+(q[0]-p[0])*t, p[1]+(q[1]-p[1])*t, .9), .05, .05, M['peint'])
    # le toit à quatre pans
    A, B, z, f = a+.45, b+.45, h+.13, .55
    me = bpy.data.meshes.new('toit')
    me.from_pydata([(cx-A, cy-B, z), (cx+A, cy-B, z), (cx+A, cy+B, z), (cx-A, cy+B, z), (cx-f, cy, z+.95), (cx+f, cy, z+.95)], [], [(0, 1, 5, 4), (1, 2, 5), (2, 3, 4, 5), (3, 0, 4), (3, 2, 1, 0)])
    o = bpy.data.objects.new('toit', me); O.S.collection.objects.link(o); me.materials.append(M['ardoise']); O.note(o)
    md = o.modifiers.new('b', 'BEVEL'); md.width = .03; md.segments = 2
    O.barre((cx-f, cy, z+.96), (cx+f, cy, z+.96), .045, M['fonte'])

# ═══════════ 16 et 17 : les deux routes, puis la fête ═══════════
LAMPES = ((-.6, -2.55), (2.4, .85), (-1.15, 3.0), (4.35, 3.1))
def lampadaire(M, x, y):
    O.cyl((x, y, .16), .11, .16, M['fonte'], r2=.07, seg=16); O.barre((x, y, .2), (x, y, 2.1), .042, M['fonte']); O.cyl((x, y, 2.13), .1, .07, M['fonte'], seg=16)
    O.boule((x, y, 2.31), .17, M['globe']); O.cyl((x, y, 2.5), .1, .06, M['fonte'], r2=.02, seg=16)
def fleche(M, c, angle, lettre, m):
    """Un panneau de direction : il part du poteau, sa pointe est au bout, et la lettre du village est tournée vers nous."""
    k = repere(); L, h = .78, .24
    me = bpy.data.meshes.new('fl'); P = [(.06, -h/2), (L-.16, -h/2), (L, 0), (L-.16, h/2), (.06, h/2)]
    me.from_pydata([(x, y, z) for y in (-.02, .02) for x, z in P], [], [list(range(5)), list(range(5, 10))[::-1]]+[(i, (i+1) % 5, 5+(i+1) % 5, 5+i) for i in range(5)])
    o = bpy.data.objects.new('fl', me); O.S.collection.objects.link(o); me.materials.append(m); O.note(o)
    O.texte(lettre, (L/2-.03, -.028, 0), .19, M['creme'], gras=.006)
    e = bpy.data.objects.new('fleche', None); O.S.collection.objects.link(e)
    for o in depuis(k): o.parent = e
    e.location = c; e.rotation_euler = (0, 0, angle); O.note(e)
def lampadaires(M):
    for x, y in LAMPES: lampadaire(M, x, y)
    # le poteau des quatre villages, au carrefour A
    x, y = RV-1.3, RH-1.55
    O.barre((x, y, .1), (x, y, 3.25), .05, M['acier']); O.boule((x, y, 3.28), .08, M['rouge'])
    for z, a, l, m in ((3.0, math.radians(8), 'M', 'bleu'), (2.7, math.radians(188), 'B', 'vert'), (2.4, math.radians(-12), 'N', 'violet'), (2.1, math.radians(172), 'C', 'orange')):
        fleche(M, (x, y, z), a, l, M[m])

def guirlande(M, P, fleche_=.35, pas=.3):
    """Des fanions le long d'un fil qui pend entre les points de P."""
    coul = ('rouge', 'jaune', 'bleu', 'vert', 'orange', 'violet'); n = 0
    for a, b in zip(P, P[1:]):
        a, b = Vector(a), Vector(b); L = (b-a).length; k = max(4, int(L/pas)); pts = []
        for i in range(k+1): t = i/k; p = a.lerp(b, t); p.z -= fleche_*4*t*(1-t)*min(1, L/3); pts.append(p)
        O.fil([tuple(p) for p in pts], .01, M['noir'], lisse=False)
        for i in range(k):
            p, q = pts[i], pts[i+1]; mid = (p+q)/2; d = (q-p); w = d.length*.42; d.normalize()
            me = bpy.data.meshes.new('fan'); v = [mid-d*w, mid+d*w, mid+Vector((0, 0, -.24))]; nrm = d.cross(Vector((0, 0, 1))).normalized()*.008
            me.from_pydata([tuple(x+nrm) for x in v]+[tuple(x-nrm) for x in v], [], [(0, 1, 2), (5, 4, 3), (0, 3, 4, 1), (1, 4, 5, 2), (2, 5, 3, 0)])
            o = bpy.data.objects.new('fan', me); O.S.collection.objects.link(o); me.materials.append(M[coul[n % 6]]); O.note(o); n += 1
def fanions(M):
    px, py = PORTAIL; kx, ky = KIOSQUE; tx, ty = TOUR; bx, by = PORTIQUE
    guirlande(M, [(px-.72, py, 2.25), (LAMPES[0][0], LAMPES[0][1], 2.45), (kx+1.3, ky-1.0, 2.3)])
    guirlande(M, [(px+.72, py, 2.25), (LAMPES[1][0], LAMPES[1][1], 2.45), (tx-.55, ty-.55, 3.0)])
    guirlande(M, [(kx+1.3, ky+1.0, 2.3), (LAMPES[2][0], LAMPES[2][1], 2.45), (bx-1.65, by, 2.3)], .25)
    guirlande(M, [(bx+1.65, by, 2.3), (LAMPES[3][0], LAMPES[3][1], 2.45), (tx-.55, ty+.55, 3.0)], .25)
    for s, cs in ((-1, ('rouge', 'jaune', 'bleu')), (1, ('vert', 'orange', 'violet'))):          # les ballons du portail
        x = px+s*.72
        for i, c in enumerate(cs):
            dx, dz = (i-1)*.2*1, (.0, .22, .05)[i]; p = (x+dx, py-.02*i, 2.85+dz)
            O.boule(p, .17, M[c], (1, 1, 1.18)); O.barre((x, py, 2.25), (p[0], p[1], p[2]-.19), .006, M['noir'], seg=6)

# ═══════════ 18 : l'inauguration ═══════════
def visiteurs(M):
    P = O.perso; cx, cy = PORTIQUE; px = PORTAIL[0]
    # sur les balançoires
    for p, f, r in zip(BALANCOIRES, ('character-female-c', 'character-male-b'), (0, 0)):
        e = P(f, (p.location.x, p.location.y+.02, .55), r, 'sit', 1, .95); e.parent = p; e.matrix_parent_inverse = Matrix.Translation(-p.location)
    # sur le toboggan : un enfant qui descend, un autre qui attend en haut
    g = GLISSE; d = (g['bas']-g['haut']).normalized(); e = P('character-male-e', (0, 0, 0), -math.pi/2, 'sit', 1, .95); GLISSE['enfant'] = e
    e.rotation_euler = (0, math.atan2(-d.z, -d.x)*0, -math.pi/2); place_glisse(.45)
    P('character-female-e', (TOUR[0]+.1, TOUR[1], HP+.04), -math.pi/2, 'idle', 1, .95)
    # sur la structure à grimper
    P('character-male-c', (CAGE[0]-.2, CAGE[1], 1.75), 0, 'emote-yes', 8, .95); P('character-female-f', (CAGE[0]+1.45, CAGE[1]-.3, .1), -.6, 'idle', 1, .95)
    # à la table, sur un banc, dans l'allée
    tx, ty, tr = *TABLE, .35
    for s, f in ((-1, 'character-female-a'), (1, 'character-male-a')):
        v = Vector((.2*s, s*.68, 0)); v.rotate(Matrix.Rotation(tr, 4, 'Z')); P(f, (tx+v.x, ty+v.y, .5), tr+(math.pi if s < 0 else 0), 'sit', 1, 1.1)
    P('character-male-f', (px-1.42, -.9, .47), math.pi/2, 'sit', 1, .95)
    P('character-female-b', (px+.15, -2.6, .13), .15, 'walk', 6, 1.15); P('character-male-d', (px-.25, -3.15, .13), .1, 'walk', 14, .95)
    P('character-female-d', (-3.4, 1.9, .26), .5, 'emote-yes', 10, 1.15); P('character-male-g', (3.2, -1.2, .1), -1.0, 'walk', 4, .95)
    P('character-female-c', (2.2, 1.2, .14), 1.2, 'idle', 1, .9)

def place_glisse(t):
    """L'enfant du toboggan : t = 0 en haut de la glissière, t = 1 en bas."""
    g = GLISSE; p = g['haut'].lerp(g['bas'], t)+g['n']*.06; e = g['enfant']; e.location = p
    d = (g['bas']-g['haut']).normalized(); e.rotation_euler = (0, -math.atan2(d.z, -d.x), 0); e.rotation_euler.rotate_axis('Z', -math.pi/2)

OUVRIER = {0: (2.7, -2.5, .3), 1: (5.6, -2.9, .9), 2: (-3.6, 2.7, .4), 3: (3.5, -2.2, -1.2), 4: (2.6, 1.6, 2.4), 5: (-2.6, -1.6, 2.4), 6: (-1.3, -2.8, 2.2), 7: (7.2, .9, 1.0), 8: (3.6, 1.0, .9), 9: (3.4, 1.0, .5),
           10: (6.9, -3.6, -.4), 11: (2.2, -3.6, 1.2), 12: (2.0, -2.4, 2.0), 13: (1.3, -.2, 1.6), 14: (-.6, .9, 2.2), 15: (-1.6, 1.9, 1.9), 16: (-4.3, 2.9, .6), 17: (.3, -3.3, .4)}
def ouvrier(M):
    """Un ouvrier du chantier, près de la pièce qui vient d'être posée."""
    for n, (x, y, r) in OUVRIER.items():
        O.a_l_etape(n); k = repere(); O.perso('character-worker', (x, y, .1 if n else .075), r, 'emote-yes' if n == 17 else 'idle', 12 if n == 17 else 1, 1.25); retire(depuis(k), n+1)
