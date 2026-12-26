# Les objets du voyage sur la rivière : le radeau sous huit caps, le sac de farine, la perche, l'onde, la roue du moulin qui tourne, la vanne de l'écluse,
# et ce qu'on voit de près dans les trois épreuves des roues (roue du loch, règle de la jetée, cercle de fer, treuil).  python objets_voyage.py nom…
import sys;t=open('/atelier/cinq/objets_ch6.py').read();exec(t[:t.index('\nfor n in sys.argv[1:]:')])
MES=S+'/rendu/obj5/mesures_voyage.json';PPM=110;TW=S+'/oga2/town/Models/GLB format/';SV=S+'/qt/og/lowpoly-survival-pack/z/Survival Pack - Sept 2020/FBX/'
def copie(L,rot,ou=(0,0,0)): # le même modèle, tourné autrement, pour une autre passe
    G=[]
    for o in L:
        if o.type!='MESH':continue
        c=bpy.data.objects.new(o.name,o.data);c.matrix_world=Matrix.Translation(ou)@Matrix.Rotation(math.radians(rot[2]),4,'Z')@Matrix.Rotation(math.radians(rot[1]),4,'Y')@Matrix.Rotation(math.radians(rot[0]),4,'X')@o.matrix_world;s.collection.objects.link(c);G.append(c)
    return G
for n in sys.argv[1:]:
    s=s_(26);random.seed(7);s.render.film_transparent=True
    if n=='essai': # regarder un modèle : essai fichier
        jour();L=glb(sys.argv[2]);lisse(L);p=pivot(L,1,(0,0,float(sys.argv[3]) if len(sys.argv)>3 else 0));print('DIM',[round(v,2) for v in(p['l'],p['h'])],taille(L));cam((0,-1,1),taille(L)*1.5,600,600);sortir('_essai',None);break
    bois=lambda nom='b',nu=(.5,.85,1.5),ech=1.6:plat(nom,TX_+'tx_weathered_planks.jpg',ech,nu,.7)
    def rondin(l,r,x,y,z,m,axe='X',rot=0):
        bpy.ops.mesh.primitive_cylinder_add(vertices=14,radius=r,depth=l,location=(x,y,z));o=bpy.context.object;o.rotation_euler=(0,rad(90),rad(rot)) if axe=='X' else (rad(90),0,rad(rot));o.data.materials.append(m);[setattr(q,'use_smooth',True) for q in o.data.polygons];b=o.modifiers.new('b','BEVEL');b.width=.03;b.segments=3;b.limit_method='ANGLE';return o
    def roue_moulin(d): # la roue à aubes du kit, mise à la taille, face au sud
        L=glb(TW+'watermill.glb');teindre({'hue':(.5,.8,.82)});lisse(L);pivot(L,d/1.8,(0,0,90));return [o for o in L if o.type=='MESH']
    if n=='radeau': # sept rondins liés, deux traverses ; l'avant est du côté des x
        jour();b1=bois('b1',(.5,.9,1.35));b2=bois('b2',(.51,.8,1.6),1.2);G0=[]
        for i in range(7):G0.append(rondin(3.25+random.uniform(-.18,.18),.155,random.uniform(-.06,.06),-.96+i*.32,.02,b1 if i%2 else b2))
        for x in(-1.05,1.05):G0.append(rondin(2.35,.085,x,0,.19,b2,'Y'))
        co=mat('co',lin('#c9b08a'),.95)
        for x in(-1.05,1.05):
            for i in range(7):bpy.ops.mesh.primitive_torus_add(major_radius=.115,minor_radius=.022,major_segments=16,minor_segments=6,location=(x,-.96+i*.32,.17),rotation=(rad(90),0,rad(90)));o=bpy.context.object;o.scale=(1,1.5,1);o.data.materials.append(co);G0.append(o)
        bpy.context.view_layer.update();G=[G0]+[copie(G0,(0,0,22.5*i)) for i in range(1,8)];W=3.9;V=W*R2+.5;passes(n,W,V,.1,G,{'n':8})
    elif n=='sac':
        jour();L=glb(S+'/src/glb/decor_belle.glb');B=[o for o in L if o.name.split('.')[0]=='Bag' or (o.parent and o.parent.name.split('.')[0]=='Bag')]
        for o in L:
            if o not in B:bpy.data.objects.remove(o)
        p=pivot(B,1,(0,0,25));e=taille(B);p.scale=(.62/e,)*3;p.location=(0,0,p['h']*.62/e/2);bpy.context.view_layer.update();passes(n,.9,.9*R2+.6,.25,[[o for o in B if o.type=='MESH']],{})
    elif n=='perche':
        jour();rondin(3.3,.035,0,0,0,bois('b',(.5,.7,1.5),.8));cube((.16,.075,.075),-1.6,0,0,mat('fe',lin('#59607a'),.4,.8),.01);carre(n,3.36,.12,700)
    elif n=='onde': # un rond d'écume, vu de dessus
        fond(s,(0,0,0),0);bl=mat('bl',(1,1,1),.5,0,1.6,(1,1,1))
        for R_,r_ in((1.0,.05),(.72,.022)):bpy.ops.mesh.primitive_torus_add(major_radius=R_,minor_radius=r_,major_segments=72,minor_segments=8);o=bpy.context.object;o.scale=(1,1,.2);o.data.materials.append(bl)
        carre(n,2.2,2.2,220)
    elif n=='roue': # la roue du moulin : douze images pour un quart de tour (elle est la même tous les 90°)
        jour();G0=roue_moulin(3.2);bpy.context.view_layer.update();B_=[(o,o.matrix_world.copy()) for o in G0];G=[G0]
        for i in range(1,12):
            g=[]
            for o,m in B_:c=bpy.data.objects.new(o.name,o.data);c.matrix_world=Matrix.Rotation(rad(7.5*i),4,'Y')@m;s.collection.objects.link(c);g.append(c)
            G.append(g)
        PPM=88;W=3.5;V=(3.2+1.6)*R2+.3;passes(n,W,V,0,G,{'n':12,'d':3.2})
    elif n=='poisson': # un poisson qui saute : six images, du nez en l'air au nez dans l'eau (vu de côté, il file vers l'est)
        jour();L=glb(S+'/oga2/fish/Animated Fish Pack by @Quaternius/FBX/Fish1.fbx');lisse(L);p=pivot(L,1,(0,0,90));e=taille(L);p.scale=(.62/e,)*3;p.location=(0,0,0);bpy.context.view_layer.update();G0=[o for o in L if o.type=='MESH'];B_=[(o,o.matrix_world.copy()) for o in G0];G=[]
        for i in range(6):
            g=[]
            for o,m in B_:c=bpy.data.objects.new(o.name,o.data);c.matrix_world=Matrix.Rotation(rad(-58+i*23.2),4,'Y')@m;s.collection.objects.link(c);g.append(c)
            G.append(g)
        for o in G0:o.hide_render=True
        PPM=110;W=.9;V=.9*R2+.5;passes(n,W,V,0,G,{'n':6})
    elif n=='vanne': # la vanne de l'écluse : un grand panneau de planches cerclé de fer, qui monte entre deux piliers
        jour();b=bois('b',(.5,.8,1.25),2.2);fe=mat('fe',lin('#4b5160'),.45,.8);cube((.5,5.3,2.3),0,0,1.15,b,.04)
        for z in(.35,1.15,1.95):cube((.54,5.34,.12),0,0,z,fe,.01)
        cube((.7,5.5,.22),0,0,2.38,bois('b2',(.5,.8,1.6),1.4),.04)
        for y in(-1.8,1.8):rond(.09,.5,2.6,fe,0,y,12)
        W=1.4;V=(5.5+2.8)*R2+.3;passes(n,W,V,1.3,[[o for o in s.objects if o.type=='MESH']],{'h':2.3,'p':5.3})
    elif n=='roue_face': # la roue du loch, de face, avec sa marque de peinture en bas
        jour();G0=roue_moulin(2.0);cube((.5,.12,.2),0,-.5,-.99,mat('ro',lin('#c8402c'),.5),.03);cam((0,-1,0),2.3,700,700);sortir(n,560)
    elif n=='regle7': # la règle de la jetée : 7 m, un trait tous les 10 cm, un nombre tous les mètres
        jour();b=plat('b',TX_+'tx_weathered_planks.jpg',2.4,(.5,.75,1.75),.6);cube((7.5,.62,.1),3.5,0,0,b,.03);no=mat('no',lin('#3a2417'),.6);ro=mat('ro',lin('#b8432f'),.5)
        for i in range(71):
            g=i%10==0;m5=i%5==0;cube((.035 if g else .02,.3 if g else .2 if m5 else .12,.02),i/10,.31-(.15 if g else .1 if m5 else .06),.05,ro if g else no,.003)
            if g:texte(str(i//10),.24,no,(i/10,-.14,.05),relief=.008)
        cam(HAUT,7.6,2280,200,180,(3.5,0,0));sortir(n,None,False)
    elif n=='piquet':
        jour();rondin(1.1,.045,0,0,.55,bois('b',(.5,.8,1.4),.8),'X');s.objects[-1].rotation_euler=(0,0,0);cube((.42,.03,.26),.24,0,.93,tissu('ti','#c8402c'),.01);cam((0,-1,0),1.3,300,300,0,(0,0,.55));sortir(n,240)
    elif n=='cercle_fer':
        jour();fe=plat('fe',C6+'metal_plate.jpg',1.2,(.6,.5,.9),.3,.4,.8);bpy.ops.mesh.primitive_torus_add(major_radius=1.0,minor_radius=.04,major_segments=160,minor_segments=10);o=bpy.context.object;o.scale=(1,1,1.6);o.data.materials.append(fe);[setattr(q,'use_smooth',True) for q in o.data.polygons];carre(n,2.14,2.14,640)
    elif n=='meule': # la meule, vue de face : une pierre ronde, un trou carré au milieu
        jour();pi=plat('pi',C6+'brown_mud_dry.jpg' if os.path.exists(C6+'brown_mud_dry.jpg') else TX_+'tn_mossy_rock.jpg',1.3,(.5,.12,1.5),.9,.95);rond(1.0,.3,0,pi);cube((.26,.26,.34),0,0,0,mat('tr',lin('#2a221c'),.9),.02)
        for a in range(0,360,30):cube((.62,.03,.02),math.cos(rad(a))*.6,math.sin(rad(a))*.6,.155,mat('st'+str(a),lin('#6f675f'),.9),.004,(0,0,rad(a)))
        carre(n,2.1,2.1,520)
    elif n=='treuil': # le rochet du treuil : huit crans numérotés, où l'on plante la cheville d'arrêt
        jour();fe=plat('fe',C6+'metal_plate.jpg',1.5,(.6,.45,1.0),.3,.4,.8);la=laiton();no=mat('no',lin('#2a221c'),.6);rond(1.0,.14,0,fe);tore(.97,.05,.07,la);rond(.3,.3,.08,bois('b',(.5,.8,1.3),.8));rond(.09,.4,.12,la)
        for i in range(8):
            a=90-i*45-45;x,y=math.cos(rad(a))*.74,math.sin(rad(a))*.74;rond(.085,.3,.02,no,x,y,20);texte(str(i+1),.2,la,(math.cos(rad(a))*.5,math.sin(rad(a))*.5,.075),relief=.012)
        carre(n,2.1,2.1,560)
    elif n=='manivelle': # la manivelle, dressée vers le haut : elle tourne autour de son pied
        jour();fe=mat('fe',lin('#3d4252'),.4,.85);cube((.12,1.0,.07),0,.5,0,fe,.02);rond(.13,.1,0,fe);rond(.075,.42,.2,bois('b',(.5,.8,1.5),.6),0,1.0,16);carre(n,.5,2.3,600)
    elif n=='cheville':
        jour();rond(.075,.3,.1,mat('ro',lin('#c8402c'),.45),0,0,16);rond(.1,.06,.26,mat('ro2',lin('#e25a40'),.45),0,0,16);carre(n,.3,.3,90)
    elif n=='tambour': # un tambour de treuil, de face : la chaîne s'enroule dessus
        jour();b=bois('b',(.5,.85,1.3),1.1);fe=mat('fe',lin('#4b5160'),.45,.8);rond(1.0,.4,0,b,v=48);tore(.98,.05,.2,fe);tore(.5,.03,.2,fe);rond(.16,.5,.05,fe,v=8)
        for a in range(0,360,45):cube((.9,.07,.04),math.cos(rad(a))*.5,math.sin(rad(a))*.5,.2,fe,.01,(0,0,rad(a)))
        carre(n,2.1,2.1,420)
