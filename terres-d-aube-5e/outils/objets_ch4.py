# Les objets du chapitre 4 : garde-neige, boules, roues du forain, glaçons, étoffes, verrous, manivelle, la cheminée aux deux époques, boîte et foulard.  python objets_ch4.py nom…
import sys;t=open('/atelier/cinq/objets_ch3.py').read();exec(t[:t.index('\nfor n in sys.argv[1:]:')])
TX4=S+'/ch4/src/';HO=S+'/oga2/holiday/Models/FBX format/'
GR,PAS,RESTE=(7,4),5,2;TOMBEES=[3,7,9,13,20,22,26,27];CHAUDES=[24,25,26,17,18]
def cube(l,x,y,z,m,b=.03,r=(0,0,0)):
    bpy.ops.mesh.primitive_cube_add(size=1,location=(x,y,z));o=bpy.context.object;o.scale=l;o.rotation_euler=r;bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);v=o.modifiers.new('b','BEVEL');v.width=b;v.segments=4;o.data.materials.append(m);return o
def neige(n='ne'):
    z=mat(n,lin('#aebcd6'),.8);b=z.node_tree.nodes['Principled BSDF'];b.inputs['Subsurface Weight'].default_value=.25;T=z.node_tree;w=T.nodes.new('ShaderNodeTexNoise');w.inputs['Scale'].default_value=7;w.inputs['Detail'].default_value=8;u=T.nodes.new('ShaderNodeBump');u.inputs['Strength'].default_value=.35;T.links.new(w.outputs[0],u.inputs['Height']);T.links.new(u.outputs[0],b.inputs['Normal']);return z
def glace(c='#9fd4ff'):
    z=mat('gl',lin(c),.12);b=z.node_tree.nodes['Principled BSDF'];b.inputs['Subsurface Weight'].default_value=.6;b.inputs['Coat Weight'].default_value=1;return z
for n in sys.argv[1:]:
    s=s_(28);random.seed(7)
    if n in('piquet','traverse'):
        jour();b=image('b',TX_+'tx_weathered_planks.jpg',1.7,(.52,.75,1.7),.5)
        if n=='piquet':cube((.17,.14,1.02),0,0,.51,b,.03);q=cube((.2,.17,.06),0,0,1.03,neige(),.03);cam((0,-1,.75),1.25,300,600,0,(0,0,.52));s.camera.data.sensor_fit='VERTICAL';sortir('piquet',420,False)
        else:
            cube((1.34,.08,.19),0,0,0,b,.025);cube((1.2,.09,.035),0,0,.105,neige(),.017)
            for x in(-.6,.6):
                bpy.ops.mesh.primitive_uv_sphere_add(radius=.025,location=(x,-.045,0));bpy.context.object.data.materials.append(mat('cl',lin('#4a4d56'),.35,.9))
            cam((0,-1,.75),1.5,900,220);sortir('traverse',560)
    elif n=='boule':
        jour();bpy.ops.mesh.primitive_uv_sphere_add(radius=.5,segments=48,ring_count=32);o=bpy.context.object;bpy.ops.object.shade_smooth();v=o.modifiers.new('d','DISPLACE');t_=bpy.data.textures.new('t','CLOUDS');t_.noise_scale=.35;v.texture=t_;v.strength=.13;o.data.materials.append(neige());cam((0,-1,.6),1.2,400,400);sortir('boule',200)
    elif n[:5]=='roue_': # huit secteurs ; ceux qui gagnent sont dorés
        k=int(n[-1]);G={'0':[0,3,5],'1':[1,5],'2':[2]}[str(k)];jour();C=[tissu('r','#c8443a'),tissu('v','#2f7f86')];O_=mat('or',lin('#f2b632'),.28,.6);cr=mat('cr',lin('#f3e3c4'),.5);N=8
        for i in range(N):
            a0=2*math.pi*i/N;V=[(0,0,0)]+[(math.sin(a0+j/12*2*math.pi/N)*1.0,0,math.cos(a0+j/12*2*math.pi/N)*1.0) for j in range(13)];V+=[(x,.1,z) for x,_,z in V];F=[(0,j+1,j+2) for j in range(12)];me=bpy.data.meshes.new('s');me.from_pydata(V,[],F);o=bpy.data.objects.new('s',me);s.collection.objects.link(o);me.materials.append(O_ if i in G else C[i%2]);me.update()
            cube((.022,.05,1.0),math.sin(a0)*.5,-.01,math.cos(a0)*.5,cr,.008,(0,a0,0))
            bpy.ops.mesh.primitive_uv_sphere_add(radius=.045,location=(math.sin(a0)*1.03,-.05,math.cos(a0)*1.03));bpy.context.object.data.materials.append(O_)
            if i in G: # une étoile sur ce qui gagne
                a=a0+math.pi/N;P=[]
                for j in range(10):
                    r=.13 if j%2==0 else .058;P.append((math.sin(a)*.66+r*math.sin(j*math.pi/5+a),-.03,math.cos(a)*.66+r*math.cos(j*math.pi/5+a)))
                me=bpy.data.meshes.new('e');me.from_pydata([(math.sin(a)*.66,-.05,math.cos(a)*.66)]+P,[],[(0,j+1,(j+1)%10+1) for j in range(10)]);o=bpy.data.objects.new('e',me);s.collection.objects.link(o);me.materials.append(mat('bl',lin('#fffbe8'),.4))
        bpy.ops.mesh.primitive_torus_add(major_radius=1.03,minor_radius=.07,major_segments=96,rotation=(math.radians(90),0,0));bpy.context.object.data.materials.append(mat('ce',lin('#6b3a22'),.45));bpy.ops.object.shade_smooth()
        bpy.ops.mesh.primitive_uv_sphere_add(radius=.14,location=(0,-.03,0));bpy.context.object.data.materials.append(O_);bpy.ops.object.shade_smooth();cam((0,-1,0),2.3,900,900);sortir(n,640,False)
    elif n=='fleche':
        jour();me=bpy.data.meshes.new('f');me.from_pydata([(-.3,0,.5),(.3,0,.5),(0,0,-.5),(-.3,.2,.5),(.3,.2,.5),(0,.2,-.5)],[],[(0,2,1),(3,4,5),(0,1,4,3),(1,2,5,4),(2,0,3,5)]);o=bpy.data.objects.new('f',me);s.collection.objects.link(o);v=o.modifiers.new('b','BEVEL');v.width=.07;v.segments=5;me.materials.append(mat('f',lin('#f4ead2'),.3));cam((0,-1,.15),1.3,300,360);sortir('fleche',150)
    elif n=='glacon':
        nuit();z=glace('#7fb4f0')
        for x,y,h,l in((0,0,1.0,.62),(-.3,-.12,.62,.4),(.32,-.1,.74,.42),(.02,-.3,.42,.44)):cube((l,l*.8,h),x,y,h/2,z,.09,(random.uniform(-.08,.08),random.uniform(-.1,.1),random.uniform(-.5,.5)))
        cube((1.0,.62,.12),0,-.1,.04,neige(),.05);cam((0,-1,.9),1.75,560,560,0,(0,0,.42));sortir('glacon',360)
    elif n=='neige_tas':
        nuit();bpy.ops.mesh.primitive_uv_sphere_add(radius=1,segments=96,ring_count=64);o=bpy.context.object;bpy.ops.object.shade_smooth();o.scale=(.62,.5,.2);bpy.ops.object.transform_apply(scale=True)
        for e,f in((.42,.24),(.13,.07)):
            v=o.modifiers.new('d','DISPLACE');t_=bpy.data.textures.new('t','CLOUDS');t_.noise_scale=e;v.texture=t_;v.strength=f;v.texture_coords='GLOBAL'
        o.data.materials.append(neige())
        cam((0,-1,1),1.5,520,420);sortir('neige_tas',300)
    elif n[:7]=='etoffe_': # un carreau de couverture, matelassé et cousu
        nuit();c={'x':(.5,.9,1.0),'1':(.5,.9,1.0)}[n[-1]];f=TX4+('knitted_fleece.jpg' if n[-1]=='x' else 'wool_boucle.jpg');bpy.ops.mesh.primitive_grid_add(x_subdivisions=60,y_subdivisions=60,size=2,rotation=(math.radians(90),0,0));o=bpy.context.object;bpy.ops.object.transform_apply(rotation=True)
        for v in o.data.vertices:v.co.y=-.16*(1-abs(v.co.x)**5)**.5*(1-abs(v.co.z)**5)**.5+.012*math.sin(v.co.x*22)*math.sin(v.co.z*22) if max(abs(v.co.x),abs(v.co.z))<1 else 0
        bpy.ops.object.shade_smooth();z=image('e',f,1.6,(.5,.0,1.5),.4);T=z.node_tree;h=next(x for x in T.nodes if x.type=='HUE_SAT');m=T.nodes.new('ShaderNodeMix');m.data_type='RGBA';m.blend_type='MULTIPLY';m.inputs[0].default_value=1;m.inputs[7].default_value=(*lin('#4fc7ee' if n[-1]=='x' else '#ff6fb8'),1);T.links.new(h.outputs[0],m.inputs[6]);T.links.new(m.outputs[2],T.nodes['Principled BSDF'].inputs['Base Color']);o.data.materials.append(z);fil=mat('fi',lin('#f2f6ff'),.6)
        for i in range(9):
            p=-.8+.2*i
            for x,zz,l in((p,.87,(.11,.05,.03)),(p,-.87,(.11,.05,.03)),(.87,p,(.03,.05,.11)),(-.87,p,(.03,.05,.11))):cube(l,x,-.12,zz,fil,.012)
        cam((0,-1,0),2,520,520);sortir(n,260,False)
    elif n=='verrou_barre':
        nuit();me=mat('m',lin('#8d97c4'),.3,.9);cube((2.2,.34,.42),0,0,0,me,.12)
        for x in(-.8,0,.8):
            bpy.ops.mesh.primitive_cylinder_add(radius=.11,depth=.1,location=(x,-.2,0),rotation=(math.radians(90),0,0));bpy.context.object.data.materials.append(mat('v',lin('#4b557e'),.35,.9));bpy.ops.object.shade_smooth()
        cube((.2,.12,.46),0,-.16,0,mat('l',lin('#2fe0ff'),.2,0,3.5,lin('#2fe0ff')),.03) if 0 else None;cam((0,-1,.25),2.5,900,300);sortir('verrou_barre',560)
    elif n=='manivelle':
        nuit();me=mat('m',lin('#8d97c4'),.32,.9);so=mat('s',lin('#3f4a78'),.4,.8);bo=image('b',TX_+'tx_wood_table_worn.jpg',2.2,(.52,.7,1.4),.3)
        bpy.ops.mesh.primitive_torus_add(major_radius=.86,minor_radius=.09,major_segments=80,rotation=(math.radians(90),0,0));bpy.context.object.data.materials.append(me);bpy.ops.object.shade_smooth()
        for a in range(0,180,45):cube((1.7,.09,.1),0,.02,0,so,.03,(0,math.radians(a),0))
        bpy.ops.mesh.primitive_cylinder_add(radius=.24,depth=.26,location=(0,-.03,0),rotation=(math.radians(90),0,0));bpy.context.object.data.materials.append(me);bpy.ops.object.shade_smooth()
        bpy.ops.mesh.primitive_uv_sphere_add(radius=.19,location=(0,-.2,.86));bpy.context.object.data.materials.append(bo);bpy.ops.object.shade_smooth();cam((0,-1,0),2.2,800,800);sortir('manivelle',520)
    elif n in('mur_celeste','mur_nael'): # la cheminée de pierre, de face ; les mêmes pierres, soixante ans plus tard
        v=n[-1]=='l';(nuit if v else jour)();L,H=GR;M=[image('p%d'%i,TX4+'rock_face_03.jpg',2.6+.5*i,(.5,.35,a*(1.5 if v else 2.2)),.7,.9) for i,a in enumerate((.85,1.0,1.18))];jt=mat('jo',lin('#141a33' if v else '#6b5a48'),.95);cube((L*1.0+.1,.3,H*.7+.1),0,.45,0,jt,.02)
        for k in range(L*H):
            i,j=k%L,k//L;x=(i-(L-1)/2)*1.0;zz=((H-1)/2-j)*.7;a,b,c=(random.uniform(-.02,.02) for _ in range(3));m=M[random.randrange(3)];no=random.random()
            if v and k+1 in TOMBEES:continue
            o=cube((.93,.6,.63),x,.12+(.05*no if not v else .12*no),zz,m,.09,(a,b*(2 if v else 1),c));w=o.modifiers.new('s','SUBSURF');w.levels=w.render_levels=2;w.subdivision_type='SIMPLE';d=o.modifiers.new('d','DISPLACE');t_=bpy.data.textures.new('t','CLOUDS');t_.noise_scale=.3;d.texture=t_;d.strength=.09;d.texture_coords='GLOBAL'
        cam((0,-1,0),L*1.0,1750,1225);s.camera.data.sensor_fit='HORIZONTAL';sortir(n,1400,False)
    elif n=='boite_s':
        jour();L=glb(PR+'Chest_Wood.gltf');q=pivot(L,1,(0,0,0));e=taille(L);cam((0,-1,.7),e*1.3,700,600);sortir('boite_s',420)
    elif n=='foulard': # une écharpe de laine rouge, pliée, les franges dehors
        jour();z=image('f',TX4+'knitted_fleece.jpg',2.4,(1.9,.28,.3),.9,.95);z2=image('f2',TX4+'knitted_fleece.jpg',2.4,(2.4,1.7,1.4),.9,.95)
        def nappe(l,L,x,y,h,m,rot,k):
            bpy.ops.mesh.primitive_grid_add(x_subdivisions=48,y_subdivisions=48,size=1,location=(0,0,0));o=bpy.context.object
            for v in o.data.vertices:
                u,w=v.co.x,v.co.y;v.co=(u*l,w*L,.035*math.sin(9*u+k)*math.cos(5*w+k*2)+.05*(abs(u*2)**6)*-1)
            o.location=(x,y,h);o.rotation_euler=(0,0,rot);q=o.modifiers.new('s','SOLIDIFY');q.thickness=.1;q=o.modifiers.new('b','BEVEL');q.width=.04;q.segments=3;o.data.materials.append(m);bpy.ops.object.shade_smooth();return o
        nappe(1.5,.46,.1,-.38,.05,z,-.22,2);nappe(1.25,.95,0,.05,.18,z,.05,0);nappe(1.2,.9,.02,.08,.31,z,-.04,4);nappe(.16,.86,.38,.08,.36,z2,-.04,4);nappe(.16,.86,-.3,.08,.36,z2,-.04,1)
        for i in range(9):
            for sx in(-1,1):
                if sx<0:continue
                a=-.22;x=.1+.78*math.cos(a)-(-.2+i*.05)*math.sin(a);y=-.38+.78*math.sin(a)+(-.2+i*.05)*math.cos(a);bpy.ops.mesh.primitive_cylinder_add(radius=.022,depth=.2,location=(x+.06,y-.01,.04),rotation=(0,math.pi/2,a+random.uniform(-.2,.2)));bpy.context.object.data.materials.append(z)
        cam((0,-1,1),2.0,700,560,0,(.1,-.05,.12));sortir('foulard',420)
    elif n=='ardoise':
        jour();cube((2.0,.1,.8),0,.02,0,image('b',TX_+'tx_weathered_planks.jpg',2.2,(.52,.8,1.5),.5),.08);cube((1.8,.1,.62),0,-.03,0,mat('a',lin('#2b3a3c'),.8),.04);cam((0,-1,0),2.05,900,370);sortir('ardoise',560,False)
