# Les objets du chapitre 3 : la montgolfière, son lest et ses petits ballons, la falaise, le banc de près, le couteau, la vanne, la mousse.  python objets_ch3.py nom…
import sys;t=open('/atelier/cinq/objets_ch1.py').read();exec(t[:t.index('\nfor n in sys.argv[1:]:')])
import random;Kf=lambda k,n:S+f'/qt/og/{k}/z/Models/GLB format/{n}.glb';TX_=S+'/ch3/src/'
def tour(P,seg,mats,par=1,coud=0): # un profil (rayon, hauteur) que l'on fait tourner ; une matière par fuseau
    import math as m;V=[];F=[];M=[]
    N=seg*par
    for r,z in P:
        for i in range(N):
            a=2*m.pi*i/N;k=1+coud*abs(m.sin(a*seg/2));V.append((r*k*m.cos(a),r*k*m.sin(a),z))
    for j in range(len(P)-1):
        for i in range(N):F.append((j*N+i,j*N+(i+1)%N,(j+1)*N+(i+1)%N,(j+1)*N+i));M.append((i//par)%len(mats))
    me=bpy.data.meshes.new('t');me.from_pydata(V,[],F)
    for z in mats:me.materials.append(z)
    for f,k in zip(me.polygons,M):f.material_index=k;f.use_smooth=True
    me.update();o=bpy.data.objects.new('t',me);bpy.context.scene.collection.objects.link(o);return o
def tissu(n,c,im=None):
    z=mat(n,lin(c),.78);b=z.node_tree.nodes['Principled BSDF'];b.inputs['Sheen Weight'].default_value=.4;T=z.node_tree;w=T.nodes.new('ShaderNodeTexNoise');w.inputs['Scale'].default_value=9;w.inputs['Detail'].default_value=6;u=T.nodes.new('ShaderNodeBump');u.inputs['Strength'].default_value=.12;T.links.new(w.outputs[0],u.inputs['Height']);T.links.new(u.outputs[0],b.inputs['Normal']);return z
def corde(a,b,r=.018,c='#8a6a45'):
    k=bpy.data.curves.new('c','CURVE');k.dimensions='3D';k.bevel_depth=r;p=k.splines.new('POLY');p.points.add(1);p.points[0].co=(*a,1);p.points[1].co=(*b,1);k.materials.append(mat('co',lin(c),.9));o=bpy.data.objects.new('c',k);bpy.context.scene.collection.objects.link(o)
def image(n,f,ech=1,nu=None,relief=.5,rug=.8): # une photo de matière, posée à plat selon x et z
    z=mat(n,(1,1,1),rug);T=z.node_tree;b=T.nodes['Principled BSDF'];g=T.nodes.new('ShaderNodeNewGeometry');m=T.nodes.new('ShaderNodeMapping');m.inputs['Scale'].default_value=(1/ech,)*3;m.inputs['Rotation'].default_value=(math.radians(-90),0,0);x=T.nodes.new('ShaderNodeTexImage');x.image=bpy.data.images.load(f);h=T.nodes.new('ShaderNodeHueSaturation')
    if nu:h.inputs['Hue'].default_value,h.inputs['Saturation'].default_value,h.inputs['Value'].default_value=nu
    T.links.new(g.outputs['Position'],m.inputs[0]);T.links.new(m.outputs[0],x.inputs[0]);T.links.new(x.outputs[0],h.inputs['Color']);T.links.new(h.outputs[0],b.inputs['Base Color']);u=T.nodes.new('ShaderNodeBump');u.inputs['Strength'].default_value=relief;T.links.new(x.outputs[0],u.inputs['Height']);T.links.new(u.outputs[0],b.inputs['Normal']);return z
for n in sys.argv[1:]:
    if n=='montgolf':
        s=s_(28);jour();C=[tissu('a','#c8443a'),tissu('b','#f3e3c4'),tissu('c','#2f7f86'),tissu('d','#f3e3c4')]
        P=[(.02,6.9)]+[(2.5*math.sin(math.radians(a))**.86,4.45-2.45*math.cos(math.radians(a))) for a in range(176,58,-5)][::1];P=sorted(P,key=lambda q:-q[1]);P=[(r,z) for r,z in P if z>3.05]+[(1.72,2.86),(1.38,2.4),(1.02,1.95),(.74,1.6),(.62,1.42)]
        tour(P,16,C,6,.045);o=tour([(.66,1.5),(.68,1.4),(.6,1.33)],16,[tissu('e','#7a2f2a')],4)
        L=glb(PR+'FarmCrate_Empty.gltf');q=pivot(L,1,(0,0,0));k=1.25/q['l'];q.scale=(k,k,k*1.9);q.location=(0,0,-.35)
        for a in range(8):
            u=math.radians(22.5+45*a);corde((.6*math.cos(u),.6*math.sin(u),1.4),(.52*(1 if math.cos(u)>0 else -1),.38*(1 if math.sin(u)>0 else -1),0))
        for x in(-.62,.62):L=glb(PR+'Rope_1.gltf');q=pivot(L,1,(90,0,90 if x>0 else -90));k=.5/max(q['h'],q['l']);q.scale=(k,)*3;q.location=(x,-.2,-.35)
        cam((0,-1,.1),8.6,900,1300,0,(0,0,3));sortir('montgolf',1100)
    elif n=='lest':
        s=s_(28);jour();L=glb(PR+'Bag.gltf');pivot(L,1,(0,0,20));e=taille(L);cam((0,-1,.3),e*1.3,500,500);sortir('lest',300)
    elif n[:7]=='petit_b':
        s=s_(28);jour();c={'a':'#2f8f9a','b':'#d8503f'}[n[-1]];z=mat('b',lin(c),.22);z.node_tree.nodes['Principled BSDF'].inputs['Coat Weight'].default_value=.6;z.node_tree.nodes['Principled BSDF'].inputs['Subsurface Weight'].default_value=.2
        P=[(max(.01,math.sin(math.radians(a))*(1 if a<90 else 1-.22*((a-90)/90)**2)),math.cos(math.radians(a))*(1.05 if a<90 else 1.32)) for a in range(0,176,5)]+[(.07,-1.36),(.13,-1.46)]
        tour(P,24,[z],2);corde((0,0,-1.4),(0,0,-2.3),.022,'#e9dcc0');cam((0,-1,.12),4,500,600,0,(0,0,-.5));sortir(n,340)
    elif n=='couteau':
        s=s_(28);jour();L=glb(PR+'Table_Knife.gltf');q=pivot(L,1,(0,0,0));e=taille(L);print([round(q[k],2) for k in('h','l')]);cam((0,-.2,1),e*1.2,600,600,0);sortir('couteau',420)
    elif n=='vanne':
        s=s_(28);nuit();L=glb(Kf('factory-kit','pipe-large-valve'));q=pivot(L,1,(0,0,0));e=taille(L);cam((0,-1,.35),e*1.35,700,700);sortir('vanne',520)
    elif n in('banc_neuf','banc_vieux'): # quatre lattes vues de face, un peu d'au-dessus : là où l'on grave
        v=n=='banc_vieux';s=s_(24);(nuit if v else jour)();random.seed(4);Z_=[image('bo%d'%i,TX_+'tx_wood_table_worn.jpg',12.5+i,(.56,.4,1.15) if v else (.51,.78,3.1),.5 if v else .25) for i in range(3)]
        for i in range(3):
            bpy.ops.mesh.primitive_cube_add(size=1,location=(0,random.uniform(-.03,.03) if v else 0,1.72-1.72*i));o=bpy.context.object;o.scale=(11.5,.5,1.62);o.rotation_euler[1]=random.uniform(-.006,.006) if v else 0;bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);m=o.modifiers.new('b','BEVEL');m.width=.09;m.segments=4;o.data.materials.append(Z_[i])
            for x in(-4.7,4.7):
                bpy.ops.mesh.primitive_uv_sphere_add(radius=.13,location=(x,-.26,1.72-1.72*i));q=bpy.context.object;q.scale=(1,.5,1);q.data.materials.append(mat('clou',lin('#5a5560' if v else '#8d8f96'),.35,.8));bpy.ops.object.shade_smooth()
        bpy.ops.mesh.primitive_plane_add(size=30,location=(0,1.6,0),rotation=(math.radians(90),0,0));bpy.context.object.data.materials.append(mat('fo',lin('#10142e' if v else '#3a4a2c'),.9))
        cam((0,-1,.0),10.6,1500,750);sortir(n,1500,False)
    elif n=='thermo': # un tube de verre et sa boule, sans le liquide
        s=s_(40);nuit();v=mat('v',lin('#cfe6ff'),.05,0,0);b=v.node_tree.nodes['Principled BSDF'];b.inputs['Alpha'].default_value=.22;b.inputs['Coat Weight'].default_value=1
        tour([(.30,-3.6),(.30,3.7)]+[(.30*math.cos(math.radians(a)),3.7+.30*math.sin(math.radians(a))) for a in range(10,91,10)],1,[v],48)
        bo=mat('bo',lin('#ff4fa6'),.12,0,.5,lin('#ff4fa6'));bo.node_tree.nodes['Principled BSDF'].inputs['Coat Weight'].default_value=1;tour([(.62*math.sin(math.radians(a)),-3.95-.62*math.cos(math.radians(a))) for a in range(0,166,8)],1,[bo],48)
        me=mat('me',lin('#8f9cd8'),.3,.8)
        for h in(-3.35,3.75):
            tour([(.33,h-.09),(.38,h-.07),(.38,h+.07),(.33,h+.09)],1,[me],48)
        cam((0,-1,0),9.4,376,1880,0,(0,0,-.25));s.camera.data.sensor_fit='VERTICAL';sortir('thermo',1000,False)
    elif n=='chiffon':
        s=s_(28);jour();L=glb(S+'/qt/og/lowpoly-house-interior-pack/z/Ultimate House Interior Pack - June 2020/OBJ/Bathroom_Towel.obj');pivot(L,1,(0,0,0));e=taille(L)
        for m in bpy.data.materials:
            b=m.node_tree.nodes.get('Principled BSDF') if m.use_nodes else None
            if b:print('mat',m.name);b.inputs['Base Color'].default_value=(*lin('#c9654f' if 'Red' in m.name else '#d9c6a2'),1);b.inputs['Roughness'].default_value=.95
        import bmesh
        from mathutils import noise,Vector
        for o in [o for o in s.objects if o.type=='MESH']: # sans la barre : le linge seul, chiffonné
            print('mats',[m.name for m in o.data.materials],[len([p for p in o.data.polygons if p.material_index==i]) for i in range(len(o.data.materials))])
            b=bmesh.new();b.from_mesh(o.data);k=[i for i,m in enumerate(o.data.materials) if 'Metal' in m.name];bmesh.ops.delete(b,geom=[f for f in b.faces if f.material_index in k],context='FACES')
            for _ in range(3):bmesh.ops.subdivide_edges(b,edges=b.edges[:],cuts=1 if _ else 3,use_grid_fill=True)
            M=o.matrix_world;I=M.inverted()
            for v in b.verts:
                p=M@v.co;q=p/e;n=noise.noise(Vector((q.x*4.5,0,q.z*3)))*.13+noise.noise(Vector((q.x*11,3,q.z*6)))*.045;v.co=I@Vector((p.x+noise.noise(Vector((q.z*3,7,q.x*3)))*.10*e,p.y+n*e,p.z+noise.noise(Vector((q.x*3.4,1,q.z*2)))*.12*e))
            b.normal_update();b.to_mesh(o.data)
            for p in o.data.polygons:p.use_smooth=True
        cam((0,-1,.5),e*1.3,600,600,-24);sortir('chiffon',330)
    elif n=='volant': # la roue de la vanne, à part : elle tourne
        s=s_(28);nuit();L=glb(S+'/oga2/town/Models/GLB format/wheel.glb')
        for m in bpy.data.materials:
            b=m.node_tree.nodes.get('Principled BSDF') if m.use_nodes else None
            if b:
                for l in list(b.inputs['Base Color'].links):m.node_tree.links.remove(l)
                b.inputs['Base Color'].default_value=(*lin('#e0559a'),1);b.inputs['Metallic'].default_value=.3;b.inputs['Roughness'].default_value=.38
        P=[o.matrix_world@Vector(c) for o in L if o.type=='MESH' for c in o.bound_box];D_=[max(p[k] for p in P)-min(p[k] for p in P) for k in range(3)];a=D_.index(min(D_));print('epais',a,[round(x,2) for x in D_]);pivot(L,1,(0,0,0));cam([(1,.0,.0),(0,-1,.0),(0,.0001,1)][a],max(D_)*1.05,560,560);sortir('volant',440,False)
    elif n=='mousse': # une plaque de mousse, sans fond : elle se frotte à la main
        im=Image.open(TX_+'tx_moss_wood.jpg').convert('RGB').rotate(90).resize((1500,1500)).crop((0,350,1500,1100));a=np.asarray(im).astype(np.float32)/255;a=peindre(a,2,.4,.5);lu=(a@np.array([.3,.59,.11],np.float32))[...,None];a=np.clip((lu+(a-lu)*.62)*np.array([.50,.86,1.02],np.float32)*.92,0,1)
        Image.fromarray((a*255).astype(np.uint8)).save(SO+'mousse.webp',quality=86);print('OBJET mousse')
    elif n=='falaise': # de −12 (le fond de la carrière) à +12 (le ciel) ; 0 = la place du village
        s=s_(int(os.environ.get('ECHANT','32')));s.render.threads=3;jour();random.seed(7);W=15.6
        r=image('ro',TX_+'tx_mossy_rock.jpg',6,(.5,.5,1.5),.6);from mathutils import noise
        X,Z=130,130;V=[];F=[]
        for j in range(Z+1):
            for i in range(X+1):
                x=-9+18*i/X;z=-13.2+13.1*j/Z;et=math.floor(z/1.6+.25*noise.noise(Vector((x*.3,0,z*.2))));y=2.2-et*.0+.55*noise.noise(Vector((x*.45,1,z*.55)))+.5*((z/1.6)%1)+max(0,-z-9)*-.5;y-=max(0,abs(x)-5.2)*1.15;V.append((x,y,z))
        for j in range(Z):
            for i in range(X):k=j*(X+1)+i;F.append((k,k+1,k+X+2,k+X+1))
        me=bpy.data.meshes.new('m');me.from_pydata(V,[],F);me.materials.append(r);o=bpy.data.objects.new('m',me);s.collection.objects.link(o)
        for f in me.polygons:f.use_smooth=False
        def sol(z,y0,y1,c,t=None):
            bpy.ops.mesh.primitive_cube_add(size=1,location=(0,(y0+y1)/2,z-.12));o=bpy.context.object;o.scale=(19,y1-y0,.24);o.data.materials.append(t or mat('so',lin(c),.9))
        sol(0,1.6,9,'#6fa046');sol(-12.35,-3,3,'#9c8f7c')
        def met(f,x,y,z,h,rot=0,nu=None):
            L=glb(f);q=pivot(L,1,(0,0,rot));k=h/q['h'];q.scale=(k,)*3;q.location=(x,y,z+h/2);bpy.context.view_layer.update()
        BU=S+'/oga2/builder/Models/objects/obj/';GL=S+'/oga2/builder/Models/objects/obj/'
        for f,x,y,h,ro in(('house',-4.6,4.2,1.9,20),('market',-1.9,3.6,1.1,-15),('mill',5.9,4.6,2.6,-20),('house',2.6,5,1.8,-30),('well',.3,3.1,.8,0),('house',-7,5,2,40)):met(BU+f+'.obj',x,y,0,h,ro)
        for i in range(15):met(NAT+f'CommonTree_{random.randint(1,5)}.gltf',random.uniform(-7.6,7.6),random.uniform(5.6,8),0,random.uniform(1.6,2.8),random.uniform(0,360))
        for i in range(16):met(NAT+random.choice(['Bush_Common.gltf','Bush_Common_Flowers.gltf','Grass_Common_Tall.gltf','Fern_1.gltf']),random.uniform(-7.6,7.6),random.uniform(1.8,2.4),0,random.uniform(.3,.6),random.uniform(0,360))
        for i in range(26):
            x=random.choice([-1,1])*random.uniform(3.4,7.6) if i<16 else random.uniform(-7,7);met(NAT+f'Rock_Medium_{random.randint(1,3)}.gltf',x,random.uniform(-.6,1),-12.35 if i<14 else random.uniform(-11,-2),random.uniform(.5,1.5),random.uniform(0,360))
        for i in range(12):x=random.choice([-1,1])*random.uniform(5,7.4);met(NAT+random.choice(['Fern_1.gltf','Bush_Common.gltf','Grass_Common_Tall.gltf']),x,.6-(abs(x)-5.2)*1.1,random.uniform(-10,-1),random.uniform(.4,.8),random.uniform(0,360))
        met(PR+'Pickaxe_Bronze.gltf',4.3,-1.2,-12.3,.9,30);met(PR+'Crate_Wooden.gltf',-3.6,-1.4,-12.3,.9,18);met(PR+'Barrel.gltf',-4.7,-1.2,-12.3,1,0)
        cam((0,-1,.06),26.6,900,1534,0,(0,0,0));s.camera.data.sensor_fit='VERTICAL';s.camera.data.ortho_scale=26.6;s.render.film_transparent=True;s.render.image_settings.file_format='PNG';s.render.image_settings.color_mode='RGBA';f=S+'/rendu/obj5/falaise.png';s.render.filepath=f;os.path.exists(f) and os.environ.get('GARDE') or bpy.ops.render.render(write_still=True)
        im=Image.open(f).convert('RGBA');w,h=im.size;y=np.linspace(0,1,h)[:,None,None];c=np.array([.28,.52,.80])*(1-np.clip(y*2,0,1))+np.array([.86,.90,.90])*np.clip(y*2,0,1);ciel=Image.fromarray((np.broadcast_to(c,(h,w,3))*255).astype(np.uint8)).convert('RGBA')
        nu=Image.open(S+'/essai5/images/effets/smoke_07.webp').convert('L');nu=Image.merge('RGBA',[nu]*4);random.seed(3)
        for i in range(46):
            g=i%7;cx,cy=[(150,160),(700,90),(480,330),(120,470),(790,430),(330,40),(620,600)][g];t=random.randint(120,250);q=nu.resize((t,int(t*.62)));q=Image.merge('RGBA',[Image.new('L',q.size,v) for v in(255,250,243)]+[q.getchannel('A').point(lambda v:min(255,int(v*1.15)))]);ciel.alpha_composite(q,(max(0,min(w-1,cx+random.randint(-150,110))),max(0,cy+random.randint(-34,26))))
        ciel.alpha_composite(im);a=np.asarray(ciel.convert('RGB')).astype(np.float32)/255;a=np.clip(peindre(a,2,.5,.5)*1.06,0,1)**.92;Image.fromarray((a*255+.5).astype(np.uint8)).save(SO+'falaise.webp',quality=86);print('OBJET falaise')
    elif 'boussole' in n: # la boussole et son aiguille, vues de dessus ; « _n » : la même, chez Naël
        s=s_(40);L=glb(TX_+'seadogs_compass/c.gltf');P={o.name:o for o in L};nu=n.endswith('_n');(nuit if nu else jour)();ai='aiguille' in n
        for m in bpy.data.materials:
            if m.use_nodes and m.node_tree.nodes.get('Principled BSDF'):
                b=m.node_tree.nodes['Principled BSDF'];l=b.inputs['Base Color'].links[0];h=m.node_tree.nodes.new('ShaderNodeHueSaturation');h.inputs['Saturation'].default_value=.55 if nu else 1.05;h.inputs['Value'].default_value=1.5 if nu else 1.75;f_=l.from_socket;m.node_tree.links.new(f_,h.inputs['Color']);m.node_tree.links.new(h.outputs[0],b.inputs['Base Color'])
        P['seadogs_compass_lid'].hide_render=True;q=P['seadogs_compass_needle'];q.rotation_mode='XYZ';q.rotation_euler=(math.radians(90),0,0)if False else q.rotation_euler
        for k,o in P.items():
            if o.type=='MESH' and ai!=(k.endswith('needle')):o.hide_render=True
        o=P['seadogs_compass'];V=[o.matrix_world@Vector(c) for c in o.bound_box];print('boite',[(round(min(v[k] for v in V),3),round(max(v[k] for v in V),3)) for k in range(3)]);q_=[q.matrix_world@v.co for v in q.data.vertices];print('aig',[(round(min(v[k] for v in q_),3),round(max(v[k] for v in q_),3)) for k in range(3)])
        for x in L:
            if x.parent is None:x.scale=(20,)*3;x.location*=20
        bpy.context.view_layer.update()
        if ai: # une moitié colorée, qui montre ; une moitié claire
            q.data.materials.clear()
            for c in(('#37e6ff','#5a6a9c') if nu else('#d8362c','#4a3a2c')):q.data.materials.append(mat('ai',lin(c),.35,.1,(.9 if c=='#37e6ff' else .12),lin(c)))
            q.matrix_world=Matrix.Rotation(math.radians(45),4,'Z')@Matrix.Scale(1.12,4)@q.matrix_world;bpy.context.view_layer.update();C=[q.matrix_world@f_.center for f_ in q.data.polygons];print('axes',max(abs(c.x) for c in C),max(abs(c.y) for c in C))
            ax='x' if max(abs(c.x) for c in C)>max(abs(c.y) for c in C) else 'y'
            for f_,c in zip(q.data.polygons,C):f_.material_index=0 if getattr(c,ax)>0 else 1
            if ax=='x':q.matrix_world=Matrix.Rotation(math.radians(90),4,'Z')@q.matrix_world
        else: # un cadran d'émail tout simple, avec nos quatre lettres
            for x in L:
                if x.parent is None:x.matrix_world=Matrix.Rotation(math.radians(180),4,'Z')@x.matrix_world
            bpy.ops.mesh.primitive_cylinder_add(vertices=96,radius=.615,depth=.02,location=(0,0,.36));bpy.context.object.data.materials.append(mat('em',lin('#1a2350' if nu else '#c9b78e'),.3));CL=lin('#5ff0ff' if nu else '#3a2b1e')
            for k,(l_,x,y) in enumerate((('N',0,.44),('E',.44,0),('S',0,-.44),('O',-.44,0))):
                c=lin('#ff5fc0' if nu else '#c8362c') if l_=='N' else CL;texte(l_,.27 if l_=='N' else .22,mat('l'+l_,c,.4,0,.9 if nu else 0,c),(x,y,.375),(0,0,0),.004)
            for k in range(16):
                if k%4:
                    u=math.radians(22.5*k);bpy.ops.mesh.primitive_uv_sphere_add(radius=.026 if k%2==0 else .016,location=(.5*math.sin(u),.5*math.cos(u),.37));bpy.context.object.data.materials.append(mat('p',CL,.4,0,.7 if nu else 0,CL))
        cam((0,-.0001,1),2.0,560,560,180);sortir(n,420,False)
