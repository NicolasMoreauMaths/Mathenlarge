# le lit de sable sous le grand sablier : un dôme très plat, un peu irrégulier
import bpy,math,random
bpy.ops.wm.read_factory_settings(use_empty=True);random.seed(4);n=40;R=[0,.35,.7,1.0];Z=[1.0,.93,.78,.62];V=[(0,0,1.0)];F=[]
for r,z in zip(R[1:],Z[1:]):V+=[(r*math.cos(i*2*math.pi/n),r*math.sin(i*2*math.pi/n),z+random.uniform(-.03,.03)) for i in range(n)]
F+=[(0,1+i,1+(i+1)%n) for i in range(n)]
for k in range(2):F+=[(1+k*n+i,1+(k+1)*n+i,1+(k+1)*n+(i+1)%n,1+k*n+(i+1)%n) for i in range(n)]
m=bpy.data.meshes.new('lit');m.from_pydata(V+[(0,0,0)],[],F+[]);o=bpy.data.objects.new('lit',m);bpy.context.scene.collection.objects.link(o)
a=bpy.data.materials.new('sable_lit');a.use_nodes=True;b=a.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(.86,.62,.32,1);b.inputs['Roughness'].default_value=.95;m.materials.append(a)
for p in m.polygons:p.use_smooth=True
bpy.ops.export_scene.gltf(filepath=__file__.replace('lit_sable.py','lit_sable.glb'))
