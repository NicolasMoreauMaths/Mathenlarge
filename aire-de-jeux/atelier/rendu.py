"""Rend les images de l'aire de jeux.
   python rendu.py <dossier des kits> <dossier de sortie> <largeur> <échantillons> <étapes>
   <étapes> : des numéros (0 à 18) séparés par des virgules, « tout », ou « anim » pour les images de l'animation finale."""
import sys, os, math, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy
import outils as O, scene as Sc
from bpy_extras.object_utils import world_to_camera_view
from mathutils import Vector

KITS, SORTIE, LARG, ECH, QUOI = sys.argv[1].rstrip('/')+'/', sys.argv[2].rstrip('/')+'/', int(sys.argv[3]), int(sys.argv[4]), sys.argv[5]
os.makedirs(SORTIE, exist_ok=True)
O.debut(KITS); M = Sc.matieres(); Sc.fait(M); O.lumiere_camera(LARG, ECH); S = O.S
bpy.ops.object.select_all(action='DESELECT')

def montre(n):
    for k, L in O.E.items():
        for o in L:
            if o.type == 'EMPTY': continue
            o.hide_render = getattr(o, 'cache', False) or not (k <= n < Sc.FIN.get(o, 99))
for L in O.E.values():
    for o in L:
        if o.type != 'EMPTY' and o.hide_render: o['cache'] = True          # caché dès l'import (sphères de repère des kits)
def montre(n):
    for k, L in O.E.items():
        for o in L:
            if o.type != 'EMPTY': o.hide_render = bool(o.get('cache')) or not (k <= n < Sc.FIN.get(o, 99))
def rends(nom):
    S.render.filepath = SORTIE+nom+'.png'; bpy.ops.render.render(write_still=True)
def zone(objets, marge=.02):
    """Le rectangle de l'image (en fractions, origine en bas à gauche) qui contient les objets."""
    S.view_layers.update(); X, Y = [], []
    for o in objets:
        if o.type not in ('MESH', 'CURVE', 'FONT'): continue
        for c in o.bound_box: v = world_to_camera_view(S, S.camera, o.matrix_world @ Vector(c)); X.append(v.x); Y.append(v.y)
    return max(0, min(X)-marge), min(1, max(X)+marge), max(0, min(Y)-marge), min(1, max(Y)+marge)

if QUOI == 'anim':
    """12 images : les balançoires vont et viennent, l'enfant descend le toboggan. On ne rend que la zone qui bouge."""
    montre(18); N = 12
    def descendants(e):
        L = [e]
        for c in e.children: L += descendants(c)
        return L
    # zones : une pour les balançoires, une pour le toboggan (calculées sur toutes les positions)
    def pose(k):
        a = math.radians(26)*math.sin(2*math.pi*k/N)
        for i, p in enumerate(Sc.BALANCOIRES): p.rotation_euler = (a if i == 0 else -a*.85, 0, 0)
        t = k/7 if k < 8 else None
        for o in descendants(Sc.GLISSE['enfant']):
            if o.type != 'EMPTY': o.hide_render = t is None
        if t is not None: Sc.place_glisse(.04+.9*t)
    Z = {'balancoires': [1, 0, 1, 0], 'toboggan': [1, 0, 1, 0]}
    for k in range(N):
        pose(k)
        for nom, objs in (('balancoires', [o for p in Sc.BALANCOIRES for o in descendants(p)]), ('toboggan', descendants(Sc.GLISSE['enfant']))):
            z = zone(objs); Z[nom] = [min(Z[nom][0], z[0]), max(Z[nom][1], z[1]), min(Z[nom][2], z[2]), max(Z[nom][3], z[3])]
    json.dump(Z, open(SORTIE+'zones.json', 'w'))
    for nom, z in Z.items():
        S.render.use_border = True; S.render.use_crop_to_border = False; S.render.border_min_x, S.render.border_max_x, S.render.border_min_y, S.render.border_max_y = z
        for k in range(N): pose(k); rends('%s-%02d' % (nom, k))
else:
    for n in (range(19) if QUOI == 'tout' else [int(x) for x in QUOI.split(',')]):
        montre(n)
        if n == 18:
            for p in Sc.BALANCOIRES: p.rotation_euler = (0, 0, 0)
        rends('etape-%02d' % n)
