exec(open('outils.py').read());exec(open('mecano.py').read())
from mathutils import Quaternion
CHROME=metal('chrome',(.62,.63,.65),ech=2,rmin=.12,rmax=.35);TOLE=metal('tole',(.20,.23,.21),ech=2,rmin=.35,rmax=.6)
def peint(nom,c,r=.45,sp=.5):
    m=bpy.data.materials.new(nom);m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(*c,1);b.inputs['Roughness'].default_value=r;return m
POLI=peint('poli',(.58,.58,.60),.24);POLI.node_tree.nodes['Principled BSDF'].inputs['Metallic'].default_value=1
VERTG=peint('vertgris',(.10,.125,.105),.42);NOIR=peint('noir',(.012,.012,.013),.35);IVOIRE=peint('ivoire',(.62,.58,.46),.35);ROUGE=peint('rouge',(.35,.03,.02),.4);BLANC=peint('blanc',(.85,.84,.78),.5)
def lum(t,p,c,e,s,vers=None,vis=True,cone=1.,sy=None):
    d=bpy.data.lights.new('l',t);d.color=c;d.energy=e
    if t=='AREA':
        d.size=s
        if sy:d.shape='RECTANGLE';d.size_y=sy
    elif t=='SUN':d.angle=s
    else:d.shadow_soft_size=s
    if t=='SPOT':d.spot_size=cone;d.spot_blend=.7
    o=bpy.data.objects.new('l',d);o.location=p
    if vers:o.rotation_euler=(Vector(vers)-Vector(p)).to_track_quat('-Z','Y').to_euler()
    C.objects.link(o);o.visible_camera=False;o.visible_glossy=vis;return o
def emis(nom,col,f=1):
    m=bpy.data.materials.new(nom);m.use_nodes=True;n=m.node_tree.nodes;n.clear();a=n.new('ShaderNodeOutputMaterial');e=n.new('ShaderNodeEmission');e.inputs[0].default_value=(*col,1);e.inputs[1].default_value=f;m.node_tree.links.new(e.outputs[0],a.inputs[0]);m.cycles.emission_sampling='NONE';return m,e.inputs[1]
UV=[(0,0),(1,0),(1,1),(0,1)]
def fonce(k,v,sat=.8):
    modele(k)
    for m in bpy.data.materials:
        if m.name.startswith(k) and m.use_nodes and not m.get('fonce'):
            b=m.node_tree.nodes.get('Principled BSDF')
            if not b or not b.inputs['Base Color'].links:continue
            li=b.inputs['Base Color'].links[0];h=m.node_tree.nodes.new('ShaderNodeHueSaturation');h.inputs['Value'].default_value=v;h.inputs['Saturation'].default_value=sat;m.node_tree.links.new(li.from_socket,h.inputs['Color']);m.node_tree.links.new(h.outputs[0],b.inputs['Base Color']);m['fonce']=1
w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;n=w.node_tree.nodes;l=w.node_tree.links;bg=n['Background'];tc=n.new('ShaderNodeTexCoord');mpc=n.new('ShaderNodeMapping');en=n.new('ShaderNodeTexEnvironment');en.image=img(os.path.abspath('../leavitt/ciel/rogland_clear_night.jpg'));cu=n.new('ShaderNodeRGBCurve');l.new(tc.outputs[0],mpc.inputs[0]);l.new(mpc.outputs[0],en.inputs[0]);l.new(en.outputs[0],cu.inputs[1]);l.new(cu.outputs[0],bg.inputs[0])
c_=cu.mapping.curves[3];c_.points.new(.14,.004);c_.points.new(.40,.14);cu.mapping.update();w.cycles.sampling_method='MANUAL';w.cycles.sample_map_resolution=512
# --- la salle de Langley
XR,YR,YF,HP=3.7,3.0,-8.0,3.1
mur=pbr('painted_plaster_wall',.45,.62,1);sol=pbr('concrete_floor_painted',.5,.42,.75);bois=pbr('plywood',.8,.34,.7)
quad('sol',[(-XR,YF,0),(XR,YF,0),(XR,YR,0),(-XR,YR,0)],sol,[(0,0),(7.4,0),(7.4,11),(0,11)]);quad('plaf',[(-XR,YF,HP),(XR,YF,HP),(XR,YR,HP),(-XR,YR,HP)],mur,[(0,0),(7,0),(7,11),(0,11)])
quad('fond',[(-XR,YR,0),(XR,YR,0),(XR,YR,HP),(-XR,YR,HP)],mur,[(0,0),(7.4,0),(7.4,3.1),(0,3.1)]);quad('gauche',[(-XR,YF,0),(-XR,YR,0),(-XR,YR,HP),(-XR,YF,HP)],mur,[(0,0),(11,0),(11,3.1),(0,3.1)]);quad('dos',[(-XR,YF,0),(XR,YF,0),(XR,YF,HP),(-XR,YF,HP)],mur,[(0,0),(7,0),(7,3),(0,3)])
FEN=[(1.0,2.4),(-1.4,.0),(-3.8,-2.4),(-6.2,-4.8)];Zb,Zh=1.0,2.6;ys=[YR]
def pan(y0,y1,z0,z1):quad('droite',[(XR,y0,z0),(XR,y1,z0),(XR,y1,z1),(XR,y0,z1)],mur,[(y0,z0),(y1,z0),(y1,z1),(y0,z1)])
pan(YF,YR,0,Zb);pan(YF,YR,Zh,HP);q=YR
for a,b in FEN:
    pan(b,q,Zb,Zh);q=a
    for y in(a,b,(a+b)/2):boite(.10,.05,Zh-Zb,XR+.02,y,(Zb+Zh)/2,TOLE)
    for z in(Zb,Zh):boite(.16,b-a+.1,.05,XR,(a+b)/2,z,TOLE)
    for k in range(26):o=boite(.045,b-a-.06,.0016,XR-.03,(a+b)/2,Zb+.06+k*(Zh-Zb-.1)/25,IVOIRE);o.rotation_euler=(0,.55,0)
pan(YF,q,Zb,Zh)
boite(.03,YR-YF,.10,-XR+.02,(YR+YF)/2,.05,bois);boite(2*XR,.03,.10,0,YR-.02,.05,bois)
# --- le grand tableau noir
TW,TH,TZ=3.9,1.95,1.72
tm=bpy.data.materials.new('tableau');tm.use_nodes=True;n=tm.node_tree.nodes;l=tm.node_tree.links;b=n['Principled BSDF'];tx=n.new('ShaderNodeTexImage');tx.image=img(os.path.abspath('craie.png'),1);sp=n.new('ShaderNodeSeparateColor');l.new(tx.outputs[0],sp.inputs[0])
# cv2 ecrit B,G,R : R=trait, G=instant, B=poussiere
mr=n.new('ShaderNodeMapRange');mr.inputs[1].default_value=0;mr.inputs[2].default_value=.02;su=n.new('ShaderNodeMath');su.operation='SUBTRACT';l.new(sp.outputs[1],su.inputs[1]);TPS=su.inputs[0];l.new(su.outputs[0],mr.inputs[0]);mu=n.new('ShaderNodeMath');mu.operation='MULTIPLY';l.new(mr.outputs[0],mu.inputs[0]);l.new(sp.outputs[0],mu.inputs[1])
m2=n.new('ShaderNodeMath');m2.operation='MULTIPLY_ADD';m2.inputs[1].default_value=.16;l.new(sp.outputs[2],m2.inputs[0]);l.new(mu.outputs[0],m2.inputs[2]);mi=n.new('ShaderNodeMix');mi.data_type='RGBA';mi.inputs[6].default_value=(.008,.012,.011,1);mi.inputs[7].default_value=(.86,.86,.82,1);l.new(m2.outputs[0],mi.inputs[0]);l.new(mi.outputs[2],b.inputs['Base Color']);b.inputs['Roughness'].default_value=.75
quad('tableau',[(-TW/2,YR-.045,TZ-TH/2),(TW/2,YR-.045,TZ-TH/2),(TW/2,YR-.045,TZ+TH/2),(-TW/2,YR-.045,TZ+TH/2)],tm,UV)
for sx,sz,x,z in[(TW+.14,.07,0,TZ+TH/2+.035),(TW+.14,.07,0,TZ-TH/2-.035),(.07,TH,-TW/2-.035,TZ),(.07,TH,TW/2+.035,TZ)]:boite(sx,.05,sz,x,YR-.035,z,bois)
boite(TW,.10,.018,0,YR-.09,TZ-TH/2-.06,bois)
craie=tour('craie',[(0,0),(.005,0),(.005,.07),(0,.07)],BLANC,12)
for x,r_ in((-.6,.3),(-.52,-.4),(.9,.1)):o=objet(craie,x,YR-.10,TZ-TH/2-.045);o.rotation_euler=(P,0,P/2+r_)
o=boite(.13,.045,.035,.2,YR-.09,TZ-TH/2-.03,bois)
def pt(u,v):return Vector((-TW/2+u*TW,YR-.045,TZ+TH/2-v*TH))
# --- machine a calculer mecanique
def boule(n_,sx,sy,sz,x,y,z,m,bev=.012,rx=0):
    o=boite(sx,sy,sz,x,y,z,m);o.modifiers['b'].width=bev;o.modifiers['b'].segments=6;lisse(o.data,3);o.modifiers['b'].harden_normals=True;o.rotation_euler[0]=rx;return o
CAD=[]
tch=tour('touche',[(0,0),(.0052,0),(.0052,.004),(.0062,.006),(.0058,.0085),(.0035,.0082),(0,.0078)],IVOIRE,20);tcn=tch.copy();tcn.materials.clear();tcn.materials.append(NOIR);tcr=tch.copy();tcr.materials.clear();tcr.materials.append(ROUGE)
POL=bpy.data.fonts.load(os.path.abspath('../film/fonts/cg.ttf'))
def tambour(r=.0105,h=.0098):
    t=objet(tour('cyl',[(0,0),(r-.0004,0),(r,.0004),(r,h-.0004),(r-.0004,h),(0,h)],NOIR,60),0,0,0);ob=[t]
    for i in range(10):
        c=bpy.data.curves.new('ch','FONT');c.body=str(i);c.font=POL;c.size=.0098;c.extrude=.00004;c.offset=.0002;c.align_x='CENTER';c.align_y='CENTER';o=bpy.data.objects.new('ch',c);C.objects.link(o);a=i*2*math.pi/10
        # axe du tambour = z local ; chiffre dresse : sa largeur suit z
        ex=Vector((0,0,1));no=Vector((math.cos(a),math.sin(a),0));ey=no.cross(ex);o.matrix_world=Matrix.Translation(no*(r+.00003)+ex*h/2)@Matrix((ex,ey,no)).transposed().to_4x4()
        bpy.context.view_layer.update();me=bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get()));me.materials.clear();me.materials.append(BLANC);w_=o.matrix_world.copy();bpy.data.objects.remove(o);q=bpy.data.objects.new('ch',me);C.objects.link(q);q.matrix_world=w_;ob.append(q)
    bpy.ops.object.select_all(action='DESELECT')
    for q in ob:q.select_set(True)
    bpy.context.view_layer.objects.active=t;bpy.ops.object.join();me=t.data;bpy.data.objects.remove(t);return me
TAMB=tambour()
def calculatrice(x,y,z,r=0,roues=False):
    av=set(C.objects)
    boule('c',.34,.30,.075,0,.02,.040,VERTG,.02);boule('c',.33,.21,.05,0,-.03,.088,VERTG,.018,.20);boule('c',.34,.09,.10,0,.125,.12,VERTG,.02)
    for i in range(10):
        for j in range(9):
            yy=-.115+j*.0165;m_=tcn if (i//3)%2 else tch;o=objet(m_,-.128+i*.0165,yy,.1045+(yy+.03)*.2);o.rotation_euler[0]=.2
    for i in range(3):
        for j in range(4):o=objet(tch if j else tcr,.062+i*.021,-.10+j*.026,.1045+(-.07+j*.026)*.2);o.scale=(1.35,)*3;o.rotation_euler[0]=.2
    # chariot : deux rangees de cadrans
    boule('ch',.44,.075,.062,0,.135,.196,TOLE,.012);k_=tour('mol',[(0,0),(.012,0),(.014,.003),(.014,.016),(.012,.019),(0,.019)],NOIR,24)
    for s in(-1,1):o=objet(k_,s*.222,.135,.196);o.rotation_euler=(0,s*P,0)
    boite(.40,.004,.026,0,.0955,.196,NOIR)
    if roues:
        for i in range(20):
            o=objet(TAMB,-.19+i*.0190,.0985,.196);o.rotation_euler=(0,P,0);CAD.append(o)
        for i in range(21):boite(.0088,.006,.024,-.1945+i*.0190,.0925,.196,POLI)
        for s in(-1,1):boite(.40,.007,.005,0,.0925,.196+s*.0128,POLI)
    else:boite(.38,.003,.014,0,.0935,.196,BLANC)
    T_=Matrix.Translation((x,y,z))@Matrix.Rotation(r,4,'Z');bpy.context.view_layer.update();n_=[o for o in C.objects if o not in av]
    for o in n_:o.matrix_world=T_@o.matrix_world
    return n_
# --- les bureaux
for k,v_ in(('metal_office_desk',.6),('dining_chair_02',.4),('desk_lamp_arm_01',.25)):fonce(k,v_,.5 if k!='desk_lamp_arm_01' else .15)
ZB=.79;LAMP=[];XB,YB=1.55,1.05
FE={k:peint(k,(1,1,1),.8) for k in('p1','p2','p6','p12','p20','p28','p30')}
for k,m in FE.items():
    n=m.node_tree.nodes;t=n.new('ShaderNodeTexImage');t.image=img(os.path.abspath(f'feuille-{k}.jpg'));m.node_tree.links.new(t.outputs[0],n['Principled BSDF'].inputs['Base Color'])
def feuille(k,x,y,z,r=0,L_=.279,coin=.004,g=0):
    w_=L_*.785;nx,ny=10,13;v=[];f=[];uv=[]
    for j in range(ny+1):
        for i in range(nx+1):a,b=i/nx,j/ny;v.append(((a-.5)*w_,(b-.5)*L_,coin*(a**4*(1-b)**3*3+.35*(1-a)**5*b**3)+.0012*math.sin(a*5+g)*math.sin(b*4+g)+.0012));uv.append((a,b))
    for j in range(ny):
        for i in range(nx):q=j*(nx+1)+i;f.append((q,q+1,q+nx+2,q+nx+1))
    me=bpy.data.meshes.new('feuille');me.from_pydata(v,[],f);u=me.uv_layers.new()
    for li in me.loops:u.data[li.index].uv=uv[li.vertex_index]
    me.materials.append(FE[k])
    for q in me.polygons:q.use_smooth=True
    return objet(me,x,y,z,r)
i_=0
for yb in(YB,-.85,-2.75,-4.65,-6.4):
    for s in(-1,1):
        heros=(yb==YB and s==1);pose('metal_office_desk',s*XB,yb,0,0,1);pose('dining_chair_02',s*XB+R.uniform(-.1,.1),yb-.62,0,math.pi+R.uniform(-.5,.5),1)
        lx,ly=s*XB-.62*1,yb+.22;pose('desk_lamp_arm_01',lx,ly,ZB+.09,-P/2+R.uniform(-.2,.2),.8);L_=lum('SPOT',(lx+.16,ly-.10,ZB+.56),(1,.70,.38),0,.05,(lx+.32,ly-.24,ZB),False,2.2);LAMP.append((L_,i_));i_+=1
        if not heros:
            calculatrice(s*XB+.42,yb+.02,ZB,R.uniform(-.15,.1))
            for q in range(4):feuille(R.choice(['p6','p12','p20','p28']),s*XB+R.uniform(-.35,.05),yb+R.uniform(-.22,.12),ZB+.0006*q,R.uniform(-.5,.5))
XH,YH=XB,YB
CALC=calculatrice(XH+.62,YH+.06,ZB,-.22,True)
feuille('p1',XH-.20,YH-.16,ZB+.004,.10,coin=.012);feuille('p2',XH-.17,YH-.15,ZB+.002,.02);feuille('p28',XH+.10,YH-.10,ZB+.003,-.10,coin=.02,g=1);feuille('p20',XH+.22,YH-.02,ZB+.0015,-.28,g=2);feuille('p6',XH+.02,YH+.16,ZB+.001,.24,g=3);feuille('p30',XH+.28,YH-.20,ZB+.0045,.06,coin=.02,g=4)
pose('round_spectacles',XH+.02,YH-.26,ZB+.022,.6,1);pose('stationery_supplies',XH-.02,YH-.02,ZB+.012,.5,1,garde=['pen_fancy'],centre=True);pose('binder_notebook',XH+.10,YH+.32,ZB,.1,1,garde=['closed'],centre=True)
# --- televiseur, devant le mur gauche
XT,YT=-2.95,1.9;pose('drawer_cabinet',XT,YT+.45,0,0,1) if 0 else None
fonce('Television_01',.8,.6);pose('metal_office_desk',XT+.15,YT+.55,0,0,.9);ZT=.715;TV=pose('Television_01',XT+.1,YT+.5,ZT,.18,1.25)
em=bpy.data.materials.new('tele');em.use_nodes=True;n=em.node_tree.nodes;l=em.node_tree.links;n.clear();a=n.new('ShaderNodeOutputMaterial');e=n.new('ShaderNodeEmission');ti=n.new('ShaderNodeTexImage');ti.image=img(os.path.abspath('nasa/tir.jpg'));ti.extension='EXTEND';tc=n.new('ShaderNodeTexCoord');MT=n.new('ShaderNodeMapping');bw=n.new('ShaderNodeRGBToBW');l.new(tc.outputs['UV'],MT.inputs[0]);l.new(MT.outputs[0],ti.inputs[0]);l.new(ti.outputs[0],bw.inputs[0])
wv=n.new('ShaderNodeTexWave');wv.bands_direction='Y';wv.inputs['Scale'].default_value=38;l.new(tc.outputs['UV'],wv.inputs[0]);mm=n.new('ShaderNodeMapRange');mm.inputs[3].default_value=.55;l.new(wv.outputs['Fac'],mm.inputs[0]);x1=n.new('ShaderNodeMath');x1.operation='POWER';x1.inputs[1].default_value=1.5;l.new(bw.outputs[0],x1.inputs[0]);x2=n.new('ShaderNodeMath');x2.operation='MULTIPLY';l.new(x1.outputs[0],x2.inputs[0]);l.new(mm.outputs[0],x2.inputs[1])
ntv=n.new('ShaderNodeTexNoise');ntv.noise_dimensions='4D';ntv.inputs['Scale'].default_value=260;l.new(tc.outputs['UV'],ntv.inputs['Vector']);NTV=ntv.inputs['W'];x3=n.new('ShaderNodeMath');x3.operation='MULTIPLY_ADD';x3.inputs[1].default_value=.12;l.new(ntv.outputs[0],x3.inputs[0]);l.new(x2.outputs[0],x3.inputs[2]);x4=n.new('ShaderNodeMath');x4.operation='MULTIPLY';l.new(x3.outputs[0],x4.inputs[0]);ETV=x4.inputs[1];e.inputs[0].default_value=(.62,.80,1,1);l.new(x4.outputs[0],e.inputs[1]);l.new(e.outputs[0],a.inputs[0])
# --- lumieres
NUIT=[lum('AREA',(XR+1.0,(a+b)/2+.3,2.9),(.42,.60,1),0,1.6,(0,(a+b)/2-.6,.6),True,sy=1.4) for a,b in FEN];CRAI=lum('AREA',(0,1.3,3.0),(1,.80,.55),0,2.6,(0,YR,1.7),False,sy=.3);DOUX=lum('AREA',(-1,-3,3.0),(.45,.55,.9),0,4,(0,0,.5),False)
