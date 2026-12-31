# Construit le hangar et l'enregistre dans hangar.blend. Y = profondeur, Z = haut.
import bpy,os,math,random
from mathutils import Vector,Matrix,Euler
R=random.Random(7);H=os.path.abspath('src')
bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene;C=S.collection
def img(p,data=False):
    i=bpy.data.images.load(p,check_existing=True)
    if data:i.colorspace_settings.name='Non-Color'
    return i
def pbr(k,ech,teinte=1,rug=1,bosse=1.):
    m=bpy.data.materials.new(k);m.use_nodes=True;n=m.node_tree.nodes;l=m.node_tree.links;b=n['Principled BSDF']
    tc=n.new('ShaderNodeTexCoord');mp=n.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=(ech,)*3;l.new(tc.outputs['UV'],mp.inputs[0])
    def t(c,d):
        x=n.new('ShaderNodeTexImage');x.image=img(f'{H}/tex/{k}_{c}.jpg',d);l.new(mp.outputs[0],x.inputs[0]);return x
    hs=n.new('ShaderNodeHueSaturation');hs.inputs['Value'].default_value=teinte;l.new(t('Diffuse',0).outputs[0],hs.inputs['Color']);l.new(hs.outputs[0],b.inputs['Base Color'])
    ma=n.new('ShaderNodeMath');ma.operation='MULTIPLY';ma.inputs[1].default_value=rug;l.new(t('Rough',1).outputs[0],ma.inputs[0]);l.new(ma.outputs[0],b.inputs['Roughness'])
    nm=n.new('ShaderNodeNormalMap');nm.inputs[0].default_value=bosse;l.new(t('nor_gl',1).outputs[0],nm.inputs[1]);l.new(nm.outputs[0],b.inputs['Normal']);return m
def quad(n,P,m,uv):
    me=bpy.data.meshes.new(n);me.from_pydata(P,[],[tuple(range(len(P)))]);u=me.uv_layers.new()
    for i,c in enumerate(uv):u.data[i].uv=c
    me.materials.append(m);o=bpy.data.objects.new(n,me);C.objects.link(o);return o
def boite(sx,sy,sz,x,y,z,m,ry=0):
    v=[(a*sx/2,b*sy/2,c*sz/2) for a in(-1,1) for b in(-1,1) for c in(-1,1)];F=[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)]
    me=bpy.data.meshes.new('b');me.from_pydata(v,[],F);u=me.uv_layers.new();L=max(range(3),key=lambda i:(sx,sy,sz)[i]);dec=(R.random(),R.random())
    for p in me.polygons:
        ax=[i for i in range(3) if abs(p.normal[i])<.5]; a=L if L in ax else ax[0];b=[i for i in ax if i!=a][0]
        for li in p.loop_indices:
            c=v[me.loops[li].vertex_index];u.data[li].uv=(c[b]+dec[0],c[a]+dec[1])
    me.materials.append(m);o=bpy.data.objects.new('poutre',me);o.location=(x,y,z);o.rotation_euler=(0,ry,0);C.objects.link(o)
    bv=o.modifiers.new('b','BEVEL');bv.width=.008;bv.segments=2;return o
def verre(teinte=(.92,.98,1),rug=.0):
    m=bpy.data.materials.new('verre');m.use_nodes=True;n=m.node_tree.nodes;l=m.node_tree.links;n.clear();o=n.new('ShaderNodeOutputMaterial');g=n.new('ShaderNodeBsdfGlass');g.inputs['Color'].default_value=(*teinte,1);g.inputs['IOR'].default_value=1.45;g.inputs['Roughness'].default_value=rug
    t=n.new('ShaderNodeBsdfTransparent');t.inputs[0].default_value=(*[c*.95 for c in teinte],1);mx=n.new('ShaderNodeMixShader');lp=n.new('ShaderNodeLightPath');a=n.new('ShaderNodeMath');a.operation='MAXIMUM';l.new(lp.outputs['Is Shadow Ray'],a.inputs[0]);l.new(lp.outputs['Is Diffuse Ray'],a.inputs[1]);l.new(a.outputs[0],mx.inputs[0]);l.new(g.outputs[0],mx.inputs[1]);l.new(t.outputs[0],mx.inputs[2]);l.new(mx.outputs[0],o.inputs[0]);return m
V=verre()
M={}
def modele(k):
    if k in M:return M[k]
    av=set(bpy.data.objects);bpy.ops.import_scene.gltf(filepath=f'{H}/{k}/{k}.gltf');bpy.context.view_layer.update();r=[]
    for o in [o for o in bpy.data.objects if o not in av]:
        if o.type=='MESH':
            for sl in o.material_slots:
                n=sl.material.name
                if k=='chemistry_set' and 'glass' in n: sl.material=VB if 'dark' in o.name else V
                elif k in('vintage_oil_lamp','round_spectacles') and 'glass' in n: sl.material=V
                elif k=='wine_bottles_01' and 'glass' in n: sl.material=VB if('orange' in n or 'green' in n) else V
            r.append((o.name,o.data,o.matrix_world.copy()))
    for o in [o for o in bpy.data.objects if o not in av]:bpy.data.objects.remove(o)
    M[k]=r;return r
def pose(k,x,y,z=0,r=0,s=1,garde=None,sauf=None,centre=False,incl=(0,0)):
    out=[];T=Matrix.Translation((x,y,z))@Euler((incl[0],incl[1],r)).to_matrix().to_4x4()@Matrix.Scale(s,4)
    for n,d,w in modele(k):
        if garde and not any(g in n for g in garde):continue
        if sauf and any(g in n for g in sauf):continue
        o=bpy.data.objects.new(n,d);W=w.copy()
        if centre:W.translation=Vector((0,0,0))
        o.matrix_world=T@W;C.objects.link(o);out.append(o)
    return out
P=math.pi/2
