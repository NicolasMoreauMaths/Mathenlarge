"""L'atelier des cartes : les images du thème, avec Blender en module Python (pip install bpy pillow).

    CARTES=<dossier> TEX=<dossier> SORTIE=<dossier> python rendu.py <hero|table> [largeur] [échantillons]

CARTES : « English pattern » de Dmitry Fomin (Wikimedia Commons, CC0), en png : king_of_hearts, queen_of_clubs, jack_of_diamonds, queen_of_hearts, et dos.png.
TEX : velours « velour_velvet » de Poly Haven (CC0), carte de relief.
"""
import bpy,sys,math,os
from mathutils import Vector
C=os.environ['CARTES']+'/';T=os.environ['TEX']+'/';OUT=os.environ['SORTIE']+'/';quoi=sys.argv[1];L=int(sys.argv[2]) if len(sys.argv)>2 else 800;ECH=int(sys.argv[3]) if len(sys.argv)>3 else 16
bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene;pi=math.pi
def mat(n,c=(1,1,1),r=.5,img=None):
    m=bpy.data.materials.new(n);m.use_nodes=True;t=m.node_tree;b=t.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(*c,1);b.inputs['Roughness'].default_value=r
    if img:i=t.nodes.new('ShaderNodeTexImage');i.image=bpy.data.images.load(img);t.links.new(i.outputs[0],b.inputs['Base Color'])
    return m
def velours():
    m=mat('velours',(.19,.008,.02),.85);t=m.node_tree;b=t.nodes['Principled BSDF'];b.inputs['Sheen Weight'].default_value=.55;b.inputs['Sheen Tint'].default_value=(1,.35,.4,1)
    u=t.nodes.new('ShaderNodeTexCoord');p=t.nodes.new('ShaderNodeMapping');p.inputs['Scale'].default_value=(14,14,14);i=t.nodes.new('ShaderNodeTexImage');i.image=bpy.data.images.load(T+'velour_velvet_nor_gl_1k.jpg');i.image.colorspace_settings.name='Non-Color';n=t.nodes.new('ShaderNodeNormalMap');n.inputs['Strength'].default_value=.9
    t.links.new(u.outputs['UV'],p.inputs[0]);t.links.new(p.outputs[0],i.inputs[0]);t.links.new(i.outputs[0],n.inputs['Color']);t.links.new(n.outputs[0],b.inputs['Normal']);return m
bord=mat('bord',(.9,.88,.82),.7);W,H,R=2.5,3.76,.17;M={}
def carte(n,x,y,z=0,r=0,tilt=(0,0),ep=.012):
    """une carte aux coins ronds ; n : nom de l'image posée sur le dessus"""
    if n not in M:M[n]=mat(n,r=.38,img=C+n+'.png')
    P=[]
    for cx,cy,a0 in((W/2-R,H/2-R,0),(-W/2+R,H/2-R,90),(-W/2+R,-H/2+R,180),(W/2-R,-H/2+R,270)):
        for k in range(9):a=math.radians(a0+k*90/8);P.append((cx+R*math.cos(a),cy+R*math.sin(a)))
    N=len(P);V=[(*p,0) for p in P]+[(*p,ep) for p in P];F=[list(range(N,2*N)),list(range(N))[::-1]]+[[i,(i+1)%N,N+(i+1)%N,N+i] for i in range(N)]
    me=bpy.data.meshes.new('c');me.from_pydata(V,[],F);me.materials.append(M[n]);me.materials.append(bord);uv=me.uv_layers.new()
    for f in me.polygons:
        f.material_index=0 if f.index==0 else 1
        for li in f.loop_indices:v=me.vertices[me.loops[li].vertex_index].co;uv.data[li].uv=(v.x/W+.5,v.y/H+.5)
    o=bpy.data.objects.new('c',me);sc.collection.objects.link(o);o.location=(x,y,z);o.rotation_euler=(tilt[0],tilt[1],r);return o
def paquet(n,x,y,r,nb):
    import random
    for k in range(nb):carte(n,x+random.uniform(-.012,.012),y+random.uniform(-.012,.012),k*.016,r+random.uniform(-.006,.006))
def lampe(pos,cible,f,t,c=(1,.9,.78)):
    l=bpy.data.lights.new('l','AREA');l.energy=f;l.size=t;l.color=c;o=bpy.data.objects.new('l',l);sc.collection.objects.link(o);o.location=pos;o.rotation_euler=(Vector(cible)-Vector(pos)).to_track_quat('-Z','Y').to_euler()
bpy.ops.mesh.primitive_plane_add(size=60);bpy.context.object.data.materials.append(velours())
w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.9,.7,.7,1);w.node_tree.nodes['Background'].inputs[1].default_value=.22
c=bpy.data.cameras.new('c');cam=bpy.data.objects.new('c',c);sc.collection.objects.link(cam);sc.camera=cam
import random;random.seed(3)
if quoi=='hero':
    for k,n in enumerate(['queen_of_hearts','jack_of_diamonds','queen_of_clubs','king_of_hearts']):
        a=.5-.3*k;piv=Vector((3.3,-4.6));q=piv+Vector((-math.sin(a),math.cos(a)))*4.6;carte(n,q.x,q.y,.02+.016*k,a)
    paquet('dos',7.4,.9,-.3,34);carte('dos',-9.2,2.4,0,.5)
    lampe((-4,6,9),(2,0,0),1500,3.2,(1,.95,.88));lampe((9,-5,8),(5,0,0),420,5,(1,.9,.84))
    c.lens=50;P,Q=(1.0,-11.8,11.6),(.8,-.1,0);w,h=L,round(L*.3)
else:
    paquet('dos',-6.9,4.1,.35,30);carte('queen_of_hearts',7.0,-4.5,0,-.5);carte('dos',7.9,4.6,0,.9)
    lampe((-5,7,10),(0,0,0),1500,4);lampe((6,-4,12),(0,0,0),500,8)
    c.lens=50;P,Q=(0,-.01,18.5),(0,0,0);w,h=L,round(L*.78)
cam.location=P;cam.rotation_euler=(Vector(Q)-Vector(P)).to_track_quat('-Z','Y').to_euler()
r=sc.render;r.engine='CYCLES';sc.cycles.samples=ECH;sc.cycles.use_denoising=True;sc.cycles.max_bounces=4;r.resolution_x=w;r.resolution_y=h;sc.view_settings.view_transform='Standard';r.filepath=OUT+quoi+'.png';bpy.ops.render.render(write_still=True)
