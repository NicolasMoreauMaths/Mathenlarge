"""Le skatepark miniature : toutes les images du thème, avec Blender en module Python (pip install bpy pillow).

    python scene.py <image> [largeur] [échantillons] [solide]

image : hero, mur, fond ; rect carre triangle trapeze elle demi piste creux (figures de la fiche 1) ;
        tour (le skateur sous 24 angles) ; poses (de profil) ; solides (avec cube pave prisme cylindre compose
        partie1 partie2 aqua aquaplein boite boites en 4e argument).
Kits de Kenney (CC0) à décompresser dans <DOSSIER>/dl : mini-skate, furniture-kit. Rendus écrits dans <DOSSIER>/skate/r/
(créer aussi skate/r/t pour « tour »), à passer ensuite en WebP ; tour.webp = les 24 images côte à côte.
"""
import sys,math,random
import os
R=os.environ.get('DOSSIER','.')+'/'
sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../aire-de-jeux/atelier'))
import bpy,outils as O
from mathutils import Vector
quoi=sys.argv[1];L=int(sys.argv[2]) if len(sys.argv)>2 else 900;ECH=int(sys.argv[3]) if len(sys.argv)>3 else 24
sk='mini-skate/Models/GLB format/';O.KITS.update(sk=sk,mini=sk,fu='furniture-kit/Models/GLTF format/')
O.debut(R+'dl/');S=O.S;M=O.mat
beton=O.tachete('beton','#cfd0e6','#dcdcee',.5,.8);corail=M('corail','#ff6a45',.4);bleu=M('bleu','#3f8cff',.35);ply=O.bois('ply','#e8b77d','#f0c791',.12);encre=M('encre','#2a2650',.5);blanc=M('blanc','#fbfaf6',.6);jaune=M('jaune','#ffc83d',.45);acier=M('acier','#c3c9d8',.25,Metallic=.7);rose=M('rose','#ff9db0',.7);vert=M('vert','#2fae7a',.5)
table=O.bois('table','#b9774a','#c58658',.22)
def plateau(x0,x1,y0,y1,l=6.5):
    y=y0;k=0
    while y<y1:
        O.boite(((x0+x1)/2+random.uniform(-1,1),y+l/2,-.5),(x1-x0+4,l-.06,1),table,.08);y+=l
def ortho(cx,cy,cz,W,ratio,tilt,fond=True):
    O.lumiere_camera(L,ECH,ratio=ratio);c=S.camera;c.data.type='ORTHO';c.data.ortho_scale=W if ratio<=1 else W*ratio;c.data.clip_end=500
    a=math.radians(tilt);c.location=(cx,cy-80*math.sin(a),cz+80*math.cos(a));c.rotation_euler=(a,0,0)
    S.render.film_transparent=not fond;w=S.world.node_tree.nodes['Background'];w.inputs[0].default_value=O.lin('#fff1e2');w.inputs[1].default_value=.8
    s=[o for o in bpy.data.objects if o.type=='LIGHT'][0];s.data.energy=2.7;s.data.color=(1,.93,.82);s.data.angle=.12;s.rotation_euler=(math.radians(42),0,math.radians(38))
def rend(n):S.render.filepath=R+'skate/r/'+n+'.png';bpy.ops.render.render(write_still=True)
def crayon(x,y,rot,c,l=16):
    p=set(bpy.data.objects);O.cyl((0,0,.42),.42,l,c,seg=6,rot=(0,math.pi/2,0));O.cyl((l/2+.6,0,.42),.42,1.2,ply,r2=.1,seg=6,rot=(0,math.pi/2,0));O.cyl((l/2+1.1,0,.42),.13,.4,encre,r2=.02,seg=8,rot=(0,math.pi/2,0));O.cyl((-l/2-.3,0,.42),.43,.6,acier,seg=16,rot=(0,math.pi/2,0));O.cyl((-l/2-.95,0,.42),.4,.8,rose,seg=16,rot=(0,math.pi/2,0))
    groupe(p,x,y,rot)
def groupe(p,x,y,rot,z=0,e=1):
    g=bpy.data.objects.new('g',None);S.collection.objects.link(g)
    for o in [o for o in bpy.data.objects if o not in p and o is not g and o.parent is None]:o.parent=g
    g.location=(x,y,z);g.rotation_euler=(0,0,rot);g.scale=(e,)*3;return g
def regle(x,y,rot,l=20):
    p=set(bpy.data.objects);O.boite((0,0,.12),(l+1,2.6,.24),jaune,.05)
    for k in range(l*2+1):O.boite((-l/2+k/2,1.0 if k%2 else .85,.25),(.05,.45 if k%2 else .8,.02),encre,.001)
    groupe(p,x,y,rot)
def gomme(x,y,rot):
    p=set(bpy.data.objects);O.boite((0,0,.5),(3.4,1.7,1),blanc,.18);O.boite((.5,0,.5),(2.2,1.76,1.05),bleu,.04);groupe(p,x,y,rot)
def skateur(x,y,z,cap,pose,im,e=3.3,qui='character-skate-boy'):
    """cap : direction de roulage, en radians (0 = vers la droite)."""
    p=set(bpy.data.objects);a=O.perso(qui,(0,0,0),0,pose,im,1)
    b=O.prends('sk','skateboard',(0,0,0),1,0)
    a.location=(0,0,.16) if True else 0
    return groupe(p,x,y,cap+math.pi/2,z,e)
T=38;KY=1/math.cos(math.radians(T))
def arc(cx,cy,r,a0,a1,n=40):return [(cx+r*math.cos(math.radians(a0+(a1-a0)*k/n)),cy+r*math.sin(math.radians(a0+(a1-a0)*k/n))) for k in range(n+1)]
FIG=dict(rect=[(-4.5,-2),(4.5,-2),(4.5,2),(-4.5,2)],
 demi=[(-6.25,-3),(3.25,-3)]+arc(3.25,0,3,-90,90)[1:]+[(-6.25,3)],
 carre=[(-3.25,-3.25),(3.25,-3.25),(3.25,3.25),(-3.25,3.25)],triangle=[(-5.5,-3.9),(5.5,-3.9),(0,8.3516-3.9)],trapeze=[(-5,-3),(5,-3),(5,3),(-2,3)],
 elle=[(-5.5,4.4),(5.5,4.4),(5.5,-.1),(.5,-.1),(.5,-4.1),(-5.5,-4.1)][::-1],piste=arc(5,0,2.5,-90,90)+arc(-5,0,2.5,90,270),
 creux=[(-6.5,-3.25),(-4,-3.25)]+arc(0,-3.25,4,180,0)[1:]+[(6.5,-3.25),(6.5,3.25),(-6.5,3.25)])
if quoi in FIG:
    P=[(x,y*KY) for x,y in FIG[quoi]];plateau(-18,18,-18,18)
    O.plaque(P,0,.62,ply,0);O.plaque(P,.6,.8,vert if quoi=='piste' else beton,0);O.fil([(x,y,.8) for x,y in P+[P[0]]],.13,corail,False);O.boule((*P[0],.8),.13,corail)
    if quoi=='rect':crayon(-6.5,6.6,.12,vert);O.prends('sk','rail-low',(8.6,-6,0),(4,5,4),1.3)
    if quoi=='demi':regle(1.5,-7.3,.05,18);gomme(-9.3,5.5,.5)
    if quoi=='creux':crayon(6,7.4,-.08,bleu,13);O.prends('sk','ramp',(-9.6,-5.2,0),4,.5)
    if quoi=='carre':gomme(8.2,6.6,-.4);O.prends('sk','bench',(-9.3,-6.6,0),4,.3)
    if quoi=='triangle':crayon(-8.2,3.6,1.15,jaune,11)
    if quoi=='trapeze':regle(-2,8.2,-.04,18);O.prends('sk','rail-low',(9,-7.4,0),(4,5,4),1.2)
    if quoi=='elle':crayon(7.6,-4.4,.5,corail,9)
    if quoi=='piste':
        for r,l in((1.7,5),(2.1,5)):O.fil([(x,y*KY,.81) for x,y in arc(5,0,r,-90,90)+arc(-5,0,r,90,270)+[(5,-r)]],.05,blanc,False)
        crayon(-4,8,.03,bleu,16);gomme(9,-7.4,.3)
    ortho(0,0,.8,22,.6,T);rend(quoi)
elif quoi=='test':
    for i,(p,im) in enumerate((('skate',4),('skate-stand',4),('skate-air',8),('skate-grab',6))):skateur(-7+4.5*i,2,0,0,p,im);skateur(-7+4.5*i,-3,0,math.pi/2,p,im)
    plateau(-18,18,-18,18);ortho(0,0,1,22,.6,60);rend('test')
elif quoi=='tour':
    for k in range(24):
        g=skateur(0,0,0,0,'skate-stand',4,2.9) if k==0 else g
        g.rotation_euler=(0,0,k*math.pi/12+math.pi/2)
        if k==0:ortho(0,0,0,6,1,T,False);S.render.resolution_x=S.render.resolution_y=L
        rend('t/%02d'%k)

def meuble(f,x,y,z,h,rot=0):
    p=set(bpy.data.objects);bpy.ops.wm.obj_import(filepath=O.K+'furniture-kit/Models/'+f+'.obj');n=[o for o in bpy.data.objects if o not in p];bpy.context.view_layer.update()
    P=[o.matrix_world@Vector(c) for o in n for c in o.bound_box];a=[min(q[k] for q in P) for k in(0,1,2)];b=[max(q[k] for q in P) for k in(0,1,2)];e=h/(b[2]-a[2])
    p=set(bpy.data.objects)-set(n);g=groupe(p,x,y,rot,z,1)
    for o in n:o.matrix_world=__import__('mathutils').Matrix.Diagonal((e,e,e,1))@__import__('mathutils').Matrix.Translation((-(a[0]+b[0])/2,-(a[1]+b[1])/2,-a[2]))@o.matrix_world
    g.location=(x,y,z);return g
def livres(x,y,n,g):
    random.seed(g)
    for k in range(n):
        l=random.uniform(2,3.6);h=random.uniform(17,24);c=random.choice(['#ff6a45','#3f8cff','#2a2650','#ffc83d','#2fae7a','#fbfaf6','#ff9db0']);O.boite((x+l/2,y,h/2),(l-.12,14,h),M('l%d%d'%(g,k),c,.6),.15);O.boite((x+l/2,y-7,h*.78),(l*.6,.1,1.2),blanc if c!='#fbfaf6' else corail,.02);x+=l
    return x
def cote(W,ratio,cz,tilt=80,fond=True,cx=0):ortho(cx,0,cz,W,ratio,tilt,fond)
KZ=1/math.sin(math.radians(80))
gris=M('gris','#bfc2e2',.8)
def solide(q):
    if q=='cube':O.boite((0,0,1.5),(3,3,3),gris,.12);O.barre((-1.45,-1.45,2.95),(1.45,-1.45,2.95),.12,corail)
    if q=='pave':O.boite((0,0,2),(6,3,4),gris,.12);O.barre((-2.95,-1.45,3.95),(2.95,-1.45,3.95),.12,corail)
    if q=='prisme':
        me=bpy.data.meshes.new('p');me.from_pydata([(-4,-3.5,0),(4,-3.5,0),(4,-3.5,6),(-4,3.5,0),(4,3.5,0),(4,3.5,6)],[],[(0,1,2),(3,5,4),(0,3,4,1),(1,4,5,2),(0,2,5,3)]);o=bpy.data.objects.new('p',me);S.collection.objects.link(o);me.materials.append(gris);me.materials.append(ply);me.polygons[4].material_index=1
        O.barre((4,-3.5,6),(4,3.5,6),.16,corail);O.barre((-4,-3.5,.05),(4,-3.5,6),.1,corail)
    if q=='cylindre':
        O.cyl((0,0,4),2.9,8,bleu,seg=48)
        for z in(.2,2.7,5.3,7.8):O.cyl((0,0,z),3,.35,blanc,seg=48)
    if q=='compose':O.boite((0,0,1.5),(8,4,3),gris,.1);O.boite((-2,0,5),(4,4,4),gris,.1);O.barre((0,-1.95,2.97),(3.9,-1.95,2.97),.12,corail);O.barre((-3.9,-1.95,6.97),(-.1,-1.95,6.97),.12,corail)
    if q in('aqua','aquaplein'):
        v=M('verre','#dff2ff',.02,**{'Transmission Weight':1.0,'IOR':1.02});v.node_tree.nodes['Principled BSDF'].inputs['Alpha'].default_value=.25
        O.boite((0,0,12.5),(40,20,25),v,.1)
        for x in(-20,20):
            for y in(-10,10):O.barre((x,y,0),(x,y,25),.3,encre)
        for z in(.2,24.8):
            for y in(-10,10):O.barre((-20,y,z),(20,y,z),.35,encre)
            for x in(-20,20):O.barre((x,-10,z),(x,10,z),.35,encre)
        O.boite((0,0,1),(39,19,1.6),O.tachete('sable','#f2d9a0','#e6c582',1),.3)
        for x,y,r in((-11,2,2.6),(-7,4,1.7),(12,3,2.2)):O.boule((x,y,2),r,M('caillou','#8c90a8',.8),(1.2,1,.8))
        for x,c in((-14,vert),(7,vert),(10,vert),(-3,vert)):
            for k in range(3):O.fil([(x+k*.8,3,1.5),(x+k*.8+.8,3,4.5),(x+k*.8-.6,3,7),(x+k*.8+.5,3,9.5-k)],.25,c)
        if q=='aquaplein':
            e=M('eau','#58b7ee',.05);e.node_tree.nodes['Principled BSDF'].inputs['Alpha'].default_value=.45;O.boite((0,0,6.4),(39.4,19.4,12.2),e,.05)
            for x,y,z,c,s in((-4,-4,8,corail,1),(3,-3,5.5,jaune,1),(12,-5,9,corail,-1)):
                O.boule((x,y,z),1.3,c,(1.35,.6,.9));p=O.boule((x-s*2.2,y,z),.8,c,(.7,.3,1.1));O.boule((x+s*1.0,y-.75,z+.25),.2,encre)
    if q=='partie1':O.boite((0,0,1.5),(8,4,3),gris,.1);O.barre((-3.9,-1.95,2.97),(3.9,-1.95,2.97),.12,corail)
    if q=='partie2':O.boite((0,0,2),(4,4,4),gris,.1);O.barre((-1.9,-1.95,3.97),(1.9,-1.95,3.97),.12,corail)
    if q in('boites','boite'):
        for k in range(3 if q=='boites' else 1):
            z=12*k;O.cyl((0,0,z+6),4.9,12,acier,seg=48);O.cyl((0,0,z+6),5,9.6,(corail,jaune,vert)[k],seg=48);O.cyl((0,0,z+6),5.03,2.6,blanc,seg=48)
            for d in(.35,11.65):O.cyl((0,0,z+d),5,.5,acier,seg=48)
SOL=dict(cube=(5,5),pave=(8,6),prisme=(11,8.5),cylindre=(9,10.5),compose=(11,9.5),aqua=(46,31),aquaplein=(46,31),boites=(13,39),boite=(13,15),partie1=(11,5.5),partie2=(7,6.5))
if quoi=='solides':
    q=sys.argv[4];solide(q);W,H=SOL[q];cote(W,H/W,H/2-1,fond=False);S.render.resolution_y=round(L*H/W);S.camera.data.sensor_fit='HORIZONTAL';S.camera.data.ortho_scale=W;rend('s-'+q)
if quoi=='poses':
    for n,p,im in(('roule','skate-stand',4),('pousse','skate',4),('saut','skate-grab',6),('air','skate-air',8)):
        for o in list(bpy.data.objects):bpy.data.objects.remove(o)
        skateur(0,0,0,0,p,im,3.9);cote(8,1,2.6,fond=False);S.render.resolution_y=L;rend('c-'+n)
if quoi=='mur':
    plateau(-40,40,-26,13);O.boite((0,16,25),(120,1,60),M('piece','#7c6be0',.95),.01)
    O.boite((0,0,7.5*KZ),(28.2,.9,15*KZ+1.2),ply,.15);O.boite((0,-.46,7.5*KZ),(27,.1,15*KZ),M('mur','#fffdf8',.8),.01)
    for x in(-12,12):O.boite((x,2,1),(1,5,2),ply,.1)
    p=set(bpy.data.objects);livres(-29,8,4,3)
    for x,c in((-17.4,corail),(17.2,bleu),(20.4,jaune)):
        O.cyl((x,-2.5,2.3),1.4,4.6,blanc);O.cyl((x,-2.5,2.3),1.43,2.4,c);O.cyl((x,-2.5,4.8),1.15,.5,acier);O.cyl((x,-2.5,5.4),.55,.8,c)
    skateur(-19.8,-3.6,0,.5,'skate-stand',4,4.6);skateur(18.6,-6,0,2.7,'skate-stand',4,4.6,'character-skate-girl');crayon(2,-7,.05,vert,15)
    meuble('pottedPlant',23,7,0,19)
    cote(46,.52,7.2);rend('mur')
if quoi=='fond':
    plateau(-75,75,-26,20);O.boite((0,24,40),(170,1,90),M('piece','#7c6be0',.95),.01)
    livres(-62,14,7,4);livres(28,14,6,9);meuble('lampRoundTable',-28,13,0,34);meuble('pottedPlant',4,14,0,26);meuble('radio',57,12,0,15);meuble('speakerSmall',-6,14,0,18)
    for x,c in((14,corail),(17.5,jaune),(21,vert)):O.cyl((x,12,5),1.6,10,blanc);O.cyl((x,12,5),1.64,5,c)
    cote(128,.44,20);rend('fond')
if quoi=='hero':
    plateau(-60,60,-50,60);e=6
    def m(f,x,y,r=0,z=0):O.prends('sk',f,(x,y,z),e,r*math.pi/2)
    for k in range(4):m('half-pipe',6+6*k,12,0);m('half-pipe',6+6*k,0,2)
    for k in range(5):O.boite((15,3.75+1.15*k,.1),(24,1.1,.2),ply,.04)
    m('obstacle-middle-rail',34,4,1);m('obstacle-end',38.5,4,3);m('obstacle-end',29.6,4,1);m('rail-low',-1,-9,1);m('bench',33,12,0);m('ramp',-3,5,3)
    skateur(13,6,.3,.15,'skate-grab',6,5);skateur(34,4,3.2,math.pi,'skate-stand',4,5,'character-skate-girl');skateur(-10,4.6,0,.05,'skate',4,5)
    crayon(16,-13,.06,vert,20);regle(33,-12,-.1,20);gomme(3,-13,.4)
    O.lumiere_camera(L,ECH,cible=(1,2,1),dist=62,haut=42,angle=-8,focale=40,ratio=.36);S.render.film_transparent=False
    s=[o for o in bpy.data.objects if o.type=='LIGHT'][0];s.data.energy=2.7;s.data.color=(1,.93,.82);w=S.world.node_tree.nodes['Background'];w.inputs[0].default_value=O.lin('#fff1e2');w.inputs[1].default_value=.8
    rend('hero')
