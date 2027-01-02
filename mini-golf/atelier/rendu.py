"""Le mini-golf : les images du thème, avec Blender en module Python (pip install bpy pillow).

    KITS=<dossier du Minigolf Kit de Kenney, CC0> SORTIE=<dossier> python rendu.py <1..5|hero|balle> [largeur] [échantillons]

Chaque piste donne aussi piste<n>.json : le trajet de la balle, en % de l'image (x, y, visible).
"""
import bpy,sys,math,glob,os,json
from mathutils import Vector
from bpy_extras.object_utils import world_to_camera_view as vue
K=os.environ['KITS'];OUT=os.environ['SORTIE']+'/';quoi=sys.argv[1];L=int(sys.argv[2]) if len(sys.argv)>2 else 800;ECH=int(sys.argv[3]) if len(sys.argv)>3 else 16
bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene;pi=math.pi
F={os.path.basename(f)[:-4]:f for f in glob.glob(K+'/**/*.glb',recursive=True)}
def pose(n,x,y=0,z=0,r=0,e=1):
    a=set(bpy.data.objects);bpy.ops.import_scene.gltf(filepath=F[n]);new=[o for o in bpy.data.objects if o not in a]
    g=bpy.data.objects.new('g',None);sc.collection.objects.link(g)
    for o in new:
        if o.parent is None:o.parent=g
    g.location=(x,y,z);g.rotation_euler=(0,0,r);g.scale=(e,)*3;return g
def mat(n,c,r=.9):
    m=bpy.data.materials.new(n);m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF'];h=c.lstrip('#');v=[int(h[i:i+2],16)/255 for i in(0,2,4)];b.inputs['Base Color'].default_value=(*[q**2.2 for q in v],1);b.inputs['Roughness'].default_value=r;return m
def sol(c,t=60):
    bpy.ops.mesh.primitive_plane_add(size=t,location=(0,0,-.002));bpy.context.object.data.materials.append(mat('sol',c));return bpy.context.object
D=pi/2
def ligne(noms,x0=0,y=0):
    """une piste de gauche à droite"""
    for i,n in enumerate(noms):
        if n=='depart':pose('end',x0+i,y,0,-D)
        elif '+' in n:
            a,b=n.split('+');pose(a,x0+i,y,0,D);pose(b,x0+i,y,.06 if b.startswith('structure') else 0,D)
        else:pose(n,x0+i,y,0,D)
P={'1':['depart','straight','straight','narrow-round','straight','straight','straight','straight','hole-round'],
   '2':['depart','straight','bump-walls','straight','straight','obstacle-triangle','straight','straight','hole-round'],
   '3':['depart','straight','straight','straight','windmill','straight','straight','straight','hole-round'],
   '4':['depart','straight','straight','tunnel-narrow','straight','straight','narrow-round','straight','hole-round'],
   '5':['depart','straight','bump-walls','straight','straight','straight','castle','straight','hole-round']}
def lumiere(f=3.1,rot=(.75,.25,.5)):
    s=bpy.data.lights.new('s','SUN');s.energy=f;s.angle=.06;s.color=(1,.95,.86);o=bpy.data.objects.new('s',s);o.rotation_euler=rot;sc.collection.objects.link(o)
    w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;b=w.node_tree.nodes['Background'];b.inputs[0].default_value=(.62,.8,1,1);b.inputs[1].default_value=.55
def camera(pos,cible,focale):
    c=bpy.data.cameras.new('c');c.lens=focale;o=bpy.data.objects.new('c',c);sc.collection.objects.link(o);o.location=pos;o.rotation_euler=(Vector(cible)-Vector(pos)).to_track_quat('-Z','Y').to_euler();sc.camera=o;return o
def rend(n,w,h,transp=False):
    r=sc.render;r.engine='CYCLES';sc.cycles.samples=ECH;sc.cycles.use_denoising=True;sc.cycles.max_bounces=4;r.resolution_x=w;r.resolution_y=h;r.film_transparent=transp;sc.view_settings.view_transform='Standard';r.image_settings.file_format='PNG';r.filepath=OUT+n+'.png';bpy.ops.render.render(write_still=True)
if quoi in P:
    import random;random.seed(int(quoi));lumiere();sol('#3c9a62');ligne(P[quoi],-4)
    w,h=L,round(L*.18);cam=camera((0,-15.2,9.1),(0,0,.42),61);sc.render.resolution_x=w;sc.render.resolution_y=h;bpy.context.view_layer.update();dg=bpy.context.evaluated_depsgraph_get();T=[]
    for i in range(0,97):
        x=-4.05+8.05*i/96
        z=.06
        for o in(0,):
            q=Vector((x,0,.14 if P[quoi][min(8,max(0,round(x+4)))] in('windmill','castle','tunnel-narrow') else 1.4));ok,loc,_,_,ob,_=sc.ray_cast(dg,q,Vector((0,0,-1)))
            if ok:z=loc.z
        p=Vector((x,0,max(0,z)+.06));v=vue(sc,cam,p);d=p-cam.location;ok,loc,*_=sc.ray_cast(dg,cam.location,d.normalized(),distance=d.length-.09)
        T.append([round(v.x*100,2),round((1-v.y)*100,2),0 if ok else 1])
    pose('flag-red',4,0,.06,-.5+pi,1.05);json.dump(T,open(OUT+f'piste{quoi}.json','w'));rend('piste'+quoi,w,h)
elif quoi=='balle':
    lumiere();camera((0,-3.4,2.1),(0,0,0),150);pose('ball-red',0,0,0,0,7)
    for m in bpy.data.materials:
        if m.use_nodes and 'Principled BSDF' in m.node_tree.nodes:
            i=m.node_tree.nodes['Principled BSDF'].inputs['Base Color']
            for l in list(i.links):m.node_tree.links.remove(l)
            i.default_value=(.95,.95,.95,1)
    rend('balle',96,96,True)
else:
    import random;random.seed(4);lumiere(3.1,(.8,.2,.7));sol('#3c9a62',200)
    ligne(['depart','straight','straight','windmill','straight','straight','hole-round'],0,0)
    ligne(['depart','straight','bump-walls','straight','castle','straight','straight','hole-round'],-1,2.1)
    ligne(['depart','straight','straight','obstacle-triangle','straight','straight','tunnel-narrow','straight','hole-round'],1,4.2)
    for x,y,c in((6,0,'red'),(6,2.1,'blue'),(9,4.2,'green')):pose('flag-'+c,x,y,.06,pi-.4,1.1)
    pose('ball-red',1.1,-.05,.1,0,1.8);c=pose('club-blue',.72,-.1,.86,-pi/2,1.1);c.rotation_euler=(.12,.3,-pi/2)
    for k in range(40):
        x=random.uniform(-15,15);y=random.uniform(6.6,13);pose_t=random.choice([1.3,1.7,2.1]);t=mat('t'+str(k),random.choice(['#2f8f5b','#3aa066','#277a4e']));tr=mat('tr','#8a5a3a')
        bpy.ops.mesh.primitive_cylinder_add(radius=.09,depth=.6,location=(x,y,.3));bpy.context.object.data.materials.append(tr)
        for j in range(3):
            bpy.ops.mesh.primitive_cone_add(vertices=9,radius1=(.62-.15*j)*pose_t*.6,depth=.8*pose_t*.6,location=(x,y,.6+j*.38*pose_t*.7),rotation=(0,0,random.random()));bpy.context.object.data.materials.append(t)
    camera((1.6,-13,7.2),(.9,1.7,.5),46);rend('hero',L,round(L*.3))
