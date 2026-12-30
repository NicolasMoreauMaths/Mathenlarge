exec(open('outils.py').read())
def metal(nom,coul,tex='metal_plate_02',ech=3,rmin=.18,rmax=.42):
    m=bpy.data.materials.new(nom);m.use_nodes=True;n=m.node_tree.nodes;l=m.node_tree.links;b=n['Principled BSDF'];b.inputs['Metallic'].default_value=1;tc=n.new('ShaderNodeTexCoord');mp=n.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=(ech,)*3;l.new(tc.outputs['Object'],mp.inputs[0])
    t=n.new('ShaderNodeTexImage');t.image=img(f'{H}/tex/{tex}_Rough.jpg',1);t.projection='BOX';t.projection_blend=.3;l.new(mp.outputs[0],t.inputs[0]);mr=n.new('ShaderNodeMapRange');mr.inputs[1].default_value=.2;mr.inputs[2].default_value=.8;mr.inputs[3].default_value=rmin;mr.inputs[4].default_value=rmax;l.new(t.outputs[0],mr.inputs[0]);l.new(mr.outputs[0],b.inputs['Roughness'])
    no=n.new('ShaderNodeTexNoise');no.inputs['Scale'].default_value=9;no.inputs['Detail'].default_value=6;l.new(tc.outputs['Object'],no.inputs['Vector']);ra=n.new('ShaderNodeValToRGB');ra.color_ramp.elements[0].position=.3;ra.color_ramp.elements[0].color=(*[c*.55 for c in coul],1);ra.color_ramp.elements[1].position=.6;ra.color_ramp.elements[1].color=(*coul,1);l.new(no.outputs[0],ra.inputs[0]);l.new(ra.outputs[0],b.inputs['Base Color']);return m
LAITON=metal('laiton',(.86,.56,.22));ACIER=metal('acier',(.42,.43,.45),rmin=.22,rmax=.5);FONTE=metal('fonte',(.09,.085,.08),rmin=.35,rmax=.6)
NOIR=bpy.data.materials.new('email');NOIR.use_nodes=True;b=NOIR.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(.012,.01,.01,1);b.inputs['Roughness'].default_value=.35
def tour(n,p,m,seg=48):
    v=[];f=[]
    for r,z in p:
        for i in range(seg):a=i*2*math.pi/seg;v.append((r*math.cos(a),r*math.sin(a),z))
    for j in range(len(p)-1):
        for i in range(seg):k=(i+1)%seg;f.append((j*seg+i,j*seg+k,(j+1)*seg+k,(j+1)*seg+i))
    me=bpy.data.meshes.new(n);me.from_pydata(v,[],f);me.materials.append(m);lisse(me);return me
def lisse(me,a=.6):
    for q in me.polygons:q.use_smooth=True
    me.set_sharp_from_angle(angle=a)
def objet(me,x,y,z,r=0,s=1):
    o=bpy.data.objects.new(me.name,me);o.location=(x,y,z);o.rotation_euler[2]=r;o.scale=(s,)*3;C.objects.link(o);return o
def engrenage(n,nb,r,h,e,m,moyeu=.02,rayons=5):
    # roue dentee a rayons ajouree : contour des dents + jante + rayons
    import bmesh
    bm=bmesh.new();pts=[]
    for i in range(nb):
        for da,rr in((-.30,r-h),(-.14,r),(.14,r),(.30,r-h)):a=(i+da)*2*math.pi/nb;pts.append((rr*math.cos(a),rr*math.sin(a)))
    ri=(r-h)*.80
    def anneau(ext,ri_):
        N=len(ext);V_=[[bm.verts.new((x,y,z)) for x,y in ext] for z in(0,e)];W_=[[bm.verts.new((ri_*math.cos(math.atan2(y,x)),ri_*math.sin(math.atan2(y,x)),z)) for x,y in ext] for z in(0,e)]
        for i in range(N):
            j=(i+1)%N
            for q in((V_[0][i],V_[0][j],V_[1][j],V_[1][i]),(W_[0][j],W_[0][i],W_[1][i],W_[1][j]),(V_[1][i],V_[1][j],W_[1][j],W_[1][i]),(V_[0][j],V_[0][i],W_[0][i],W_[0][j])):bm.faces.new(q)
    anneau(pts,ri);cc=lambda rr,k=48:[(rr*math.cos(2*math.pi*i/k),rr*math.sin(2*math.pi*i/k)) for i in range(k)];anneau(cc(moyeu*2),moyeu*.6)
    for k in range(rayons):
        a=k*2*math.pi/rayons;w=moyeu*.45;c,s_=math.cos(a),math.sin(a);P_=[(moyeu*1.8,-w*1.3),(ri*1.02,-w*.8),(ri*1.02,w*.8),(moyeu*1.8,w*1.3)];Q=[[bm.verts.new((x*c-y*s_,x*s_+y*c,z)) for x,y in P_] for z in(e*.15,e*.85)]
        bm.faces.new(Q[1]);bm.faces.new(Q[0][::-1])
        for i in range(4):bm.faces.new((Q[0][i],Q[0][(i+1)%4],Q[1][(i+1)%4],Q[1][i]))
    me=bpy.data.meshes.new(n);bm.to_mesh(me);bm.free();me.materials.append(m);lisse(me,.4);return me
# --- roue a chiffres : tambour de laiton, chiffres graves emailles, couronne dentee
POL=bpy.data.fonts.load('/tmp/claude-0/s/785320219814/scratchpad/film/fonts/cg.ttf')
def roue_chiffres(r=.130,h=.060):
    pr=[(.02,0),(r-.012,0),(r-.004,.003),(r-.004,.010),(r,.012),(r,h-.012),(r-.004,h-.010),(r-.004,h-.003),(r-.012,h),(r-.03,h),(r-.034,h-.008),(.034,h-.008),(.030,h+.004),(.02,h+.004)]
    t=objet(tour('tambour',pr,LAITON,80),0,0,0);dent=objet(engrenage('couronne',40,r+.022,.013,.012,LAITON,.02,6),0,0,h+.006);ob=[t,dent]
    for i in range(10):
        c=bpy.data.curves.new('ch','FONT');c.body=str(i);c.font=POL;c.size=.046;c.extrude=.0007;c.align_x='CENTER';c.align_y='CENTER';o=bpy.data.objects.new('ch',c);C.objects.link(o)
        o.data.offset=.0009;a=i*2*math.pi/10;o.location=(r*math.cos(a),r*math.sin(a),h/2);o.rotation_euler=Euler((P,0,a+P));bpy.context.view_layer.update();me=bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get()));me.materials.clear();me.materials.append(NOIR);q=bpy.data.objects.new('ch',me);q.matrix_world=o.matrix_world.copy();C.objects.link(q);bpy.data.objects.remove(o);ob.append(q)
        # courber le chiffre sur le tambour : assez petit pour rester plan
    bpy.ops.object.select_all(action='DESELECT')
    for q in ob:q.select_set(True)
    bpy.context.view_layer.objects.active=t;bpy.ops.object.join();me=t.data;me.name='roue';bpy.data.objects.remove(t);return me
ROUE=roue_chiffres()
PIGN=engrenage('pignon',22,.085,.013,.012,ACIER,.02,4);GROS=engrenage('grande',64,.36,.022,.03,LAITON,.05,6)
# --- la machine : MX colonnes de large, MY rangees de profondeur
MX,MY,NZ=9,4,13;PX,PY,PZ=.44,.62,.172;Z0=.42;ORI=Vector((0,20,0));ROUES=[];PIGNONS=[];HAUT=Z0+NZ*PZ
axe=tour('axe',[(.0,0),(.016,0),(.016,HAUT+.25-Z0+.2),(0,HAUT+.25-Z0+.2)],ACIER,20)
for j in range(MY):
    for i in range(MX):
        x=(i-(MX-1)/2)*PX;y=j*PY;objet(axe,ORI.x+x,ORI.y+y,Z0-.2)
        for k in range(NZ):o=objet(ROUE,ORI.x+x,ORI.y+y,Z0+k*PZ,R.randrange(10)*2*math.pi/10);ROUES.append((o,i,j,k,o.rotation_euler[2]))
        if i<MX-1:
            objet(axe,ORI.x+x+PX/2,ORI.y+y+.105,Z0-.2)
            for k in range(NZ):
                if R.random()<.8:o=objet(PIGN,ORI.x+x+PX/2,ORI.y+y+.105,Z0+k*PZ+.066,R.random());PIGNONS.append((o,i,j,k,o.rotation_euler[2]))
LX=MX*PX+.25;LYm=(MY-1)*PY+.6
for z,e in((Z0-.16,.07),(HAUT+.05,.08)):
    for j in range(MY):boite(LX,.09,e,ORI.x,ORI.y+j*PY,z,FONTE)
    for s in(-1,1):boite(.10,LYm,e,ORI.x+s*LX/2,ORI.y+(MY-1)*PY/2,z,FONTE)
    for s in(0,1):boite(LX+.1,.05,e*1.5,ORI.x,ORI.y-.22+s*(LYm+.0),z,LAITON)
pil=tour('pilier',[(0,0),(.085,0),(.085,.05),(.065,.06),(.055,.10),(.045,.13),(.036,.18),(.032,HAUT/2),(.036,HAUT-.18),(.045,HAUT-.12),(.055,HAUT-.09),(.07,HAUT-.05),(.07,HAUT),(0,HAUT)],LAITON,40)
boule=tour('pomme',[(0,0),(.03,0),(.02,.03),(.045,.06),(.055,.09),(.045,.12),(.02,.145),(0,.15)],LAITON,40)
for sx in(-1,-.33,.33,1):
    for sy in(0,1):objet(pil,ORI.x+sx*LX/2,ORI.y-.22+sy*LYm,0);objet(boule,ORI.x+sx*LX/2,ORI.y-.22+sy*LYm,HAUT+.10)
GR=[]
for sx in(-1,1):
    for q,(yy,zz) in enumerate([(.0,.75),(.68,.95),(1.36,.75),(.30,1.42),(.98,1.60)]):
        o=objet(GROS,ORI.x+sx*(LX/2+.12),ORI.y+yy,zz);o.rotation_euler=(0,P,0);GR.append((o,q,sx))
SOLM=pbr('dark_wooden_planks',.5,.45,.55);quad('solm',[(-14,8,0),(14,8,0),(14,34,0),(-14,34,0)],SOLM,[(0,0),(28,0),(28,26),(0,26)])
# --- cartes perforees lacees
CARTON=bpy.data.materials.new('carton');CARTON.use_nodes=True;n=CARTON.node_tree.nodes;l=CARTON.node_tree.links;b=n['Principled BSDF'];no=n.new('ShaderNodeTexNoise');no.inputs['Scale'].default_value=38;no.inputs['Detail'].default_value=9;tc=n.new('ShaderNodeTexCoord');l.new(tc.outputs['Object'],no.inputs['Vector']);ra=n.new('ShaderNodeValToRGB');ra.color_ramp.elements[0].position=.25;ra.color_ramp.elements[0].color=(.30,.18,.085,1);ra.color_ramp.elements[1].position=.72;ra.color_ramp.elements[1].color=(.60,.44,.26,1);l.new(no.outputs[0],ra.inputs[0]);l.new(ra.outputs[0],b.inputs['Base Color']);b.inputs['Roughness'].default_value=.8;b.inputs['Subsurface Weight'].default_value=.05
bu=n.new('ShaderNodeBump');bu.inputs['Distance'].default_value=.0006;l.new(no.outputs[0],bu.inputs['Height']);l.new(bu.outputs[0],b.inputs['Normal'])
FIL=bpy.data.materials.new('fil');FIL.use_nodes=True;FIL.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=(.62,.52,.36,1);FIL.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value=.9
def carte(nc=22,nl=7,L_=.30,W=.075,ep=.0011):
    # grille avec trous carres-arrondis : chaque case est pleine ou percee d'un octogone
    import bmesh
    bm=bmesh.new();dx=L_/nc;dy=W/nl;g={}
    def v(x,y):
        k=(round(x,6),round(y,6))
        if k not in g:g[k]=bm.verts.new((x,y,0))
        return g[k]
    for i in range(nc):
        for j in range(nl):
            x,y=-L_/2+i*dx,-W/2+j*dy;co=[(x,y),(x+dx,y),(x+dx,y+dy),(x,y+dy)];mil=0<j<nl-1 and 0<i<nc-1
            trou=(mil and R.random()<.42) or (i in(1,nc-2) and j==nl//2)
            if not trou:bm.faces.new([v(*c) for c in co]);continue
            cx,cy=x+dx/2,y+dy/2;r=min(dx,dy)*.40;oc=[(cx+r*math.cos(math.radians(a)),cy+r*math.sin(math.radians(a))) for a in range(225,225+360,15)];K=6
            O=[bm.verts.new((a,b,0)) for a,b in oc]
            for q in range(4):bm.faces.new([v(*co[q]),v(*co[(q+1)%4])]+[O[(q*K+m)%24] for m in range(K,-1,-1)])
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces);me=bpy.data.meshes.new('carte');bm.to_mesh(me);bm.free();me.materials.append(CARTON);return me
CARTES=[carte() for _ in range(9)]
def chaine(f,n,x0,dirx=(1,0,0)):
    # f(s)-> (point y,z) le long du parcours ; cartes en travers (axe x), pas de .080
    def pt(s):
        return Vector(f(s))
    out=[]
    for i in range(n):
        a=pt(i*.080);b=pt(i*.080+.075);m=(a+b)/2;t=(b-a).normalized();ex=Vector(dirx);nz=ex.cross(t).normalized();M_=Matrix((ex,t,nz)).transposed().to_4x4();M_.translation=m
        o=bpy.data.objects.new('carte',R.choice(CARTES));o.matrix_world=M_;C.objects.link(o);so=o.modifiers.new('s','SOLIDIFY');so.thickness=.0011;out.append(o)
        c2=pt((i+1)*.080)
        for u in(-.125,-.04,.04,.125):
            d=c2-b;cu=bpy.data.curves.new('fil','CURVE');cu.dimensions='3D';cu.bevel_depth=.0007;sp=cu.splines.new('POLY');sp.points.add(3)
            for q,pp in enumerate((b-t*.007+nz*.0015,b+nz*.001,c2+nz*.001,c2+(pt((i+1)*.080+.075)-c2).normalized()*.007+nz*.0015)):sp.points[q].co=(*(pp+ex*u),1)
            cu.materials.append(FIL);w=bpy.data.objects.new('fil',cu);C.objects.link(w)
    return out
# --- le cabinet de travail (autour de l'origine), bureau en (0,0)
boisp=pbr('dark_paneled_wood',.55,.62,.7);pap=pbr('decrepit_wallpaper',.42,.55);parq=pbr('herringbone_parquet',.5,.6,.65);vel=pbr('velour_velvet',2.2,.5)
XR,YR=3.0,2.1
quad('parquet',[(-XR,-5,0),(XR,-5,0),(XR,YR,0),(-XR,YR,0)],parq,[(0,0),(6,0),(6,7.1),(0,7.1)])
quad('boiserie',[(-XR,YR,0),(XR,YR,0),(XR,YR,1.15),(-XR,YR,1.15)],boisp,[(0,0),(6,0),(6,1.15),(0,1.15)]);boite(2*XR,.07,.06,0,YR-.03,1.17,boisp);boite(2*XR,.04,.16,0,YR-.02,.08,boisp)
quad('papier',[(-XR,YR,1.15),(XR,YR,1.15),(XR,YR,3.3),(-XR,YR,3.3)],pap,[(0,1.15),(6,1.15),(6,3.3),(0,3.3)])
for s in(-1,1):
    quad('mur',[(s*XR,-5,0),(s*XR,YR,0),(s*XR,YR,1.15),(s*XR,-5,1.15)],boisp,[(0,0),(7.1,0),(7.1,1.15),(0,1.15)]);quad('mur',[(s*XR,-5,1.15),(s*XR,YR,1.15),(s*XR,YR,3.3),(s*XR,-5,3.3)],pap,[(0,1.15),(7.1,1.15),(7.1,3.3),(0,3.3)])
quad('plaf',[(-XR,-5,3.3),(XR,-5,3.3),(XR,YR,3.3),(-XR,YR,3.3)],pbr('worn_plaster_wall',.4,.5),[(0,0),(6,0),(6,7),(0,7)])
pose('dining_table',0,0,0,0,1,sauf=['cloth']);ZT=.79
bpy.context.view_layer.update();dg=bpy.context.evaluated_depsgraph_get();ok,p,_,_,_,_=S.ray_cast(dg,Vector((.2,.1,2)),Vector((0,0,-1)));ZT=p.z;print('TABLE',ZT)
pose('GothicCabinet_01',-1.75,1.62,0,0,1);pose('GothicCommode_01',1.65,1.78,0,0,1);pose('vintage_grandfather_clock_01',.45,1.85,0,0,1) if 0 else None
pose('ArmChair_01',.25,-1.15,0,math.pi+.35,1)
