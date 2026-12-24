# Outils communs aux quatre quartiers de la ville grise.
import bpy,sys,math,random,numpy as np
from mathutils import Vector
from bpy_extras.object_utils import world_to_camera_view
SP=sys.argv[1]; K=SP+'/dl/'; S=None; E={}; CACHE=set(); elem=0; IMG={}
D=dict(sub='city-kit-suburban',com='city-kit-commercial',ind='city-kit-industrial',road='city-kit-roads',town='fantasy-town-kit',car='car-kit',boat='watercraft-kit',food='food-kit',pir='pirate-kit',nat='nature',sur='survival',train='train-kit',fair='coaster-kit')
def debut():
    global S; bpy.ops.wm.read_factory_settings(use_empty=True); S=bpy.context.scene; E.clear(); random.seed(4)
def element(n):
    global elem; elem=n
def lin(h,a=1):
    c=[int(h[i:i+2],16)/255 for i in (1,3,5)]; return tuple(x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4 for x in c)+(a,)
def mat(nom,c,rug=.5,**k):
    m=bpy.data.materials.new(nom); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value=lin(c); b.inputs['Roughness'].default_value=rug
    for q,v in k.items(): b.inputs[q].default_value=v
    return m
def note(o):
    E.setdefault(elem,[]).append((o,[s.material for s in o.material_slots])); return o
def _pose(nv,pos,ech,rot,peint):
    e=bpy.data.objects.new('e',None); S.collection.objects.link(e)
    for o in nv:
        if o.parent is None: o.parent=e
        if o.type=='MESH':
            if peint:
                for s in o.material_slots:
                    for n in s.material.node_tree.nodes:
                        if n.type=='TEX_IMAGE': n.image=peint
            note(o)
    e.location=pos; e.scale=ech if isinstance(ech,(tuple,list)) else (ech,)*3; e.rotation_euler=rot if isinstance(rot,(tuple,list)) else (0,0,rot); return e
def prends(kit,f,pos,ech,rot=0,peint=None):
    av=set(bpy.data.objects); d=K+D[kit]+'/Models/'+('GLTF format/' if kit=='nat' else 'GLB format/'); bpy.ops.import_scene.gltf(filepath=d+f+'.glb')
    return _pose([o for o in bpy.data.objects if o not in av],pos,ech,rot,peint)
def prends_obj(f,pos,long,rot=0,couleurs=None):       # modèle OBJ : recentré, posé au sol, ramené à la longueur voulue
    av=set(bpy.data.objects); bpy.ops.wm.obj_import(filepath=f); nv=[o for o in bpy.data.objects if o not in av]; S.view_layers.update()
    P=[o.matrix_world@Vector(c) for o in nv for c in o.bound_box]; a=Vector([min(p[i] for p in P) for i in range(3)]); b=Vector([max(p[i] for p in P) for i in range(3)]); k=long/max(b-a)
    c=bpy.data.objects.new('c',None); S.collection.objects.link(c)
    for o in nv:
        o.parent=c; note(o)
        if couleurs:
            for s in o.material_slots:
                for n,h in couleurs.items():
                    if n in s.material.name.lower(): s.material.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=lin(h)
    e=bpy.data.objects.new('e',None); S.collection.objects.link(e); c.parent=e; c.location=(-(a.x+b.x)/2,-(a.y+b.y)/2,-a.z); e.scale=(k,)*3; e.location=pos; e.rotation_euler=(0,0,rot); return e
LIG=[(.5,.75),(.25,.5)]
def palette(nom,mur,toit,kit='city-kit-suburban'):     # la palette du kit, avec un mur et un toit d'une autre couleur
    if nom in IMG: return IMG[nom]
    im=bpy.data.images.load(K+kit+'/Models/GLB format/Textures/colormap.png',check_existing=False); w,h=im.size; a=np.array(im.pixels[:]).reshape(h,w,4); u=w//16
    for (l0,l1),c0,c1,h_ in ((LIG[1],6,8,mur),(LIG[0],0,2,toit)):
        z=a[int(h*l0):int(h*l1),c0*u:c1*u,:3]; g=z.mean(2,keepdims=True); g=g/g.max(); c=np.array([int(h_[i:i+2],16)/255 for i in (1,3,5)]); z[:]=np.clip(c*(.55+.45*g),0,1)
    n=bpy.data.images.new(nom,w,h); n.pixels=a.ravel().tolist(); n.pack(); IMG[nom]=n; return n
def boite(c,d,m,b=.02,rot=(0,0,0)):
    bpy.ops.mesh.primitive_cube_add(size=1,location=c,rotation=rot); o=bpy.context.object; o.scale=d; bpy.ops.object.transform_apply(location=False,rotation=False,scale=True); B=o.modifiers.new('b','BEVEL'); B.width=min(b,min(d)*.4); B.segments=3; o.data.materials.append(m); return note(o)
def cyl(c,r,h,m,r2=None,seg=40,rot=(0,0,0)):
    bpy.ops.mesh.primitive_cone_add(vertices=seg,radius1=r,radius2=r if r2 is None else r2,depth=h,location=c,rotation=rot); o=bpy.context.object; o.data.materials.append(m); bpy.ops.object.shade_smooth_by_angle(angle=.6); return note(o)
def barre(a,b,r,m,seg=16):
    a,b=Vector(a),Vector(b); return cyl((a+b)/2,r,(b-a).length,m,seg=seg,rot=(b-a).to_track_quat('Z','Y').to_euler())
def boule(c,r,m,ech=(1,1,1)):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=28,ring_count=18,radius=r,location=c); o=bpy.context.object; o.scale=ech; o.data.materials.append(m); bpy.ops.object.shade_smooth(); return note(o)
def anneau(c,R,r,m,rot=(0,0,0),seg=72):
    bpy.ops.mesh.primitive_torus_add(major_radius=R,minor_radius=r,major_segments=seg,minor_segments=14,location=c,rotation=rot); o=bpy.context.object; o.data.materials.append(m); bpy.ops.object.shade_smooth(); return note(o)
def fil(P,r,m):                                        # un tuyau le long d'une liste de points
    cu=bpy.data.curves.new('f','CURVE'); cu.dimensions='3D'; cu.bevel_depth=r; cu.bevel_resolution=5; cu.use_fill_caps=True; s=cu.splines.new('POLY'); s.points.add(len(P)-1)
    for p,q in zip(s.points,P): p.co=(*q,1)
    s.use_smooth=True; cu.materials.append(m); o=bpy.data.objects.new('f',cu); S.collection.objects.link(o); return note(o)
def texte(t,c,taille,m,rot=(math.pi/2,0,0),gras=.006):
    cu=bpy.data.curves.new('T','FONT'); cu.body=t; cu.size=taille; cu.align_x='CENTER'; cu.align_y='CENTER'; cu.extrude=.008; cu.offset=gras; o=bpy.data.objects.new('T',cu); S.collection.objects.link(o); cu.materials.append(m); o.location=c; o.rotation_euler=rot; return note(o)
def enseigne(t,c,larg,haut,fond,encre,taille):         # une pancarte lisible, tournée vers la caméra
    boite(c,(larg,.07,haut),fond,.02); texte(t,(c[0],c[1]-.045,c[2]-.005),taille,encre)
def dalle(P,z0,z1,m,b=.05):                            # une forme lissée puis épaissie
    n=len(P); Q=[]
    for i in range(n):
        p=[Vector((*P[(i+k)%n],0)) for k in (-1,0,1,2)]
        for t in np.linspace(0,1,10,endpoint=False): Q.append(.5*((2*p[1])+(p[2]-p[0])*t+(2*p[0]-5*p[1]+4*p[2]-p[3])*t*t+(3*p[1]-p[0]-3*p[2]+p[3])*t**3))
    N=len(Q); me=bpy.data.meshes.new('d'); me.from_pydata([(q.x,q.y,z) for z in (z0,z1) for q in Q],[],[list(range(N))[::-1],list(range(N,2*N))]+[(i,(i+1)%N,N+(i+1)%N,N+i) for i in range(N)]); o=bpy.data.objects.new('d',me); S.collection.objects.link(o); me.materials.append(m)
    B=o.modifiers.new('b','BEVEL'); B.width=b; B.segments=3; B.limit_method='ANGLE'; B.angle_limit=.9; return note(o)
def rect(x0,x1,y0,y1,r):
    P=[]
    for cx,cy,a0 in ((x1-r,y0+r,-90),(x1-r,y1-r,0),(x0+r,y1-r,90),(x0+r,y0+r,180)):
        for d in (0,30,60,90): P.append((cx+r*math.cos(math.radians(a0+d)),cy+r*math.sin(math.radians(a0+d))))
    R=[]
    for i,p in enumerate(P):
        q=P[(i+1)%len(P)]; R.append(p)
        if math.dist(p,q)>1.5: R+=[(p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t) for t in (.06,.5,.94)]
    return R
def ruban(P,l,z0,z1,m,b=.03):                          # un chemin de largeur l le long de points
    P=[Vector((*p,0)) for p in P]; G=[];Dr=[]
    for i,p in enumerate(P):
        t=(P[min(i+1,len(P)-1)]-P[max(i-1,0)]).normalized(); n=Vector((-t.y,t.x,0))*l/2; G.append((p+n)[:2]); Dr.append((p-n)[:2])
    return dalle([tuple(x) for x in Dr]+[tuple(x) for x in G[::-1]],z0,z1,m,b)
def matieres():
    M=dict(herbe=mat('herbe','#86c95c',.95),sable=mat('sable','#f6d9a0',.95),mer=mat('mer','#2fb3d6',.12),pave=mat('pave','#e9dcc8',.9),bois=mat('bois','#c98a52',.7),bois2=mat('bois2','#9a623a',.7),bois3=mat('bois3','#d59a62',.7),route=mat('route','#5d6675',.9),blanc=mat('blanc','#ffffff',.6),noir=mat('noir','#1d2430',.5),ardoise=mat('ardoise','#44506a',.5),rouge=mat('rouge','#f2545b',.45),jaune=mat('jaune','#ffc531',.45),bleu=mat('bleu','#2f7fe0',.45),vert=mat('vert','#2fae6a',.5),orange=mat('orange','#ff8a3c',.45),violet=mat('violet','#8a63d9',.5),rose=mat('rose','#ff7fa6',.45),metal=mat('metal','#dfe5ea',.25,Metallic=.7),pierre=mat('pierre','#d9d3c7',.85),creme=mat('creme','#fff1d6',.7))
    nt=M['mer'].node_tree; w=nt.nodes.new('ShaderNodeTexNoise'); w.inputs['Scale'].default_value=2.2; b=nt.nodes.new('ShaderNodeBump'); b.inputs['Strength'].default_value=.35; b.inputs['Distance'].default_value=.12; nt.links.new(w.outputs[0],b.inputs['Height']); nt.links.new(b.outputs[0],nt.nodes['Principled BSDF'].inputs['Normal'])
    return M
def socle(M):
    element(-1); dalle(rect(-8.6,8.6,-4.7,5.9,1.5),-1.0,-.42,mat('socle','#dde4ec',.8),.12)
def estrade(M,bandes,pots=((-4.85,-3.2),(-4.6,-3.72),(-5.3,-3.6),(-5.75,-3.15),(-5.2,-2.75)),z=0):
    element(-1); n=len(bandes)
    for i in range(11): boite((-3.9+i*.47,-3.3,.16),(.44,1.35,.07),M['bois'] if i%2 else M['bois3'],.015)
    for x in (-3.9,-1.55,.8): boite((x,-3.3,.03),(.14,1.2,.24),M['bois2'])
    for k,(x,y) in enumerate(pots):
        c=mat('po%d'%k,bandes[int((k+.3)*n/5)],.15); cyl((x,y,.14+z),.19,.36,M['metal']); cyl((x,y,.325+z),.17,.02,c); cyl((x+.19*math.cos(-1.9),y+.19*math.sin(-1.9),.26+z),.035,.13,c,seg=16)
def arbre(x,y,s,t='large'): prends('sub','tree-'+t,(x,y,0),s,x)
def fleurs(P,s=1.15):
    for i,(x,y) in enumerate(P): prends('nat',['flower_redA','flower_yellowA','flower_purpleA'][i%3],(x,y,0),s,i)
def route(M,y,x0=-8.3,x1=7.4,lamp=()):
    c=(x0+x1)/2; L=x1-x0; boite((c,y,.012),(L,1.35,.03),M['route'],.01)
    for i in range(int(L/1.2)): boite((x0+.7+i*1.2,y,.03),(.55,.06,.012),M['blanc'],.003)
    for d in (-.75,.75): boite((c,y+d,.03),(L,.13,.08),M['pave'],.02)
    for x in lamp: prends('road','light-curved',(x,y+.8,.02),2.1,math.pi)
def lumiere_camera(L,ech):
    w=bpy.data.worlds.new('w'); S.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=lin('#d6e8fa'); w.node_tree.nodes['Background'].inputs[1].default_value=.72
    s=bpy.data.lights.new('s','SUN'); s.energy=3.5; s.angle=.08; s.color=(1,.94,.84); o=bpy.data.objects.new('s',s); o.rotation_euler=(math.radians(48),math.radians(6),math.radians(36)); S.collection.objects.link(o)
    c=bpy.data.cameras.new('c'); co=bpy.data.objects.new('c',c); S.collection.objects.link(co); S.camera=co; T=Vector((.12,.05,.95)); a=math.radians(-5); d=31; co.location=T+Vector((math.sin(a)*d,-math.cos(a)*d,14.5)); co.rotation_euler=(T-co.location).to_track_quat('-Z','Y').to_euler(); c.lens=63.5
    R=S.render; R.engine='CYCLES'; R.resolution_x=L; R.resolution_y=int(L*.58); R.film_transparent=True; R.image_settings.color_mode='RGBA'; S.cycles.samples=ech; S.cycles.use_denoising=True; S.cycles.max_bounces=5; S.view_settings.view_transform='Standard'; R.use_persistent_data=True
def emission(c):
    m=bpy.data.materials.new('id'); m.use_nodes=True; nt=m.node_tree; nt.nodes.clear(); e=nt.nodes.new('ShaderNodeEmission'); e.inputs[0].default_value=(*c[:3],1); o=nt.nodes.new('ShaderNodeOutputMaterial'); nt.links.new(e.outputs[0],o.inputs[0]); return m
def dalle_tri(c,l,p,h,toit,fond):                      # un toit à deux pentes, fronton vers l'avant
    x,y,z=c; a=l/2; q=p/2
    def prisme(a,q0,q1,h,z,m):
        V=[(x-a,q0,z),(x+a,q0,z),(x,q0,z+h),(x-a,q1,z),(x+a,q1,z),(x,q1,z+h)]; me=bpy.data.meshes.new('t'); me.from_pydata(V,[],[(0,1,2),(5,4,3),(0,3,4,1),(1,4,5,2),(2,5,3,0)]); o=bpy.data.objects.new('t',me); S.collection.objects.link(o); me.materials.append(m); note(o)
    prisme(a,y-q,y+q,h,z,toit); prisme(a*.84,y-q-.02,y-q,h*.8,z+.04,fond)
