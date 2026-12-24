# Les visiteurs (Blocky Characters de Kenney, CC0) : debout dans la file, ou assis dans les wagons.
import bpy,math
from mathutils import Vector,Matrix
QUI='kebinjfcapmq'; MANNEQUIN='d'; H=.60/2.7; SRC={}
def modele(O,l,pose):
    if (l,pose) in SRC: return SRC[(l,pose)]
    av=set(bpy.data.objects); aa=set(bpy.data.actions); bpy.ops.import_scene.gltf(filepath=O.SP+f'/dl/perso/Models/GLB format/character-{l}.glb'); nv=[o for o in bpy.data.objects if o not in av]
    act={a.name.split('.')[0]:a for a in bpy.data.actions if a not in aa}
    for o in nv:
        if o.animation_data:
            for t in list(o.animation_data.nla_tracks): 
                t.mute=t.name.split('.')[0]!=pose
            o.animation_data.action=None
    O.S.frame_set(2); O.S.view_layers.update(); R=[(o.data,o.matrix_world.copy()) for o in nv if o.type=='MESH']
    for o in nv: bpy.data.objects.remove(o)
    for a in act.values(): bpy.data.actions.remove(a)
    SRC[(l,pose)]=R; return R
def met(O,l,pose,mat):                                  # mat : matrice 4x4 (sans l'échelle), renvoie la liste des objets
    L=[]
    for me,w in modele(O,l,pose):
        o=bpy.data.objects.new('g',me); O.S.collection.objects.link(o); o.matrix_world=mat@Matrix.Scale(H,4)@w; L.append(O.note(o))
    return L
def qui(j,c): return QUI[(j*2+c*(3 if j%2 else 5)+j//6)%12]
def place(j):                                          # j = rang de la paire dans la file ; renvoie (x, y, direction)
    P=[(-2.35,-2.95),(-2.35,-3.6),(-2.6,-3.78),(-6.94,-3.78),(-6.94,-4.61),(-1.9,-4.61)]; d=1.17+j*(.50 if j>=0 else 1.17)
    if j<=-.99: return None
    for a,b in zip(P,P[1:]):
        L=math.dist(a,b)
        if d<=L: f=d/L; return a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f,math.atan2(a[1]-b[1],a[0]-b[0])
        d-=L
    return None
def cree_file(O,total=18):                             # les 18 paires, en marche et à l'arrêt ; pose(k) les place quand k paires sont montées (k peut être décimal)
    G=[]
    for j in range(total):
        for c in (0,1): G.append((j,c,{p:met(O,qui(j,c),p,Matrix()) for p in ('idle','walk')}))
    base={o:o.matrix_world.copy() for _,_,d in G for L in d.values() for o in L}
    def pose(k):
        marche=abs(k-round(k))>.01
        for j,c,d in G:
            p=place(j-k)
            for nom,L in d.items():
                vu=p is not None and nom==('walk' if marche else 'idle')
                for o in L: o.hide_render=not vu
                if not vu: continue
                x,y,a=p; s=(-1)**c*.145; dx,dy=-math.sin(a)*s,math.cos(a)*s; av=.05*math.sin(j*2.3+c*1.7); t=a+(0 if marche else .28*math.sin(j*1.9+c*2.6))
                m=Matrix.Translation((x+dx+av*math.cos(a),y+dy+av*math.sin(a),.035+(.03*abs(math.sin(k*math.pi*2+j)) if marche else 0)))@Matrix.Rotation(t+math.pi/2,4,'Z')
                for o in L: o.matrix_world=m@base[o]
    return pose
def passagers(O,wagon,ech,qui):                       # deux personnes par wagon : une par rang, un peu décalées
    L=[]
    for l,(x,y) in zip(qui,((-.12,.30),(.12,-.30))): L.append((met(O,l,'sit',Matrix()),Matrix.Translation((x,y,.17))@Matrix.Rotation(math.pi,4,'Z')))
    return L
