# fioles, minerai, lumieres, plans
BLEU=(.10,.55,1.)
uE=[]; # noeuds d'emission
def lueur(nom,f=1):
    m=bpy.data.materials.new(nom);m.use_nodes=True;n=m.node_tree.nodes;l=m.node_tree.links;b=n['Principled BSDF'];b.inputs['Base Color'].default_value=(.75,.78,.8,1);b.inputs['Roughness'].default_value=.9
    no=n.new('ShaderNodeTexNoise');no.inputs['Scale'].default_value=260;no.inputs['Detail'].default_value=3;tc=n.new('ShaderNodeTexCoord');l.new(tc.outputs['Object'],no.inputs['Vector']);bu=n.new('ShaderNodeBump');bu.inputs['Distance'].default_value=.003;l.new(no.outputs[0],bu.inputs['Height']);l.new(bu.outputs[0],b.inputs['Normal'])
    ra=n.new('ShaderNodeValToRGB');ra.color_ramp.elements[0].position=.3;ra.color_ramp.elements[0].color=(.0,.10,.55,1);ra.color_ramp.elements[1].position=.72;ra.color_ramp.elements[1].color=(.02,.62,1.1,1);l.new(no.outputs[0],ra.inputs[0]);l.new(ra.outputs[0],b.inputs['Emission Color']);b.inputs['Emission Strength'].default_value=0;m.cycles.emission_sampling='NONE';return b.inputs['Emission Strength'],m
LU=[lueur(f'sel{i}') for i in range(7)]
LD=[]
for i in range(7):
    d=bpy.data.lights.new(f'eclat{i}','POINT');d.color=(.12,.62,1);d.energy=0;d.shadow_soft_size=.02;LD.append(d)
def tour(n,p,m,seg=48):
    v=[];f=[]
    for r,z in p:
        for i in range(seg):a=i*2*math.pi/seg;v.append((r*math.cos(a),r*math.sin(a),z))
    for j in range(len(p)-1):
        for i in range(seg):k=(i+1)%seg;f.append((j*seg+i,j*seg+k,(j+1)*seg+k,(j+1)*seg+i))
    me=bpy.data.meshes.new(n);me.from_pydata(v,[],f);me.materials.append(m)
    for q in me.polygons:q.use_smooth=True
    return me
fio=tour('fiole',[(0,0),(.027,0),(.031,.004),(.031,.072),(.028,.085),(.014,.100),(.013,.124),(.018,.130),(.018,.134),(.011,.134),(.011,.100),(.026,.083),(.0285,.072),(.0285,.006),(.025,.0035),(0,.0035)],V)
tub=tour('tube',[(0,0),(.008,.002),(.013,.012),(.013,.128),(.016,.131),(.0115,.131),(.0115,.012),(.007,.004),(0,.003)],V)
porc=bpy.data.materials.new('porcelaine');porc.use_nodes=True;b=porc.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(.82,.79,.74,1);b.inputs['Roughness'].default_value=.18
cou=tour('coupe',[(0,0),(.026,0),(.030,.004),(.050,.018),(.060,.030),(.062,.030),(.052,.015),(.030,.006),(0,.005)],porc)
def seld(kind,m):
    if kind==0:return tour('s',[(0,.0045),(.0278,.0045)]+[(.0278*math.cos(a*P/9),.029+.012*math.sin(a*P/9)) for a in range(10)],m)
    if kind==1:return tour('s',[(0,.005),(.005,.006),(.008,.008),(.0100,.010),(.0108,.013)]+[(.0108*math.cos(a*P/7),.057+.006*math.sin(a*P/7)) for a in range(8)],m)
    return tour('s',[(.043,.0125),(.034,.017),(.020,.025),(.008,.031),(0,.032)],m)
SEL=[[seld(k,m) for _,m in LU] for k in range(3)]
def objet(me,x,y,z,r=0,s=1):
    o=bpy.data.objects.new('o',me);o.location=(x,y,z);o.rotation_euler[2]=r;o.scale=(s,)*3;C.objects.link(o);return o
def fiole(x,y,z,k,g,s=1,halo=True):
    objet([fio,tub,cou][k],x,y,z,0,s);objet(SEL[k][g],x,y,z,R.random()*6,s)
    if halo:h=objet(LD[g],x,y,z+[.062,.085,.05][k]*s);h.visible_camera=h.visible_glossy=h.visible_transmission=False
def loc(t,u,v):x,y,r,z,_,_=t;return x+math.cos(r)*u-math.sin(r)*v,y+math.sin(r)*u+math.cos(r)*v,z+.001
pris={}
def libre(i,u,v,d):
    L_=pris.setdefault(i,[])
    if any(math.hypot(u-a,v-b)<d+e for a,b,e in L_):return False
    L_.append((u,v,d));return True
def reserve(i,u,v,d):pris.setdefault(i,[]).append((u,v,d))
def verrerie(i,noms,u,v,r=0,s=1.):
    x,y,z=loc(surf[i],u,v)
    for n,d,w in modele('chemistry_set'):
        if n in noms:
            o=bpy.data.objects.new(n,d);o.matrix_world=Matrix.Translation((x,y,z))@Matrix.Rotation(r,4,'Z')@Matrix.Scale(s,4)@Matrix.Translation(-Vector((*w.translation.xy,0)))@w;C.objects.link(o)
CS='chemistry_set_'
# table 0 : la table de travail, avec la lampe
x,y,z=loc(surf[0],-.35,.02);lampe=pose('vintage_oil_lamp',x,y,z,.4);LP=Vector((x,y,z+.50));reserve(0,-.35,.02,.16)
for o in lampe:
    if 'flame' in o.name:o.hide_render=True
fl,fm=lueur('flamme');fm.node_tree.nodes.clear();n=fm.node_tree.nodes;o_=n.new('ShaderNodeOutputMaterial');em=n.new('ShaderNodeEmission');em.inputs[0].default_value=(1,.42,.10,1);fm.node_tree.links.new(em.outputs[0],o_.inputs[0]);fl=em.inputs[1]
flam=objet(tour('flamme',[(0,-.014),(.006,-.012),(.0098,-.005),(.0112,.003),(.0105,.012),(.0082,.022),(.0052,.032),(.0024,.041),(.0006,.048),(0,.050)],fm),LP.x,LP.y,LP.z)
def lumiere(t,loc_,col,e,r=.03):
    d=bpy.data.lights.new('l',t);d.color=col;d.energy=e
    if t=='POINT':d.shadow_soft_size=r
    o=bpy.data.objects.new('l',d);o.location=loc_;C.objects.link(o);return o
lum=lumiere('POINT',LP,(1,.50,.20),0,.02)
x,y,z=loc(surf[0],.12,-.06);pose('book_encyclopedia_set_01',x-.0,y,z+.02,2.0,1,garde=['book03'],incl=(0,P));reserve(0,.12,-.06,.16)
x,y,z=loc(surf[0],-.02,.12);pose('round_spectacles',x,y,z+.02,2.2,1);reserve(0,-.02,.12,.1)
x,y,z=loc(surf[0],-.62,-.12);pose('metal_jug',x,y,z,1);reserve(0,-.62,-.12,.13)
verrerie(0,[CS+'beaker_large'],.50,.08);reserve(0,.50,.08,.07);verrerie(0,[CS+'beaker_med'],.62,-.08);reserve(0,.62,-.08,.06)
verrerie(0,[CS+'bottle_dark_d',CS+'bottle_dark_d_cork'],.38,.14,1,1.3);reserve(0,.38,.14,.04);verrerie(0,[CS+'bottle_clear_d',CS+'bottle_clear_d_cork'],.30,.18,2,1.3);reserve(0,.30,.18,.04)
# fioles
for i,t in enumerate(surf):
    n=0
    for _ in range(90):
        u=R.uniform(-t[4],t[4]);v=R.uniform(-t[5],t[5]);k=R.choice([0,0,1,2]);s=R.uniform(.9,1.45);d=[.034,.018,.064][k]*s
        if i in(4,8):break
        if libre(i,u,v,d):fiole(*loc(t,u,v),k,R.randrange(4),s);n+=1
        if n>=(9 if i==0 else 26):break
    if i in(2,3,6,7):
        for q in range(3):
            u=R.uniform(-t[4],t[4]);v=R.uniform(-t[5],t[5])
            if libre(i,u,v,.06):verrerie(i,[CS+R.choice(['beaker_large','beaker_med','beaker_small'])],u,v,R.random()*6,1.1)
# table 4 : une seule coupelle
x,y,z=loc(surf[4],0,0);CO=Vector((x,y,z));objet(cou,x,y,z,0,1.25);objet(tour('g',[(.012,.0065),(.009,.010),(.004,.013),(0,.0135)],LU[4][1]),x,y,z,0,1.25);h=objet(LD[4],x,y,z+.035);h.visible_camera=h.visible_glossy=False
N1=[];zz=loc(surf[8],0,0)[2]
for g,yy in((5,19.02),(6,19.24)):fiole(-3.28,yy,zz,0,g,1.9);N1.append(Vector((-3.28,yy,zz)))
# etageres : tablettes trouvees par lancer de rayon
bpy.context.view_layer.update();dg=bpy.context.evaluated_depsgraph_get()
def tablettes(x,y):
    z=2.6;h=[]
    while z>.1:
        ok,p,nn,_,_,_=S.ray_cast(dg,Vector((x,y,z)),Vector((0,0,-1)))
        if not ok or p.z<.08:break
        if nn.z>.8:h.append(p.z)
        z=p.z-.03
    return h
ET=[]
for x,y,ly in[(-3.72,9.1,.52),(3.72,21.6,.52),(3.72,10.9,.52),(-3.72,22.7,.52)]:
    hs=tablettes(x,y+.07);ET.append(hs)
    for z in hs:
        yy=y-ly
        while yy<y+ly:
            k=R.choice([0,0,1]);s=R.uniform(1,1.5);yy+=R.uniform(.06,.12)
            if yy<y+ly:fiole(x+R.uniform(-.06,.06)-(.07 if x>0 else -.07),yy,z+.001,k,R.randrange(4),s,R.random()<.3)
# minerai
def roches(x,y,z,n,ray,s,h=.12):
    for _ in range(n):
        a=R.random()*6.28;d=ray*math.sqrt(R.random());pose('rock_07',x+d*math.cos(a),y+d*math.sin(a),z+h*(1-d/ray)*R.uniform(.5,1),R.random()*6,s*R.uniform(.5,1.1),incl=(R.uniform(-1,1),R.uniform(-1,1)))
for m in bpy.data.materials:
    if m.name.startswith('rock_07'):
        n=m.node_tree.nodes;b=n['Principled BSDF'];li=b.inputs['Base Color'].links[0];hs=n.new('ShaderNodeHueSaturation');hs.inputs['Value'].default_value=.5;hs.inputs['Saturation'].default_value=.5;m.node_tree.links.new(li.from_socket,hs.inputs['Color']);m.node_tree.links.new(hs.outputs[0],b.inputs['Base Color']);
def tonneau(x,y,s=.95):pose('wine_barrel_01',x,y,0,R.random()*6,s,sauf=['Lid']);roches(x,y,.74*s,60,.225*s,.8,.17)
tonneau(-2.55,1.7);tonneau(-3.45,4.95) if 0 else None
modele('rock_07')
for m in bpy.data.materials:
    if m.name.startswith('rock_07') and not any(q.type=='HUE_SAT' for q in m.node_tree.nodes):
        n=m.node_tree.nodes;b=n['Principled BSDF'];li=b.inputs['Base Color'].links[0];hs=n.new('ShaderNodeHueSaturation');hs.inputs['Value'].default_value=.5;hs.inputs['Saturation'].default_value=.5;m.node_tree.links.new(li.from_socket,hs.inputs['Color']);m.node_tree.links.new(hs.outputs[0],b.inputs['Base Color'])
        for q in b.inputs['Roughness'].links:m.node_tree.links.remove(q)
        b.inputs['Roughness'].default_value=.42
for x,y in[(-2.2,10.6),(-2.75,10.3),(-2.35,13.3),(-3.0,13.6),(-3.55,10.3)]:tonneau(x,y)
pose('wooden_crate_01',-2.35,4.55,0,1.3,1.1,sauf=['lid','latch']);roches(-2.35,4.55,.22,60,.26,.8,.14);roches(-2.0,4.1,0,14,.4,.8,.02);roches(-2.3,11.7,0,16,.5,.8,.02)
pose('wooden_bucket_01',-2.2,5.5,0,.4,1.1);roches(-2.2,5.5,.24,24,.12,.7,.08)
# portrait sur plaque
def plaque(x,y,z,r,h=1.7):
    l_=h*1460/1984;m=bpy.data.materials.new('plaque');m.use_nodes=True;n=m.node_tree.nodes;k=m.node_tree.links;b=n['Principled BSDF'];t=n.new('ShaderNodeTexImage');t.image=img('/tmp/claude-0/s/785320219814/scratchpad/film/src/curie.jpg')
    ga=n.new('ShaderNodeGamma');ga.inputs[1].default_value=1.25;k.new(t.outputs[0],ga.inputs[0]);te=n.new('ShaderNodeMix');te.data_type='RGBA';te.blend_type='MULTIPLY';te.inputs[0].default_value=1;k.new(ga.outputs[0],te.inputs[6]);te.inputs[7].default_value=(.72,.90,1,1)
    no=n.new('ShaderNodeTexNoise');no.inputs['Scale'].default_value=4.5;no.inputs['Detail'].default_value=8;tc=n.new('ShaderNodeTexCoord');k.new(tc.outputs['UV'],no.inputs['Vector']);mr=n.new('ShaderNodeMapRange');mr.interpolation_type='SMOOTHSTEP';k.new(no.outputs[0],mr.inputs[0])
    mu=n.new('ShaderNodeMath');mu.operation='MULTIPLY';k.new(mr.outputs[0],mu.inputs[0]);mu.inputs[1].default_value=1;k.new(te.outputs[2],b.inputs['Emission Color']);k.new(mu.outputs[0],b.inputs['Emission Strength']);b.inputs['Base Color'].default_value=(.01,.012,.015,1);b.inputs['Roughness'].default_value=.12
    q=quad('plaque',[(-l_/2,0,-h/2),(l_/2,0,-h/2),(l_/2,0,h/2),(-l_/2,0,h/2)],m,[(0,0),(1,0),(1,1),(0,1)]);q.location=(x,y,z);q.rotation_euler[2]=r;T=q.matrix_world
    for sx,sz,px,pz in[(l_+.14,.07,0,h/2+.035),(l_+.14,.07,0,-h/2-.035),(.07,h,l_/2+.035,0),(.07,h,-l_/2-.035,0)]:
        o=boite(sx,.07,sz,0,0,0,bois);o.location=(x+px*math.cos(r),y+px*math.sin(r),z+pz);o.rotation_euler[2]=r
    for s_ in(-1,1):o=boite(.07,.07,z+h/2-.1,0,0,0,bois);o.location=(x+s_*.4*math.cos(r)-.07*math.sin(r)*-1,y+s_*.4*math.sin(r)+.07*math.cos(r),(z+h/2-.1)/2);o.rotation_euler[2]=r
    def etat(u):e=1.2-1.35*u;mr.inputs[1].default_value=e-.12;mr.inputs[2].default_value=e+.12;mu.inputs[1].default_value=1.15*min(1,u*1.4)
    return etat
portrait=plaque(1.15,22.6,1.62,-.12)
# lumieres d'ambiance : lune
lune=lumiere('SUN',(0,0,9),(.16,.45,1),0);lune.data.angle=.03;lune.rotation_euler=(.25,.95,0)
w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;bg=w.node_tree.nodes['Background'];bg.inputs[0].default_value=(.10,.22,.5,1);bg.inputs[1].default_value=0
appoint=lumiere('POINT',(-1.2,2.2,2.6),(1,.55,.25),0,.4)
REMP=[lumiere('POINT',(-1.6,12.6,2.3),(.12,.45,1),0,.4),lumiere('POINT',(.4,20.8,2.6),(.12,.45,1),0,.4)]+[lumiere('POINT',(x*.72,y,1.75),(.10,.50,1),0,.35) for x,y in[(-3.5,6.2),(3.5,4.6),(3.5,8),(-3.4,9.1),(3.5,11),(3.5,14.2),(-3.5,15.2),(3.5,17.8),(-3.5,20),(3.4,21.6),(-3.4,22.7)]]
for l_ in REMP:l_.visible_camera=l_.visible_glossy=False
appoint.visible_glossy=False
min2=lumiere('SPOT',(-.9,3.2,2.5),(1,.55,.25),0);min2.data.shadow_soft_size=.25;min2.data.spot_size=1.5;min2.rotation_euler=(Vector((-2.4,3.4,.4))-min2.location).to_track_quat('-Z','Y').to_euler();min2.visible_glossy=False
CH=[lumiere('POINT',p,(1,.50,.20),0,.3) for p in[(-1.9,4.2,2.1),(.6,8.5,2.9),(0,14,2.8)]]
for l_ in CH:l_.visible_glossy=l_.visible_camera=False
cam=bpy.data.objects.new('cam',bpy.data.cameras.new('cam'));C.objects.link(cam);S.camera=cam;cam.data.sensor_width=36;cam.data.dof.use_dof=True;cam.data.dof.aperture_blades=0;cam.data.clip_start=.02
def ease(a):a=min(1,max(0,a));return a*a*(3-2*a)
def mix(a,b,u):return tuple(p+(q-p)*u for p,q in zip(a,b))
def lampeE(e,t):v=e*(1+.05*math.sin(t*7.1)*math.sin(t*4.3)+.03*math.sin(t*13));fl.default_value=14*v;lum.data.energy=30*v;appoint.data.energy=45*v;min2.data.energy=330*v
def sels(e,t,RE=70):
    k=ease(e*1.5);
    for _,m in LU:m.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=(.75-.72*k,.78-.62*k,.8-.48*k,1)
    for i in range(4):u=ease((e-i*.12)/.6);v=u*(1+.08*math.sin(t*1.3+i*2));LU[i][0].default_value=1.5*v;LD[i].energy=.28*v
    for l_ in REMP:l_.data.energy=RE*ease((e-.1)/.8)
def vue(p,c,f,fs,d=None):
    p,c=Vector(p),Vector(c);cam.location=p;cam.rotation_euler=(c-p).to_track_quat('-Z','Y').to_euler();cam.data.lens=f;cam.data.dof.aperture_fstop=fs;cam.data.dof.focus_distance=d if d else (c-p).length
def nuit(e):lune.data.energy=5*e;bg.inputs[1].default_value=.12*e
t0=surf[0]
TON=lumiere('POINT',(-1.5,13.9,2.4),(.14,.5,1),0,.35);TON.visible_glossy=False
def zero():
    portrait(0)
    TON.data.energy=0
    for l_ in CH:l_.data.energy=0
    for i in(4,5,6):LU[i][0].default_value=0;LD[i].energy=0
def un(i,e,k=1):LU[i][0].default_value=1.3*e*k;LD[i].energy=.6*e
def p1(t,D):
    u=t/D;lampeE(ease(t/1.6),t);sels(0,t);nuit(1);a=ease(u*.9+.05);c=LP+Vector((0,.13,-.17));vue(mix((-1.55,4.35,1.42),(-1.95,3.95,1.30),a),c,46,2.4,(LP-Vector(mix((-1.55,4.35,1.42),(-1.95,3.95,1.30),a))).length)
def p2(t,D):
    u=t/D;lampeE(1,t);sels(0,t);nuit(1);a=ease(u*.94+.03);vue(mix((-1.25,5.75,1.05),(-1.15,3.05,1.42),a),mix((-2.35,4.75,.34),(-2.6,1.85,.80),a),38,2.8)
def p3(t,D):
    q=1-ease((t-1.9)/.3);lampeE(q,t);sels((t-3.2)/5,t)
    for l_,e in zip(CH,(150,170,60)):l_.data.energy=e*q*(1+.05*math.sin(t*7.1)*math.sin(t*4.3))
    nuit(1.3);u=t/D;vue(mix((.35,1.4,1.62),(.05,4.2,1.5),ease(u*.85+.05)),(0,20,1.3),26,5.6,9)
def p4(t,D):
    lampeE(0,t);sels(1,t,14);nuit(1);u=t/D;z=surf[1][3];vue(mix((-2.62,5.75,z+.17),(-2.62,6.13,z+.14),u),mix((-3.35,6.08,z+.105),(-3.35,6.44,z+.105),u),56,2.8)
def p5(t,D):
    lampeE(0,t);sels(1,t,45);nuit(2);TON.data.energy=130;un(4,1,6);LD[4].energy=.05;u=ease((t-1.2)/(D-2.2));p=mix((-1.35,14.55,1.72),(-2.62,12.32,1.17),u);p=(p[0]-.02*t/D,p[1]-.06*t/D,p[2]);c=mix((-2.75,13.35,.86),tuple(CO+Vector((.0,0,.02))),ease(u*1.15));vue(p,c,40,3.2)
def p6(t,D):
    lampeE(0,t);sels(1,t,16);nuit(1);un(5,ease((t-.5)/1.3));un(6,ease((t-3.6)/1.3));u=t/D;m=(N1[0]+N1[1])/2+Vector((0,-.02,.10));vue(mix((-2.22,18.42,.99),(-2.32,18.62,.97),u),mix(tuple(m+Vector((-.05,-.12,.05))),tuple(m+Vector((-.05,-.05,.05))),u),50,2.2)
def p7(t,D):
    lampeE(0,t);sels(1,t);nuit(1);portrait(ease((t-.4)/4.2));u=ease(t/D*.9+.05);p=mix((-.7,18.0,1.55),(-.25,18.9,1.58),u);vue(p,mix((.1,22.6,1.60),(.1,22.6,1.62),u),32,3.2,(Vector((1.0,22.6,1.6))-Vector(p)).length)
PL={'1':(p1,8.5),'2':(p2,9.5),'3':(p3,10.5),'4':(p4,9),'5':(p5,10),'6':(p6,9),'7':(p7,12.5)}
def config(w,h,spp):
    S.render.engine='CYCLES';c=S.cycles;c.device='CPU';c.samples=spp;c.use_adaptive_sampling=True;c.adaptive_threshold=.05;c.use_denoising=True;c.denoiser='OPENIMAGEDENOISE';c.denoising_input_passes='RGB_ALBEDO_NORMAL';c.max_bounces=7;c.diffuse_bounces=2;c.glossy_bounces=2;c.transmission_bounces=7;c.transparent_max_bounces=12;c.caustics_reflective=c.caustics_refractive=False;c.sample_clamp_indirect=4;c.use_light_tree=True;S.render.use_persistent_data=True
    S.render.resolution_x=w;S.render.resolution_y=h;S.render.resolution_percentage=100;S.render.threads_mode='AUTO';S.view_settings.view_transform='AgX';S.view_settings.look='AgX - Medium High Contrast';portrait(0)

S.render.image_settings.file_format='PNG';S.render.image_settings.color_mode='RGB';S.render.image_settings.color_depth='16'

for o in C.objects:
    if o.type=='MESH' and any(sl.material in(V,VB) for sl in o.material_slots):o.visible_shadow=False;o.visible_diffuse=False
PROCHE=[o for o in C.objects if o.type=='LIGHT' and o.data in LD]
def cacher(p,D,f):
    # ne garder que les petites lueurs proches du champ de ce plan
    pts=[]
    for k in range(9):f(D*k/8,D);d=cam.rotation_euler.to_matrix()@Vector((0,0,-1));pts+=[cam.location+d*q for q in(.6,1.3,2)]
    R_={'3':4.5,'4':1.6,'1':0,'2':0,'5':1.2,'6':1.5,'7':0}[p]
    for o in PROCHE:
        h=min((o.location-q).length for q in pts)>R_;o.hide_render=h
