"""La ligne zéro : les images du thème, avec Blender en module Python (pip install bpy pillow).

    KITS=<dossier des kits de Kenney, CC0> SORTIE=<dossier> python rendu.py <rue|gare|tram|plan|tramplan> [largeur] [échantillons]

rue : bande qui se répète (RUE unités de large). plan : la ville vue de dessus, de −5,5 à 5,5 ; les carreaux de la page en dépendent.
"""
import bpy,sys,math,glob,os,random
from mathutils import Vector,Matrix
K=os.environ['KITS'];OUT=os.environ['SORTIE']+'/';quoi=sys.argv[1];L=int(sys.argv[2]) if len(sys.argv)>2 else 400;ECH=int(sys.argv[3]) if len(sys.argv)>3 else 12
bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene;pi=math.pi;random.seed(11);RUE=15
F={}
for d in('city-kit-suburban','train-kit','nature-kit','city-kit-industrial','city-kit-roads','fantasy-town-kit'):
    for f in sorted(glob.glob(f'{K}/{d}/**/*.glb',recursive=True)):F.setdefault(d+'/'+os.path.basename(f)[:-4],f);F.setdefault(os.path.basename(f)[:-4],f)
def pose(n,x,y,z=0,l=None,h=None,r=0,ap=1):
    """modèle centré en (x,y), posé à z, mis à la largeur l ou à la hauteur h"""
    a=set(bpy.data.objects);bpy.ops.import_scene.gltf(filepath=F[n]);new=[o for o in bpy.data.objects if o not in a];bpy.context.view_layer.update()
    P=[o.matrix_world@Vector(c) for o in new if o.type=='MESH' for c in o.bound_box];m=[min(p[i] for p in P) for i in range(3)];M=[max(p[i] for p in P) for i in range(3)]
    e=l/max(M[0]-m[0],M[1]-m[1]) if l else h/(M[2]-m[2]);g=bpy.data.objects.new('g',None);sc.collection.objects.link(g)
    for o in new:
        if o.parent is None:o.parent=g;o.location.x-=(m[0]+M[0])/2;o.location.y-=(m[1]+M[1])/2;o.location.z-=m[2]
    g.location=(x,y,z);g.rotation_euler=(0,0,r);g.scale=(e,e,e*ap);return g
def peint(g,k):
    """autre palette du même kit (Variation A, Variation B) pour varier les toits"""
    f=(glob.glob(f'{K}/city-kit-suburban/**/variation-{k}.png',recursive=True) or [None])[0] if k else None
    if not f:return
    for o in g.children_recursive:
        if o.type!='MESH':continue
        for q in o.material_slots:
            m=q.material.copy();q.material=m
            for n in m.node_tree.nodes:
                if n.type=='TEX_IMAGE':n.image=bpy.data.images.load(f,check_existing=True);n.interpolation='Closest'
def mat(n,c,r=.9,em=0):
    m=bpy.data.materials.new(n);m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF'];h=c.lstrip('#');v=[(int(h[i:i+2],16)/255)**2.2 for i in(0,2,4)];b.inputs['Base Color'].default_value=(*v,1);b.inputs['Roughness'].default_value=r
    return m
def boite(x,y,z,w,d,h,m):
    bpy.ops.mesh.primitive_cube_add(size=1,location=(x,y,z));o=bpy.context.object;o.scale=(w,d,h);o.data.materials.append(m);return o
def rend(n,w,h,loc,rot,ech,sol=(.7,-.35,.3)):
    s=bpy.data.lights.new('s','SUN');s.energy=3;s.angle=.06;s.color=(1,.95,.87);o=bpy.data.objects.new('s',s);o.rotation_euler=sol;sc.collection.objects.link(o)
    w0=bpy.data.worlds.new('w');sc.world=w0;w0.use_nodes=True;b=w0.node_tree.nodes['Background'];b.inputs[0].default_value=(.7,.84,1,1);b.inputs[1].default_value=.65
    c=bpy.data.cameras.new('c');c.type='ORTHO';c.ortho_scale=ech;cam=bpy.data.objects.new('c',c);sc.collection.objects.link(cam);cam.location=loc;cam.rotation_euler=rot;sc.camera=cam
    r=sc.render;r.engine='CYCLES';sc.cycles.samples=ECH;sc.cycles.use_denoising=True;sc.cycles.max_bounces=3;r.resolution_x=w;r.resolution_y=h;r.film_transparent=True;sc.view_settings.view_transform='Standard';r.filepath=OUT+n+'.png';bpy.ops.render.render(write_still=True)
herbe,gaz,trot,rail,bal=mat('h','#7fbf6a'),mat('g','#59636f'),mat('t','#cfd3d8'),mat('r','#8a929c',.4),mat('b','#b9a78f')
B=[c for c in 'abcdefghijklmnopqrstu']
def voie(x0,x1,y,z=.0,axe='x'):
    for s in(-.13,.13):(boite((x0+x1)/2,y+s,z+.03,x1-x0,.03,.05,rail) if axe=='x' else boite(y+s,(x0+x1)/2,z+.03,.03,x1-x0,.05,rail))
TRAM=os.environ.get('TRAM','train-tram-round')
if quoi=='rue':
    suite='d k b n e t h r c'.split();pas=RUE/len(suite)
    for k0 in(-1,0,1):
        for i,c in enumerate(suite):
            x=-RUE/2+(i+.5)*pas+k0*RUE
            if abs(x)>RUE/2+2:continue
            random.seed(i);peint(pose('building-type-'+c,x,1.6,0,l=1.45,r=0),(None,'a','b')[i%3])
            pose('tree-large' if i%2 else 'tree-small',x+pas/2,1.05,0,h=.75+.2*random.random())
            if i%3==0:pose('light-square',x+pas/2-.3,.45,0,h=.9)
    boite(0,3,-.06,RUE+6,5.2,.1,herbe);boite(0,.5,-.05,RUE+6,.5,.12,trot);boite(0,-.25,-.07,RUE+6,1.1,.1,gaz);boite(0,-.95,-.05,RUE+6,.4,.12,trot);voie(-RUE,RUE,-.2,-.03)
    rend('rue',L,round(L*2.5/RUE),(0,-20*math.cos(.25),1.02+20*math.sin(.25)),(pi/2-.25,0,0),RUE)
elif quoi=='gare':
    from_b='#e9dfc9';mur,toit,hor,dark=mat('m','#efe4cc'),mat('to','#35618e'),mat('ho','#ffffff',.3),mat('d','#2a3a4c')
    boite(0,1.3,.55,2.6,.8,1.1,mur);boite(0,1.3,1.15,2.8,1,.1,toit);boite(0,1.2,1.1,.7,.8,2.2,mur)
    bpy.ops.mesh.primitive_cone_add(vertices=4,radius1=.62,radius2=0,depth=.5,location=(0,1.2,2.42),rotation=(0,0,pi/4));bpy.context.object.data.materials.append(toit)
    bpy.ops.mesh.primitive_cylinder_add(radius=.24,depth=.06,location=(0,.79,1.75),rotation=(pi/2,0,0),vertices=40);bpy.context.object.data.materials.append(hor)
    boite(0,.75,1.82,.03,.03,.16,dark);boite(.06,.75,1.75,.14,.03,.03,dark)
    for x in(-.95,-.55,.55,.95):boite(x,.89,.5,.24,.03,.6,dark)
    boite(0,.79,.35,.36,.03,.7,dark);boite(0,.5,-.02,2.8,.5,.1,trot)
    rend('gare',L,round(L*2.9/3),(0,-20*math.cos(.25)+.6,1.22+20*math.sin(.25)),(pi/2-.25,0,0),3)
elif quoi=='tram':
    g=pose(TRAM,0,0,0,l=2.4,r=pi/2);rend('tram',L,round(L*.7),(0,-20*math.cos(.25),.66+20*math.sin(.25)),(pi/2-.25,0,0),2.5)
elif quoi=='tramplan':
    pose(TRAM,0,0,0,l=1,r=pi/2);rend('tramplan',L,round(L*.5),(0,0,20),(0,0,0),1.05,(.35,.3,0))
elif quoi=='plan':
    S=.5
    boite(0,0,-.05,14,14,.1,herbe)
    for v in range(-6,7):
        for p,q in(((0,v,-.02),(14,.16,.06)),((v,0,-.022),(.16,14,.06))):boite(*p,*q,trot)
    for p,q in(((0,0,-.01),(14,.44,.08)),((0,0,-.012),(.44,14,.08))):boite(*p,*q,gaz)
    voie(-7,7,0,.03);voie(-7,7,0,.03,'y')
    eau=mat('eau','#6fc3e6',.15);boite(-3.5,-3.5,.03,1.7,.72,.06,eau);random.seed(4)
    for i in range(-6,6):
        for j in range(-6,6):
            x,y=i+.5,j+.5
            if abs(x+3.5)<1.1 and abs(y+3.5)<.6:continue
            t=random.random()
            if t<.5:peint(pose('building-type-'+random.choice(B),x,y+.02,0,l=.62,ap=.75),random.choice((None,'a','b')))
            else:
                for _ in range(random.randint(2,4)):pose(random.choice(['tree-large','tree-small']),x+random.uniform(-.28,.28),y+random.uniform(-.28,.28),0,h=.34+.16*random.random())
    # caméra penchée, et tout étiré d'autant en profondeur : chaque point du sol reste à sa place exacte
    bpy.context.view_layer.update();rac=bpy.data.objects.new('rac',None);sc.collection.objects.link(rac)
    for o in [o for o in bpy.data.objects if o.parent is None and o is not rac]:o.parent=rac
    rac.scale=(1,1/math.cos(S),1)
    rend('plan',L,L,(0,-30*math.sin(S),30*math.cos(S)),(S,0,0),11,(.5,-.4,0))
