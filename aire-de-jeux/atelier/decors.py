"""La plaque émaillée des titres et la clôture du bas du bandeau.  python decors.py <dossier de sortie>"""
import sys, os, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import outils as O, scene as Sc
from mathutils import Vector
from PIL import Image
D = sys.argv[1].rstrip('/')+'/'
def vue(nom, L, H, larg, cible, recul):
    O.lumiere_camera(L, 48); S = O.S; S.render.resolution_y = H; c = S.camera; c.data.type = 'ORTHO'; c.data.ortho_scale = larg
    c.location = Vector(cible)+Vector(recul); c.rotation_euler = (Vector(cible)-c.location).to_track_quat('-Z', 'Y').to_euler()
    S.render.filepath = '/tmp/'+nom+'.png'; O.bpy.ops.render.render(write_still=True); Image.open('/tmp/'+nom+'.png').save(D+nom+'.webp', quality=90, method=6)
O.debut(''); M = Sc.matieres(); O.a_l_etape(0)
O.plaque(O.arrondi(-3, 3, -2, 2, .42), 0, .12, M['creme'], .04); O.plaque(O.arrondi(-2.87, 2.87, -1.87, 1.87, .33), .1, .14, M['email'], .015)
O.plaque(O.arrondi(-2.7, 2.7, -1.7, 1.7, .2), .13, .145, M['creme'], 0); O.plaque(O.arrondi(-2.65, 2.65, -1.65, 1.65, .16), .135, .15, M['email'], 0)
vue('plaque', 480, 320, 6, (0, 0, 0), (0, 0, 8))
O.debut(''); M = Sc.matieres(); O.a_l_etape(0)
for i in range(-3, 4): O.poutre((i, 0, 0), (i, 0, .95), .14, .14, M['peint']); O.boite((i, 0, .97), (.2, .2, .07), M['peint'], .02)
for z in (.38, .72): O.poutre((-3.5, .02, z), (3.5, .02, z), .05, .13, M['peint'])
vue('cloture', 160, 80, 2, (0, 0, .52), (0, -8, 0))
