# Les Liens : le cordon tressé (une bande qui se répète), le fermoir (sa part est émaillée : une moitié, un tiers) et l'objet du sac (cordon enroulé, fermé par son fermoir).
#   python lien.py demi|tiers  -> images/manip/cordon_*.webp, fermoir_*.webp, images/objets/lien*.webp
import sys;sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from commun import *
import numpy as np;from PIL import Image;from peinture import peindre
q=sys.argv[1];C={'demi':dict(brins=('#f3d9a0','#e8b45e','#f3d9a0'),fil='#ffcf4a',email='#d2452c',part=1/2,sac='lien'),'tiers':dict(brins=('#9fd0f5','#4a8fdc','#9fd0f5'),fil='#f4f0ff',email='#2566c4',part=1/3,sac='lien_tiers')}[q]
def scene(n=48):
    global s,M;s=neuve();s.cycles.samples=n;s.render.threads_mode='FIXED';s.render.threads=2;M={}
def mat(c,r=.7,m=0,e=0):
    k=(c,r,m,e)
    if k not in M:
        t=bpy.data.materials.new('m');t.use_nodes=True;b=t.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(*lin(c),1);b.inputs['Roughness'].default_value=r;b.inputs['Metallic'].default_value=m
        if e:b.inputs['Emission Color'].default_value=(*lin(c),1);b.inputs['Emission Strength'].default_value=e
        M[k]=t
    return M[k]
def fil(P,ep,m,boucle=False):
    c=bpy.data.curves.new('b','CURVE');c.dimensions='3D';c.bevel_depth=ep;c.bevel_resolution=5;p=c.splines.new('POLY');p.points.add(len(P)-1);p.use_cyclic_u=boucle
    for a,v in zip(p.points,P):a.co=(*v,1)
    o=bpy.data.objects.new('b',c);s.collection.objects.link(o);c.materials.append(m);return o
# une corde de trois brins et d'un fil brillant le long d'un chemin : centre(t), deux vecteurs autour
def corde(ch,T,tours,R=.058,ep=.062,boucle=False):
    for k in range(3):fil([ch(t,R*math.cos(2*math.pi*(t*tours+k/3)),R*math.sin(2*math.pi*(t*tours+k/3))) for t in T],ep,mat(C['brins'][k],.62),boucle)
    for k in range(3):fil([ch(t,1.72*R*math.cos(2*math.pi*(t*tours+k/3+1/6)),1.72*R*math.sin(2*math.pi*(t*tours+k/3+1/6))) for t in T],ep*.24,mat(C['fil'],.3,.35,.25),boucle)
def fermoir(R=1.):
    L=[]
    def cyl(r,h,z,m,b=.02,a0=0,a1=1):
        me=bpy.data.meshes.new('c');n=96;N=max(3,int(n*(a1-a0)));V=[];F=[];plein=a1-a0>.999
        A=[math.pi/2-2*math.pi*(a0+(a1-a0)*i/N) for i in range(N if plein else N+1)];K=len(A);V=[(r*math.cos(a),r*math.sin(a),z) for a in A]+[(r*math.cos(a),r*math.sin(a),z+h) for a in A];
        if not plein:V+=[(0,0,z),(0,0,z+h)]
        for i in range(K if plein else K-1):F.append((i,(i+1)%K,K+(i+1)%K,K+i))
        if plein:F+=[tuple(range(K-1,-1,-1)),tuple(range(K,2*K))]
        else:F+=[(2*K,*range(K-1,-1,-1)),(2*K+1,*range(K,2*K)),(0,K,2*K+1,2*K),(K-1,2*K,2*K+1,2*K-1)]
        me.from_pydata(V,[],F);me.update();o=bpy.data.objects.new('c',me);s.collection.objects.link(o);me.materials.append(m)
        import bmesh;bm=bmesh.new();bm.from_mesh(me);bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bm.to_mesh(me);bm.free()
        v=o.modifiers.new('b','BEVEL');v.width=b;v.segments=3;v.limit_method='ANGLE';L.append(o);return o
    ore=mat('#e2a53a',.32,.85);cyl(1,.22,0,ore,.06);cyl(.8,.05,.2,mat('#fff3d6',.5),.01);cyl(.8,.12,.2,mat(C['email'],.18,.1),.03,0,C['part'])
    bpy.ops.mesh.primitive_torus_add(major_radius=.86,minor_radius=.085,major_segments=96,minor_segments=14,location=(0,0,.22));o=bpy.context.object;o.data.materials.append(ore);bpy.ops.object.shade_smooth();L.append(o)
    for i in range(round(1/C['part'])): # les traits qui coupent le disque en parts égales
        a=math.pi/2-2*math.pi*i*C['part'];bpy.ops.mesh.primitive_cube_add(size=1,location=(.4*math.cos(a),.4*math.sin(a),.3),rotation=(0,0,a));o=bpy.context.object;o.scale=(.82,.055,.1);o.data.materials.append(ore);L.append(o)
    bpy.ops.mesh.primitive_uv_sphere_add(radius=.12,location=(0,0,.33));o=bpy.context.object;o.data.materials.append(ore);bpy.ops.object.shade_smooth();L.append(o);return L
def prise(ech,px,py,rot,loc,f):
    cd=bpy.data.cameras.new('c');cd.type='ORTHO';cd.ortho_scale=ech;c=bpy.data.objects.new('c',cd);s.collection.objects.link(c);c.location=loc;c.rotation_euler=rot;s.camera=c
    soleil(s,(1,.92,.8),2.6,-128,48,.25);soleil(s,(.62,.72,1),1.5,40,30,.3);fond(s,(.86,.84,1),.75);r=s.render;r.resolution_x=px;r.resolution_y=py;r.image_settings.file_format='PNG';r.image_settings.color_mode='RGBA';r.filepath=f;bpy.ops.render.render(write_still=True)
    a=np.asarray(Image.open(f).convert('RGBA')).astype(np.float32)/255;al=a[...,3:];c=np.clip(peindre(a[...,:3]*al,2,.4,.5)/np.maximum(al,.02),0,1);return Image.fromarray((np.concatenate([np.where(al>.02,c,0),al],-1)*255+.5).astype(np.uint8))
J=S+'/jeu/images/';R=S+'/rendu/manip/'
scene();corde(lambda t,u,v:(t,u,v),np.linspace(-1,3,321),2);i=prise(1,512,160,(math.pi/2-.6,0,0),(.5,-10*math.cos(.6),10*math.sin(.6)),R+f'cordon_{q}.png');b=i.getchannel('A').getbbox();i=i.crop((0,b[1],512,b[3]));i.resize((256,round(i.height/2)),Image.LANCZOS).save(J+f'manip/cordon_{q}.webp',quality=94);print('cordon',i.size)
scene();fermoir();i=prise(2.3,440,440,(0,0,0),(0,0,10),R+f'fermoir_{q}.png');i=i.crop(i.getchannel('A').getbbox());i.resize((200,200),Image.LANCZOS).save(J+f'manip/fermoir_{q}.webp',quality=94);print('fermoir')
# l'objet du sac : trois tours de cordon, et le fermoir devant
scene(56);tz=[(0,1.),(.17,.93),(.33,1.03)]
for i,(z,r) in enumerate(tz):
    corde(lambda t,u,v,r=r,z=z,i=i:((r+u)*math.cos(2*math.pi*t+i),(r+u)*math.sin(2*math.pi*t+i),z+v+.03*math.sin(2*math.pi*(t*2+i/3))),np.linspace(0,1,481)[:-1],14,.085,.09,True)
L=fermoir();E=bpy.data.objects.new('e',None);s.collection.objects.link(E)
for o in L:o.parent=E
E.scale=(.5,)*3;E.location=(0,-1.34,.2);E.rotation_euler=(math.radians(58),0,0)
el=math.radians(42);i=prise(3.1,720,620,(math.pi/2-el,0,0),(0,-.2-10*math.cos(el),.12+10*math.sin(el)),R+f'objet_{q}.png');b=i.getchannel('A').getbbox();i=i.crop(b);k=min(312/i.width,272/i.height);i=i.resize((round(i.width*k),round(i.height*k)),Image.LANCZOS);o=Image.new('RGBA',(320,280));o.paste(i,((320-i.width)//2,(280-i.height)//2));o.save(J+f'objets/{C["sac"]}.webp',quality=93);print('objet')
