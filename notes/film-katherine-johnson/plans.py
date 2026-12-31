def ease(a):a=min(1,max(0,a));return a*a*(3-2*a)
def mix(a,b,u):return tuple(p+(q-p)*u for p,q in zip(a,b))
# --- l'espace (y vers -4000) : Terre de rayon 100
G=Vector((0,-4000,0));RT=100
bpy.ops.mesh.primitive_uv_sphere_add(segments=512,ring_count=256,radius=RT,location=G);TER=bpy.context.object
for q in TER.data.polygons:q.use_smooth=True
mt=bpy.data.materials.new('terre');mt.use_nodes=True;n=mt.node_tree.nodes;l=mt.node_tree.links;b=n['Principled BSDF'];t=n.new('ShaderNodeTexImage');t.image=img(os.path.abspath('terre/monde.jpg'));t.interpolation='Cubic';l.new(t.outputs[0],b.inputs['Base Color']);b.inputs['Roughness'].default_value=.55
# detail fractal : la carte satellite (5 km/pixel) est trop floue de pres ; on deforme la lecture et on cisele le bord des nuages
uvn=n.new('ShaderNodeTexCoord');fr=n.new('ShaderNodeTexNoise');fr.inputs['Scale'].default_value=1.1;fr.inputs['Detail'].default_value=12;fr.inputs['Roughness'].default_value=.62;l.new(uvn.outputs['Object'],fr.inputs['Vector']);dv=n.new('ShaderNodeVectorMath');dv.operation='MULTIPLY_ADD';dv.inputs[1].default_value=(.0045,.009,0);dv.inputs[2].default_value=(-.00225,-.0045,0);l.new(fr.outputs['Color'],dv.inputs[0]);av_=n.new('ShaderNodeVectorMath');l.new(uvn.outputs['UV'],av_.inputs[0]);l.new(dv.outputs[0],av_.inputs[1]);l.new(av_.outputs[0],t.inputs[0])
nu=n.new('ShaderNodeTexImage');nu.image=img(os.path.abspath('terre/nuages.jpg'),1);l.new(av_.outputs[0],nu.inputs[0]);nu.interpolation='Cubic';ma1=n.new('ShaderNodeMath');ma1.operation='MULTIPLY_ADD';ma1.inputs[1].default_value=1.1;l.new(fr.outputs[0],ma1.inputs[0]);ma2=n.new('ShaderNodeMath');ma2.operation='ADD';ma2.inputs[1].default_value=-.55;l.new(nu.outputs[0],ma1.inputs[2]);l.new(ma1.outputs[0],ma2.inputs[0]);cm=n.new('ShaderNodeMapRange');cm.interpolation_type='SMOOTHSTEP';cm.inputs[1].default_value=.16;cm.inputs[2].default_value=.95;l.new(ma2.outputs[0],cm.inputs[0]);mc=n.new('ShaderNodeMix');mc.data_type='RGBA';mc.inputs[7].default_value=(.86,.88,.92,1);l.new(cm.outputs[0],mc.inputs[0]);l.new(t.outputs[0],mc.inputs[6]);l.new(mc.outputs[2],b.inputs['Base Color'])
bu=n.new('ShaderNodeBump');bu.inputs['Distance'].default_value=.35;bu.inputs['Strength'].default_value=.5;l.new(cm.outputs[0],bu.inputs['Height']);l.new(bu.outputs[0],b.inputs['Normal']);rr_=n.new('ShaderNodeMapRange');rr_.inputs[3].default_value=.42;rr_.inputs[4].default_value=.9;l.new(nu.outputs[0],rr_.inputs[0]);l.new(rr_.outputs[0],b.inputs['Roughness']);TER.data.materials.append(mt)
# atmosphere : coquille, lueur au limbe eclaire
bpy.ops.mesh.primitive_uv_sphere_add(segments=256,ring_count=128,radius=RT*1.022,location=G);ATM=bpy.context.object
for q in ATM.data.polygons:q.use_smooth=True
ma=bpy.data.materials.new('air');ma.use_nodes=True;n=ma.node_tree.nodes;l=ma.node_tree.links;n.clear();a=n.new('ShaderNodeOutputMaterial');ge=n.new('ShaderNodeNewGeometry');vm=n.new('ShaderNodeVectorMath');vm.operation='DOT_PRODUCT';l.new(ge.outputs['Normal'],vm.inputs[0]);l.new(ge.outputs['Incoming'],vm.inputs[1])
# profondeur d'air : fine au limbe de la coquille, max au bord du disque terrestre (cos ~ .206)
ra=n.new('ShaderNodeValToRGB');cr=ra.color_ramp;cr.elements[0].position=0;cr.elements[0].color=(0,0,0,1);cr.elements[1].position=1;cr.elements[1].color=(.018,.018,.018,1)
for p_,v_ in((.10,.05),(.17,.32),(.206,1),(.26,.55),(.42,.10),(.7,.02)):e=cr.elements.new(p_);e.color=(v_,)*3+(1,)
l.new(vm.outputs['Value'],ra.inputs[0]);so=n.new('ShaderNodeVectorMath');so.operation='DOT_PRODUCT';l.new(ge.outputs['Normal'],so.inputs[0]);SOLV=so.inputs[1];jr=n.new('ShaderNodeMapRange');jr.interpolation_type='SMOOTHSTEP';jr.inputs[1].default_value=-.22;jr.inputs[2].default_value=.35;l.new(so.outputs['Value'],jr.inputs[0]);mu=n.new('ShaderNodeMath');mu.operation='MULTIPLY';l.new(ra.outputs[0],mu.inputs[0]);l.new(jr.outputs[0],mu.inputs[1]);kk=n.new('ShaderNodeMath');kk.operation='MULTIPLY';kk.inputs[1].default_value=2.2;l.new(mu.outputs[0],kk.inputs[0])
co=n.new('ShaderNodeValToRGB');co.color_ramp.elements[0].color=(1,.42,.16,1);co.color_ramp.elements[0].position=.05;co.color_ramp.elements[1].color=(.10,.34,1,1);co.color_ramp.elements[1].position=.30;l.new(jr.outputs[0],co.inputs[0]);em_=n.new('ShaderNodeEmission');l.new(co.outputs[0],em_.inputs[0]);l.new(kk.outputs[0],em_.inputs[1]);tr=n.new('ShaderNodeBsdfTransparent');ad=n.new('ShaderNodeAddShader');l.new(tr.outputs[0],ad.inputs[0]);l.new(em_.outputs[0],ad.inputs[1]);l.new(ad.outputs[0],a.inputs[0]);ma.cycles.emission_sampling='NONE';ma.use_backface_culling=False;ATM.data.materials.append(ma);ATM.visible_shadow=False;ATM.visible_diffuse=False
SOL=lum('SUN',tuple(G+Vector((0,0,500))),(1,.95,.88),0,.009)
# capsule Mercury : cone ondule, col, antenne, bouclier
bar=metal('bardage',(.075,.08,.085),ech=2,rmin=.38,rmax=.62);n=bar.node_tree.nodes;l=bar.node_tree.links;tc=n.new('ShaderNodeTexCoord');sx=n.new('ShaderNodeSeparateXYZ');l.new(tc.outputs['Object'],sx.inputs[0]);wv=n.new('ShaderNodeMath');wv.operation='SINE';w0=n.new('ShaderNodeMath');w0.operation='MULTIPLY';w0.inputs[1].default_value=150;l.new(sx.outputs[2],w0.inputs[0]);l.new(w0.outputs[0],wv.inputs[0]);bu=n.new('ShaderNodeBump');bu.inputs['Distance'].default_value=.012;l.new(wv.outputs[0],bu.inputs['Height']);l.new(bu.outputs[0],n['Principled BSDF'].inputs['Normal'])
CV=bpy.data.objects.new('capsule',None);C.objects.link(CV);CAP=[]
def piece(me):o=objet(me,0,0,0);o.parent=CV;CAP.append(o);return o
piece(tour('cone',[(.93,-1.0),(.945,-.97),(.93,-.93),(.42,.62),(.40,.66)],bar,96));piece(tour('col',[(.40,.66),(.405,.70),(.405,1.18),(.38,1.22),(.30,1.24),(.29,1.62),(.25,1.66),(.10,1.68),(0,1.68)],bar,96));piece(tour('bouclier',[(.93,-1.0),(.90,-1.03),(.6,-1.13),(.3,-1.18),(0,-1.19)],peint('ablatif',(.16,.11,.07),.8),96));piece(tour('retro',[(.30,-1.12),(.34,-1.2),(.34,-1.42),(.28,-1.46),(0,-1.46)],TOLE,64))
for k in range(3):a=k*2*math.pi/3;o=piece(tour('tuy',[(.05,0),(.09,-.10),(.10,-.16),(.085,-.16),(.04,0)],CHROME,32));o.location=(.17*math.cos(a),.17*math.sin(a),-1.44)
def texte_cone(s,z,a0,taille,m):
    # lettres posees sur le cone (demi-angle ~18 deg)
    for i,c_ in enumerate(s):
        c=bpy.data.curves.new('t','FONT');c.body=c_;c.size=taille;c.extrude=.001;c.align_x='CENTER';o=bpy.data.objects.new('t',c);c.materials.append(m);C.objects.link(o);r_=.93-(z+.93)*(.51/1.55);a=a0+(i-(len(s)-1)/2)*taille*.72/r_;no=Vector((math.cos(a)*.95,math.sin(a)*.95,.313));ex=Vector((-math.sin(a),math.cos(a),0));ey=no.cross(ex);o.matrix_world=Matrix.Translation(Vector((r_*math.cos(a),r_*math.sin(a),z))+no*.006)@Matrix((ex,ey,no)).transposed().to_4x4();o.parent=CV;CAP.append(o)
texte_cone('UNITED',-.18,0,.20,BLANC);texte_cone('STATES',-.42,0,.20,BLANC);texte_cone('Friendship 7',-.72,.0,.15,BLANC)
fen=boite(.16,.02,.30,0,0,0,NOIR);fen.parent=CV;fen.matrix_parent_inverse=Matrix();fen.location=(.57*math.cos(1.25),.57*math.sin(1.25),.14);fen.rotation_euler=(-.31,0,1.25-P);fen.rotation_euler=(Matrix.Rotation(1.25+P,3,'Z')@Matrix.Rotation(.31,3,'X')).to_euler();CAP.append(fen)
CALC_C=Vector((XH+.62,YH+.06,ZB+.196));cache=boite(.13,.004,.03,0,0,0,NOIR);cache.matrix_world=Matrix.Translation((XT+.1,YT+.5,ZT))@Matrix.Rotation(.18,4,'Z')@Matrix.Scale(1.25,4)@Matrix.Translation((.20,-.2105,.418))
# trajectoire lumineuse
mo,EO=emis('orbite',(1,.72,.36),0);cuo=bpy.data.curves.new('orb','CURVE');cuo.dimensions='3D';cuo.bevel_depth=.16;cuo.bevel_factor_mapping_end='SPLINE';spl=cuo.splines.new('POLY');NP=1080;spl.points.add(NP)
def orb(a,R_=RT*1.09):  # 3 tours : le plan parait glisser vers l'ouest (la Terre tourne dessous)
    i_=math.radians(32.5);om=-a/(2*math.pi)*math.radians(22.5);x,y,z=math.cos(a),math.sin(a)*math.cos(i_),math.sin(a)*math.sin(i_);return Vector((x*math.cos(om)-y*math.sin(om),x*math.sin(om)+y*math.cos(om),z))*R_
for i in range(NP+1):spl.points[i].co=(*(G+orb(i/NP*6*math.pi)),1)
cuo.materials.append(mo);ORB=bpy.data.objects.new('orb',cuo);C.objects.link(ORB)
mp_,EPT=emis('point',(1,.86,.6),0);bpy.ops.mesh.primitive_uv_sphere_add(segments=24,ring_count=12,radius=.8);PTO=bpy.context.object;PTO.data.materials.append(mp_)
# --- la Lune
L0=Vector((0,-9000,0));bpy.ops.mesh.primitive_uv_sphere_add(segments=512,ring_count=256,radius=50,location=L0);LUN=bpy.context.object
for q in LUN.data.polygons:q.use_smooth=True
ml=bpy.data.materials.new('lune');ml.use_nodes=True;n=ml.node_tree.nodes;l=ml.node_tree.links;b=n['Principled BSDF'];t=n.new('ShaderNodeTexImage');t.image=img(os.path.abspath('terre/lune.jpg'));t.interpolation='Cubic';hs=n.new('ShaderNodeHueSaturation');hs.inputs['Value'].default_value=1.15;hs.inputs['Saturation'].default_value=.6;l.new(t.outputs[0],hs.inputs['Color']);l.new(hs.outputs[0],b.inputs['Base Color']);b.inputs['Roughness'].default_value=1;b.inputs['Specular IOR Level'].default_value=0;bu=n.new('ShaderNodeBump');bu.inputs['Distance'].default_value=.8;bu.inputs['Strength'].default_value=.35;l.new(t.outputs[0],bu.inputs['Height']);l.new(bu.outputs[0],b.inputs['Normal']);LUN.data.materials.append(ml)
T2=TER.copy();T2.location=L0+Vector((-250,900,150));T2.scale=(.42,)*3;C.objects.link(T2);A2=ATM.copy();A2.location=T2.location;A2.scale=(.42,)*3;C.objects.link(A2)
cul=bpy.data.curves.new('tl','CURVE');cul.dimensions='3D';cul.bevel_depth=.10;s3=cul.splines.new('POLY');s3.points.add(300)
Cr=L0+Vector((-40,-185,17))
def sph(p):d=p-Cr;return math.atan2(d.x,d.y),math.atan2(d.z,math.hypot(d.x,d.y)),d.length
def orl(an):return L0+Vector((math.cos(an)*58,-math.sin(an)*54,-math.sin(an)*13))
qa,qd=sph(T2.location),sph(orl(math.pi))
for i in range(301):  # vu de la camera : descend de la Terre, puis passe devant la Lune et la contourne
    u=i/300;f_=.42
    if u<f_:w_=u/f_;c0=(qd[0]-.012,(qa[1]*.45+qd[1]*.55));az,el=[(1-w_)**2*qa[k]+2*(1-w_)*w_*c0[k]+w_*w_*qd[k] for k in(0,1)];di=math.exp((1-w_)*math.log(qa[2])+w_*math.log(qd[2]));p_=Cr+Vector((math.sin(az)*math.cos(el),math.cos(az)*math.cos(el),math.sin(el)))*di
    else:p_=orl(math.pi-5.2*(u-f_)/(1-f_))
    s3.points[i].co=(*p_,1);s3.points[i].radius=1.15*(p_-Cr).length/190
PQ=[s3.points[i].co.xyz.copy() for i in range(301)]
for i in range(30,290):
    ws=[(j,math.exp(-((j-i)/13)**2/2)) for j in range(max(0,i-30),min(300,i+30)+1)];s3.points[i].co=(*(sum((PQ[j]*w_ for j,w_ in ws),Vector())/sum(w_ for _,w_ in ws)),1)
ml2,EL2=emis('trajet',(1,.72,.36),0);cul.materials.append(ml2);TLU=bpy.data.objects.new('tl',cul);C.objects.link(TLU);TLU.visible_shadow=TLU.visible_diffuse=ORB.visible_diffuse=PTO.visible_diffuse=False;ORB.visible_shadow=False
# --- portrait encadre, pose sur le bureau
fonce('hanging_picture_frame_01',.5,.5);PF=Vector((XH+.18,YH+.18,ZB+.285));Mf=Matrix.Translation(PF)@Matrix.Rotation(-.12,4,'Z')@Matrix.Rotation(-.16,4,'X')
bpy.context.view_layer.update();CAD_=pose('hanging_picture_frame_01',0,0,0,0,.66)
for o in CAD_:o.matrix_world=Mf@o.matrix_world
mpt=peint('photo',(1,1,1),.35);n=mpt.node_tree.nodes;t=n.new('ShaderNodeTexImage');t.image=img(os.path.abspath('portrait.jpg'));mpt.node_tree.links.new(t.outputs[0],n['Principled BSDF'].inputs['Base Color']);pw,ph=.345,.50;PHO=quad('photo',[(-pw/2,-.021,-ph/2),(pw/2,-.021,-ph/2),(pw/2,-.021,ph/2),(-pw/2,-.021,ph/2)],mpt,UV);PHO.matrix_world=Mf;CLE=lum('SPOT',(XH-.5,YH-.55,1.75),(1,.80,.56),0,.12,tuple(PF),False,.8)
# ecran de tele
Mt=Matrix.Translation((XT+.1,YT+.5,ZT))@Matrix.Rotation(.18,4,'Z')@Matrix.Scale(1.25,4);x0,x1_,z0,z1=-.272,.128,.070,.405;NQ=16;v=[];f=[];uv=[]
for j in range(NQ+1):
    for i in range(NQ+1):a,b_=i/NQ,j/NQ;v.append((x0+(x1_-x0)*a,-.200-.010*(1-(2*a-1)**2)*(1-(2*b_-1)**2),z0+(z1-z0)*b_));uv.append((a,b_))
for j in range(NQ):
    for i in range(NQ):q=j*(NQ+1)+i;f.append((q,q+1,q+NQ+2,q+NQ+1))
me=bpy.data.meshes.new('ecran');me.from_pydata(v,[],f);u_=me.uv_layers.new()
for li in me.loops:u_.data[li.index].uv=uv[li.vertex_index]
for q in me.polygons:q.use_smooth=True
me.materials.append(em);ECR=bpy.data.objects.new('ecran',me);ECR.matrix_world=Mt;C.objects.link(ECR);TVL=lum('AREA',tuple(Mt@Vector((-.08,-.26,.22))),(.60,.78,1),0,.4,tuple(Mt@Vector((-.08,-2,.1))),False)
cam=bpy.data.objects.new('cam',bpy.data.cameras.new('cam'));C.objects.link(cam);S.camera=cam;cam.data.sensor_width=36;cam.data.dof.use_dof=True;cam.data.clip_start=.02;cam.data.clip_end=5000
def vue(p,c,f,fs=0,net=None,roul=0):
    p,c=Vector(p),Vector(c);cam.location=p;q=(c-p).to_track_quat('-Z','Y');cam.rotation_mode='QUATERNION';cam.rotation_quaternion=q@Quaternion((0,0,1),roul);cam.data.lens=f;cam.data.dof.use_dof=bool(fs);cam.data.dof.aperture_fstop=fs or 5;cam.data.dof.focus_distance=(Vector(net)-p).length if net else (c-p).length
def ciel(e,rz=0,rx=0):bg.inputs[1].default_value=e;mpc.inputs['Rotation'].default_value=(Matrix.Rotation(rz,3,'Z')@Matrix.Rotation(rx,3,'X')).to_euler()
LCAD=lum('AREA',tuple(CALC_C+Vector((-.22,-.32,.30))),(1,.78,.5),0,.16,tuple(CALC_C),True);LCA2=lum('AREA',tuple(CALC_C+Vector((.4,-.2,.12))),(.5,.7,1),0,.2,tuple(CALC_C),True)
LUX=[o for o in C.objects if o.type=='LIGHT']
def zero():
    for x in LUX:x.data.energy=0
    EO.default_value=EPT.default_value=EL2.default_value=0;ETV.default_value=0;TPS.default_value=1.1;ciel(.35)
def salle(t,k=1,nuit=1,lampes=1):
    for L_,i in LAMP:L_.data.energy=42*k*lampes
    for x in NUIT:x.data.energy=150*nuit
    CRAI.data.energy=62*k;DOUX.data.energy=10*nuit;ciel(.8,3.75,.4)
def p1(t,D):  # le tableau, puis toute la salle
    salle(t);TPS.default_value=-.02+1.15*ease_l(t/6.8);u=ease(t/D*.97+.015);e=u**1.25;vue(mix(tuple(pt(.30,.36)+Vector((.0,-.62,0))),(.12,-3.9,1.62),e),mix(tuple(pt(.30,.36)),(.05,3,1.36),e),mix((30,0),(27,0),u)[0],4.5,tuple(mix(tuple(pt(.30,.36)),(.3,1.6,1.5),e)))
    for L_,i in LAMP:L_.data.energy=42*ease((t-1.2-(i//2)*.45)/.5)
def ease_l(a):return min(1,max(0,a))
def p2(t,D):  # le rapport
    salle(t);u=ease(t/D*.95+.02);vue(mix((XH-.36,YH-.62,ZB+.40),(XH+.12,YH-.52,ZB+.36),u),mix((XH-.19,YH-.13,ZB),(XH+.13,YH-.09,ZB),u),44,3.2)
def cadrans(t):
    cib=[4,7,0,2,5,9,6,1,3,8,2,2,8,0,7,5,3,1,6,4]
    for i,o in enumerate(CAD):
        stop=2.2+i*.22;v_=1-ease((t-stop+1.4)/1.4);a=(cib[i]+10*(1.6+.17*(i%5))*(max(0,(stop-t))*v_ if t<stop else 0)*.35)*2*math.pi/10;o.rotation_mode='QUATERNION';o.rotation_quaternion=CADQ[i]@Quaternion((0,0,1),-a+CADA)
bpy.context.view_layer.update();CADQ=[o.matrix_world.to_quaternion() for o in CAD];CADP=[o.matrix_world.translation.copy() for o in CAD];CADA=float(os.environ.get('CADA','1.45'))
Rc=Matrix.Rotation(-.22,3,'Z')
def p3(t,D):  # les cadrans
    salle(t);LCAD.data.energy=2.6;LCA2.data.energy=.8;cadrans(t);u=ease(t/D*.95+.02);a,b_=CADP[3],CADP[13];c=a.lerp(b_,u);vue(tuple(c+Rc@Vector((mix((-.06,0),(.05,0),u)[0],-.165,.055))),tuple(c+Vector((0,0,-.012))),50,4,tuple(c))
def p4(t,D):  # le lancement a la television
    salle(t,.4,1.3,.35);CRAI.data.energy=3;f_=1+.10*math.sin(t*31)*math.sin(t*17)+.05*math.sin(t*53);ETV.default_value=3.2*f_*ease((t+.2)/.5);TVL.data.energy=26*f_;NTV.default_value=t*40;m=ease((t-1.6)/max(1,D-1.0));tr_=.004*math.sin(t*47)+.003*math.sin(t*71)
    s_=.62;MT.inputs['Scale'].default_value=(s_*.93,s_*.62,1);MT.inputs['Location'].default_value=(.20+tr_,.30-.27*m+tr_*.6,0);u=ease(t/D*.95+.02);c=Mt@Vector((-.07,-.2,.22));vue(mix((XT+.72,YT-1.10,1.20),(XT+.38,YT-.45,1.07),u),mix(tuple(c+Vector((.20,0,-.02))),tuple(c),u),34,2.8,tuple(c))
def p5(t,D):  # l'orbite
    ciel(.30,2.6,.5);a=(.40+.17*t/D)*math.pi;h0=orb(.485*math.pi).normalized();t0_=(orb(.49*math.pi)-orb(.48*math.pi)).normalized();SOLd=(h0*.42-t0_*.62+t0_.cross(h0)*.66).normalized();SOL.rotation_mode='QUATERNION';SOL.rotation_quaternion=(-SOLd).to_track_quat('-Z','Y');SOL.data.energy=6;SOLV.default_value=SOLd;TER.rotation_euler[2]=math.radians(150+t*.5)
    pc=G+orb(a,RT*1.07);tg=(orb(a+.01)-orb(a)).normalized();hh=(pc-G).normalized();lat=tg.cross(hh).normalized();CV.location=pc;CV.scale=(.30,)*3;CV.rotation_mode='QUATERNION';CV.rotation_quaternion=(-tg).to_track_quat('Z','X')@Quaternion((0,0,1),float(__import__('os').environ.get('RC','3.65'))+.25*t/D)
    u=ease(t/D*.95+.02);vue(tuple(pc+lat*mix((1.55,0),(2.5,0),u)[0]-tg*mix((-.35,0),(1.4,0),u)[0]+hh*mix((.38,0),(.85,0),u)[0]),tuple(pc+tg*mix((.5,0),(.9,0),u)[0]-hh*mix((.10,0),(.35,0),u)[0]),27,0);cam.rotation_quaternion=(Vector(pc+tg*.6-hh*.25)-cam.location).to_track_quat('-Z','Y');z_=-(Vector(pc+tg*.6-hh*.25)-cam.location).normalized();y_=(hh-z_*hh.dot(z_)).normalized();cam.rotation_quaternion=Matrix((y_.cross(z_),y_,z_)).transposed().to_quaternion()
def p6(t,D):  # les trois tours
    ciel(.30,2.6,.5);SOLd=Vector((.62,-.70,.25)).normalized();SOL.rotation_mode='QUATERNION';SOL.rotation_quaternion=(-SOLd).to_track_quat('-Z','Y');SOL.data.energy=5.;SOLV.default_value=SOLd;TER.rotation_euler[2]=math.radians(-62+t*1.6);k=ease_l((t-.2)/(D-2.2));k=k*k*(3-2*k)*.6+k*.4;cuo.bevel_factor_end=max(.0005,k);EO.default_value=5;EPT.default_value=22;PTO.location=G+orb(k*6*math.pi);u=ease(t/D*.95+.02);vue(tuple(G+Vector(mix((70,-300,75),(-60,-345,95),u))),tuple(G+Vector(mix((70,17,-4),(72,-12,-4),u))),mix((29,0),(29.6,0),u)[0])
def p7(t,D):  # vers la Lune
    ciel(.32,.9,.8);SOLd=Vector((.88,-.40,.18)).normalized();SOL.rotation_mode='QUATERNION';SOL.rotation_quaternion=(-SOLd).to_track_quat('-Z','Y');SOL.data.energy=4.6;SOLV.default_value=SOLd;LUN.rotation_euler=(.1,0,-.85+t*.012);T2.rotation_euler[2]=1.2+t*.02;k=ease(t/(D-1.6));cul.bevel_factor_end=max(.0005,k);EL2.default_value=5;u=ease(t/D*.95+.02);vue(tuple(L0+Vector(mix((-58,-205,20),(-22,-165,15),u))),tuple(L0+Vector(mix((-14,0,10),(-6,0,6),u))),34)
def p8(t,D):  # le portrait
    salle(t,.6,1.1,.7);TPS.default_value=.5;CLE.data.energy=46*ease((t-.2)/1.6);u=ease(t/D*.95+.02);vue(mix((XH-.72,YH-1.02,ZB+.47),(XH-.60,YH-.86,ZB+.44),u),mix((XH-.21,YH+.2,ZB+.26),(XH-.17,YH+.2,ZB+.265),u),42,3.2,tuple(PF))
def p9(t,D):  # les rangees de bureaux des calculatrices
    salle(t,1,1.5);u=ease(t/D*.95+.02);vue(mix((-.30,-6.1,1.30),(-.05,-4.3,1.36),u),mix((2.2,-2.6,.70),(1.9,-.6,.74),u),30,3.2,mix((1.4,-4.5,.95),(1.4,-2.6,.95),u))
PL={'9':(p9,12),'1':(p1,12),'2':(p2,10),'3':(p3,11),'4':(p4,8.5),'5':(p5,10),'6':(p6,10),'7':(p7,9),'8':(p8,13)}
PAS={'9':8,'1':8,'2':6,'3':3,'4':3,'5':5,'6':4,'7':5,'8':8}
S.render.image_settings.file_format='PNG';S.render.image_settings.color_mode='RGB';S.render.image_settings.color_depth='16'
def config(w,h,spp):
    S.render.engine='CYCLES';c=S.cycles;c.device='CPU';c.samples=spp;c.use_adaptive_sampling=True;c.adaptive_threshold=.05;c.use_denoising=True;c.denoiser='OPENIMAGEDENOISE';c.max_bounces=6;c.diffuse_bounces=3;c.glossy_bounces=3;c.transmission_bounces=5;c.transparent_max_bounces=16;c.min_transparent_bounces=16;c.caustics_reflective=c.caustics_refractive=False;c.sample_clamp_indirect=4;c.use_light_tree=True;S.render.use_persistent_data=True
    S.render.resolution_x=w;S.render.resolution_y=h;S.render.resolution_percentage=100;S.view_settings.view_transform='AgX';S.view_settings.look='AgX - Medium High Contrast'
ESP=[TER,ATM,CV,ORB,PTO]+CAP;LUS=[LUN,T2,A2,TLU];TOUS=[o for o in C.objects if o.type!='CAMERA'];PORT=CAD_+[PHO]
PAP=[o for o in C.objects if o.name.startswith('binder')]
def cacher(p,D,f):
    for o in TOUS:
        e=o in ESP;l_=o in LUS
        if o==SOL:v_=p in'567'
        elif e:v_=(p=='5' and o not in(ORB,PTO)) or (p=='6' and o in(TER,ATM,ORB,PTO))
        elif l_:v_=p=='7'
        elif o in PORT:v_=p=='8'
        else:v_=p not in'567'
        o.hide_render=not v_
