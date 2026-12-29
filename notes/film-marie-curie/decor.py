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
LY=26;L=4.1
sol=pbr('worn_planks',.42,.8,.72);mur=pbr('worn_plaster_wall',.4,.75);bri=pbr('red_brick_03',.5,.7);bois=pbr('weathered_brown_planks',.6,.6);toit=pbr('weathered_brown_planks',.35,.55)
quad('sol',[(-L,0,0),(L,0,0),(L,LY,0),(-L,LY,0)],sol,[(0,0),(2*L,0),(2*L,LY),(0,LY)])
# murs avec fenetres
F=[3.8+3.6*i for i in range(6)];FZ=(1.45,2.65);FL=1.5
for s in(-1,1):
    x=s*L;ys=[0]+[v for f in F for v in(f-FL/2,f+FL/2)]+[LY]
    for i in range(len(ys)-1):
        for z0,z1 in([(0,3.2)] if i%2==0 else[(0,FZ[0]),(FZ[1],3.2)]):
            a,b=ys[i],ys[i+1];quad('mur',[(x,a,z0),(x,b,z0),(x,b,z1),(x,a,z1)],mur,[(a+s*3,z0),(b+s*3,z0),(b+s*3,z1),(a+s*3,z1)])
    for f in F:
        for k in(-.5,0,.5):boite(.05,.035,1.2,x-s*.01,f+k,2.05,bois)
        boite(.05,FL,.035,x-s*.01,f,2.05,bois);boite(.16,FL+.2,.07,x-s*.05,f,1.43,bois);boite(.1,FL+.1,.08,x-s*.03,f,2.68,bois)
        for k in(-.78,.78):boite(.1,.08,1.3,x-s*.03,f+k,2.05,bois)
for y in(0,LY):quad('pignon',[(-L,y,0),(L,y,0),(L,y,3.2),(0,y,5.4),(-L,y,3.2)],bri,[(-L,0),(L,0),(L,3.2),(0,5.4),(-L,3.2)])
pe=math.hypot(L,2.2);an=math.atan2(2.2,L)
for s in(-1,1):quad('toit',[(s*(L+.1),0,3.15),(s*(L+.1),LY,3.15),(0,LY,5.42),(0,0,5.42)],toit,[(0,0),(LY,0),(LY,pe),(0,pe)])
y=2
while y<LY:
    boite(2*L,.2,.2,0,y,3.25,bois);boite(.16,.16,2,0,y,4.3,bois)
    for s in(-1,1):boite(pe,.16,.18,s*L/2,y,4.2,bois,s*an);boite(.2,.2,3.2,s*(L-.08),y,1.6,bois)
    y+=3.6
for s in(-1,1):boite(.12,LY,.14,s*1.5,LY/2,4.52,bois);boite(.12,LY,.14,s*3,LY/2,3.72,bois)
boite(.14,LY,.16,0,LY/2,5.3,bois)
# modeles
def verre(teinte=(.92,.98,1),rug=.0):
    m=bpy.data.materials.new('verre');m.use_nodes=True;n=m.node_tree.nodes;l=m.node_tree.links;n.clear();o=n.new('ShaderNodeOutputMaterial');g=n.new('ShaderNodeBsdfGlass');g.inputs['Color'].default_value=(*teinte,1);g.inputs['IOR'].default_value=1.45;g.inputs['Roughness'].default_value=rug
    t=n.new('ShaderNodeBsdfTransparent');t.inputs[0].default_value=(*[c*.95 for c in teinte],1);mx=n.new('ShaderNodeMixShader');lp=n.new('ShaderNodeLightPath');a=n.new('ShaderNodeMath');a.operation='MAXIMUM';l.new(lp.outputs['Is Shadow Ray'],a.inputs[0]);l.new(lp.outputs['Is Diffuse Ray'],a.inputs[1]);l.new(a.outputs[0],mx.inputs[0]);l.new(g.outputs[0],mx.inputs[1]);l.new(t.outputs[0],mx.inputs[2]);l.new(mx.outputs[0],o.inputs[0]);return m
V=verre();VB=verre((.55,.28,.08))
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
P=math.pi/2;surf=[]
def table(k,x,y,r,s,hz,lx,ly):pose(k,x,y,0,r,s);surf.append((x,y,r,hz*s,lx*s,ly*s))
ts=[('WoodenTable_01',-3.3,3.2,P,1.45),('wooden_table_02',-3.3,6.2,P,1.05),('wooden_table_02',3.3,4.4,P,1.05),('WoodenTable_01',3.35,7.6,P,1.45),('WoodenTable_01',-3.3,11.8,P,1.45),('wooden_table_02',3.3,14.2,P,1.05),('wooden_table_02',-3.3,15.2,P,1.05),('WoodenTable_01',3.35,17.8,P,1.45),('WoodenTable_01',-3.3,19.4,P,1.45)]
for k,x,y,r,s in ts:table(k,x,y,r,s,*((.553,.80,.26) if k[0]=='W' else(.80,.48,.27)))
def rayon(k,x,y,r,s,zs,lx,ly):
    pose(k,x,y,0,r,s)
    for z in zs:surf.append((x,y,r,z*s,lx*s,ly*s))
rayon('wooden_bookshelf_worn',-3.72,9.1,P,1,[],.55,.18);rayon('wooden_bookshelf_worn',3.72,21.6,-P,1,[],.55,.18)
rayon('wooden_bookshelf_worn',3.72,10.9,-P,1,[],.12,.42);rayon('wooden_bookshelf_worn',-3.72,22.7,P,1,[],.12,.42)
pose('barrel_stove',3.2,2.0,0,.6,1.25)
for x,y in[(-3.4,1.2),(-2.6,.9),(3.5,12.7),(-3.5,17.3),(3.5,24.2),(2.75,24.9)]:pose('wine_barrel_01',x,y,0,R.random()*6,.95)
pose('wooden_stool_01',-2.35,3.3,0,.5,1.1);pose('wooden_stool_01',2.3,7.4,0,1.5,1.1);pose('wooden_stool_01',-2.3,12.2,0,2,1.1)
pose('standing_chalkboard_01',-2.9,24.4,0,.5,1.25)
bpy.ops.file.make_paths_absolute()
S['surf']=[list(s) for s in surf]
bpy.app.driver_namespace['D']=dict(pose=pose,pbr=pbr,verre=verre,V=V,VB=VB,surf=surf,R=R,C=C,quad=quad,boite=boite)
