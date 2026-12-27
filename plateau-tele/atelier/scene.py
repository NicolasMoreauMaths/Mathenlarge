"""Le plateau télé. python scene.py <hero|des|roue8|roue3> [largeur] [échantillons]"""
import sys,os,math,random
R='/tmp/claude-0/s/793942514607/scratchpad/'
sys.path.insert(0,R+'pyb');sys.path.insert(0,'/home/user/Mathenlarge/aire-de-jeux/atelier')
import bpy,outils as O
from mathutils import Vector,Matrix
quoi=sys.argv[1];L=int(sys.argv[2]) if len(sys.argv)>2 else 800;ECH=int(sys.argv[3]) if len(sys.argv)>3 else 24
O.debut(R+'dl/');S=O.S;M=O.mat;pi=math.pi
C=dict(tomate='#d9421f',moutarde='#f2a71b',creme='#ffedcb',brun='#4a1f12',canard='#0f8a83',rouge='#d6281f',bleu='#2257c9',vert='#1f9a4d')
P={k:M(k,c,.42) for k,c in C.items()};laque={k:M(k+'l',c,.12,**{'Coat Weight':.6}) for k,c in C.items()}
mur=M('mur','#f3d9b4',.85);chrome=M('chrome','#e9e4da',.14,Metallic=1);laiton=M('laiton','#e0a53a',.2,Metallic=1);noir=M('noir','#241713',.4)
def emis(n,c,f):
    m=M(n,c,.4);b=m.node_tree.nodes['Principled BSDF'];b.inputs['Emission Color'].default_value=O.lin(c);b.inputs['Emission Strength'].default_value=f;return m
AMP=emis('amp','#ffd98a',5);ETE=M('ete','#7a4a2c',.25)
def groupe(av,pos,rot=(0,0,0),e=1):
    g=bpy.data.objects.new('g',None);S.collection.objects.link(g)
    for o in [o for o in bpy.data.objects if o not in av and o is not g and o.parent is None]:o.parent=g
    g.location=pos;g.rotation_euler=rot;g.scale=(e,)*3;return g
def bulles(pts,r,m):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=12,ring_count=8,radius=r);b=bpy.context.object;b.data.materials.append(m);bpy.ops.object.shade_smooth()
    for k,p in enumerate(pts):
        o=b if k==0 else bpy.data.objects.new('b',b.data)
        if k:S.collection.objects.link(o)
        o.location=p
def anneau(r0,r1,a0,a1,z0,z1,m,n=64):
    P=[(r1*math.cos(a0+(a1-a0)*k/n),r1*math.sin(a0+(a1-a0)*k/n)) for k in range(n+1)]
    P+=[(r0*math.cos(a1-(a1-a0)*k/n),r0*math.sin(a1-(a1-a0)*k/n)) for k in range(n+1)] if r0>0 else ([(0,0)] if a1-a0<2*pi-.01 else [])
    return O.plaque(P,z0,z1,m,.015)
def de(pos,rot,e=1,m='tomate'):
    """Faces : devant (-Y) 1, derrière 6, dessus 2, dessous 5, droite (+X) 3, gauche 4."""
    av=set(bpy.data.objects);bpy.ops.mesh.primitive_cube_add(size=1);o=bpy.context.object;o.data.materials.append(laque[m])
    b=o.modifiers.new('b','BEVEL');b.width=.13;b.segments=8;bpy.ops.object.shade_smooth()
    a=.25;Q={1:[(0,0)],2:[(-a,a),(a,-a)],3:[(-a,a),(0,0),(a,-a)],4:[(x,y) for x in(-a,a) for y in(-a,a)]};Q[5]=Q[4]+[(0,0)];Q[6]=[(x,y) for x in(-a,a) for y in(-a,0,a)]
    F={1:(pi/2,0,0),6:(pi/2,0,pi),3:(pi/2,0,pi/2),4:(pi/2,0,-pi/2),2:(0,0,0),5:(pi,0,0)}
    from mathutils import Euler
    for k,r in F.items():
        X=Euler(r).to_matrix().to_4x4()
        for x,y in Q[k]:
            bpy.ops.mesh.primitive_cylinder_add(radius=.088,depth=.012,vertices=40);c=bpy.context.object;c.data.materials.append(P['creme']);c.matrix_world=X@Matrix.Translation((x,y,.501))
    return groupe(av,pos,rot,e)
def roue(parts,noms,r=1.7):
    """à plat (Z vers l'avant), premier secteur centré en haut."""
    a=pi/2+parts[0][0]*pi
    for (p,c),n in zip(parts,noms):
        b=a-2*pi*p;anneau(0,r,b,a,0,.1,laque[c],max(8,int(80*p)));m=(a+b)/2
        d=[(0,0,.115),(r*math.cos(a),r*math.sin(a),.115)];O.barre(d[0],d[1],.018,chrome)
        if n:
            t=O.texte(n,(r*.68*math.cos(m),r*.68*math.sin(m),.13),.62*r/1.7,P['brun'] if c in('creme','moutarde') else P['creme'],(0,0,m-pi/2),.012,POL)
        a=b
    anneau(r,r+.2,0,2*pi,-.03,.17,P['brun'],96);k=24;bulles([((r+.1)*math.cos(2*pi*(i+.5)/k),(r+.1)*math.sin(2*pi*(i+.5)/k),.18) for i in range(k)],.055,AMP)
    O.cyl((0,0,.12),.3,.16,laiton);O.cyl((0,0,.22),.17,.1,P['brun'])
POL=None
R8=[(1/8,c) for c in('tomate','creme','canard','moutarde')*2]
def camera(pos,vers,foc=None,ortho=None):
    c=bpy.data.cameras.new('c');o=bpy.data.objects.new('c',c);S.collection.objects.link(o);S.camera=o;o.location=pos;o.rotation_euler=(Vector(vers)-Vector(pos)).to_track_quat('-Z','Y').to_euler()
    if ortho:c.type='ORTHO';c.ortho_scale=ortho
    else:c.lens=foc
    return c
def aire(pos,vers,t,f,c='#fff2dc'):
    l=bpy.data.lights.new('a','AREA');l.size=t;l.energy=f;l.color=O.lin(c)[:3];o=bpy.data.objects.new('a',l);S.collection.objects.link(o);o.location=pos;o.rotation_euler=(Vector(vers)-Vector(pos)).to_track_quat('-Z','Y').to_euler()
def fond(c,f):
    w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;b=w.node_tree.nodes['Background'];b.inputs[0].default_value=O.lin(c);b.inputs[1].default_value=f
def rend(H,transp):
    r=S.render;r.engine='CYCLES';r.resolution_x=L;r.resolution_y=H;r.film_transparent=transp;r.image_settings.file_format='PNG';r.image_settings.color_mode='RGBA';S.cycles.samples=ECH;S.cycles.use_denoising=True;S.cycles.max_bounces=6
    S.view_settings.view_transform='Standard';r.filepath=R+'tv/r/'+quoi+'.png';bpy.ops.render.render(write_still=True)
if quoi in('roue8','roue3'):
    if quoi=='roue8':roue(R8,[str(k+1) for k in range(8)])
    else:roue([(.5,'rouge'),(.2,'bleu'),(.3,'vert')],['']*3)
    fond('#fff4e2',.75);aire((-3,4,6),(0,0,0),3,260);camera((0,0,10),(0,0,0),ortho=3.86);S.camera.rotation_euler=(0,0,0);rend(L,True)
elif quoi=='des':
    T={1:(0,0,0),2:(pi/2,0,0),3:(0,0,-pi/2),4:(0,0,pi/2),5:(-pi/2,0,0),6:(0,0,pi)}
    for k,r in T.items():de(((k-3.5)*1.7,0,0),r)
    fond('#fff4e2',.8);aire((-4,-6,8),(0,0,0),5,900);S.view_layers[0].update();camera((0,-20,6.5),(0,0,0),ortho=10.2);rend(int(L/6),True)
elif quoi.startswith('x'):
    # une bande par exercice : fond uni du plateau, l'objet à droite (nombres exacts de l'énoncé)
    F=dict(xde='moutarde',xbilles='canard',xroue='tomate',xbonbons='creme',xcartes='brun',xtruquee='canard',xdes='tomate')[quoi]
    f=M('fond',C[F],.75);Q=[(-5,0),(-3.2,0)]+[(-3.2+1.2*math.sin(t*pi/20),1.2-1.2*math.cos(t*pi/20)) for t in range(1,11)]
    me=bpy.data.meshes.new('cy');pr=[(-9,0),(2.6,0)]+[(2.6+1.6*math.sin(t*pi/24),1.6-1.6*math.cos(t*pi/24)) for t in range(1,13)]+[(4.2,14)]
    me.from_pydata([(x,y,z) for x in(-30,30) for y,z in pr],[],[(i,i+1,len(pr)+i+1,len(pr)+i) for i in range(len(pr)-1)]);o=bpy.data.objects.new('cy',me);S.collection.objects.link(o);me.materials.append(f)
    for p in me.polygons:p.use_smooth=True
    X=3.25;vue=((0,-14,3.6),(0,0,1.5))
    def socle(x,y,r,h,m,z=0):
        O.cyl((x,y,z+h/2),r,h,laque[m],seg=96)
    def lampes(x,y,r,z,n):bulles([(x+r*math.cos(2*pi*k/n),y+r*math.sin(2*pi*k/n),z) for k in range(n)],.06,AMP)
    if quoi=='xde':
        socle(X,0,1.9,.35,'brun');lampes(X,0,1.92,.18,40);socle(X,0,1.5,.3,'tomate',.35);de((X,0,1.62),(0,0,.45),1.9)
    elif quoi=='xdes':
        socle(X,0,2.3,.35,'brun');lampes(X,0,2.32,.18,48);de((X-1.05,.1,1.02),(0,0,.4),1.35,'moutarde');de((X+1,-.1,1.02),(pi/2,0,-.35),1.35,'canard')
    elif quoi in('xroue','xtruquee'):
        for k,(r,m) in enumerate(zip((3.6,3.15,2.7),('brun','moutarde','creme' if quoi=='xroue' else 'tomate'))):
            av=set(bpy.data.objects);anneau(r-.45,r,0,pi,0,.2+.08*(2-k),P[m],90);groupe(av,(X,1.6,0),(pi/2,0,0))
        av=set(bpy.data.objects)
        if quoi=='xroue':roue(R8,[str(k+1) for k in range(8)])
        else:roue([(.5,'rouge'),(.2,'bleu'),(.3,'vert')],['']*3)
        groupe(av,(X,.6,2.02),(pi/2,0,0),.92);O.boite((X,.9,.9),(.25,.2,1.8),laque['brun'],.03);socle(X,.8,.8,.2,'moutarde')
    elif quoi=='xbilles':
        vue=((0,-14,5.4),(0,0,1.1));toile=O.tachete('toile','#d9b27c','#c99f66',9,.95)
        prof=[(.0,0),(.85,.02),(1.12,.3),(1.2,.75),(1.08,1.25),(.8,1.7),(.62,1.95),(.8,2.25),(.95,2.45)];N=72;V=[];n0=len(prof)
        for k in range(N):
            a=2*pi*k/N
            for i,(r,z) in enumerate(prof):
                q=1+(.10*math.sin(9*a+i*.2)*(i/(n0-1))**1.5 if i else 0)+.03*math.sin(3*a+i);V.append((r*q*math.cos(a),r*q*math.sin(a),z+(.06*math.sin(5*a) if i>6 else 0)))
        me=bpy.data.meshes.new('sac');me.from_pydata(V,[],[(k*n0+i,((k+1)%N)*n0+i,((k+1)%N)*n0+i+1,k*n0+i+1) for k in range(N) for i in range(n0-1)]);o=bpy.data.objects.new('sac',me);S.collection.objects.link(o);me.materials.append(toile);o.location=(X+.1,1.2,0);o.scale=(1.15,1.15,1.15)
        for p in me.polygons:p.use_smooth=True
        d=o.modifiers.new('s','SUBSURF');d.levels=d.render_levels=2
        O.fil([(X+.1+.75*math.cos(2*pi*k/40),1.2+.75*math.sin(2*pi*k/40),2.24) for k in range(41)],.06,P['tomate'])
        for k,c in enumerate(['rouge']*4+['vert']*3+['moutarde']*5):
            g=(0,k) if k<4 else (1,k-4) if k<7 else (2,k-7);nbr=(4,3,5)[g[0]];O.boule((X+(g[1]-(nbr-1)/2)*.78,-.55-g[0]*.85,.3),.3,laque[c])
    elif quoi=='xbonbons':
        vue=((0,-13,8.5),(0,0,.3));cc=dict(fraise='#e2264d',citron='#ffd21f',menthe='#1fa36a',caramel='#8a4a1c')
        def bonbon(x,y,m,rot):
            av=set(bpy.data.objects);O.boule((0,0,0),.27,m,(1.12,.92,.9))
            for s in(-1,1):
                bpy.ops.mesh.primitive_cone_add(vertices=24,radius1=.23,radius2=.05,depth=.26,location=(s*.4,0,0),rotation=(0,-s*pi/2,0));o=bpy.context.object;o.scale=(.55,1,1);o.data.materials.append(m)
            groupe(av,(x,y,.27),(0,0,rot))
        random.seed(5)
        for j,(n,nbr) in enumerate((('fraise',8),('citron',5),('menthe',4),('caramel',3))):
            m=M(n,cc[n],.14,**{'Coat Weight':.7})
            for k in range(nbr):bonbon(X-2.75+k*.83,1.75-j*1.12,m,random.uniform(-.35,.35))
    elif quoi=='xcartes':
        vue=((0,-14,4.2),(0,0,1.75));carton=M('carton','#fff6e4',.5);T=('tomate','canard','brun')
        for j in range(3):
            y=.9-j*.75;z=(2-j)*1.02;O.boite((X,y+.25,z/2+.03),(5.7,.75,z+.1),laque[('tomate','moutarde','canard')[j]],.05)
            for i in range(5):
                n=j*5+i+1;av=set(bpy.data.objects);O.boite((0,0,.6),(.88,.035,1.16),carton,.03);O.texte(str(n),(0,-.03,.6),.62,P[T[n%3]],gras=.012);groupe(av,(X+(i-2)*1.1,y,z+.08),(-.16,0,0))
    fond('#fff0dc',.55);aire((-5,-7,8),(X,0,1),4,900);aire((9,-6,7),(X,0,1),4,420,'#ffe0bd')
    camera(*vue,37);rend(int(L*.36),False)
else:
    sol=M('sol','#8a2f17',.16);O.boite((0,0,-.05),(40,30,.1),sol,.001);O.boite((0,4.6,5),(40,.2,10),mur,.001)
    cx=2.1
    for k,(r,m) in enumerate(zip((5.3,4.75,4.2,3.65,3.1),('brun','tomate','moutarde','creme','canard'))):
        av=set(bpy.data.objects);anneau(r-.55,r,0,pi,0,.2+.07*(4-k),P[m],90);groupe(av,(cx,4.5,.0),(pi/2,0,0))
    n=46;bulles([(cx+5.42*math.cos(pi*k/n),4.3,5.42*math.sin(pi*k/n)) for k in range(n+1)],.07,AMP)
    av=set(bpy.data.objects);roue(R8,[str(k+1) for k in range(8)]);groupe(av,(cx,3.2,2.75),(pi/2,.25,0),1.12)
    O.boite((cx,3.5,1.1),(.3,.3,2.2),laque['brun'],.03);O.cyl((cx,3.4,.12),.9,.24,laque['moutarde'],seg=64)
    # le mur d'ampoules
    av=set(bpy.data.objects);O.boite((0,0,0),(4.5,.16,2.95),laque['brun'],.06);random.seed(4);on=[];off=[]
    for i in range(40):
        for j in range(25):(on if i<14 else off).append(((i-19.5)*.106,-.1,(j-12)*.106))
    bulles(on,.038,AMP);bulles(off,.038,ETE);O.boite((0,.1,-2),(.2,.12,1.6),P['brun']);groupe(av,(7.7,1.9,2.6),(0,0,-.42))
    # l'urne, le dé
    O.cyl((5.05,.9,.45),.62,.9,laque['canard'],seg=64);O.cyl((5.05,.9,.93),.7,.07,laiton,seg=64)
    v=M('verre','#ffffff',.02,**{'Transmission Weight':1,'IOR':1.12});O.boule((5.05,.9,1.62),.68,v)
    random.seed(3);k=0;pts=[]
    for c,nb in(('rouge',9),('vert',7),('moutarde',11)):
        for _ in range(nb):
            for _ in range(400):
                p=Vector((random.uniform(-.5,.5),random.uniform(-.5,.5),random.uniform(-.5,.12)))
                if p.length<.5 and all((p-q).length>.235 for q in pts):pts.append(p);O.boule(Vector((5.05,.9,1.6))+p,.12,laque[c]);break
    de((-1.75,-.2,.72),(0,0,.5),1.44);de((-3.3,.9,.4),(pi/2,.3,-.35),.8,'moutarde')
    def gl(n,pos,rot,e,h):
        av=set(bpy.data.objects);bpy.ops.import_scene.gltf(filepath=R+f'tv/dl/ph/{n}/{n}.gltf');bpy.context.view_layer.update()
        Q=[o.matrix_world@Vector(q) for o in bpy.data.objects if o not in av and o.type=='MESH' for q in o.bound_box];z=min(q.z for q in Q);k=h/(max(q.z for q in Q)-z);print(n,k,[max(q[i] for q in Q)-min(q[i] for q in Q) for i in range(3)])
        groupe(av,(pos[0],pos[1],pos[2]-z*k),rot,k)
    gl('Television_01',(-4.9,2.6,.62),(0,0,.45),1,1.25);O.boite((-4.9,2.6,.3),(1.7,1.1,.62),laque['canard'],.05)
    gl('mid_century_lounge_chair',(-6.9,2.2,0),(0,0,.5),1,1.7)
    
    for x in(-6,-2.5,1,4.5,8):
        O.cyl((x,1.5,6.3),.2,.5,noir,.28,rot=(.5,0,0));O.barre((x,1.7,6.5),(x,1.7,6.9),.03,noir)
    O.barre((-14,1.7,6.9),(14,1.7,6.9),.05,noir)
    fond('#ffe6c4',.34);aire((-6,-6,9),(0,3,2),4,900);aire((8,-5,9),(3,3,2),4,560,'#ffdcb4');aire((cx,-2,8),(cx,3,2),2,300)
    camera((1.1,-13.5,2.7),(1.1,3,3.05),33.5);rend(int(L*.5),False)
