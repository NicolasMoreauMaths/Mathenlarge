# La cage d'ombre de Vesper : barreaux bombés, anneaux et rivets, en deux moitiés (dos et face) pour que l'Aubélion tienne vraiment dedans.
# python cage.py -> jeu/images/manip/ombre_{dos,face}.webp (vue du monde), ombre_reve.webp (vue de face, entière)
import sys;sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from commun import *
import numpy as np;from PIL import Image,ImageFilter;from peinture import peindre;from mathutils import Matrix
def tige(P,r,m,ferme=False):
    c=bpy.data.curves.new('t','CURVE');c.dimensions='3D';c.bevel_depth=r;c.bevel_resolution=3;c.resolution_u=6;q=c.splines.new('NURBS' if not ferme else 'NURBS');q.points.add(len(P)-1);q.order_u=3
    for a,p in zip(q.points,P):a.co=(*p,1)
    q.use_cyclic_u=ferme;q.use_endpoint_u=not ferme;c.materials.append(m);o=bpy.data.objects.new('t',c);s.collection.objects.link(o);return o
def bille(p,r,m):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=14,ring_count=8,radius=r,location=p);o=s.view_layers[0].objects.active;o.data.materials.append(m)
    for f in o.data.polygons:f.use_smooth=True
    return o
R=.80;prof=[(1.0,0),(1.0,.5),(1.03,.85),(.92,1.2),(.62,1.5),(.28,1.68),(.06,1.74)]
for nom,elv,part in(('ombre_dos',45,'dos'),('ombre_face',45,'face'),('ombre_reve',10,'tout')):
    import commun;commun.ELEV=math.radians(elv);s=neuve();s.cycles.samples=32
    def mat(n,c,ru,me,em=0,ce=(0,0,0)):
        m=bpy.data.materials.new(n);m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(*c,1);b.inputs['Roughness'].default_value=ru;b.inputs['Metallic'].default_value=me;b.inputs['Emission Color'].default_value=(*ce,1);b.inputs['Emission Strength'].default_value=em;return m
    fer=mat('fer',(.085,.055,.15),.42,.55,.10,(.35,.12,.9));cl=mat('clou',(.22,.14,.36),.3,.6,.25,(.5,.2,1));lum=mat('gemme',(.5,.2,1),.2,0,2.2,(.55,.22,1))
    N=12;L=[]
    for i in range(N):
        a=2*math.pi*(i+.5)/N;d=Vector((math.sin(a),-math.cos(a),0));av=d.y<0
        if part=='tout' or (part=='face')==av:
            tige([d*R*k+Vector((0,0,z)) for k,z in prof],.034,fer)
            for z,k in((.04,1.0),(.62,1.0),(1.16,.94)):bille(d*(R*k+.03)+Vector((0,0,z)),.055,cl)
    for z,k,r in((.04,1.0,.052),(.62,1.0,.034),(1.16,.945,.034)):
        for av in(True,False):
            if part=='tout' or (part=='face')==av:
                a0=-90 if av else 90;tige([Vector((math.sin(math.radians(a0+t)),-math.cos(math.radians(a0+t)),0))*R*k+Vector((0,0,z)) for t in range(0,181,12)],r,fer)
    if part!='dos':
        bille(Vector((0,0,1.78)),.12,lum);tige([Vector((math.sin(t)*.13,0,1.99+math.cos(t)*.13)) for t in np.linspace(0,2*math.pi,14)[:-1]],.028,fer,True)
    PPM=300;W,H=620,760
    camera(s,0,0,0,W,H,PPM,z=.92 if elv>20 else .98);soleil(s,(1,.93,.82),3.2,-128,48,.25);soleil(s,(.62,.6,1),2.6,62,30,.3);fond(s,(.72,.70,1),.8)
    s.render.image_settings.file_format='PNG';s.render.image_settings.color_mode='RGBA';f=S+f'/rendu/manip/{nom}.png';s.render.filepath=f;s.render.threads_mode='FIXED';s.render.threads=4;bpy.ops.render.render(write_still=True)
    im=Image.open(f).convert('RGBA');a=np.asarray(im).astype(np.float32)/255;al=a[...,3:];rgb=np.clip(peindre(a[...,:3]*al,3,.45,.5)/np.maximum(al,.02),0,1);rgb=np.where(al>.02,rgb,0)
    o=Image.fromarray((np.concatenate([rgb,al],-1)*255+.5).astype(np.uint8));b=o.getbbox()
    if part=='tout':o=o.crop(b)
    o=o.resize((o.width*2//3,o.height*2//3),Image.LANCZOS);o.save(S+f'/jeu/images/manip/{nom}.webp',quality=88)
    # le point du sol, au milieu de la cage, dans l'image (de 0 à 1)
    print(nom,o.size,'sol',round(.5+(.92*math.cos(math.radians(elv)))*PPM/H,3),flush=True)
