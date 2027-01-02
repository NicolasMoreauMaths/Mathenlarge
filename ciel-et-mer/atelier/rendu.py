"""Entre ciel et mer : les images du thème, avec Blender en module Python (pip install bpy pillow).

    KITS=<dossier des kits de Kenney : pirate-kit, nature-kit, CC0> SORTIE=<dossier> python rendu.py <coupe|cabine> [largeur] [échantillons]

coupe : la falaise et le fond de la mer, vus de face. Une unité = un mètre, de −26 m à +40 m : la règle de la page en dépend.
"""
import bpy,sys,math,glob,os,random
from mathutils import Vector,noise
K=os.environ['KITS'];OUT=os.environ['SORTIE']+'/';quoi=sys.argv[1];L=int(sys.argv[2]) if len(sys.argv)>2 else 400;ECH=int(sys.argv[3]) if len(sys.argv)>3 else 12
bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene;pi=math.pi;random.seed(5)
F={}
for d in('pirate-kit','nature-kit','watercraft-kit'):
    for f in glob.glob(f'{K}/{d}/**/*.glb',recursive=True):F.setdefault(os.path.basename(f)[:-4],f)
def pose(n,x,y,z,h,r=0,inc=0):
    """modèle posé en (x,y,z), mis à la hauteur h"""
    a=set(bpy.data.objects);bpy.ops.import_scene.gltf(filepath=F[n]);new=[o for o in bpy.data.objects if o not in a];bpy.context.view_layer.update()
    P=[o.matrix_world@Vector(c) for o in new if o.type=='MESH' for c in o.bound_box];z0=min(p.z for p in P);e=h/(max(p.z for p in P)-z0)
    g=bpy.data.objects.new('g',None);sc.collection.objects.link(g)
    for o in new:
        if o.parent is None:o.parent=g;o.location.z-=z0
    g.location=(x,y,z);g.rotation_euler=(0,inc,r);g.scale=(e,)*3;return g
def mat(n,c,r=.9,metal=0,em=0):
    m=bpy.data.materials.new(n);m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF'];h=c.lstrip('#');v=[(int(h[i:i+2],16)/255)**2.2 for i in(0,2,4)];b.inputs['Base Color'].default_value=(*v,1);b.inputs['Roughness'].default_value=r;b.inputs['Metallic'].default_value=metal
    if em:b.inputs['Emission Color'].default_value=(*v,1);b.inputs['Emission Strength'].default_value=em
    return m
def cyl(x,y,z,r1,r2,h,m,n=28,rot=(0,0,0)):
    bpy.ops.mesh.primitive_cone_add(vertices=n,radius1=r1,radius2=r2,depth=h,location=(x,y,z+h/2),rotation=rot);o=bpy.context.object;o.data.materials.append(m);bpy.ops.object.shade_auto_smooth();return o
def boite(x,y,z,w,d,h,m):
    bpy.ops.mesh.primitive_cube_add(size=1,location=(x,y,z));o=bpy.context.object;o.scale=(w,d,h);o.data.materials.append(m);return o
def soleil(f,rot,c=(1,.95,.86)):
    s=bpy.data.lights.new('s','SUN');s.energy=f;s.angle=.05;s.color=c;o=bpy.data.objects.new('s',s);o.rotation_euler=rot;sc.collection.objects.link(o)
def rend(n,w,h):
    w0=bpy.data.worlds.new('w');sc.world=w0;w0.use_nodes=True;b=w0.node_tree.nodes['Background'];b.inputs[0].default_value=(.66,.82,1,1);b.inputs[1].default_value=.6
    r=sc.render;r.engine='CYCLES';sc.cycles.samples=ECH;sc.cycles.use_denoising=True;sc.cycles.max_bounces=4;r.resolution_x=w;r.resolution_y=h;r.film_transparent=True;sc.view_settings.view_transform='Standard';r.filepath=OUT+n+'.png';bpy.ops.render.render(write_still=True)
blanc=mat('blanc','#f4f1ea',.6);rouge=mat('rouge','#c8372d',.6);noir=mat('noir','#2a2f38',.5)
if quoi=='coupe':
    W,Z0,Z1=20,-26,40
    # la falaise : un mur de roche à facettes, dont la pente recule en montant
    def paroi(x,z):
        d=(x+10)*.9-1.2
        h=23.5-max(0,x+1)*.0
        bord=-3.2+1.6*noise.noise((0,z*.16,3))+(-1.5 if z>6 else 0)+max(0,(-z-8))*.2
        return 0 if x<bord else min(9,(x-bord)*2.6)
    nx,nz=22,46;V=[];T=[]
    for j in range(nz+1):
        z=Z0-2+(23.6-Z0+2)*j/nz
        for i in range(nx+1):
            x=-11+20*i/nx;y=paroi(x,z)+1.5*noise.noise((x*.34,z*.3,1))+.6*noise.noise((x*.9,z*.8,7));V.append((x+.35*noise.noise((z*.7,x,9)),y,z))
    for j in range(nz):
        for i in range(nx):a=j*(nx+1)+i;T+=[(a,a+1,a+nx+2),(a,a+nx+2,a+nx+1)]
    me=bpy.data.meshes.new('f');me.from_pydata(V,[],T);roc=[mat('r0','#b98f68'),mat('r1','#a97f5b'),mat('r2','#c7a07a'),mat('r3','#7f6a63')]
    for m in roc:me.materials.append(m)
    for p in me.polygons:
        c=p.center;k=noise.noise((c.x*.15,c.z*.55,2));p.material_index=3 if c.z<1+noise.noise((c.x,0,0)) and k<.25 else (2 if k>.18 else 1 if k<-.15 else 0)
    o=bpy.data.objects.new('f',me);sc.collection.objects.link(o)
    # on enlève ce qui est trop loin de la falaise (le ciel et l'eau restent libres)
    import bmesh;b=bmesh.new();b.from_mesh(me);bmesh.ops.delete(b,geom=[f for f in b.faces if f.calc_center_median().y>7.2],context='FACES');b.to_mesh(me)
    herbe=mat('herbe','#5fae4e');boite(-8.2,3,23.9,8.6,8,1.1,herbe)
    for x,h,n in((-9.4,3.2,'tree_default'),(-5.0,1.1,'plant_bush'),(-8.3,1.0,'plant_bushLarge')):pose(n,x,-.6,24.3,h)
    # le phare, sa lanterne à +36 m, et la potence du câble
    for k in range(4):cyl(-7,1.5,24.3+k*2.5,1.75-.16*k,1.75-.16*(k+1),2.5,rouge if k%2 else blanc)
    cyl(-7,1.5,34.3,1.7,1.7,.35,noir);cyl(-7,1.5,34.65,.8,.8,1.9,mat('lampe','#ffe08a',.3,0,2.2));cyl(-7,1.5,36.55,1.25,.1,1.3,rouge)
    boite(-7.3,-1.2,31,.7,.7,14,noir)
    boite(-1.4,-1.2,38.1,13,.6,.6,noir);o=boite(-4.9,-1.2,35.7,6.2,.35,.35,noir);o.rotation_euler=(0,-.78,0)
    cyl(3.4,-1.55,37.55,.55,.55,.35,mat('poulie','#d9a441',.3,.8),24,(pi/2,0,0))
    # le fond de la mer
    sable=mat('sable','#dcc391');V=[];T=[];n=40
    for j in range(9):
        for i in range(n+1):x=-11+22*i/n;V.append((x,-4+j*1.6,-24.3+.9*noise.noise((x*.25,j*.5,4))+j*.12))
    for j in range(8):
        for i in range(n):a=j*(n+1)+i;T+=[(a,a+1,a+n+2,a+n+1)]
    me=bpy.data.meshes.new('s');me.from_pydata(V,[],T);me.materials.append(sable);sc.collection.objects.link(bpy.data.objects.new('s',me));boite(0,-4.2,-26,24,.6,3.2,sable)
    pose('chest',7.3,-1.5,-23.9,1.9,-.5);pose('barrel',5.2,0,-24,1.3,.4);pose('cannon',-.5,0,-24,1.2,1.2);pose('rocks-c',-3.4,-2,-24.6,2.6);pose('rocks-a',9.3,1.5,-24.4,3)
    # l'épave, coincée sur une saillie à −14 m
    pose('rocks-b',7.6,3,-25,8.8,.6);pose('ship-wreck',7.3,3.5,-16.9,7.2,-.9,.18)
    # une saillie et un nid, une cabane, une échelle
    pose('structure-platform-small',-4.2,-.6,7.2,1.6);pose('crate',-4.5,-.6,8.7,1.1)
    pose('boat-row-large',8.1,2,-.45,1.7,.9)
    pose('flag-pennant',-4.6,-1,15.4,3)
    soleil(3.0,(.75,-.35,.35));
    c=bpy.data.cameras.new('c');c.type='ORTHO';c.ortho_scale=Z1-Z0;cam=bpy.data.objects.new('c',c);sc.collection.objects.link(cam);cam.location=(0,-60,(Z0+Z1)/2);cam.rotation_euler=(pi/2,0,0);sc.camera=cam
    rend('coupe',L,round(L*(Z1-Z0)/W))
else:
    jaune=mat('jaune','#f2b21d',.35,.1);acier=mat('acier','#8d97a3',.3,.9);verre=mat('verre','#9fe0f2',.1,0,.55)
    bpy.ops.mesh.primitive_uv_sphere_add(radius=1,segments=48,ring_count=24);o=bpy.context.object;o.data.materials.append(jaune);bpy.ops.object.shade_smooth()
    for z,r in((-.0,1.02),):bpy.ops.mesh.primitive_torus_add(major_radius=r,minor_radius=.07,location=(0,0,z));bpy.context.object.data.materials.append(acier)
    def hublot(a,r):
        d=Vector((math.sin(a),-math.cos(a),.18)).normalized();q=d.to_track_quat('Z','Y').to_euler();p=d*math.sqrt(1-r*r)
        bpy.ops.mesh.primitive_torus_add(major_radius=r,minor_radius=.08,location=p,rotation=q);bpy.context.object.data.materials.append(acier);bpy.ops.object.shade_smooth()
        bpy.ops.mesh.primitive_cylinder_add(radius=r,depth=.06,location=p*1.02,rotation=q,vertices=40);bpy.context.object.data.materials.append(verre)
    hublot(.0,.46);hublot(1.25,.24);hublot(-1.25,.24)
    cyl(0,0,.9,.42,.34,.24,acier);bpy.ops.mesh.primitive_torus_add(major_radius=.17,minor_radius=.05,location=(0,0,1.28),rotation=(pi/2,0,0));bpy.context.object.data.materials.append(acier)
    cyl(0,0,-1.14,.66,.52,.2,acier)
    for a in(-.6,.6):bpy.ops.mesh.primitive_cylinder_add(radius=.13,depth=.3,location=(a*.9,-.86,-.52),rotation=(pi/2,0,0));bpy.context.object.data.materials.append(mat('ph','#fff3c4',.3,0,2))
    soleil(3.4,(.8,-.3,.4))
    c=bpy.data.cameras.new('c');c.type='ORTHO';c.ortho_scale=2.75;cam=bpy.data.objects.new('c',c);sc.collection.objects.link(cam);cam.location=(0,-9,.13);cam.rotation_euler=(pi/2,0,0);sc.camera=cam
    rend('cabine',L,L)
