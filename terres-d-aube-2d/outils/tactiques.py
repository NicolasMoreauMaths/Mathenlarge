# Les objets des tactiques de duel (moteur/tactiques.js) : python tactiques.py braise|braise_vive|feuille|pierre|plume|disque|cercle|source|roue  -> images/manip/t_*.webp
import sys;sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from commun import *
import numpy as np,bmesh;from PIL import Image;from peinture import peindre
from mathutils import noise,Vector
q=sys.argv[1];s=neuve();s.cycles.samples=56;s.render.threads_mode='FIXED';s.render.threads=2;M={}
def mat(c,r=.7,m=0,e=0):
    k=(c,r,m,e)
    if k not in M:
        t=bpy.data.materials.new('m');t.use_nodes=True;b=t.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(*lin(c),1);b.inputs['Roughness'].default_value=r;b.inputs['Metallic'].default_value=m
        if e:b.inputs['Emission Color'].default_value=(*lin(c),1);b.inputs['Emission Strength'].default_value=e
        M[k]=t
    return M[k]
def objet(V,F,m,lisse=False,bord=0):
    me=bpy.data.meshes.new('o');me.from_pydata(V,[],F);me.update();o=bpy.data.objects.new('o',me);s.collection.objects.link(o)
    for x in(m if isinstance(m,list) else[m]):me.materials.append(x)
    bm=bmesh.new();bm.from_mesh(me);bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bm.to_mesh(me);bm.free()
    if lisse:
        for f in me.polygons:f.use_smooth=True
    if bord:v=o.modifiers.new('b','BEVEL');v.width=bord;v.segments=3;v.limit_method='ANGLE'
    return o
def tore(R,r,m,z=0,n=128):bpy.ops.mesh.primitive_torus_add(major_radius=R,minor_radius=r,major_segments=n,minor_segments=16,location=(0,0,z));o=bpy.context.object;o.data.materials.append(m);bpy.ops.object.shade_smooth();return o
def boule(p,r,m):bpy.ops.mesh.primitive_uv_sphere_add(radius=r,location=p);o=bpy.context.object;o.data.materials.append(m);bpy.ops.object.shade_smooth();return o
def prise(ech,px,py,sortie,rot=(0,0,0),loc=(0,0,10),force=2.6,coupe=True,k=.5):
    cd=bpy.data.cameras.new('c');cd.type='ORTHO';cd.ortho_scale=ech;c=bpy.data.objects.new('c',cd);s.collection.objects.link(c);c.location=loc;c.rotation_euler=rot;s.camera=c
    soleil(s,(1,.92,.8),force,-128,48,.25);soleil(s,(.62,.72,1),1.4,40,30,.3);fond(s,(.86,.84,1),.75);f=S+'/rendu/manip/t_'+sortie+'.png';r=s.render;r.resolution_x=px*2;r.resolution_y=py*2;r.image_settings.file_format='PNG';r.image_settings.color_mode='RGBA';r.filepath=f;bpy.ops.render.render(write_still=True)
    a=np.asarray(Image.open(f).convert('RGBA')).astype(np.float32)/255;al=a[...,3:];c=np.clip(peindre(a[...,:3]*al,2,.4,k)/np.maximum(al,.02),0,1);i=Image.fromarray((np.concatenate([np.where(al>.02,c,0),al],-1)*255+.5).astype(np.uint8))
    if coupe:i=i.crop(i.getchannel('A').getbbox());k=min(px/i.width,py/i.height)
    else:k=.5
    i.resize((round(i.width*k),round(i.height*k)),Image.LANCZOS).save(S+f'/jeu/images/manip/t_{sortie}.webp',quality=93);print(sortie,i.size,k)
if q in('braise','braise_vive'):
    # une pierre noire, fendue : la lueur passe par les fentes
    vive=q=='braise_vive';bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=8,radius=1);o=bpy.context.object;me=o.data;D=[]
    G=[Vector((math.sin(i*2.4)*math.sqrt(1-(1-2*(i+.5)/26)**2),math.cos(i*2.4)*math.sqrt(1-(1-2*(i+.5)/26)**2),1-2*(i+.5)/26))+Vector((noise.noise(Vector((i,2,3)))*.25,noise.noise(Vector((i,7,3)))*.25,0)) for i in range(26)]
    for v in me.vertices:
        d=sorted((v.co-g).length for g in G)[:2];f=d[1]-d[0];D.append(f);v.co*=(1+.1*noise.noise(v.co*1.6))*(.93+.09*min(1,f/.14));v.co.z*=.86
    for x in(mat('#3a2320',.85) if not vive else mat('#6a2413',.8,0,.25),mat('#ff7a1e',.6,0,.5) if not vive else mat('#ff9a2a',.5,0,5),mat('#ffd45c',.5,0,1) if not vive else mat('#ffe27a',.5,0,9)):me.materials.append(x)
    for p in me.polygons:f=min(D[i] for i in p.vertices);p.material_index=2 if f<.018 else 1 if f<.05 else 0;p.use_smooth=True
    prise(2.5,200,180,q,(.35,0,0),(0,-3.43,9.4))
if q=='feuille':
    n,K=40,15;V=[];F=[]
    for i in range(n+1):
        t=i/n;w=.62*math.sin(math.pi*t**.8)**.85*(1-.12*t)+.004
        for j in range(K):u=j/(K-1)*2-1;V.append((-1.1+2.2*t,w*u+.1*math.sin(t*3),.12*math.sin(t*math.pi)+.16*abs(u)*w+.035*math.cos(abs(u)*6-t*34)*w*(abs(u)>.06)))
    for i in range(n):
        for j in range(K-1):a=i*K+j;F.append((a,a+1,a+K+1,a+K))
    o=objet(V,F,[mat('#5fbf3e',.55),mat('#7ed65a',.5)],True)
    for p in o.data.polygons:p.material_index=1 if (p.index%(K-1)) in(6,7) else 0
    for(a,b,e)in[((-1.55,-.02,-.02),(-1.05,.0,.02),.045)]:
        bpy.ops.mesh.primitive_cylinder_add(radius=e,depth=.6,location=((a[0]+b[0])/2,0,.02),rotation=(0,math.pi/2,0));bpy.context.object.data.materials.append(mat('#4b9a34',.6))
    prise(3.2,240,150,q)
if q=='pierre':
    bpy.ops.mesh.primitive_cube_add(size=1);o=bpy.context.object;o.scale=(1.5,1,.6);bpy.ops.object.transform_apply(scale=True);v=o.modifiers.new('b','BEVEL');v.width=.1;v.segments=4;v2=o.modifiers.new('s','SUBSURF');v2.subdivision_type='SIMPLE';v2.levels=v2.render_levels=5
    t=bpy.data.textures.new('n','CLOUDS');t.noise_scale=.34;d=o.modifiers.new('d','DISPLACE');d.texture=t;d.strength=.085;o.data.materials.append(mat('#b39a7c',.9));prise(1.75,150,100,q,(0,0,0),(0,0,10))
if q=='plume':
    n=60;V=[];F=[];K=9
    for i in range(n+1):
        t=i/n;w=.3*math.sin(math.pi*min(1,t*1.02)**.62)**.8*(1 if i%9 else .8)+.003
        for j in range(K):u=j/(K-1)*2-1;V.append((-1.1+2.3*t-.16*abs(u)*(1-t*.6),w*u+.22*math.sin(t*2.4)-.1,.1*math.sin(t*3)+.05*abs(u)+.012*math.cos(i*1.6)))
    for i in range(n):
        for j in range(K-1):a=i*K+j;F.append((a,a+1,a+K+1,a+K))
    o=objet(V,F,[mat('#f4fbff',.7),mat('#8fcdf0',.6)],True)
    for p in o.data.polygons:t=p.index//(K-1)/n;p.material_index=1 if t>.72 or t<.1 else 0
    c=bpy.data.curves.new('b','CURVE');c.dimensions='3D';c.bevel_depth=.022;pl=c.splines.new('POLY');P=[(-1.45+2.6*k/20,.22*math.sin(max(0,(-.35+2.6*k/20)/2.3)*2.4)-.1,.1*math.sin(max(0,(-.35+2.6*k/20)/2.3)*3)+.05) for k in range(20)];pl.points.add(19)
    for a,v in zip(pl.points,P):a.co=(*v,1)
    o=bpy.data.objects.new('b',c);s.collection.objects.link(o);c.materials.append(mat('#e9d7a8',.5));prise(3,260,90,q)
if q=='disque':
    # un disque de cristal à facettes : chaque éclat en est une tranche
    rng=np.random.default_rng(4);P=[(0,0)]+[(r*math.cos(a),r*math.sin(a)) for r,n in((.36,7),(.7,13),(1,24)) for a in np.arange(n)*2*math.pi/n+(0 if r==1 else rng.uniform(0,.5))]
    from scipy.spatial import Delaunay
    z=[.34+rng.uniform(-.2,.2)*(math.hypot(*p)<.9)-.24*math.hypot(*p)**2 for p in P];objet([(x,y,h) for(x,y),h in zip(P,z)],[tuple(map(int,t)) for t in Delaunay(np.array(P)).simplices],mat('#4fb8e8',.2,.25));prise(2.02,340,340,q,coupe=False,force=1.7)
if q=='cercle':
    ore=mat('#e2a53a',.32,.85);tore(1.1,.1,ore);tore(1.22,.045,mat('#fff0c0',.3,.7),.03)
    for i in range(12):
        a=i*math.pi/6;boule((1.12*math.cos(a),1.12*math.sin(a),.1),.055 if i%3 else .1,mat('#7fe3f0' if i%3==0 else '#fff0c0',.2,.2))
    prise(2.6,420,420,q,coupe=False)
if q=='roue':
    b=mat('#8a5a30',.7);tore(1.1,.14,b);tore(1.1,.05,mat('#e2a53a',.3,.85),.12);tore(.955,.03,mat('#e2a53a',.3,.85),.06)
    for i in range(24):a=i*math.pi/12;boule((1.16*math.cos(a),1.16*math.sin(a),.12),.036,mat('#fff0c0',.3,.6))
    boule((0,0,.05),.16,mat('#e2a53a',.3,.85));prise(2.6,420,420,q,coupe=False)
if q=='source':
    # un grand vase de verre serti de pierre : le milieu reste vide, l'eau du jeu passe derrière
    p=mat('#a99ac0',.85);o_=mat('#e2a53a',.32,.85)
    def barre(x,y,w,h,m,z=0,e=.3):bpy.ops.mesh.primitive_cube_add(size=1,location=(x,y,z));o=bpy.context.object;o.scale=(w,h,e);bpy.ops.object.transform_apply(scale=True);v=o.modifiers.new('b','BEVEL');v.width=.06;v.segments=4;o.data.materials.append(m)
    barre(-.8,0,.17,2.5,p);barre(.8,0,.17,2.5,p);barre(0,-1.36,2.05,.32,p,.05,.4);barre(0,-1.62,2.3,.22,p,.05,.5)
    for x in(-.8,.8):barre(x,1.33,.3,.22,o_,.08,.4);barre(x,-1.12,.26,.14,o_,.08,.4);boule((x,1.55,.1),.15,mat('#6fd0ff',.15,.1))
    prise(3.7,300,460,q,coupe=False)
