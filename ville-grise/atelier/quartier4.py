# Feuille 4 : le collège, la gare et la fresque
import math,bpy
CACHE_GRIS=(10,)                                       # la fresque n'existe pas tant qu'elle n'est pas peinte
def image_mat(O,nom,f):
    m=bpy.data.materials.new(nom); m.use_nodes=True; nt=m.node_tree; b=nt.nodes['Principled BSDF']; t=nt.nodes.new('ShaderNodeTexImage'); t.image=bpy.data.images.load(f,check_existing=True); nt.links.new(t.outputs[0],b.inputs['Base Color']); nt.links.new(t.outputs[1],b.inputs['Alpha']); b.inputs['Roughness'].default_value=.7; return m
def masque(O,m,k):                                     # le masque suit la transparence du dessin
    r=O.emission([1. if j==k else 0. for j in range(3)]); nt=r.node_tree; t=nt.nodes.new('ShaderNodeTexImage'); t.image=[n for n in m.node_tree.nodes if n.type=='TEX_IMAGE'][0].image; tr=nt.nodes.new('ShaderNodeBsdfTransparent'); x=nt.nodes.new('ShaderNodeMixShader'); e=[n for n in nt.nodes if n.type=='EMISSION'][0]; o=[n for n in nt.nodes if n.type=='OUTPUT_MATERIAL'][0]
    nt.links.new(t.outputs[1],x.inputs[0]); nt.links.new(tr.outputs[0],x.inputs[1]); nt.links.new(e.outputs[0],x.inputs[2]); nt.links.new(x.outputs[0],o.inputs[0]); return r
def fait(O,M):
    e,b,c=O.element,O.boite,O.cyl; Y=1.3
    # Problème 1 : le robinet, le collège, la cour
    e(1); x,y=-6.55,-1.0; b((x,y+.3,.85),(1.5,.4,1.7),M['pierre'],.05); b((x,y+.3,1.74),(1.7,.55,.14),M['ardoise'],.03); l=O.mat('laiton','#f0b429',.22,Metallic=.55)
    O.fil([(x,y+.1,1.15),(x,y-.35,1.15)]+[(x,y-.35-.25*math.sin(t*.157),.90+.25*math.cos(t*.157)) for t in range(1,11)]+[(x,y-.6,.78)],.12,l); O.anneau((x,y-.6,.78),.12,.035,l); O.barre((x,y-.25,1.2),(x,y-.25,1.5),.05,l); O.barre((x-.32,y-.25,1.5),(x+.32,y-.25,1.5),.055,M['rouge']); [O.boule((x+s*.32,y-.25,1.5),.085,M['rouge']) for s in (-1,1)]
    g=O.mat('goutte','#4cc3f0',.08); O.boule((x,y-.6,.6),.055,g,(1,1,1.4)); c((x,y-.6,.2),.24,.4,M['bleu'],.32); c((x,y-.6,.385),.29,.03,g); O.anneau((x,y-.6,.4),.32,.025,M['metal'])
    e(2); O.prends('com','building-n',(5.3,4.55,0),(1.55,1.1,.95)); O.enseigne('COLLÈGE',(5.3,3.4,1.42),2.5,.5,M['blanc'],M['noir'],.42)
    e(3); O.dalle(O.rect(-8.4,8.4,-4.5,5.7,1.45),-.44,-.005,M['herbe'],.12)
    for x,y,s,t in ((-7.85,.1,2.1,'large'),(-7.95,2.2,1.9,'small'),(2.55,5.0,2.9,'large'),(8.0,4.7,2.7,'large'),(-1.95,5.05,2.8,'large'),(8.0,2.05,1.9,'small'),(-2.7,.0,2.0,'large')): O.arbre(x,y,s,t)
    for x in (-4.9,-3.6): O.prends('fair','bench',(x,-.45,0),.8,math.pi)
    O.fleurs([(-7.6+i*.62,-2.25+.15*math.sin(i*2.1)) for i in range(5)]+[(-4.6+i*.55,-1.15+.15*math.sin(i*2)) for i in range(5)])
    # Problème 2 : la voiture, le train, la gare
    e(4); O.route(M,Y,-8.3,8.3,(-6.5,-.2,4.6)); O.prends('car','suv',(-1.3,Y-.28,.04),.44,math.radians(-90)); b((-1.35,Y-.28,.74),(.5,.36,.12),M['jaune'],.03)
    e(5); y=2.75
    for i in range(18): O.prends('train','track-detailed',(-8.1+i*.95,y,0),.95,math.pi/2)
    z=.13; k=.74
    for i,(f,d) in enumerate((('a',0),('b',2.02),('c',3.97))): O.prends('train','train-electric-bullet-'+f,(-4.6+d,y,z),k,math.radians(-90))
    e(6); x,y=-5.75,4.6; O.prends('com','building-k',(x,y,0),1.75); O.enseigne('GARE',(x,y-.88,1.62),1.7,.5,M['bleu'],M['blanc'],.42); c((x+1.35,y-.88,1.62),.3,.08,M['blanc'],rot=(math.pi/2,0,0)); O.anneau((x+1.35,y-.9,1.62),.3,.04,M['noir'],(math.pi/2,0,0)); O.barre((x+1.35,y-.94,1.62),(x+1.35,y-.94,1.8),.018,M['noir'],8); O.barre((x+1.35,y-.94,1.62),(x+1.48,y-.94,1.57),.018,M['noir'],8)
    # Problème 3 : la fresque (mur de 12 m sur 3 m : quatre fois plus long que haut)
    X,YM,LM,HM=4.65,-1.0,7.0,1.75
    e(7); b((X,YM,HM/2),(LM,.22,HM),O.mat('vertmur','#54c06a',.75),.02)
    b((X,YM+.02,HM+.05),(LM+.16,.34,.1),M['pierre'],.02)
    e(8)
    for x in (6.35,7.95):
        for y in (-1.95,-1.35): O.barre((x,y,0),(x,y,1.75),.035,M['orange'],10)
        O.barre((x,-1.95,.25),(x,-1.35,1.0),.025,M['orange'],8)
    for z in (.25,1.7): [O.barre((6.35,y,z),(7.95,y,z),.028,M['orange'],8) for y in (-1.95,-1.35)]
    b((7.15,-1.65,.98),(1.75,.62,.06),M['bois'],.01)
    for x,m in ((6.75,'jaune'),(7.5,'bleu')): c((x,-1.7,1.16),.15,.3,M['metal']); c((x,-1.7,1.315),.13,.02,M[m])
    for x,y,m,s in ((5.35,-2.2,'jaune',1.25),(5.85,-2.5,'bleu',1.25),(5.0,-2.75,'bleu',1.0),(6.4,-2.75,'vert',1.5)): c((x,y,.17*s),.2*s,.34*s,M['metal']); c((x,y,.345*s),.18*s,.02,M[m]); c((x+.2*s*math.cos(-1.9),y+.2*s*math.sin(-1.9),.27*s),.036*s,.14*s,M[m],seg=16)
    e(9); O.prends('sub','building-type-b',(.35,4.6,0),1.8,0,O.palette('mag','#ffb3c7','#8a63d9')); O.enseigne('PEINTURES',(-.05,3.45,1.3),2.05,.42,M['jaune'],M['noir'],.31)
    e(10); m=image_mat(O,'image_fresque',O.SP+'/ville/fresque.png'); h=HM*1.02; l=h*1500/900; bpy.ops.mesh.primitive_plane_add(size=1,location=(3.7,YM-.125,HM*.5),rotation=(math.pi/2,0,0)); o=bpy.context.object; o.scale=(l,h,1); o.data.materials.append(m); O.note(o)
