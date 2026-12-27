"""Le monstre de minuit : film muet, 5 plans. python film.py <plan> <debut> <fin> <pas> <largeur> <echantillons>"""
import sys,os,math,random
P='/chemin/vers/dossier-de-travail/';sys.path.insert(0,P+'pyb');sys.path.insert(0,'/home/user/Mathenlarge/aire-de-jeux/atelier')
import bpy,outils as O
from mathutils import Vector
n,A,B,PAS,L,ECH=map(int,sys.argv[1:7]);T=P+'th/'
O.debut(P+'dl/');S=O.S;random.seed(4);NB=36
def importe(f):
    av=set(bpy.data.objects)
    if f.endswith('blend'):
        with bpy.data.libraries.load(f) as (a,b):b.objects=[x for x in a.objects if x=='Cube']
        for o in b.objects:S.collection.objects.link(o)
    else:bpy.ops.import_scene.gltf(filepath=f)
    N=[o for o in bpy.data.objects if o not in av];g=bpy.data.objects.new('g',None);S.collection.objects.link(g)
    for o in N:
        if o.parent is None:o.parent=g
        if o.name.startswith('Icosphere'):o.hide_render=True
    bpy.context.view_layer.update();return g,N
def pose(g,loc,e,rz=0):g.location=loc;g.scale=(e,)*3;g.rotation_euler=(0,0,math.radians(rz))
V=P+'dl/city-kit-commercial/Models/GLB format/';M=P+'dl/mini-characters/Models/GLB format/';K=P+'dl/car-kit/Models/GLB format/'
def dims(N):
    C=[o.matrix_world@Vector(c) for o in N if o.type=='MESH' for c in o.bound_box];return [(min(c[i] for c in C),max(c[i] for c in C)) for i in range(3)]
# la rue : une rangée d'immeubles au fond, le trottoir, la chaussée
x=-30
for b in 'g h c a d e b l'.split():
    g,N=importe(V+f'building-{b}.glb');D=dims(N);w=D[0][1]-D[0][0];e=7.2/w if w else 1;pose(g,(x+3.6,10.4,.12),e,0);bpy.context.view_layer.update();D=dims(N);g.location.y+=7-D[1][0];x+=7.5
    if n==0:print(b,[round(v[1]-v[0],2) for v in D])
O.boite((0,8,.06),(90,7,.12),O.mat('trot','#a9a9a4',.9),.02);O.boite((0,-8,-.1),(90,26,.2),O.mat('rue','#4a4b50',.8),0)
for i in range(-12,13):O.boite((i*3,1.2,.004),(1.5,.14,.01),O.mat('l','#d8d8d0',.8),0)
# façades plus claires, pour que l'ombre se lise partout
for m in list(bpy.data.materials):
    if not m.node_tree:continue
    for t in [q for q in m.node_tree.nodes if q.type=='TEX_IMAGE']:
        for l in list(t.outputs[0].links):
            g=m.node_tree.nodes.new('ShaderNodeGamma');g.inputs[1].default_value=.42;c=l.to_socket;m.node_tree.links.new(t.outputs[0],g.inputs[0]);m.node_tree.links.new(g.outputs[0],c)
# le jouet et la lampe
dg,dn=importe(T+'dl/oga_Albertosaurus/albertosaurus.blend');dm=dn[0]
if dm.parent is None:dm.parent=dg
m=O.mat('jouet','#4f7f46',.45);dm.data.materials.clear();dm.data.materials.append(m)
mn=min((v.co.z*dm.scale.z) for v in dm.data.vertices);dm.location=(0,0,-mn);dm.rotation_euler=(0,0,0)
for p in dm.data.polygons:p.use_smooth=True
bpy.context.view_layer.update();D=dims(dn);ED=.34/(D[2][1]-D[2][0])
lam=bpy.data.lights.new('lampe','SPOT');lam.color=(1,.94,.8);lam.shadow_soft_size=.004;lam.spot_size=math.radians(120);lam.spot_blend=.6;lo=bpy.data.objects.new('lampe',lam);S.collection.objects.link(lo)
def lampe(p,vers,w):lo.location=p;lo.rotation_euler=(Vector(vers)-Vector(p)).to_track_quat('-Z','Y').to_euler();lam.energy=w
w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;bg=w.node_tree.nodes['Background'];bg.inputs[0].default_value=(.35,.45,.7,1);bg.inputs[1].default_value=.03
s=bpy.data.lights.new('lune','SUN');s.energy=.22;s.angle=.02;s.color=(.7,.8,1);so=bpy.data.objects.new('lune',s);so.rotation_euler=(.8,.25,.5);S.collection.objects.link(so)
cam=bpy.data.cameras.new('c');co=bpy.data.objects.new('c',cam);S.collection.objects.link(co);S.camera=co;cam.clip_start=.02
def camera(p,v,f):co.location=p;co.rotation_euler=(Vector(v)-Vector(p)).to_track_quat('-Z','Y').to_euler();cam.lens=f
def perso(nom,anim):
    g,N=importe(M+nom+'.glb');D=dims(N);e=1.75/(D[2][1]-D[2][0]);arm=[o for o in N if o.type=='ARMATURE'];r=arm[0] if arm else N[0]
    A_=[a for a in bpy.data.actions if a.name.split('.')[0].split('_')[0]==anim]
    if n==0:print(nom,[a.name for a in bpy.data.actions][:40])
    return g,e,N,anim
def joue(N,anim,t):
    """met l'animation « anim » du personnage à l'instant t (en images)"""
    for o in N:
        ad=o.animation_data
        if not ad:continue
        ad.action=None
        for tr in ad.nla_tracks:
            ok=tr.name.split('.')[0]==anim;tr.mute=not ok
            for st in tr.strips:
                if ok:st.repeat=30
def lisse(a,b,u):u=max(0,min(1,u));u=u*u*(3-2*u);return a+(b-a)*u
if n==0:
    perso('character-male-a','sprint');sys.exit()
pl=O.boite((0,0,.045),(.9,.2,.09),O.mat('pl','#b98a5a',.8),.01);pl.location=(0,0,.045)
if n in(3,5):
    G=[perso(p,'sprint') for p in(['character-male-a','character-female-b','character-male-c','character-female-d'] if n==3 else ['character-male-e'])]
    for g,e,N,a in G:joue(N,'sprint' if n==3 else 'idle',0)
DUO=[]
if n>20:
    QUI={22:['character-male-c'],23:['character-male-c'],24:['character-male-c','character-male-e'],32:['character-male-a','character-female-b','character-male-c','character-female-d'],33:['character-female-b','character-male-a','character-female-d'],34:['character-male-a','character-female-b','character-male-c','character-female-d','character-male-e','character-female-a']}.get(n,[])
    G=[perso(p,'') for p in QUI]
    AN={22:['walk'],23:['attack-melee-right'],24:['emote-yes','idle'],32:['emote-yes','jump','emote-yes','jump'],33:['jump','emote-yes','jump'],34:['idle','emote-yes','idle','emote-yes','idle','idle']}.get(n,[])
    for (g,e,N,a),b in zip(G,AN):joue(N,b,0)
if n==31:
    for y,xo in((-5.0,.30),(-4.2,1.12)):
        o=bpy.data.objects.new('d2',dm.data);S.collection.objects.link(o);DUO.append((o,y,xo))
if n==34:
    pg,pn=importe(T+'dl/filmstrip_projector_8mm/filmstrip_projector_8mm.gltf');pose(pg,(.02,-6.45,.02),3.2,180)
if n==4:
    vg,vn=importe(K+'police.glb');D=dims(vn);VE=1.75/(D[2][1]-D[2][0])
if n==5:
    cb,cn=importe(P+'dl/car-kit/Models/GLB format/box.glb');cb.location=(0,-50,0)
def regle(f):
    u=f/(NB-1);dand=math.sin(f*math.pi/4);saut=abs(dand)*.018   # un jouet : il se dandine tout d'une pièce
    def dino(p,rz,e=1):dg.location=(p[0],p[1],.1+saut);pl.location=(0,p[1],.045);dg.scale=(ED*e,)*3;dg.rotation_euler=(math.radians(5)*dand,math.radians(2)*dand,math.radians(rz))
    if n==1:      # la rue dort, une ombre pointe
        lampe((0,-6,.1),(0,7,4),4200*lisse(0,1,(u-.25)/.2)*(1 if f%5 else .8));dino((lisse(-1.05,-.42,(u-.3)/.6),-5.53,0),90);camera((3,-9,2.2),(0,7,5.2),26)
    elif n==2:    # l'ombre entière traverse les façades
        lampe((0,-6,.1),(0,7,4),4200*(1 if f%6 else .86));dino((lisse(-.5,.34,u*.98+.01),-5.53,0),90);camera((0,-8.6,2),(lisse(-1.5,1.5,u),7,5.4),24)
    elif n==3:    # les habitants courent vers nous
        lampe((0,-6,.1),(0,7,4),4200);dino((lisse(-.2,-.02,u),-5.5-u*.05,0),90);camera((0,-5.2,1.1),(0,7,4.2),20)
        for i,(g,e,N,a) in enumerate(G):pose(g,((-3.4,-1.3,1.2,3.3)[i]*(1+u*.2),lisse(4,-3,u*.7+.16*(i%2)) ,.0),e,[8,0,-4,-10][i])
        S.frame_set(int(f*2)+1)
    elif n==4:    # la voiture pile, l'ombre se jette sur elle
        k=lisse(0,1,(u-.35)/.6);lampe((0,-6,.1),(0,7,4),4200);dino((lisse(-.3,.03,k),lisse(-5.3,-5.68,k),0),90);camera((-2.5,-7.4,1.1),(1.5,7,4.6),24)
        pose(vg,(lisse(-16,2.2,u/.42),3.4,0),VE,90)
    elif n==5:    # la vérité : un jouet devant une lampe
        k=lisse(0,1,(u-.05)/.7);lampe((0,-6,.1),(0,7,4),4200);dino((0,-5.53,0),90);camera((lisse(.1,1.5,k),lisse(-5.0,-8.7,k),lisse(.9,.85,k)),(lisse(0,-.25,k),lisse(7,-3,k),lisse(4.6,1.25,k)),lisse(24,22,k))
        g,e,N,a=G[0];pose(g,(-1.0,-5.55,0),e,115);S.frame_set(f*2+1)
    P_=(0,-6,.1);W_=lambda:lampe(P_,(0,7,4),4200)
    if n==21:     # il revient, dans l'autre sens
        W_();dino((lisse(.55,-.30,u*.98+.01),-5.53,0),-90);camera((0,-8.6,2),(lisse(1.5,-1.5,u),7,5.4),24)
    elif n==22:   # un policier passe devant la lampe : son ombre devient géante
        W_();dino((-.38,-5.53,0),90);camera((0,-2.6,1.9),(0,7,4.6),19);g,e,N,a=G[0];pose(g,(lisse(1.5,.52,u/.85),-4.5,0),e,-90);S.frame_set(f*2+1)
    elif n==23:   # le duel
        k=lisse(0,1,(u-.05)/.4)-1.7*lisse(0,1,(u-.5)/.35);W_();dino((-.38+.07*k,-5.53,0),90);camera((0,-2.6,1.9),(0,7,4.6),19);g,e,N,a=G[0];pose(g,(.52-.14*lisse(0,1,(u-.3)/.25),-4.5,0),e,-90);S.frame_set(int(f*1.6)+1)
    elif n==24:   # la caméra recule : tout le monde est petit, sauf les ombres
        k=lisse(0,1,(u-.05)/.7);W_();dino((-.38,-5.53,0),90);camera((lisse(.1,1.9,k),lisse(-2.7,-10.2,k),lisse(1.9,1.35,k)),(lisse(0,-.1,k),7,lisse(4.4,3.0,k)),lisse(19,24,k))
        g,e,N,a=G[0];pose(g,(.52,-4.5,0),e,-60);g,e,N,a=G[1];pose(g,(-1.15,-5.6,0),e,115);S.frame_set(f*2+1)
    elif n==31:   # toute une famille : le plus près de la lampe est le plus grand
        W_();q=lisse(-.05,.05,u);dino((-.27+q,-5.53,0),90);camera((0,-3,2),(1,7,4.6),19)
        bpy.context.view_layer.update()
        for o,y,xo in DUO:
            dg2=dm.matrix_world.copy();o.matrix_world=dg2;o.location=(xo+q*(y+6)/.47,y,.1+abs(math.sin(f*math.pi/3+xo))*.018+(dm.matrix_world.translation.z-dg.location.z))
    elif n==32:   # les habitants n'ont plus peur
        W_();dino((lisse(-.22,-.12,u),-5.53,0),90);camera((0,-5.2,1.3),(0,7,4.0),21)
        for i,(g,e,N,a) in enumerate(G):pose(g,((-3,-1.1,1,2.9)[i],-.4+.5*(i%2),0),e,(-20,-6,8,18)[i])
        S.frame_set(f*2+1)
    elif n==33:   # ils font leurs propres ombres
        W_();dino((-.95,-5.53,0),90);camera((0,-2.6,1.9),(0,7,4.4),19)
        for i,(g,e,N,a) in enumerate(G):pose(g,((-.78,0,.78)[i],-4.3,0),e,(75,0,-75)[i])
        S.frame_set(int(f*1.6)+1)
    elif n==34:   # la rue est devenue un cinéma
        k=lisse(0,1,(u-.05)/.7);W_();dino((lisse(-.3,.0,u),-5.53,0),90);camera((lisse(.1,1.0,k),lisse(-6.6,-13.8,k),lisse(1.6,3.3,k)),(0,7,lisse(4.4,1.3,k)),lisse(20,20,k))
        for i,(g,e,N,a) in enumerate(G):pose(g,((-3.1,-2.1,-1.1,1.2,2.2,3.2)[i],(-7.6,-7.2,-7.8,-7.7,-7.2,-7.6)[i],0),e*(.8 if i==4 else 1),180+(-14,-10,-5,6,10,14)[i])
        S.frame_set(f*2+1)
R=S.render;R.engine='CYCLES';R.resolution_x=L;R.resolution_y=L*9//16;R.image_settings.file_format='PNG';S.cycles.samples=ECH;S.cycles.use_denoising=True;S.cycles.max_bounces=2;S.cycles.diffuse_bounces=2;S.cycles.glossy_bounces=1;R.use_persistent_data=True;S.view_settings.view_transform='Standard'
# la lampe visible au plan 5
if n in(5,24):
    O.cyl((0,-6.13,.1),.06,.22,O.mat('t','#333333',.4),rot=(math.pi/2,0,0))
    v=O.boule((0,-6.02,.1),.045,O.mat('v','#fff6da',.3,**{'Emission Color':(1,.95,.8,1),'Emission Strength':30}));v.visible_shadow=False;v.visible_diffuse=False
# ce qui est tout près de la lampe serait brûlé : la lampe l'ignore (il fait quand même de l'ombre), une lumière douce le remplace
pres=dn+[pl]+(pn if n==34 else [])+[o for g,e,N,a in (G if n in(3,5) or n>20 else []) for o in N]
cr=bpy.data.collections.new('recoit')
for o in S.objects:
    if o.type=='MESH' and o not in pres:cr.objects.link(o)
lo.light_linking.receiver_collection=cr
cd=bpy.data.collections.new('doux')
for o in pres:
    if o.type=='MESH':cd.objects.link(o)
d=bpy.data.lights.new('doux','SUN');d.energy=2.6;d.angle=.3;do=bpy.data.objects.new('doux',d);do.rotation_euler=(1.15,0,-.35) if n in(3,32) else (1.2,0,.5);S.collection.objects.link(do);do.light_linking.receiver_collection=cd
if n==34:
    for o in pn:o.visible_shadow=False
for f in range(A,B,PAS):
    regle(f);R.filepath=f'{T}film/p{n}-{f:03d}.png';bpy.ops.render.render(write_still=True)
