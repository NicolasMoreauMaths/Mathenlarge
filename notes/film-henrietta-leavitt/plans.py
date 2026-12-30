from mathutils import Quaternion
def ease(a):a=min(1,max(0,a));return a*a*(3-2*a)
def mix(a,b,u):return tuple(p+(q-p)*u for p,q in zip(a,b))
def ceph(u):u%=1;return ease(u/.18) if u<.18 else (1-(u-.18)/.82)**1.25 if u<1 else 0
# --- la salle
boisp=pbr('dark_paneled_wood',.55,.5,.7);enduit=pbr('worn_plaster_wall',.4,.34);parq=pbr('dark_wooden_planks',.5,.5,.6)
XR,YR=2.6,1.5;quad('sol',[(-XR,-4,0),(XR,-4,0),(XR,YR,0),(-XR,YR,0)],parq,[(0,0),(5.2,0),(5.2,5.5),(0,5.5)])
FX,FL,FZ0,FZ1=.72,1.25,1.08,2.55
for x0,x1,z0,z1,m in[(-XR,FX-FL/2,1.0,3,enduit),(FX+FL/2,XR,1.0,3,enduit),(FX-FL/2,FX+FL/2,FZ1,3,enduit),(-XR,XR,0,1.0,boisp),(FX-FL/2,FX+FL/2,1.0,FZ0,enduit)]:quad('mur',[(x0,YR,z0),(x1,YR,z0),(x1,YR,z1),(x0,YR,z1)],m,[(x0,z0),(x1,z0),(x1,z1),(x0,z1)])
for s in(-1,1):quad('murl',[(s*XR,-4,0),(s*XR,YR,0),(s*XR,YR,3),(s*XR,-4,3)],enduit,[(0,0),(5.5,0),(5.5,3),(0,3)])
quad('plaf',[(-XR,-4,3),(XR,-4,3),(XR,YR,3),(-XR,YR,3)],enduit,[(0,0),(5,0),(5,5),(0,5)])
boite(2*XR,.05,.06,0,YR-.02,1.0,boisp)
for k in(-1,1):boite(.08,.12,FZ1-FZ0+.1,FX+k*(FL/2+.02),YR,(FZ0+FZ1)/2,boisp)
for z in(FZ0,FZ1):boite(FL+.2,.16,.07,FX,YR-.01,z,boisp)
boite(.045,.06,FZ1-FZ0,FX,YR+.03,(FZ0+FZ1)/2,boisp);boite(FL,.05,.035,FX,YR+.03,FZ0+(FZ1-FZ0)*.5,boisp)
fonce('wooden_table_02',.42,.8);fonce('vintage_wooden_drawer_01',.5,.8);fonce('wooden_bookshelf_worn',.5,.8);fonce('dining_chair_02',.5,.8)
pose('wooden_table_02',-.30,.72,0,0,1.15);pose('wooden_table_02',1.0,.72,0,0,1.15);ZT=.92;pose('wooden_bookshelf_worn',-1.95,1.18,0,0,1);pose('dining_chair_02',-1.45,-.1,0,math.pi+.9,1)
bpy.context.view_layer.update();dg=bpy.context.evaluated_depsgraph_get();ZT=S.ray_cast(dg,Vector((-.3,.6,1.5)),Vector((0,0,-1)))[1].z;print('TABLE',ZT)
# --- pupitre a plaque
INC=math.radians(62);PC=Vector((-.30,.66,ZT+.235));Rp=Matrix.Rotation(INC,4,'X');MP=Matrix.Translation(PC)@Rp;PW,PH=.44,.33
def pl(u,v,h=0):return MP@Vector(((u-.5)*PW,(v-.5)*PH,h))
def verreplaque(nom,f,inv=False):
    m=bpy.data.materials.new(nom);m.use_nodes=True;n=m.node_tree.nodes;l=m.node_tree.links;b=n['Principled BSDF'];t=n.new('ShaderNodeTexImage');t.image=img(os.path.abspath(f));b.inputs['Base Color'].default_value=(.02,.02,.018,1);b.inputs['Roughness'].default_value=.04
    src=t.outputs[0];fac=None
    if inv:
        i=n.new('ShaderNodeInvert');l.new(src,i.inputs['Color']);fac=i.inputs['Fac'];src=i.outputs[0]
    te=n.new('ShaderNodeMix');te.data_type='RGBA';te.blend_type='MULTIPLY';te.inputs[0].default_value=1;te.inputs[7].default_value=(1,.86,.66,1);l.new(src,te.inputs[6]);l.new(te.outputs[2],b.inputs['Emission Color']);b.inputs['Emission Strength'].default_value=0;return m,b.inputs['Emission Strength'],fac,te.inputs[7]
MPQ,EP,_,_=verreplaque('plaque','plaque.jpg')
def surplaque(n,w,h,m,uv,z=0,c=(.5,.5)):
    o=quad(n,[(-w/2,-h/2,0),(w/2,-h/2,0),(w/2,h/2,0),(-w/2,h/2,0)],m,uv);o.matrix_world=Matrix.Translation(MP.to_3x3()@Vector(((c[0]-.5)*PW,(c[1]-.5)*PH,z)))@MP;return o
UV=[(0,0),(1,0),(1,1),(0,1)];PQ=surplaque('plaque',PW,PH,MPQ,UV)
def cadre(w,h,e=.035,ep=.03):
    r=[]
    for sx,sy,x,y in[(w+2*e,e,0,h/2+e/2),(w+2*e,e,0,-h/2-e/2),(e,h,w/2+e/2,0),(e,h,-w/2-e/2,0)]:o=boite(sx,sy,ep,0,0,0,boisp);o.matrix_world=MP@Matrix.Translation((x,y,-.004));r.append(o)
    return r
CA=cadre(PW,PH)
for k in(-1,1):boite(.03,.24,.03,PC.x+k*.2,PC.y+.02,ZT+.015,boisp);o=boite(.025,.025,.36,PC.x+k*.2,PC.y+.17,ZT+.18,boisp);o.rotation_euler[0]=.25
# etoiles variables : pastilles noires a bord flou qui battent
mv=bpy.data.materials.new('var');mv.use_nodes=True;n=mv.node_tree.nodes;l=mv.node_tree.links;n.clear();o_=n.new('ShaderNodeOutputMaterial');tr=n.new('ShaderNodeBsdfTransparent');no_=n.new('ShaderNodeBsdfDiffuse');no_.inputs[0].default_value=(.012,.01,.008,1);mx=n.new('ShaderNodeMixShader');tc=n.new('ShaderNodeTexCoord');gr=n.new('ShaderNodeTexGradient');gr.gradient_type='SPHERICAL';mp2=n.new('ShaderNodeMapping');mp2.inputs['Location'].default_value=(-1,-1,0);mp2.inputs['Scale'].default_value=(2,2,1);mr=n.new('ShaderNodeMapRange');mr.interpolation_type='SMOOTHSTEP';mr.inputs[1].default_value=.0;mr.inputs[2].default_value=.62;l.new(tc.outputs['UV'],mp2.inputs[0]);l.new(mp2.outputs[0],gr.inputs[0]);l.new(gr.outputs[1],mr.inputs[0]);l.new(mr.outputs[0],mx.inputs[0]);l.new(tr.outputs[0],mx.inputs[1]);l.new(no_.outputs[0],mx.inputs[2]);l.new(mx.outputs[0],o_.inputs[0])
VAR=[]
for (x,y,s),pe in zip([(1500,1130,13),(1930,1400,17),(2230,1610,11),(1720,1560,9),(2420,1290,14)],(2.1,2.9,1.6,1.25,2.4)):
    d=s*4.6/3600*PW;o=surplaque('v',d,d,mv,UV,.0006,(x/3600,1-y/2700));VAR.append((o,pe,o.matrix_world.copy()))
LAMPE=lum('AREA',tuple(pl(.5,.5,-.12)),(1,.80,.55),0,.3,tuple(pl(.5,.5,-1)),False)
DEV=lum('AREA',tuple(pl(.5,.5,.02)),(1,.82,.58),0,.36,tuple(pl(.5,.5,1)),False)
fonce('desk_lamp_arm_01',.7,.8)
pose('Lantern_01',.38,.80,ZT,.4,1.0);fl2=objet(fme,.38,.80,ZT+.075,0,1);LA=lum('POINT',(.38,.80,ZT+.09),(1,.58,.27),0,.02,vis=False)
for i_,(k_,x_,y_,r_) in enumerate([('book01',.02,1.0,1.5),('book04',.03,1.0,1.62),('book14',.05,1.0,1.45)]):pose('book_encyclopedia_set_01',x_+.72,y_-.1,ZT+.02+.036*i_,r_,1,garde=[k_],incl=(0,P))
pose('pocket_watch',.18,.40,ZT+.012,.4,1.1,incl=(-P,0))
# loupe devant la plaque
LO=pose('magnifying_glass_01',0,0,0,0,1);modele('magnifying_glass_01')
trm=bpy.data.materials.new('rien');trm.use_nodes=True;n=trm.node_tree.nodes;n.clear();a=n.new('ShaderNodeOutputMaterial');q=n.new('ShaderNodeBsdfTransparent');trm.node_tree.links.new(q.outputs[0],a.inputs[0])
for o in LO:
    for sl in o.material_slots:
        if 'lense' in sl.material.name:sl.material=trm
RL,RC=.0625,.17;fl_=[(RL*k/14,-(math.sqrt(RC*RC-(RL*k/14)**2)-math.sqrt(RC*RC-RL*RL))) for k in range(15)];gl=bpy.data.materials.new('lentille');gl.use_nodes=True;gl.node_tree.nodes.clear();a=gl.node_tree.nodes.new('ShaderNodeOutputMaterial');q=gl.node_tree.nodes.new('ShaderNodeBsdfGlass');q.inputs['IOR'].default_value=1.5;q.inputs['Roughness'].default_value=0;gl.node_tree.links.new(q.outputs[0],a.inputs[0])
LENT=objet(tour('lentille',fl_+[(x_,-z_) for x_,z_ in fl_[::-1]],gl,64),0,0,0);LENT.visible_shadow=False
LO0=[o.matrix_world.copy() for o in LO]
def loupe(u,v,h,s=1.,r=.5,on=True):
    ce=Vector((0,0,.20))
    for o,w0 in zip(LO,LO0):o.matrix_world=Matrix.Translation(pl(u,v,h))@Rp@Matrix.Rotation(r,4,'Z')@Matrix.Rotation(-P,4,'X')@Matrix.Scale(s,4)@Matrix.Translation(-ce)@w0;o.hide_render=not on
    LENT.matrix_world=Matrix.Translation(pl(u,v,h))@Rp@Matrix.Scale(s,4);LENT.hide_render=not on
LUNE=lum('AREA',(FX+.3,YR+1.2,2.6),(.32,.5,1),0,1.2,(0,.2,.8));SOFT=lum('AREA',(-1.2,-2.6,2.5),(.35,.48,.9),0,2,(-.2,.8,1),False)
# --- portrait sur plaque
import os.path
AF='leavitt.jpg' if os.path.exists('leavitt.jpg') and open('leavitt.jpg','rb').read(2)==b'\xff\xd8' else '../film/src/noether.jpg'
MPO,EPO,FAC,_=verreplaque('portrait',AF,True);iw,ih=bpy.data.images[os.path.basename(AF)].size;hh=.40;ww=.32;ra=ww/hh;v0=max(0,1-(iw/ih)/ra);PO=quad('portrait',[(-ww/2,-hh/2,0),(ww/2,-hh/2,0),(ww/2,hh/2,0),(-ww/2,hh/2,0)],MPO,[(0,v0),(1,v0),(1,1),(0,1)])
PO.matrix_world=Matrix.Translation(MP.to_3x3()@Vector((0,.035,0)))@MP;av=set(C.objects);CP=cadre(ww,hh);
for o in CP:o.matrix_world=Matrix.Translation(MP.to_3x3()@Vector((0,.035,0)))@o.matrix_world
# --- la loi : etoiles en 3D (y vers -200)
G0=Vector((0,-200,0));ETO=[]
rr=random.Random(5);ico=tour('eto',[(math.sin(a*math.pi/12),-math.cos(a*math.pi/12)) for a in range(13)],None,24) if 0 else None
bpy.ops.mesh.primitive_uv_sphere_add(segments=24,ring_count=12,radius=1,location=(0,-190,0));sp=bpy.context.object.data;bpy.data.objects.remove(bpy.context.object)
halo_=[]
NE=9
for i in range(NE):
    u=i/(NE-1);col=mix((.35,.62,1),(1,.62,.24),u);m,e=emis(f'e{i}',col,1);me=sp.copy();me.materials.clear();me.materials.append(m);o=bpy.data.objects.new('etoile',me);o.location=G0;C.objects.link(o)
    mh=bpy.data.materials.new(f'h{i}');mh.use_nodes=True;n=mh.node_tree.nodes;l=mh.node_tree.links;n.clear();a=n.new('ShaderNodeOutputMaterial');ad=n.new('ShaderNodeAddShader');t_=n.new('ShaderNodeBsdfTransparent');em=n.new('ShaderNodeEmission');em.inputs[0].default_value=(*col,1);tc=n.new('ShaderNodeTexCoord');m2=n.new('ShaderNodeMapping');m2.inputs['Location'].default_value=(-1,-1,0);m2.inputs['Scale'].default_value=(2,2,1);g_=n.new('ShaderNodeTexGradient');g_.gradient_type='SPHERICAL';po=n.new('ShaderNodeMath');po.operation='POWER';po.inputs[1].default_value=5.5;mu=n.new('ShaderNodeMath');mu.operation='MULTIPLY';l.new(tc.outputs['UV'],m2.inputs[0]);l.new(m2.outputs[0],g_.inputs[0]);l.new(g_.outputs[1],po.inputs[0]);l.new(po.outputs[0],mu.inputs[0]);l.new(mu.outputs[0],em.inputs[1]);l.new(t_.outputs[0],ad.inputs[0]);l.new(em.outputs[0],ad.inputs[1]);l.new(ad.outputs[0],a.inputs[0]);mh.cycles.emission_sampling='NONE'
    h=quad('halo',[(-1,0,-1),(1,0,-1),(1,0,1),(-1,0,1)],mh,UV);dep=Vector((rr.uniform(-4.6,4.6),rr.uniform(-1.5,3),rr.uniform(-1.25,2.6)));arr=Vector((-4.1+8.2*u,0,-1.55+3.15*u+rr.uniform(-.16,.16)));ETO.append((o,e,h,mu.inputs[1],dep,arr,.75*4.6**u,u))
ml,EL=emis('ligne',(.55,.75,1),0);LI=tour('ligne',[(0,0),(.008,0),(.008,1),(0,1)],ml,12);LIO=objet(LI,0,0,0)
def aligne(a,k):
    p=G0+Vector((-4.7,.02,-1.78));q=G0+Vector((4.7,.02,1.83));d=q-p;LIO.location=p;LIO.rotation_mode='QUATERNION';LIO.rotation_quaternion=d.to_track_quat('Z','Y');LIO.scale=(1,1,max(.001,d.length*a));EL.default_value=k
# --- Andromede
MG=None
if os.path.exists('andromede.jpg'):
    mg=bpy.data.materials.new('m31');mg.use_nodes=True;n=mg.node_tree.nodes;n.clear();l=mg.node_tree.links;a=n.new('ShaderNodeOutputMaterial');e=n.new('ShaderNodeEmission');t=n.new('ShaderNodeTexImage');t.image=img(os.path.abspath('andromede.jpg'));l.new(t.outputs[0],e.inputs[0]);l.new(e.outputs[0],a.inputs[0]);MG=e.inputs[1];iw,ih=t.image.size;k=16;quad('m31',[(-k/2,-380,-k/2*ih/iw),(k/2,-380,-k/2*ih/iw),(k/2,-380,k/2*ih/iw),(-k/2,-380,k/2*ih/iw)],mg,UV)
bpy.context.view_layer.update()
for o in C.objects:
    if o.type=='LIGHT':o.visible_transmission=False
PS=[]
if MG:
    mm=[emis('p%d'%i,c_,9)[0] for i,c_ in enumerate([(.7,.83,1),(1,.95,.88),(1,.78,.5)])];ms=[]
    for m in mm:me=sp.copy();me.materials.clear();me.materials.append(m);ms.append(me)
    for i in range(420):
        z=rr.uniform(1.2,9);o=bpy.data.objects.new('poussiere',rr.choice(ms));C.objects.link(o);o.location=(rr.uniform(-7,7),-380-z,rr.uniform(-4,4));q=.0045*min(3.2,rr.paretovariate(2.2));o.scale=(q,q,q)
cam=bpy.data.objects.new('cam',bpy.data.cameras.new('cam'));C.objects.link(cam);S.camera=cam;cam.data.sensor_width=36;cam.data.dof.use_dof=True;cam.data.clip_start=.02;cam.data.clip_end=2000
def vue(p,c,f,fs,net=None):
    p,c=Vector(p),Vector(c);cam.location=p;cam.rotation_euler=(c-p).to_track_quat('-Z','Y').to_euler();cam.data.lens=f;cam.data.dof.aperture_fstop=fs;cam.data.dof.focus_distance=(Vector(net)-p).length if net else (c-p).length
CR=float(os.environ.get('CR','.5'))
def ciel(e,rz=0,rx=0):
    # rx : bascule du ciel vers le bas, face a la camera (axe X du monde), avant la rotation rz
    bg.inputs[1].default_value=e;mpc.inputs['Rotation'].default_value=(Matrix.Rotation(rz,3,'Z')@Matrix.Rotation(rx,3,'X')).to_euler()
def zero():
    for x in(LAMPE,DEV,LA,LUNE,SOFT):x.data.energy=0
    EP.default_value=EPO.default_value=0;loupe(.5,.5,.05,on=False);PQ.hide_render=False
    for o in CA+[v[0] for v in VAR]:o.hide_render=False
    for o in CP+[PO]:o.hide_render=True
    for L_,f,_,e in LAN:L_.data.energy=0
    ciel(1)
def salle(t,e=1,p=1):
    v=1+.04*math.sin(t*7.1)*math.sin(t*4.3)+.02*math.sin(t*12);LA.data.energy=13*e*v;FLA.default_value=11;fl2.scale=(1,1,1+.05*math.sin(t*6));LUNE.data.energy=26;SOFT.data.energy=20;EP.default_value=.80*p;DEV.data.energy=1.6*p;ciel(2.2,3.75,CR)
def bat(t):
    for o,pe,w0 in VAR:o.matrix_world=w0@Matrix.Scale(.34+.66*ceph(t/pe),4)
def p1(t,D):
    salle(t,ease(t/1.6),ease((t-.6)/2));bat(t);u=ease(t/D*.92+.04);vue(mix((.55,-1.25,1.62),(.16,-.72,1.47),u),mix((.12,.95,1.36),(-.08,.8,1.22),u),30,3.2,(-.25,.66,ZT+.2))
def p2(t,D):
    salle(t);bat(t);u=ease(t/D*.94+.03);vue(tuple(pl(.12,.22,.36)+Vector((0,-.05,0)))if 0 else mix(tuple(pl(-.12,-.20,.17)),tuple(pl(.40,-.12,.20)),u),mix(tuple(pl(.30,.52,0)),tuple(pl(.60,.50,0)),u),36,2.2)
def p3(t,D):
    salle(t);bat(t);u=ease(t/D*.92+.04);c=(1930/3600,1-1400/2700);loupe(c[0]+.01,c[1]+.02,mix((.11,0),(.055,0),u)[0],1.0,.55);vue(mix(tuple(pl(c[0]+.10,c[1]-.34,.36)),tuple(pl(c[0]+.03,c[1]-.12,.235)),u),tuple(pl(c[0],c[1]+.01,0)),45,7,tuple(pl(*c,-.02)))
def p4(t,D):
    ciel(.35,1.2,1.05);a=ease((t-3.2)/3.6)
    for o,e,h,mh,dep,arr,L_,u in ETO:
        q=ceph(t/(.9+2.6*u)+u*3.1);k=.45+.55*q;p=G0+Vector(mix(dep,arr,a));p.z+=.05*math.sin(t*.7+u*9)*(1-a);p.y+=.05*u;o.location=p;s=.024*L_**.5*(.8+.4*k);o.scale=(s,)*3;e.default_value=9*k;h.location=p+Vector((0,.01,0));sh=.62*L_**.62*(.55+.6*k);h.scale=(sh,)*3;mh.default_value=2.4*k
    aligne(ease((t-6.2)/2),.55*ease((t-6.2)/1));w_=t/D;vue(tuple(G0+Vector(mix((1.6,-9.2,-.5),(-.5,-10.4,.2),ease(w_)))),tuple(G0+Vector((0,0,.05))),32,16)
def p5(t,D):
    ONDE.default_value=t*.22;FLA.default_value=26
    for i,(L_,f,ph,e) in enumerate(LAN):v=ease((t-.3-i*.22)/.9)*(1+.05*math.sin(t*7+ph)*math.sin(t*4.1+ph)+.02*math.sin(t*12+ph));L_.data.energy=60*v;f.scale=(2.5*min(1,v),)*2+(2.5*v*(1+.04*math.sin(t*6+ph)),)
    ciel(2.1,3.98,-.0);u=ease(t/D*.9+.05);vue(mix((.75,98.0,3.75),(.55,99.3,3.95),u),mix((-.75,112,4.55),(-.85,113,4.62),u),25,4.5,(-.92,104,2.9))
def p6(t,D):
    ciel(0);u=t/D;o,e,h,mh,_,_,_,_=ETO[6];q=ceph(t/2.2);k=(.25+.75*q)*ease((t-1.5)/1.5);o.location=(2.02,-380.03,1.42);o.scale=(.022*(.7+.5*q),)*3;e.default_value=12*k;h.location=(2.02,-380.02,1.42);sh=.30*(.5+.7*k);h.scale=(sh,)*3;mh.default_value=2.6*k
    if MG:MG.default_value=1.25*ease((t-.2)/2.5);vue(mix((-1.5,-393,-.9),(.5,-390.3,.05),ease(u)),mix((-.6,-380,-.3),(.45,-380,.2),ease(u)),38,16)
def p7(t,D):
    salle(t,1,0);PQ.hide_render=True
    for o in CA+[v[0] for v in VAR]:o.hide_render=True
    for o in CP+[PO]:o.hide_render=False
    EPO.default_value=1.05*ease((t-.3)/1.4);FAC.default_value=1-ease((t-1.5)/2.0);DEV.data.energy=1.6*ease((t-.3)/1.4);u=ease(t/D*.9+.05);vue(mix((-.62,-.42,1.33),(-.60,-.24,1.31),u),mix((-.545,.66,ZT+.27),(-.53,.66,ZT+.275),u),40,3.2,tuple(pl(.5,.6,0)))
PL={'1':(p1,9),'2':(p2,9.5),'3':(p3,10.5),'4':(p4,13.5),'5':(p5,12),'6':(p6,11),'7':(p7,13)}
PAS={'1':8,'2':5,'3':4,'4':3,'5':6,'6':6,'7':8}
S.render.image_settings.file_format='PNG';S.render.image_settings.color_mode='RGB';S.render.image_settings.color_depth='16'
def config(w,h,spp):
    S.render.engine='CYCLES';c=S.cycles;c.device='CPU';c.samples=spp;c.use_adaptive_sampling=True;c.adaptive_threshold=.05;c.use_denoising=True;c.denoiser='OPENIMAGEDENOISE';c.max_bounces=6;c.diffuse_bounces=2;c.glossy_bounces=3;c.transmission_bounces=5;c.transparent_max_bounces=16;c.min_transparent_bounces=16;c.caustics_reflective=c.caustics_refractive=False;c.sample_clamp_indirect=4;c.use_light_tree=True;S.render.use_persistent_data=True
    S.render.resolution_x=w;S.render.resolution_y=h;S.render.resolution_percentage=100;S.view_settings.view_transform='AgX';S.view_settings.look='AgX - Medium High Contrast'
LOIN=[o for o in C.objects if o.type in('MESH','LIGHT','CURVE') and (o.matrix_world@Vector(o.bound_box[0])).y>50] if 0 else [o for o in C.objects if o.type in('MESH','LIGHT') and o.location.y>50 or o.name.startswith('eau')]
def cacher(p,D,f):
    for o in LOIN:o.hide_render=p!='5'
    for i,(o,e,h,*_) in enumerate(ETO):o.hide_render=h.hide_render=not(p=='4' or p=='6' and i==6)
