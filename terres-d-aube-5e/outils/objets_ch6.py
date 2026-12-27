# Les objets du chapitre 6 : poutre et tablier du ponton, miroir et son socle gradué, lanterne, rail, barre, wagon, oreille de Midi, vieille plaque et sa terre, grand cadran, règle de marine.  python objets_ch6.py nom…
import sys;t=open('/atelier/cinq/objets_ch5.py').read();exec(t[:t.index('\nfor n in sys.argv[1:]:')])
C6=S+'/ch6/src/'
def plat(n,f,ech=1,nu=None,relief=.5,rug=.8,metal=0): # une photo de matière, posée à plat selon x et y
    z=image(n,f,ech,nu,relief,rug);next(q for q in z.node_tree.nodes if q.type=='MAPPING').inputs['Rotation'].default_value=(0,0,0);z.node_tree.nodes['Principled BSDF'].inputs['Metallic'].default_value=metal;return z
def rond(r,h,z,m,x=0,y=0,v=96):bpy.ops.mesh.primitive_cylinder_add(vertices=v,radius=r,depth=h,location=(x,y,z));o=bpy.context.object;o.data.materials.append(m);b=o.modifiers.new('b','BEVEL');b.width=.012;b.segments=3;b.limit_method='ANGLE';return o
def tore(R,r,z,m,x=0,y=0):bpy.ops.mesh.primitive_torus_add(major_radius=R,minor_radius=r,major_segments=120,minor_segments=12,location=(x,y,z));o=bpy.context.object;o.data.materials.append(m);[setattr(q,'use_smooth',True) for q in o.data.polygons];return o
HAUT=(0,-.0001,1);rad=math.radians
def carre(n,W,H,px,rogne=False,**k):cam(HAUT,max(W,H),round(px*W/max(W,H)),round(px*H/max(W,H)),180);sortir(n,None,rogne,**k)
for n in sys.argv[1:]:
    s=s_(28);random.seed(7);s.render.film_transparent=True
    if n=='poutre': # 6 m de bois, un trait tous les mètres
        jour();b=plat('b',TX_+'tx_weathered_planks.jpg',2.2,(.5,.85,1.75),.8);cube((6,.3,.22),0,0,0,b,.03);fe=mat('fe',lin('#4b5160'),.45,.8)
        for i in range(1,6):cube((.045,.315,.24),-3+i,0,0,fe,.006)
        carre('poutre',6.1,.4,1500)
    elif n=='tablier': # les planches que l'on pose par-dessus
        jour();b=plat('b',TX_+'tx_weathered_planks.jpg',2.6,(.5,.8,1.7),.8)
        for i in range(17):cube((.33,1.6+random.uniform(-.06,.06),.08),-2.8+i*.35,random.uniform(-.03,.03),0,b,.02,(0,0,rad(random.uniform(-1,1))))
        carre('tablier',6.0,1.8,1100)
    elif n=='miroir6': # vu de dessus : la glace d'un côté (en haut), le dos en laiton de l'autre
        jour();la=laiton();gl=mat('gl',lin('#d9f2ff'),.04,.2,.7,lin('#bfeaff'));cube((2.0,.10,.3),0,-.03,.2,la,.03);cube((1.9,.05,.3),0,.05,.22,gl,.01);rond(.13,.4,.24,la);tore(.13,.025,.44,la);carre('miroir6',2.2,2.2,440)
    elif n=='socle6': # le socle, avec ses graduations tous les 10°
        jour();pi=mat('pi',lin('#8f8a86'),.8);la=laiton();rond(1.0,.12,0,pi);tore(.96,.035,.07,la);tore(.62,.012,.07,la);no=mat('no',lin('#4a3524'),.6)
        for a in range(0,360,10):l=.16 if a%30 else .27;cube((l,.026 if a%30 else .04,.02),math.cos(rad(a))*(.92-l/2),math.sin(rad(a))*(.92-l/2),.07,no,.004,(0,0,rad(a)))
        carre('socle6',2.1,2.1,460)
    elif n=='lanterne6':
        jour();L=glb(S+'/oga2/holiday/Models/GLB format/lantern.glb');lisse(L);pivot(L,1,(0,0,20));cam((0,-1,1),taille(L)*1.5,500,500);sortir('lanterne6',240)
    elif n=='rail6': # un rail de 2,4 m, vu de dessus, debout
        nuit();ac=plat('ac',C6+'metal_plate.jpg',1.5,(.5,.4,1.7),.3,.35,.7);cube((.24,2.4,.05),0,0,0,mat('so',lin('#454f7a'),.5,.6),.02);cube((.11,2.4,.12),0,0,.08,ac,.03);cube((.03,2.36,.02),0,0,.15,mat('br',lin('#c6d6ff'),.15,.9),.008)
        for y in(-1.0,-.33,.33,1.0):
            for x in(-.085,.085):rond(.024,.05,.04,mat('bo',lin('#8794c8'),.3,.8),x,y,8)
        carre('rail6',.4,2.44,900)
    elif n=='barre6': # la barre qui coupe les deux rails
        nuit();ac=plat('ac',C6+'rusty_metal_02.jpg',1.2,(.78,.6,1.35),.4,.5,.5);cube((3.4,.13,.08),0,0,0,ac,.03)
        for x in(-1.55,1.55):rond(.12,.1,.02,ac,x,0,6)
        carre('barre6',3.5,.34,1100)
    elif n=='wagon6':
        nuit();L=glb(Kf('train-kit','train-tram-classic'));teindre({'hue':(.12,.8,.95)});lisse(L);p=pivot(L,1,(0,0,int(sys.argv[2]) if len(sys.argv)>2 and sys.argv[2].isdigit() else 180));print([round(v,2) for v in(p['l'],p['h'])]);cam((0,-1,1),taille(L)*1.6,800,800);sortir('wagon6',420)
    elif n=='oreille6': # une « oreille » de Midi
        nuit();L=glb(S+'/cyb/espace/Roof Radar.glb');teindre({'hue':(.5,.6,1.1)});lisse(L);pivot(L,1,(0,0,20));cam((0,-1,1),taille(L)*1.5,560,560);sortir('oreille6',300)
    elif n=='plaque6': # la plaque du Sanctuaire : bronze, lettres en relief
        jour();br=plat('br',C6+'metal_plate.jpg',1.3,(.545,1.6,1.15),.35,.42,.6);T_=br.node_tree;q=T_.nodes['Principled BSDF'].inputs['Base Color'];T_.links.remove(q.links[0]);q.default_value=(*lin('#7a4d2a'),1);W,H=3.2,1.7;cube((W,H,.12),0,0,0,br,.06);la=mat('la',lin('#a9793c'),.4,.7);cl=mat('cl',lin('#e0b56a'),.3,.8)
        for y in(-1,1):cube((W-.24,.03,.05),0,y*(H/2-.13),.06,la,.01)
        for x in(-1,1):
            cube((.03,H-.24,.05),x*(W/2-.13),0,.06,la,.01)
            for y in(-1,1):rond(.055,.08,.07,cl,x*(W/2-.13),y*(H/2-.13),24)
        texte('GRANDE BALANCE',.25,cl,(0,.5,.06));texte('Pour faire lever le jour, régler le cadran sur',.112,cl,(0,.22,.06),relief=.012);texte('14',.62,cl,(.12,-.25,.06),relief=.03);cube((.27,.085,.06),-.42,-.25,.08,cl,.012);carre('plaque6',3.3,1.8,1320)
    elif n in('terre6','croute6'): # la terre qui la couvre ; la croûte qui remplit un creux
        jour();g=terre=plat('t',C6+'brown_mud_dry.jpg' if os.path.exists(C6+'brown_mud_dry.jpg') else C6+'brown_mud.jpg',1.6,(.5,.8,1.25),1.0,.95)
        if n=='terre6':cube((3.3,1.8,.02),0,0,0,g,.001);carre('terre6',3.3,1.8,1000)
        else:
            for i in range(26):
                x=random.uniform(-.2,.2);r=random.uniform(.03,.062);bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=3,radius=r,location=(x,random.gauss(0,.022),.02));o=bpy.context.object;o.scale=(1.5,1,.6);o.data.materials.append(g);[setattr(q,'use_smooth',True) for q in o.data.polygons]
            carre('croute6',.7,.4,280)
    elif n=='cadran6': # de −30 à 30, zéro en haut ; un trait par unité, un nombre tous les 10
        jour();pl=plat('pl',C6+'metal_plate.jpg',1.6,(.54,1.3,1.6),.25,.4,.35);la=laiton();no=mat('no',lin('#3a2417'),.5);ro=mat('ro',lin('#b8432f'),.5);rond(1.5,.12,0,la);rond(1.4,.06,.05,mat('iv',lin('#c9b283'),.6));tore(1.45,.05,.07,la)
        for v in range(-30,31):
            a=90-v*4.5;l=.24 if v%10==0 else .17 if v%5==0 else .1;m=ro if v<0 else no;cube((l,.036 if v%10==0 else .02,.02),math.cos(rad(a))*(1.32-l/2),math.sin(rad(a))*(1.32-l/2),.085,m,.003,(0,0,rad(a)))
            if v%10==0:texte(str(v).replace('-','−'),.2,m,(math.cos(rad(a))*.93,math.sin(rad(a))*.93,.09),relief=.008)
        carre('cadran6',3.1,3.1,900)
    elif n=='aiguille6':
        jour();a=mat('a',lin('#20303c'),.35,.6);cube((.1,1.2,.04),0,.5,.05,a,.02);cube((.24,.4,.04),0,-.24,.05,a,.04);rond(.13,.09,.08,laiton());carre('aiguille6',2.5,2.5,560)
    elif n=='regle6': # une règle de marine : bois clair, bord en laiton. L'axe est au milieu du petit rond, à gauche.
        jour();b=plat('b',TX_+'tx_raw_plank_wall.jpg',3,(.5,.9,1.25),.25,.5);la=laiton();cube((5.7,.2,.05),2.85,-.1,0,b,.012);cube((5.7,.028,.07),2.85,-.004,.01,la,.006);rond(.17,.09,.02,la);rond(.05,.12,.04,mat('no',lin('#3a2417'),.5))
        for i in range(1,56):cube((.012,.05 if i%5 else .1,.01),i*.1,-.05 if i%5 else -.075,.03,mat('tr',lin('#4a3018'),.6),.001)
        cam(HAUT,6.0,1500,125,180,(2.75,0,0));sortir('regle6',None,False)
    elif n=='ligne6': # la ligne graduée de la discussion : de −12 à 12
        jour();b=plat('b',TX_+'tx_raw_plank_wall.jpg',3,(.5,.95,1.2),.25,.5);la=laiton();cube((13.2,1.15,.08),0,0,0,b,.06);cube((12.6,.05,.05),0,.16,.05,la,.01)
        for v in range(-12,13):
            z_=v==0;m=mat('z',lin('#2f7f86' if z_ else '#b8432f' if v<0 else '#3a2417'),.5);cube((.07 if v%5==0 else .04,.42 if v%5==0 else .26,.04),v*.5,.16,.07,m,.008)
            if v%2==0 or v%5==0:texte(str(v).replace('-','−'),.36 if z_ else .27,m,(v*.5,-.27,.06),relief=.01)
        cam(HAUT,13.4,1600,150,180,(0,0,0));sortir('ligne6',None,False)
