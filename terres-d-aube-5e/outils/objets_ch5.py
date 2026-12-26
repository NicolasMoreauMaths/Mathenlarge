# Les objets du chapitre 5 : cuves et colonnes (trois images côte à côte : le cadre, la lumière, sa surface), cage de la machine, bascule, caisses, barreau d'ombre, repère, barre de néon.  python objets_ch5.py nom…
import sys;t=open('/atelier/cinq/objets_ch4.py').read();exec(t[:t.index('\nfor n in sys.argv[1:]:')])
R2=2**-.5;PPM=130;MES=S+'/rendu/obj5/mesures_ch5.json';DM=.28
def laiton(n='lt'):return mat(n,lin('#c98f3a'),.3,.75)
def verre(a=.13):
    z=mat('ve',lin('#dcefff'),.05);b=z.node_tree.nodes['Principled BSDF'];b.inputs['Alpha'].default_value=a;b.inputs['Coat Weight'].default_value=1;return z
def lumiere(): # presque blanche : le jeu la teinte
    z=mat('lu',(1,1,1),.6,0,.16);T=z.node_tree;b=T.nodes['Principled BSDF'];w=T.nodes.new('ShaderNodeTexNoise');w.inputs['Scale'].default_value=2.2;w.inputs['Detail'].default_value=5;w.inputs['Distortion'].default_value=1.4;r=T.nodes.new('ShaderNodeValToRGB');e=r.color_ramp.elements;e[0].position=.35;e[0].color=(.30,.30,.30,1);e[1].position=.68;e[1].color=(.62,.62,.62,1);T.links.new(w.outputs[0],r.inputs[0]);T.links.new(r.outputs[0],b.inputs['Emission Color']);T.links.new(r.outputs[0],b.inputs['Base Color']);return z
def vue(W,V,zc):cam((0,-1,1),max(W,V),round(W*PPM),round(V*PPM),0,(0,0,zc))
def passes(nom,W,V,zc,groupes,extra): # une caméra, plusieurs passes, une seule image
    vue(W,V,zc);I=[]
    for g in groupes:
        for o in s.objects:
            if o.type in('MESH','CURVE'):o.hide_render=o not in g
        s.render.image_settings.file_format='PNG';s.render.image_settings.color_mode='RGBA';f=S+f'/rendu/obj5/_{nom}_{len(I)}.png';s.render.filepath=f;bpy.ops.render.render(write_still=True);im=Image.open(f).convert('RGBA');a=np.asarray(im).astype(np.float32)/255;al=a[...,3:];rgb=np.clip(peindre(a[...,:3]*al,2,.4,.5)/np.maximum(al,.02),0,1)**.92;I.append(np.concatenate([np.where(al>.01,rgb,0),al],-1))
    Image.fromarray((np.concatenate(I,1)*255+.5).astype(np.uint8)).save(SO+nom+'.webp',quality=90)
    M=json.load(open(MES)) if os.path.exists(MES) else {};M[nom]={'l':round(W,3),'haut':round(V,3),'pied':round(.5+zc*R2/V,4),**extra};json.dump(M,open(MES,'w'),indent=1);print('OBJET',nom,I[0].shape,M[nom],flush=True)
def neufs(f):av=set(s.objects);f();return[o for o in s.objects if o not in av]
def courbe(P,r,m):
    k=bpy.data.curves.new('c','CURVE');k.dimensions='3D';k.bevel_depth=r;k.bevel_resolution=4;p=k.splines.new('POLY');p.points.add(len(P)-1)
    for q,c in zip(p.points,P):q.co=(*c,1)
    k.materials.append(m);o=bpy.data.objects.new('c',k);s.collection.objects.link(o);return o
import json
for n in sys.argv[1:]:
    s=s_(24);random.seed(7);s.render.film_transparent=True
    if n[:4]=='cuve': # une cuve de verre : L × l dm au sol, 8 dm de haut
        L_,l_,h_={'cuve_a':(4,3,8),'cuve_b':(6,5,8)}[n];jour();L,l,h=L_*DM,l_*DM,h_*DM;la=laiton();ve=verre();lu=lumiere()
        def cadre():
            cube((L+.16,l+.16,.12),0,0,-.06,la,.03);cube((L,.012,h),0,-l/2,h/2,ve,.002);cube((.012,l,h),-L/2,0,h/2,ve,.002);cube((.012,l,h),L/2,0,h/2,ve,.002)
            for i in(-1,1):
                for j in(-1,1):cube((.07,.07,h+.04),i*L/2,j*l/2,h/2,la,.02)
                cube((.07,l,.07),i*L/2,0,h,la,.02);cube((L,.07,.07),0,i*l/2,h,la,.02)
            for k in range(1,h_):cube((.2 if k%5 else .32,.02,.022),L/2-(.1 if k%5 else .16),-l/2-.02,k*DM,mat('gr',lin('#fff4da'),.4),.004)
        A_=neufs(cadre);B_=neufs(lambda:cube((L-.05,l-.05,h),0,0,h/2,lu,.004));C_=neufs(lambda:cube((L-.05,l-.05,.02),0,0,h,mat('su',(.55,.55,.55),.5,0,.45),.002))
        V=(l+h)*R2+.5;passes(n,L+.4,V,(h)/2,[A_,B_,C_],{'forme':'bac','h':round(h,3),'p':round(l,3),'L':round(L,3)})
    elif n=='colonne': # une colonne de verre, dix graduations
        jour();r,h=.42,2.2;la=laiton();ve=verre();lu=lumiere();cy=lambda r_,h_,z,m:(bpy.ops.mesh.primitive_cylinder_add(vertices=64,radius=r_,depth=h_,location=(0,0,z)),bpy.context.object.data.materials.append(m),[setattr(f,'use_smooth',len(f.vertices)==4) for f in bpy.context.object.data.polygons])
        def cadre():
            cy(r*1.25,.16,-.06,la);tour([(r,0),(r,h)],1,[ve],64)
            for z in(.02,h):bpy.ops.mesh.primitive_torus_add(major_radius=r*1.03,minor_radius=.05,major_segments=64,location=(0,0,z));bpy.context.object.data.materials.append(la);bpy.ops.object.shade_smooth()
            for k in range(1,10):
                a0=1.18 if k%5 else .95;courbe([(r*1.02*math.cos(-a),r*1.02*math.sin(-a),k*h/10) for a in np.linspace(math.pi/2-(.32 if k%5==0 else .2)+.55,math.pi/2+(.32 if k%5==0 else .2)+.55,9)],.011,mat('gr',lin('#fff4da'),.4))
        A_=neufs(cadre);B_=neufs(lambda:cy(r*.94,h,h/2,lu));C_=neufs(lambda:cy(r*.94,.01,h,mat('su',(.55,.55,.55),.5,0,.45)))
        passes(n,1.3,(2*r+h)*R2+.5,h/2,[A_,B_,C_],{'forme':'colonne','h':h,'p':round(2*r*.94,3)})
    elif n=='cage': # quatre images : le fond et l'avant, de laiton ; le fond et l'avant, d'ombre
        jour();r,h=1.75,2.3;la=laiton();om=mat('om',lin('#120a20'),.2,.3,.05,lin('#5a2f9f'));N=16
        def barre(i,m,e):
            a=2*math.pi*(i+.5)/N;P=[(r*math.cos(a),r*math.sin(a),z) for z in(0,h*.5,h)]+[(r*math.cos(b)*math.cos(a),r*math.cos(b)*math.sin(a),h+1.15*math.sin(b)) for b in np.linspace(.12,math.pi/2,12)];courbe(P,e,m)
        def anneau(z,m,e,k):courbe([(r*math.cos(a),r*math.sin(a),z) for a in np.linspace(0 if k else math.pi,math.pi if k else 2*math.pi,40)],e,m)
        G=[]
        for m,e in((la,.045),(om,.075)):
            for k in(1,0):
                def f():
                    for i in range(N):
                        a=2*math.pi*(i+.5)/N
                        if (math.sin(a)>0)==bool(k) and not(m is la and not k and i in(11,12)):barre(i,m,e)
                    [anneau(z,m,e*1.25,k) for z in(.04,h)] if m is not la or k else anneau(h,m,e*1.25,k)
                    if not k:bpy.ops.mesh.primitive_uv_sphere_add(radius=.16,location=(0,0,h+1.18));bpy.context.object.data.materials.append(m);bpy.ops.object.shade_smooth()
                G.append(neufs(f))
        passes(n,3.9,(2*r+h+1.4)*R2+.3,(h+1.2)/2,G,{'r':r,'h':h})
    elif n=='bascule':
        jour();la=laiton();bo=image('bo',TX_+'tx_weathered_planks.jpg',1.7,(.5,1.0,1.5),.4);fe=mat('fe',lin('#4d5560'),.4,.7)
        def f():
            cube((3.3,2.1,.1),0,0,.05,fe,.04)
            for i in range(6):cube((.51,1.86,.1),-1.35+i*.54,0,.14,bo,.02)
            for x in(-1.63,1.63):cube((.08,2.1,.16),x,0,.11,la,.03)
            cube((.14,.14,1.5),0,1.16,.75,fe,.04)
            bpy.ops.mesh.primitive_cylinder_add(vertices=64,radius=.52,depth=.14,location=(0,1.1,1.75),rotation=(math.radians(62),0,0));bpy.context.object.data.materials.append(la)
            bpy.ops.mesh.primitive_cylinder_add(vertices=64,radius=.44,depth=.17,location=(0,1.09,1.76),rotation=(math.radians(62),0,0));bpy.context.object.data.materials.append(mat('em',lin('#f7efdc'),.3))
        passes(n,3.7,4.3,1.0,[neufs(f)],{})
    elif n in('caisse5','barreau','gros_cristal','boulon','repere','barre','levier5'):
        (nuit if n=='barre' else jour)()
        if n=='caisse5':L=glb(PR+'Crate_Wooden.gltf');q=pivot(L,1,(0,0,0));cam((0,-1,1),taille(L)*1.5,420,420);sortir(n,200)
        elif n=='boulon':L=glb(Kf('factory-kit','cog-d'));q=pivot(L,1,(20,0,15));[(o.data.materials.clear(),o.data.materials.append(laiton())) for o in L if o.type=='MESH'];cam((0,-1,1),taille(L)*1.5,300,300);sortir(n,110)
        elif n=='levier5':L=glb(Kf('factory-kit','lever-single'));q=pivot(L,1,(0,0,0));cam((0,-1,1),taille(L)*1.7,400,400);sortir(n,170)
        elif n=='gros_cristal':
            L=glb(S+'/oga4/cristaux/crystal_3_bevel.glb');pivot(L,1,(0,0,20));z=mat('cr',lin('#ffd98a'),.12,0,.5,lin('#ffb84a'));z.node_tree.nodes['Principled BSDF'].inputs['Coat Weight'].default_value=1
            for o in L:
                if o.type=='MESH':o.data.materials.clear();o.data.materials.append(z)
            cam((0,-1,1),taille(L)*1.5,500,500);sortir(n,260)
        elif n=='barreau': # un barreau d'ombre : une torsade noire qui boit la lumière
            z=mat('om',lin('#0d0718'),.16,.4,.035,lin('#6a35b8'));z.node_tree.nodes['Principled BSDF'].inputs['Coat Weight'].default_value=1
            for k in range(3):courbe([(.09*math.cos(a+k*2.094),.09*math.sin(a+k*2.094),-1.2+2.4*a/14) for a in np.linspace(0,14,90)],.075,z)
            for h in(-1.2,1.2):bpy.ops.mesh.primitive_uv_sphere_add(radius=.21,location=(0,0,h));o=bpy.context.object;o.data.materials.append(z);bpy.ops.object.shade_smooth()
            cam((0,-1,.25),3.2,360,700,18);s.camera.data.sensor_fit='VERTICAL';sortir(n,380)
        elif n=='repere': # une main de laiton et d'émail : le niveau que l'on prévoit
            me=bpy.data.meshes.new('f');P=[(-.62,.17),(.1,.17),(.1,.34),(.62,0),(.1,-.34),(.1,-.17),(-.62,-.17)];me.from_pydata([(x,0,z) for x,z in P],[],[tuple(range(7))]);o=bpy.data.objects.new('f',me);s.collection.objects.link(o);v=o.modifiers.new('s','SOLIDIFY');v.thickness=.16;v=o.modifiers.new('b','BEVEL');v.width=.05;v.segments=4;me.materials.append(mat('ro',lin('#d8432f'),.25))
            bpy.ops.mesh.primitive_uv_sphere_add(radius=.12,location=(-.36,-.12,0));bpy.context.object.data.materials.append(laiton());bpy.ops.object.shade_smooth();cam((0,-1,.12),1.5,500,320);sortir(n,190)
        elif n=='barre': # une barre de lumière, dans son tube : le jeu l'étire par le milieu
            z=lumiere();z.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value=.5;tour([(.02,-1.5),(.4,-1.5),(.42,-1.46),(.42,1.4),(.36,1.52),(.02,1.55)],1,[z],48);v=verre(.2);tour([(.5,-1.55),(.5,1.5),(.44,1.64),(.02,1.68)],1,[v],48);cam((0,-1,.12),3.5,400,1100);s.camera.data.sensor_fit='VERTICAL';sortir(n,512)
