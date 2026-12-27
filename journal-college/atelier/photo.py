"""Photos de presse. python photo.py <scène> <largeur> <hauteur> <échantillons>
scènes : bottes, reveil, copies, bulletin, classe, lampe, tableau"""
import sys,math,random
P='/chemin/vers/dossier-de-travail/';sys.path.insert(0,P+'pyb')
import bpy
from mathutils import Vector,Euler,Matrix
SC=sys.argv[1];W,HH,ECH=map(int,sys.argv[2:5]);random.seed(4)
bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene;R=math.radians
def imp(n):
    av=set(bpy.data.objects);bpy.ops.import_scene.gltf(filepath=P+f'atelier-journal/m/{n}/{n}.gltf');N=[o for o in bpy.data.objects if o not in av];bpy.context.view_layer.update()
    for o in N:o.hide_render=True
    return {o.name.split('.')[0]:o for o in N if o.type=='MESH'}
def pose(L,loc,rz=0,e=1,rx=0,ry=0):   # recopie des objets, base au centre du sol
    C=[o.matrix_world@Vector(c) for o in L for c in o.bound_box];a=[min(c[i] for c in C) for i in range(3)];b=[max(c[i] for c in C) for i in range(3)]
    m=Matrix.Translation(loc)@Euler((R(rx),R(ry),R(rz))).to_matrix().to_4x4()@Matrix.Scale(e,4)@Matrix.Translation(-Vector(((a[0]+b[0])/2,(a[1]+b[1])/2,a[2])))
    for o in L:c=bpy.data.objects.new('c',o.data);c.matrix_world=m@o.matrix_world;S.collection.objects.link(c)
def clair(a):   # verre transparent
    for o in a.values():
        for m in o.data.materials:
            if any(k in m.name.lower() for k in('glass','lens')):
                n=m.node_tree;n.nodes.clear();q=n.nodes.new('ShaderNodeOutputMaterial');t=n.nodes.new('ShaderNodeBsdfTransparent');n.links.new(t.outputs[0],q.inputs[0])
def mat(col,ru=.8,tex=None,ech=1):
    m=bpy.data.materials.new('m');m.use_nodes=True;n=m.node_tree;B=n.nodes['Principled BSDF'];B.inputs['Base Color'].default_value=(*col,1);B.inputs['Roughness'].default_value=ru
    if tex:
        t=n.nodes.new('ShaderNodeTexImage');t.image=bpy.data.images.load(tex);c=n.nodes.new('ShaderNodeTexCoord');k=n.nodes.new('ShaderNodeMapping');k.inputs['Scale'].default_value=(ech,)*3;n.links.new(c.outputs['Object'],k.inputs[0]);n.links.new(k.outputs[0],t.inputs[0]);n.links.new(t.outputs[0],B.inputs['Base Color'])
    return m
def plan(z=0,y=None,m=None):
    if y is None:bpy.ops.mesh.primitive_plane_add(size=12,location=(0,0,z))
    else:bpy.ops.mesh.primitive_plane_add(size=12,location=(0,y,0),rotation=(math.pi/2,0,0))
    bpy.context.object.data.materials.append(m)
def lum(loc,en,sz,vers=(0,0,0)):
    d=bpy.data.lights.new('a','AREA');d.energy=en;d.size=sz;o=bpy.data.objects.new('a',d);o.location=loc;o.rotation_euler=(Vector(vers)-Vector(loc)).to_track_quat('-Z','Y').to_euler();S.collection.objects.link(o)
def cam(loc,vers,f,net=None,ouv=4):
    c=bpy.data.cameras.new('c');c.lens=f;o=bpy.data.objects.new('c',c);S.collection.objects.link(o);S.camera=o;o.location=loc;o.rotation_euler=(Vector(vers)-Vector(loc)).to_track_quat('-Z','Y').to_euler()
    if net:c.dof.use_dof=True;c.dof.focus_distance=(Vector(net)-Vector(loc)).length;c.dof.aperture_fstop=ouv
def monde(v):
    w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(1,1,1,1);w.node_tree.nodes['Background'].inputs[1].default_value=v
bois=lambda e:mat((1,1,1),.6,P+'atelier-journal/m/wood_table_001/textures/wood_table_001_diff_1k.jpg',e)
if SC=='bottes':
    b=imp('rubber_boots');G=[b['rubber_boots_l'],b['rubber_boots_r']];D=[b['rubber_boots_dirty_l'],b['rubber_boots_dirt_r']]
    x=-.60
    for i,(e,rz) in enumerate(((1.12,8),(.92,-10),(.72,14),(.52,-6))):
        l=.36*e;pose([(G,D)[i%2][0]],(x+.02,0,0),180+rz,e);pose([(G,D)[i%2][1]],(x+.17*e+.02,.02,0),180+rz*.3,e);x+=l+.05
    plan(m=bois(1.2));plan(y=.45,m=mat((.62,.62,.62)));lum((-1.6,-1.6,1.9),110,.6);lum((1.8,-1.4,1),40,1.2);monde(.45);cam((.0,-2.6,.62),(.0,0,.2),58)
if SC=='reveil':
    a=imp('alarm_clock_01')
    v=a['houd_hand'];p=Matrix.Translation((0,0,.069));v.matrix_world=p@Matrix.Rotation(R(60),4,'Y')@p.inverted()@v.matrix_world;bpy.context.view_layer.update()   # 7 h 50
    clair(a)
    pose(list(a.values()),(-.045,0,0),14)
    plan(m=bois(2.5));plan(y=.55,m=mat((.5,.5,.5)));n=imp('binder_notebook');pose([n['binder_notebook_closed']],(.13,.07,0),64,1);pose([n['binder_notebook_closed']],(.135,.075,.02),52,.96)
    s=imp('stationery_supplies');pose([s['stationery_supplies_pen_blue']],(.1,-.045,.004),-24)
    lum((-.7,-.5,.6),9,.12,(0,0,.05));lum((.8,-.6,.5),1.5,.6);monde(.35);cam((.03,-.62,.19),(.03,0,.075),62,(-.045,-.02,.09),5)
if SC in('copies','bulletin'):
    n=imp('office_notepads');s=imp('stationery_supplies');plan(m=bois(2.2));g=lambda k:[n['office_notepads_'+k]];t=lambda k:[s['stationery_supplies_'+k]]
    if SC=='copies':
        for i,(x,y,r) in enumerate(((-.13,.05,9),(.04,.03,-6),(.17,.07,-19),(-.02,-.02,3))):pose(g('a4_'+'abc'[i%3]),(x,y,.001+.0012*i),r)
        pose(t('pen_red'),(.03,-.02,.012),32,1.1);pose(t('pencilcup'),(-.25,.17,0),0);[pose(t(k),(-.25+dx,.17,.02),0,1,rx=dy,ry=-78+dy) for k,dx,dy in(('pencil_new_a',.012,4),('pen_blue',-.012,-14),('pencil_new_b',0,-6))]
        cam((.0,-.62,.46),(.0,.02,.01),52,(.0,0,0),7)
    else:
        c=imp('clipboard');pose(list(c.values()),(-.06,.02,0),-14);pose(g('a4_a'),(-.063,.0,.0085),-14,.93);r=imp('round_spectacles');print([m.name for o in r.values() for m in o.data.materials]);clair(r);pose(list(r.values()),(.13,-.05,.005),24,1);pose(t('pen_fancy'),(.1,.09,.006),58,1.1);pose(g('sticky_stack'),(.2,.1,0),12)
        cam((.03,-.55,.42),(.03,.015,.01),52,(0,0,0),7)
    lum((-.8,.5,.7),9,.15,(0,0,0));lum((.7,-.6,.7),3,.6);monde(.4)
if SC=='classe':
    d=list(imp('SchoolDesk_01').values());c=list(imp('SchoolChair_01').values())
    for i in range(-2,3):
        for j in range(5):pose(d,(i*1.15,j*1.35,0),random.uniform(-3,3));pose(c,(i*1.15+random.uniform(-.06,.06),j*1.35-.42,0),180+random.uniform(-9,9),.86)
    plan(m=mat((.42,.40,.37),.35));plan(y=8,m=mat((.6,.6,.58)));lum((-5,2,3.2),420,2,(0,2.5,.5));lum((4,-2,3),90,2,(0,2,.5));monde(.35);cam((1.0,-3.0,1.75),(0,1.4,.45),42)
if SC=='lampe':
    l=list(imp('desk_lamp_arm_01').values());pose(l,(-.2,.16,-.06),-62,.8);n=imp('binder_notebook');pose([n['binder_notebook']],(.06,-.03,0),-8,1.15);s=imp('stationery_supplies');pose([s['stationery_supplies_pencil_used']],(.07,-.05,.028),28,1.1)
    plan(m=bois(2));plan(y=.8,m=mat((.22,.22,.22)));lum((-.02,.03,.52),14,.08,(.05,-.05,0));lum((1,-1,1),14,.8);monde(.3);cam((.06,-1.5,.62),(-.08,.03,.27),50)
if SC=='tableau':
    t=list(imp('standing_chalkboard_01').values());pose(t,(0,0,0),12);c=list(imp('SchoolChair_01').values());pose(c,(.85,-.1,0),150,.9)
    plan(m=bois(.7));plan(y=1.3,m=mat((.6,.6,.6)));lum((-2,-2.4,2.6),190,.8,(0,0,.6));lum((2.5,-2,1.4),40,1.5);monde(.4);cam((.35,-3.6,1.15),(.35,0,.76),58)
if SC=='ballon':
    bpy.ops.mesh.primitive_uv_sphere_add(segments=96,ring_count=48,radius=.12,location=(-.1,0,.12),rotation=(R(25),R(-38),R(20)));o=bpy.context.object;bpy.ops.object.shade_smooth()
    m=mat((.75,.25,.07),.55);n=m.node_tree;B=n.nodes['Principled BSDF'];c=n.nodes.new('ShaderNodeTexCoord');x=n.nodes.new('ShaderNodeSeparateXYZ');n.links.new(c.outputs['Object'],x.inputs[0])
    def f(op,a,b=None):
        k=n.nodes.new('ShaderNodeMath');k.operation=op
        for i,v in enumerate((a,b)):
            if v is None:continue
            if isinstance(v,(int,float)):k.inputs[i].default_value=v
            else:n.links.new(v,k.inputs[i])
        return k.outputs[0]
    X,Y,Z=[f('DIVIDE',x.outputs[i],.12) for i in range(3)];ax=f('ABSOLUTE',X)
    d=f('MINIMUM',f('MINIMUM',ax,f('ABSOLUTE',Z)),f('ABSOLUTE',f('SUBTRACT',ax,f('SUBTRACT',.78,f('MULTIPLY',.42,f('MULTIPLY',Y,Y))))))
    g=f('LESS_THAN',d,.028);q=n.nodes.new('ShaderNodeMix');q.data_type='RGBA';n.links.new(g,q.inputs[0]);q.inputs[6].default_value=(.75,.25,.07,1);q.inputs[7].default_value=(.01,.01,.01,1);n.links.new(q.outputs[2],B.inputs['Base Color'])
    v=n.nodes.new('ShaderNodeTexVoronoi');v.inputs['Scale'].default_value=420;n.links.new(c.outputs['Object'],v.inputs[0]);u=n.nodes.new('ShaderNodeBump');u.inputs['Strength'].default_value=.35;u.inputs['Distance'].default_value=.002;n.links.new(v.outputs[0],u.inputs['Height']);n.links.new(u.outputs[0],B.inputs['Normal']);o.data.materials.append(m)
    plan(m=bois(.9));plan(y=2.2,m=mat((.55,.55,.55)));lum((-.9,-.7,1.3),26,.25,(0,0,.1));lum((1.2,-1,.6),6,.8);monde(.4);cam((.03,-1.05,.3),(.03,0,.12),58)
if SC=='controle':
    n=imp('office_notepads');s=imp('stationery_supplies');r=imp('round_spectacles');clair(r);plan(m=bois(2.2));g=lambda k:[n['office_notepads_'+k]]
    pose(g('a4_stack'),(-.1,.03,0),7);[pose(g('a4_'+'abc'[i%3]),(-.1+random.uniform(-.006,.006),.03+random.uniform(-.006,.006),.0125+.0015*i),7+random.uniform(-4,4)) for i in range(6)]
    pose(list(r.values()),(-.1,.02,.026),-16,1);pose([s['stationery_supplies_pen_red']],(.12,-.03,.005),62,1.15);pose(g('a4_b'),(.2,.09,.001),-24);pose([s['stationery_supplies_eraser']],(.1,-.13,0),20)
    lum((-.8,.5,.7),9,.15);lum((.7,-.6,.7),3,.6);monde(.4);cam((.02,-.58,.4),(.02,.015,.01),52,(-.05,0,0),7)
if SC=='chaises':
    c=list(imp('SchoolChair_01').values())
    for j in range(2):
        for i in range(6):pose(c,(-2.2+i*.85+j*.25,j*1.15,0),180+random.uniform(-7,7) if not(i==4 and j==0) else 120,.9)
    plan(m=bois(.6));plan(y=2.6,m=mat((.62,.62,.6)));lum((-3,-2,3),300,1.2,(0,.5,.4));lum((3,-2,2),70,2);monde(.4);cam((.1,-4.2,1.35),(.1,.4,.45),46)
if SC=='horloge':
    a=imp('wall_clock');clair(a);L=list(a.values());C=[o.matrix_world@Vector(c) for o in L for c in o.bound_box];h=max(v.z for v in C)-min(v.z for v in C);pose(L,(-.35*h,.0,0),0)
    plan(m=mat((.5,.5,.5)),z=-3);plan(y=.05*h+.03,m=mat((.62,.62,.6)));lum((-2.2*h,-2.2*h,2.2*h),60*h*h,.25*h,(0,0,h/2));lum((2*h,-2*h,h),18*h*h,h);monde(.35);cam((0,-3.2*h,.5*h),(0,0,.5*h),68)
if SC=='cible':
    L=list(imp('dartboard').values());C=[o.matrix_world@Vector(c) for o in L for c in o.bound_box];h=max(v.z for v in C)-min(v.z for v in C);pose(L,(.3*h,0,0),0)
    plan(m=mat((.5,.5,.5)),z=-3);plan(y=.09*h,m=bois(1.6));lum((-2*h,-2.2*h,2.2*h),80*h*h,.25*h,(0,0,h/2));lum((2*h,-2*h,h),30*h*h,h);monde(.5);cam((-.5*h,-3*h,.6*h),(.05*h,0,.5*h),64)
if SC=='bureau':
    l=imp('classic_laptop');pose(list(l.values()),(-.12,.1,0),16,.62);n=imp('binder_notebook');pose([n['binder_notebook_closed']],(.24,.02,0),-18,1);s=imp('stationery_supplies');pose([s['stationery_supplies_pen_fancy']],(.24,.01,.024),40,1.1);pose([s['stationery_supplies_pencilcup']],(.27,.26,0),0,1.1)
    plan(m=bois(1.8));plan(y=1.1,m=mat((.5,.5,.5)));lum((-1,-.7,1.1),18,.25,(0,0,.1));lum((1,-1,.8),5,.8);monde(.35);cam((.05,-1.05,.5),(.05,.05,.09),50)
r=S.render;r.engine='CYCLES';S.cycles.samples=ECH;S.cycles.use_denoising=True;r.resolution_x=W;r.resolution_y=HH;S.view_settings.view_transform='AgX';S.view_settings.look='AgX - Medium High Contrast';r.filepath=P+f'atelier-journal/r/{SC}.png';bpy.ops.render.render(write_still=True)
