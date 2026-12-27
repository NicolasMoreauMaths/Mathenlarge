# Les objets du chapitre 2 : la grande horloge et son aiguille, les cristaux qu'on fend, le marteau, le boîtier de Vesper, le bol, la cabine, et la coupe de l'immeuble.  python objets_ch2.py nom…
import sys;t=open('/atelier/cinq/objets_ch1.py').read();exec(t[:t.index('\nfor n in sys.argv[1:]:')])
Kf=lambda k,n:S+f'/qt/og/{k}/z/Models/GLB format/{n}.glb';MB=lambda n:trouve(f'qt/og/meubles/**/{n}.obj');SFk=lambda n:S+f'/qt/og/sf/z/Ultimate Modular Sci-Fi - Feb 2021/FBX/{n}.fbx'
def cristal(c,force=.42,clair=0):
    z=mat('cr',lin(c),.16,0,force,lin(c));b=z.node_tree.nodes['Principled BSDF'];b.inputs['Transmission Weight'].default_value=.35;b.inputs['Coat Weight'].default_value=.6;b.inputs['Coat Roughness'].default_value=.06;return z
def poser(L,m):
    for o in L:
        if o.type=='MESH':o.data.materials.clear();o.data.materials.append(m)
CC={'cyan':'#3fd0ff','violet':'#a678ff','rose':'#ff72c4','gris':'#6b7396'}
for n in sys.argv[1:]:
    if n.startswith('horloge') or n=='aiguille_h':
        s=s_(24);L=glb(S+'/carto/horloge/z/WallClock3.obj');o=L[0];bpy.context.view_layer.objects.active=o;o.select_set(True);bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.mesh.separate(type='LOOSE');bpy.ops.object.mode_set(mode='OBJECT')
        P={q.name:q for q in bpy.data.objects if q.type=='MESH'};aig=[P[k] for k in P if k.endswith(('.003','.004'))];nuit();im=bpy.data.images.load(S+'/carto/horloge/z/WallClock3Albedo.png')
        for m in bpy.data.materials:
            m.use_nodes=True;N=m.node_tree;b=N.nodes.get('Principled BSDF')
            if b:x=N.nodes.new('ShaderNodeTexImage');x.image=im;h=N.nodes.new('ShaderNodeHueSaturation');h.inputs['Saturation'].default_value=.5;h.inputs['Value'].default_value=1.15;N.links.new(x.outputs[0],h.inputs['Color']);N.links.new(h.outputs[0],b.inputs['Base Color']);b.inputs['Roughness'].default_value=.45
        # le modèle est couché dans le plan x-y : on le regarde de face, par son devant (+z local)
        if n=='horloge':
            for k,q in P.items():q.hide_render=k.endswith(('.001','.003','.004'))
            d=aig[0].matrix_world.to_3x3()@Vector((0,0,1));cam(d,12.4,1100,1100,0,(.019,0,0));sortir('horloge',1000)
        else:
            q=aig[0]
            for r in P.values():r.hide_render=r is not q
            q.data.materials.clear();q.data.materials.append(mat('a',lin('#2fe0ff'),.35,0,.9,lin('#2fe0ff')));d=q.matrix_world.to_3x3()@Vector((0,0,1));cam(d,8,900,900);bpy.context.view_layer.update();sortir('aiguille_h',700,False);i_=Image.open(SO+'aiguille_h.webp').convert('RGBA').rotate(90-math.degrees(math.atan2(1.051,1.877)),Image.BICUBIC);i_.save(SO+'aiguille_h.webp',quality=92)
    elif n[:8]=='cristal_':
        s=s_(28);L=glb(S+'/oga4/cristaux/crystal_3_bevel.glb');poser(L,cristal(CC[n[8:]],.05 if n=='cristal_gris' else .42));p=pivot(L,1,(0,0,20));nuit();e=taille(L);cam((0,-1,.22),e*1.25,560,560);sortir(n,420)
    elif n=='grappe':
        s=s_(28)
        for f,c,x,r in(('crystal_3_bevel','cyan',0,10),('crystal_6_bevel','violet',-.9,40),('crystal_8_bevel','rose',.85,-30)):L=glb(S+f'/oga4/cristaux/{f}.glb');poser(L,cristal(CC[c]));pivot(L,1 if x==0 else .72,(0,0,r),(x,-.1*abs(x),-.25*abs(x)))
        nuit();cam((0,-1,.22),4.2,700,700);sortir('grappe',480)
    elif n=='marteau':
        s=s_(28);L=glb(Kf('survival-kit','tool-hammer-upgraded'));pivot(L,1,(0,0,0));lisse(L);nuit();e=taille(L);cam((0,-1,.12),e*1.3,600,600,-38);sortir(n,360)
    elif n=='boitier':
        s=s_(28);L=glb(SFk('Props_Capsule'));pivot(L,1,(0,0,15));nuit();e=taille(L);cam((0,-1,.7),e*1.35,600,600);sortir(n,380)
    elif n=='bol':
        s=s_(28);L=glb(S+'/oga2/food/Models/FBX format/bowl-broth.fbx');pivot(L,1,(0,0,0));lisse(L);jour();e=taille(L);cam((0,-1,.55),e*1.3,600,600);sortir(n,320)
    elif n=='cabine':
        s=s_(28);L=glb(SFk('Door_Double'));pivot(L,1,(0,0,0));nuit();P=[o.matrix_world@Vector(c) for o in L if o.type=='MESH' for c in o.bound_box];h=max(q[2] for q in P)-min(q[2] for q in P);cam((0,-1,0),h*1.05,600,600);sortir(n,360)
    elif n=='immeuble': # dix étages en coupe, comme une maison de poupée : −11 en haut, −20 en bas
        s=s_(int(os.environ.get('ECHANT','40')));s.render.threads=3;LA,HA=5.4,1.35;NO={'c':'#2fe0ff','r':'#ff3fb4','v':'#8a5bff','b':'#4f86ff','w':'#ffd9c0'}
        def cube(a,b,m):
            me=bpy.data.meshes.new('b');V=[(x,y,z) for x in(a[0],b[0]) for y in(a[1],b[1]) for z in(a[2],b[2])];me.from_pydata(V,[],[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)]);me.materials.append(m);o=bpy.data.objects.new('b',me);s.collection.objects.link(o);bpy.context.view_layer.objects.active=o;return o
        dalle=mat('dalle',lin('#2a3158'),.8);MU=[mat(f'mu{i}',lin(c),.9) for i,c in enumerate(('#46508f','#5a4a8e','#3d5a8c','#6a4a80'))];sombre=mat('puits',lin('#0c1024'),.9)
        def meuble(f,x,h,z,rot=0,y=None,c=None,prof=None):
            L=glb(f);
            for o in L:
                if o.type!='MESH':continue
                for sl in o.material_slots:
                    m=sl.material;k_=m.name.split('.')[0] if m else '';co_=PALETTE.get(k_)
                    if co_ and m.use_nodes:
                        b=m.node_tree.nodes.get('Principled BSDF')
                        if b:
                            b.inputs['Base Color'].default_value=(*lin(co_[0]),1);b.inputs['Roughness'].default_value=.6
                            if len(co_)>1:b.inputs['Emission Color'].default_value=(*lin(co_[0]),1);b.inputs['Emission Strength'].default_value=co_[1]
            h*=1.32;q=pivot(L,1,(0,0,rot));k=h/q['h'];q.scale=(k,)*3;q.location=(x,y if y is not None else -.02,z+h/2);bpy.context.view_layer.update()
        PALETTE={'wood':('#c07a4a',),'woodDark':('#8a5238',),'metal':('#a9b8e0',),'metalMedium':('#8292c4',),'metalDark':('#5a679a',),'metalLight':('#d8e2ff',),'carpet':('#e0608c',),'carpetDarker':('#b0457a',),'carpetBlue':('#4f86ff',),'carpetWhite':('#e8ecff',),'carpetLight':('#ff9fc0',),'plant':('#49c98a',),'lamp':('#ffe0b8',2.5),'glass':('#8fe0ff',.6),'_defaultMat':('#dfe6ff',)}
        ST=lambda n_:Kf('station',n_);AR=lambda n_:Kf('mini-arcade',n_);SU=lambda n_:Kf('survival-kit',n_)
        # chaque étage : couleur de lumière, mur, meubles (modèle, x, hauteur, tour)
        ET=[('c',0,[(MB('loungeSofa'),1.1,.42,0),(MB('lampRoundFloor'),2.0,.85,0),(MB('televisionVintage'),3.3,.42,180),(MB('pottedPlant'),4.6,.6,0)]),
            ('w',1,[(MB('kitchenStove'),.9,.5,0),(MB('kitchenSink'),1.5,.55,0),(MB('kitchenFridge'),2.2,.9,0),(MB('tableRound'),3.6,.4,0),(MB('chair'),4.4,.5,-90)]),
            ('r',2,[(AR('arcade-machine'),1.0,.85,0),(AR('pinball'),2.2,.75,0),(AR('gambling-machine'),3.4,.85,0),(AR('claw-machine'),4.5,.95,0)]),
            ('v',3,[(MB('bookcaseOpen'),.9,.95,0),(MB('bookcaseClosedWide'),2.0,.95,0),(MB('desk'),3.5,.42,0),(MB('chairDesk'),4.4,.55,30)]),
            ('b',0,[(MB('bathtub'),1.4,.36,0),(MB('washer'),2.8,.5,0),(MB('bathroomSink'),3.6,.5,0),(MB('toilet'),4.5,.45,0)]),
            ('w',2,[(MB('bedBunk'),1.3,.8,0),(MB('bear'),2.6,.4,0),(MB('sideTable'),3.4,.35,0),(MB('bedSingle'),4.5,.36,0)]),
            ('c',1,[(SU('workbench'),1.2,.5,0),(SU('barrel'),2.3,.45,0),(SU('box-large'),3.2,.45,10),(Kf('factory-kit','machine-window'),4.4,.85,0)]),
            ('v',0,[(MB('plantSmall1'),.8,.35,0),(MB('pottedPlant'),1.5,.7,0),(MB('plantSmall2'),2.4,.35,0),(MB('pottedPlant'),3.2,.6,40),(MB('plantSmall3'),3.9,.35,0),(MB('pottedPlant'),4.7,.75,90)]),
            ('r',3,[(Kf('train-kit','train-electric-subway-a'),2.6,.95,90)]),
            ('b',2,[(Kf('factory-kit','pipe-large-long'),1.4,.5,90),(SU('barrel'),3.2,.45,0),(ST('container-tall'),4.4,.7,0)])]
        for i,(co,mu,M) in enumerate(ET):
            z=-i*HA;cube((0,.55,z),(LA,.62,z+HA-.12),MU[mu]);cube((-1.5,-.5,z-.12),(LA+.1,.62,z),dalle);cube((LA,-.5,z),(LA+.1,.62,z+HA-.12),dalle);cube((-1.42,.5,z),(-.12,.6,z+HA-.12),sombre);cube((-.12,-.5,z),(0,.62,z+HA-.12),dalle)
            for f,x,h,r in M:meuble(f,x,h,z,r)
            for lx in(1.4,4.0):
                l=bpy.data.lights.new('l','POINT');l.color=lin(NO[co]);l.energy=34 if co!='w' else 30;l.shadow_soft_size=.2;o=bpy.data.objects.new('l',l);o.location=(lx,-.35,z+HA-.3);s.collection.objects.link(o)
            cube((.5,.5,z+HA-.22),(LA-.5,.54,z+HA-.17),mat(f'n{i}',lin(NO[co]),.4,0,5,lin(NO[co])))
        cube((-1.5,-.5,HA-.12),(LA+.1,.62,HA),dalle);cube((-1.6,-.5,-9*HA-.12),(-1.5,.62,HA),dalle)
        fond(s,lin('#aab4ff'),.6);soleil(s,lin('#aab6ff'),.7,-20,30,.4);H=HA*10+.12;cam((0,-1,.0),H,1040 if 0 else 1080,2080,0,((LA+.1-1.6)/2,0,HA-H/2));s.render.resolution_y=2000;s.render.resolution_x=round(2000*(LA+1.7)/H);sortir('immeuble',None,False)
    else:
        print('inconnu',n)
