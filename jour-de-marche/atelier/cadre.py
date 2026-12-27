"""Cadre en bois de l'ardoise, vu de face : sert de bordure (border-image). python cadre.py"""
import sys,math
P='/chemin/vers/dossier-de-travail/';s=open(P+'pr/etal.py').read()
sys.argv=['x','600','600','48'];i=s.index("# trois cagettes");j=s.index("cagette(-.45");k=s.index("def lum(")
s=s.replace("N,K,a,b=imp('wooden_crate_02');cache(N);dx,dy,dz=b-a;c0=(a+b)/2\n","").replace("F={k:imp(k)","F={k:0 for k in ()} or {k:imp(k)")
i=s.index("# trois cagettes");j=s.index("l,p,h=")
exec(s[:s.index("def copie")]);exec(s[i:j])
L=1.0;e=.075
def pp(P,x,y):
    me=bpy.data.meshes.new('p');n=len(P);me.from_pydata([(*q,0) for q in P]+[(*q,.03) for q in P],[],[tuple(range(n))[::-1],tuple(range(n,2*n))]+[(a,(a+1)%n,(a+1)%n+n,a+n) for a in range(n)]);o=bpy.data.objects.new('p',me);S.collection.objects.link(o);v=o.modifiers.new('b','BEVEL');v.width=.009;v.segments=4;me.materials.append(m);return o
for r in range(4):
    o=pp([(-L/2,-L/2),(L/2,-L/2),(L/2-e,-L/2+e),(-L/2+e,-L/2+e)],0,0);o.rotation_euler.z=r*math.pi/2
bpy.ops.mesh.primitive_plane_add(size=1.0,location=(0,0,.004));q=bpy.context.object;mq=bpy.data.materials.new('f');mq.use_nodes=True;b_=mq.node_tree.nodes['Principled BSDF'];b_.inputs['Base Color'].default_value=(.0185,.030,.0255,1);b_.inputs['Roughness'].default_value=1;b_.inputs['Specular IOR Level'].default_value=0;q.data.materials.append(mq)
d=bpy.data.lights.new('s','SUN');d.energy=2.6;d.angle=.2;o=bpy.data.objects.new('s',d);o.rotation_euler=(.6,-.5,0);S.collection.objects.link(o)
w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(1,1,1,1);w.node_tree.nodes['Background'].inputs[1].default_value=.5
c=bpy.data.cameras.new('c');c.type='ORTHO';c.ortho_scale=1;o=bpy.data.objects.new('c',c);S.collection.objects.link(o);S.camera=o;o.location=(0,0,3)
r=S.render;r.engine='CYCLES';S.cycles.samples=48;S.cycles.use_denoising=True;r.resolution_x=r.resolution_y=600;S.view_settings.view_transform='Standard';r.filepath=P+'pr/r/cadre.png';bpy.ops.render.render(write_still=True)
