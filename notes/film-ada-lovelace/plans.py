def lum(t,p,c,e,s,vers=None,vis=True,cone=1.):
    d=bpy.data.lights.new('l',t);d.color=c;d.energy=e
    if t=='AREA':d.size=s
    else:d.shadow_soft_size=s
    if t=='SPOT':d.spot_size=cone;d.spot_blend=.8
    o=bpy.data.objects.new('l',d);o.location=p
    if vers:o.rotation_euler=(Vector(vers)-Vector(p)).to_track_quat('-Z','Y').to_euler()
    C.objects.link(o);o.visible_camera=False;o.visible_glossy=vis;return o
def feuille(f,x,y,L_,rot,z=.001,courbe=.004,teinte=(1,.95,.84),graine=1,bande=False,ombre=1.):
    w,h=bpy.data.images.load(os.path.abspath(f),check_existing=True).size;W=L_;Hh=L_*h/w;nx,ny=40,28;vs=[];fs=[];uv=[];rr=random.Random(graine);a,b_,c_=[rr.random()*6 for _ in range(3)]
    for j in range(ny+1):
        for i in range(nx+1):
            u,v=i/nx,j/ny;e=abs(u-.5)*2;q=abs(v-.5)*2
            zz=courbe*(1+math.sin(u*5+a)*math.cos(v*4+b_))*.5+courbe*2.2*(e**6*(.5+.5*math.sin(c_+v*3))+q**6*(.5+.5*math.sin(a+u*3)))
            for p_ in(1/3,2/3):zz+=courbe*.35*max(0,1-abs(u-p_)*40)
            vs.append(((u-.5)*W,(v-.5)*Hh,zz));uv.append((u,v))
    for j in range(ny):
        for i in range(nx):k=j*(nx+1)+i;fs.append((k,k+1,k+nx+2,k+nx+1))
    me=bpy.data.meshes.new('feuille');me.from_pydata(vs,[],fs);ul=me.uv_layers.new()
    for l_ in me.loops:ul.data[l_.index].uv=uv[l_.vertex_index]
    m=bpy.data.materials.new('papier');m.use_nodes=True;n=m.node_tree.nodes;l=m.node_tree.links;b=n['Principled BSDF'];t=n.new('ShaderNodeTexImage');t.image=img(os.path.abspath(f));te=n.new('ShaderNodeMix');te.data_type='RGBA';te.blend_type='MULTIPLY';te.inputs[0].default_value=1;te.inputs[7].default_value=(*[k*ombre for k in teinte],1);l.new(t.outputs[0],te.inputs[6]);l.new(te.outputs[2],b.inputs['Base Color']);b.inputs['Roughness'].default_value=.75
    r=None
    if bande:
        tc=n.new('ShaderNodeTexCoord');sx=n.new('ShaderNodeSeparateXYZ');l.new(tc.outputs['UV'],sx.inputs[0]);d=n.new('ShaderNodeMath');d.operation='SUBTRACT';l.new(sx.outputs[1],d.inputs[0]);ab=n.new('ShaderNodeMath');ab.operation='ABSOLUTE';l.new(d.outputs[0],ab.inputs[0]);mr=n.new('ShaderNodeMapRange');mr.interpolation_type='SMOOTHSTEP';mr.inputs[1].default_value=.012;mr.inputs[2].default_value=.055;mr.inputs[3].default_value=1;mr.inputs[4].default_value=0;l.new(ab.outputs[0],mr.inputs[0]);fo=n.new('ShaderNodeMath');fo.operation='MULTIPLY';l.new(mr.outputs[0],fo.inputs[0]);fo.inputs[1].default_value=0
        ec=n.new('ShaderNodeMix');ec.data_type='RGBA';ec.blend_type='MULTIPLY';ec.inputs[0].default_value=1;ec.inputs[7].default_value=(1,.62,.22,1);l.new(t.outputs[0],ec.inputs[6]);l.new(ec.outputs[2],b.inputs['Emission Color']);l.new(fo.outputs[0],b.inputs['Emission Strength']);r=(d.inputs[1],fo.inputs[1])
    me.materials.append(m)
    for q in me.polygons:q.use_smooth=True
    o=bpy.data.objects.new('feuille',me);o.location=(x,y,ZT+z);o.rotation_euler[2]=rot;C.objects.link(o);return o,r
def fonce(k,v,sat=.8):
    modele(k)
    for m in bpy.data.materials:
        if m.name.startswith(k) and m.use_nodes and not m.get('fonce'):
            b=m.node_tree.nodes.get('Principled BSDF')
            if not b or not b.inputs['Base Color'].links:continue
            li=b.inputs['Base Color'].links[0];h=m.node_tree.nodes.new('ShaderNodeHueSaturation');h.inputs['Value'].default_value=v;h.inputs['Saturation'].default_value=sat;m.node_tree.links.new(li.from_socket,h.inputs['Color']);m.node_tree.links.new(h.outputs[0],b.inputs['Base Color']);m['fonce']=1
fonce('dining_table',.30,.75);fonce('side_table_01',.28,.8)
# --- bureau
BG=[]
fmat=bpy.data.materials.new('flamme');fmat.use_nodes=True;n=fmat.node_tree.nodes;n.clear();o_=n.new('ShaderNodeOutputMaterial');em=n.new('ShaderNodeEmission');em.inputs[0].default_value=(1,.40,.09,1);fmat.node_tree.links.new(em.outputs[0],o_.inputs[0]);FL=em.inputs[1]
fme=tour('flam',[(0,-.012),(.0045,-.010),(.0075,-.003),(.0082,.004),(.0075,.012),(.0058,.021),(.0036,.030),(.0016,.038),(0,.044)],fmat,24)
def bougie(nom,x,y,z,r=0,s=1,e=1):
    o=pose('brass_candleholders',x,y,z,r,s,garde=[nom],centre=False)[0];me=o.data;ix=[i for i,m in enumerate(me.materials) if m and ('flame' in m.name or m.name=='cache')][0]
    # recentrer sur (x,y) et relever la position des flammes
    M_=o.matrix_world.copy();bb=[M_@Vector(c) for c in o.bound_box];ce=sum(bb,Vector())/8;o.matrix_world=Matrix.Translation((x-ce.x,y-ce.y,0))@M_;M_=o.matrix_world
    vs={v for p in me.polygons if p.material_index==ix for v in p.vertices};pts=[M_@me.vertices[v].co for v in vs];G_=[]
    for p in pts:
        for g in G_:
            if (g[0].xy-p.xy).length<.05*s:g[1].append(p);break
        else:G_.append((p,[p]))
    if len(me.materials) and not me.materials[ix].name.startswith('cache'):
        t=bpy.data.materials.get('cache') or bpy.data.materials.new('cache');t.use_nodes=True;tn=t.node_tree.nodes;tn.clear();a=tn.new('ShaderNodeOutputMaterial');q=tn.new('ShaderNodeBsdfTransparent');t.node_tree.links.new(q.outputs[0],a.inputs[0]);me.materials[ix]=t
    for g in G_:
        c=sum(g[1],Vector())/len(g[1]);c.z=min(p.z for p in g[1])+.012*s;f_=objet(fme,c.x,c.y,c.z,0,s*1.05);f_.visible_shadow=False;l_=lum('POINT',(c.x,c.y,c.z+.02*s),(1,.60,.32),0,.012,vis=False);BG.append((l_,e/len(G_),R.random()*9,(x,y)));FLA.append(f_)
FLA=[]
bougie('holder_02',-.62,.30,ZT,.3);bougie('holder_01',.30,.40,ZT,0)
AP=os.path.exists('plan1840.jpg') and open('plan1840.jpg','rb').read(2)==b'\xff\xd8';AL=os.path.exists('lettre.jpg') and open('lettre.jpg','rb').read(2)==b'\xff\xd8'
if AP:feuille('plan.jpg',-.42,-.10,.80,.10,.001,.003,(1,.93,.80),3,ombre=.9)
G,BA=feuille('noteg.jpg',.10,-.22,.46,-.10,.010,.004,(1,.95,.84),1,True)
if AL:feuille('lettre_.jpg',-.02,.20,.24,.35,.006,.005,(1,.94,.82),5)
PV=[feuille('noteg_dos.jpg',a_,b_,.21,c_,.001+.0055*i_,.0032,(1,.94,.82),10+i_)[0] for i_,(a_,b_,c_) in enumerate([(-.40,-.20,.35),(-.34,-.13,.12),(-.46,-.05,-.2),(.02,.12,.5),(.10,.16,.2)])]
for i_,(k_,x_,y_,r_) in enumerate([('book01',.06,.44,1.45),('book04',.05,.44,1.62),('book14',.07,.43,1.5),('book19',-.86,.33,.2)]):pose('book_encyclopedia_set_01',x_,y_,ZT+.02+(.036*i_ if i_<3 else 0),r_,1,garde=[k_],incl=(0,P))
pose('book_encyclopedia_set_01',-.88,.02,ZT+.02,.4,1,garde=['book03'],incl=(0,P));pose('book_encyclopedia_set_01',-.90,.03,ZT+.045,.9,1,garde=['book07'],incl=(0,P))
pose('pocket_watch',.36,.06,ZT+.012,.5,1.1,incl=(-P,0));pose('magnifying_glass_01',-.16,-.36,ZT+.012,.9,.8,incl=(-P,0));pose('tea_set_01',.72,.52,ZT,.3,1,garde=['sugar','saucer_circular_04']) if 0 else None
pose('brass_goblets',-.28,.36,ZT,0,.5,garde=['goblet_01'])
def parc(s):
    # cartes : posees sur le bureau puis tombant du bord avant
    y=.42-s
    if y>-.60:return (.74,y,ZT+.003+.045*max(0,math.sin(s*8.2))**2*(1 if s<.85 else max(0,1-(s-.85)*8)))
    d=-.60-y;a=min(1,d/.10);return (.74,-.60-.045*math.sin(a*P),ZT+.003-d+.03*a)
chaine(parc,17,0)
for k in range(5):
    o=bpy.data.objects.new('carte',CARTES[k]);o.location=(.50+.012*k,.24-.015*k,ZT+.002+.0014*k);o.rotation_euler[2]=1.2+.12*k;C.objects.link(o);so=o.modifiers.new('s','SOLIDIFY');so.thickness=.0011
# --- portrait
PX_,PZ_,ES=.62,2.10,1.75
pose('GothicCommode_01',PX_,1.76,0,0,1) if 0 else None
fr=pose('fancy_picture_frame_02',PX_,YR-.015,PZ_,0,ES,sauf=['canvas'])
for o in fr:o.matrix_world=Matrix.Translation((PX_,YR-.015,PZ_))@Matrix.Diagonal((.86*ES,ES,ES,1))@Matrix.Translation((-PX_,-(YR-.015),-PZ_))@o.matrix_world@Matrix.Scale(1/ES,4) if 0 else o.matrix_world
mp_=bpy.data.materials.new('ada');mp_.use_nodes=True;n=mp_.node_tree.nodes;t=n.new('ShaderNodeTexImage');t.image=img('/tmp/claude-0/s/785320219814/scratchpad/film/src/ada.jpg');b=n['Principled BSDF'];mp_.node_tree.links.new(t.outputs[0],b.inputs['Base Color']);b.inputs['Roughness'].default_value=.6
cw,ch=.40*ES*1.02,.50*ES*1.02;ra_=cw/ch;v1=1.;hh=(2439/3504)/ra_;q=quad('ada',[(PX_-cw/2,YR-.03,PZ_-ch/2),(PX_+cw/2,YR-.03,PZ_-ch/2),(PX_+cw/2,YR-.03,PZ_+ch/2),(PX_-cw/2,YR-.03,PZ_+ch/2)],mp_,[(.16,.42),(.82,.42),(.82,.42+.66*hh),(.16,.42+.66*hh)])
pose('side_table_01',PX_-.62,1.72,0,0,1.6);bougie('holder_03',PX_-.62,1.72,.88,.2,.9,1.6);pose('side_table_01',PX_+.78,1.72,0,0,1.6);bougie('holder_02',PX_+.78,1.72,.88,.5,1,1.)
KP=lum('SPOT',(PX_-.9,-.6,2.5),(1,.70,.42),0,.25,(PX_,YR,PZ_),False,.62)
# --- lumieres
lune=lum('AREA',(2.7,-2.2,2.7),(.28,.48,1),0,1.4,(0,.2,.7));fond=lum('AREA',(-1.5,-3.5,2.6),(1,.55,.28),0,2.2,(0,1.5,1),False)
MA=[(lum('AREA',(-4.2,17.2,3.4),(1,.72,.42),0,2,(0,20.5,1.4)),300),(lum('AREA',(4.6,20.6,3.2),(.30,.55,1),0,2,(0,20.5,1.3)),190),(lum('AREA',(0,24.5,3.6),(1,.55,.25),0,3,(0,20.5,1.5)),170),(lum('AREA',(1.2,17.2,.5),(1,.62,.34),0,1.2,(.5,20.5,1.4)),36)]
COEUR=[lum('POINT',(x,y,z),(1,.55,.20),0,.12,vis=True) for x,y,z in[(-1.1,20.93,1.0),(0,20.93,1.9),(1.1,20.93,1.1),(0,21.55,1.2)]]
w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;bg=w.node_tree.nodes['Background'];bg.inputs[0].default_value=(.10,.16,.32,1);bg.inputs[1].default_value=.02
# --- cartes qui defilent dans la machine
RB,ZB,ZH=.13,.30,HAUT+.42;XB,YB=ORI.x+1.10,ORI.y-.50;LG=ZH-ZB;PER=2*LG+2*math.pi*RB;NC=round(PER/.080);PASC=PER/NC
def boucle(s):
    s%=PER
    if s<LG:return Vector((XB,YB-RB,ZB+s))
    s-=LG
    if s<math.pi*RB:a=s/RB;return Vector((XB,YB-RB*math.cos(a),ZH+RB*math.sin(a)))
    s-=math.pi*RB
    if s<LG:return Vector((XB,YB+RB,ZH-s))
    s-=LG;a=s/RB;return Vector((XB,YB+RB*math.cos(a),ZB-RB*math.sin(a)))
DEF=[]
for i in range(NC):
    o=bpy.data.objects.new('carte',R.choice(CARTES));o.location=(0,20,0);C.objects.link(o);so=o.modifiers.new('s','SOLIDIFY');so.thickness=.0011
    fi=[]
    for u in(-.125,-.04,.04,.125):
        cu=bpy.data.curves.new('fil','CURVE');cu.dimensions='3D';cu.bevel_depth=.0009;sp=cu.splines.new('POLY');sp.points.add(1);sp.points[0].co=(u,.030,.0016,1);sp.points[1].co=(u,.030+PASC-.060,.0016,1);cu.materials.append(FIL);w=bpy.data.objects.new('fil',cu);w.location=(0,20,0);C.objects.link(w);fi.append(w)
    DEF.append((o,fi))
def defile(d):
    for i,(o,fi) in enumerate(DEF):
        a=boucle(i*PASC+d);b=boucle(i*PASC+d+PASC*.94);t=(b-a).normalized();ex=Vector((1,0,0));nz=ex.cross(t).normalized();M_=Matrix((ex,t,nz)).transposed().to_4x4();M_.translation=(a+b)/2;o.matrix_world=M_
        for f in fi:f.matrix_world=M_
rl=tour('rouleau',[(0,-.20),(.03,-.20),(.03,-.175),(.145,-.175),(.145,-.165),(RB-.006,-.16),(RB-.006,.16),(.145,.165),(.145,.175),(.03,.175),(.03,.20),(0,.20)],LAITON,60)
for z in(ZB,ZH):o=objet(rl,XB,YB,z);o.rotation_euler=(0,P,0)
for sx in(-1,1):
    boite(.035,.05,ZH+.06,XB+sx*.215,YB,(ZH+.06)/2,FONTE);boite(.035,.34,.04,XB+sx*.215,YB+.20,ZH-.35,FONTE);objet(boule,XB+sx*.215,YB,ZH+.05,0,.6)
VID=None
cam=bpy.data.objects.new('cam',bpy.data.cameras.new('cam'));C.objects.link(cam);S.camera=cam;cam.data.sensor_width=36;cam.data.dof.use_dof=True;cam.data.clip_start=.02
def ease(a):a=min(1,max(0,a));return a*a*(3-2*a)
def mix(a,b,u):return tuple(p+(q-p)*u for p,q in zip(a,b))
def vue(p,c,f,fs,net=None):
    p,c=Vector(p),Vector(c);cam.location=p;cam.rotation_euler=(c-p).to_track_quat('-Z','Y').to_euler();cam.data.lens=f;cam.data.dof.aperture_fstop=fs;cam.data.dof.focus_distance=(Vector(net)-p).length if net else (c-p).length
def bougies(e,t,k=13,seul=None):
    FL.default_value=11*e
    for i,(l_,f,ph,pos) in enumerate(BG):
        v=1+.05*math.sin(t*7.1+ph)*math.sin(t*4.3+ph*2)+.03*math.sin(t*12+ph);l_.data.energy=k*e*f*v
    for i,o in enumerate(FLA):o.scale=(1.05,1.05,1.05*(1+.05*math.sin(t*6+i*2)));o.rotation_euler=(.04*math.sin(t*3.1+i),.04*math.sin(t*2.3+i*1.7),0)
APC=lum('SPOT',(-.5,.1,1.7),(1,.62,.34),0,.05,(.74,-.35,ZT),False,.8)
def zero():
    APC.data.energy=0
    bougies(0,0);lune.data.energy=fond.data.energy=KP.data.energy=0;BA[1].default_value=0;bg.inputs[1].default_value=.02
    for l_,_ in MA:l_.data.energy=0
    for l_ in COEUR:l_.data.energy=0
def piece(t,e=1):bougies(e,t);lune.data.energy=9;fond.data.energy=10*e;bg.inputs[1].default_value=.05
def machine(e,t,k=(1,1,1,1),co=1):
    for (l_,p),q in zip(MA,k):l_.data.energy=p*e*q
    for i,l_ in enumerate(COEUR):l_.data.energy=9*co*e*(1+.25*math.sin(t*1.1+i*1.9))
def pas(u,d=.78):
    # avance par crans adoucis : un chiffre par unite, repos entre deux
    n=math.floor(u);return n+ease((u-n)/d)
def tourne(t,dem=0,v=.36):
    a=max(0,t-dem);a=a-(1-math.exp(-a*.8))/.8*.7
    for o,i,j,k,r0 in ROUES:s=1 if (i+j)%2 else -1;ph=i*.23+k*.31+j*.4;o.rotation_euler[2]=r0+s*(pas(a*v*(1 if (i*7+k*3+j)%5 else .4)+ph)-pas(ph))*2*math.pi/10
    for o,i,j,k,r0 in PIGNONS:o.rotation_euler[2]=r0-a*.35*(1 if i%2 else -1)
    for o,q,s in GR:o.rotation_euler=Euler((0,0,a*.13*(1 if q in(0,2) else -1)+q*.05)).to_matrix().to_4x4().to_euler();o.rotation_euler=(Euler((0,P,0)).to_matrix()@Euler((0,0,a*.13*(1 if q in(0,2) else -1)+q*.05)).to_matrix()).to_euler()
    defile(a*.05)
def p1(t,D):
    piece(t,ease(t/1.6));u=ease(t/D*.92+.04);vue(mix((-.28,-.52,1.20),(.02,-1.25,1.36),u),mix((-.60,.30,1.13),(-.30,.22,.98),u),45,2.6,mix((-.62,.30,1.17),(-.55,.22,1.05),u))
def p2(t,D):
    piece(t);u=ease(t/D*.94+.03);vue(mix((.16,-.30,1.00),(.88,-.80,1.04),u),mix((.55,.22,ZT+.01),(.70,-.20,ZT-.01),u),42,3.2);APC.data.energy=30
def p3(t,D):
    piece(t);u=ease(t/D*.94+.03);vue(mix((-.98,-.62,1.10),(-.02,-.78,1.09),u),mix((-.46,.06,ZT+.02),(.06,-.13,ZT),u),42,2.8)
def p4(t,D):
    piece(t,.8);u=t/D;BA[0].default_value=mix((.80,0),(.10,0),ease((t-1.5)/(D-2.5)))[0];BA[1].default_value=1.0*ease((t-1.2)/1.0)*ease((D-t)/1.);vue(mix((.03,-.70,1.13),(.08,-.62,1.09),u),mix((.10,-.12,ZT+.035),(.10,-.13,ZT+.04),u),40,5.6)
def p5(t,D):
    machine(ease((t-.3)/4.5),t);tourne(t,.8);u=ease(t/D*.9+.05);vue(mix((-3.3,14.6,1.25),(-1.7,15.2,1.65),u),(0,20.6,1.12),29,5,(0,19.9,1.4))
def p6(t,D):
    machine(1,t,(.8,1,.9,.8),1);tourne(t+9,0);u=t/D;vue(mix((-.95,18.75,1.62),(-.40,18.92,1.50),u),mix((-.35,20.1,1.52),(.24,20.1,1.42),u),46,2.4,mix((-.40,19.88,1.5),(.10,19.88,1.45),u))
def p7(t,D):
    machine(1,t,(.55,1.1,1,.7),1.5);tourne(t+19,0,.36);u=ease(t/D*.9+.05);vue(mix((1.62,18.55,.62),(1.95,18.1,1.75),u),mix((.75,20.1,1.35),(.2,20.3,1.62),u),34,3,mix((1.0,19.7,1.2),(.9,19.8,1.6),u))
def p8(t,D):
    e=ease((t-.2)/2.8);piece(t,e);KP.data.energy=95*e;u=ease(t/D*.9+.05);vue(mix((-.14,-1.45,1.86),(.0,-.75,1.96),u),mix((-.10,YR,2.03),(-.04,YR,2.07),u),36,3.2,(PX_,YR,PZ_))
PL={'1':(p1,8.5),'2':(p2,10),'3':(p3,9.5),'4':(p4,11.5),'5':(p5,10),'6':(p6,10.5),'7':(p7,10),'8':(p8,13)}
PAS={'1':8,'2':5,'3':5,'4':6,'5':3,'6':3,'7':3,'8':8}
S.render.image_settings.file_format='PNG';S.render.image_settings.color_mode='RGB';S.render.image_settings.color_depth='16'
def config(w,h,spp):
    S.render.engine='CYCLES';c=S.cycles;c.device='CPU';c.samples=spp;c.use_adaptive_sampling=True;c.adaptive_threshold=.05;c.use_denoising=True;c.denoiser='OPENIMAGEDENOISE';c.max_bounces=5;c.diffuse_bounces=2;c.glossy_bounces=3;c.transmission_bounces=4;c.transparent_max_bounces=8;c.caustics_reflective=c.caustics_refractive=False;c.sample_clamp_indirect=4;c.use_light_tree=True;S.render.use_persistent_data=True
    S.render.resolution_x=w;S.render.resolution_y=h;S.render.resolution_percentage=100;S.view_settings.view_transform='AgX';S.view_settings.look='AgX - Medium High Contrast'
CAB=[o for o in C.objects if o.location.y<8 or o.name.startswith('parq')]
def cacher(p,D,f):
    m=p in'567'
    for o in C.objects:
        if o.type in('MESH','CURVE','LIGHT'):
            y=(o.matrix_world@Vector(o.bound_box[0])).y if o.type!='LIGHT' else o.location.y
            o.hide_render=(y<8.0)==m

    for q in PV[3:]:q.hide_render=m or p=='4'
