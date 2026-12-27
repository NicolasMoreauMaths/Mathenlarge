"""Après rendu.py : recadre, réduit et convertit les images, calcule la place des pièces, écrit plan.js.
   python assemble.py <dossier des kits> <dossier des rendus> <dossier aire-de-jeux>"""
import sys, os, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import outils as O, scene as Sc
from PIL import Image
from mathutils import Vector
from bpy_extras.object_utils import world_to_camera_view
KITS, RENDUS, SORTIE = (a.rstrip('/')+'/' for a in sys.argv[1:4]); LARG = 1400
ims = [Image.open(RENDUS+'etape-%02d.png' % n).convert('RGBA') for n in range(19)]; W, H = ims[0].size
B = [i.getchannel('A').point(lambda a: 255 if a > 8 else 0).getbbox() for i in ims]
x0, y0, x1, y1 = max(0, min(b[0] for b in B)-8), max(0, min(b[1] for b in B)-24), min(W, max(b[2] for b in B)+8), min(H, max(b[3] for b in B)+8)
k = LARG/(x1-x0); h = round((y1-y0)*k)
for n, i in enumerate(ims): i.crop((x0, y0, x1, y1)).resize((LARG, h), Image.LANCZOS).save(SORTIE+'etape-%02d.webp' % n, quality=84, method=6)
def pc(gx, hx, dx, bx): return [round(v, 2) for v in (100*(gx-x0)/(x1-x0), 100*(hx-y0)/(y1-y0), 100*(dx-gx)/(x1-x0), 100*(bx-hx)/(y1-y0))]
O.debut(KITS); M = Sc.matieres(); Sc.fait(M); O.lumiere_camera(W, 1); O.S.camera.update_tag(); O.S.frame_set(2); O.S.view_layers.update(); zones = {}
for n in range(1, 18):
    X, Y = [], []
    for o in O.E[n]:
        if o.type not in ('MESH', 'CURVE', 'FONT') or o.hide_render or o in Sc.FIN: continue
        if o.type != 'MESH' and not o.data: continue
        for c in o.bound_box: v = world_to_camera_view(O.S, O.S.camera, o.matrix_world @ Vector(c)); X.append(v.x*W); Y.append((1-v.y)*H)
    zones[n] = pc(max(x0, min(X)-6), max(y0, min(Y)-6), min(x1, max(X)+6), min(y1, max(Y)+6))
zones[18] = [0, 0, 100, 100]; anim = {}
if os.path.exists(RENDUS+'zones.json'):
    for nom, z in json.load(open(RENDUS+'zones.json')).items():
        if not all(os.path.exists(RENDUS+'%s-%02d.png' % (nom, i)) for i in range(12)): print('animation incomplète :', nom); continue
        b = [max(x0, int(z[0]*W)+1), max(y0, int((1-z[3])*H)+1), min(x1, int(z[1]*W)-1), min(y1, int((1-z[2])*H)-1)]
        F = [Image.open(RENDUS+'%s-%02d.png' % (nom, i)).convert('RGBA').crop(b) for i in range(12)]
        F = [f.resize((round(f.width*k), round(f.height*k)), Image.LANCZOS) for f in F]
        F[0].save(SORTIE+nom+'.webp', save_all=True, append_images=F[1:], duration=140, loop=0, quality=82, method=6); anim[nom] = pc(*b)
open(SORTIE+'plan.js', 'w').write('/* Fabriqué par atelier/assemble.py : taille des images, place de chaque pièce et des animations (en % : gauche, haut, largeur, hauteur) */\nwindow.PLAN = '+json.dumps(dict(l=LARG, h=h, zones=zones, anim=anim))+';\n')
print(LARG, h, anim)
