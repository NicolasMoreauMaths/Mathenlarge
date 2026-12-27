# Les images du voyage vers Givrepic : la benne de la télébenne (entière, et son seul bord de devant, qui passe devant les voyageurs), la luge sous trois caps,
# la porte de la piste, et les matières des patrons de la bâchière (toile, planches).   python objets_cimes.py nom…
import sys;t=open('/atelier/cinq/objets_voyage.py').read();exec(t[:t.index('\nfor n in sys.argv[1:]:')])
MES=S+'/essai5/contenu/voyages/cimes_objets.json';PPM=110;HO=S+'/oga2/holiday/Models/GLB format/'
def monde(nom,W,V,zc,**extra): # une image du monde : W mètres de large, V de haut à l'écran ; pied = où tombe le point (0,0,0)
    vue(W,V,zc);sortir(nom,None,False);M=json.load(open(MES)) if os.path.exists(MES) else {};M[nom]={'l':round(W,3),'haut':round(V,3),'pied':round(.5+zc*R2/V,4),**extra};json.dump(M,open(MES,'w'),indent=1);print('MONDE',nom,M[nom],flush=True)
for n in sys.argv[1:]:
    s=s_(40);random.seed(7);s.render.film_transparent=True;jour()
    ac=mat('ac',lin('#5a6072'),.45,.7);so=mat('so',lin('#3a3f4e'),.55,.6);bo=plat('bois',TX_+'tx_weathered_planks.jpg',1.2,(.52,1.15,1.25),.6);ro=mat('ro',lin('#b8402c'),.6);bl=mat('bl',lin('#f1efe6'),.7)
    if n in('benne','benne_dv'): # une caisse de planches cerclée de fer, 1,9 m sur 1,15 ; deux bras, un chariot à deux galets sur le câble, la manivelle
        L,P_,H=1.9,1.15,.82;A=[];D_=[] # ce qui est derrière les voyageurs, ce qui est devant
        A.append(cube((L,P_,.07),0,0,.035,bo,.01));A.append(cube((L,.06,H),0,P_/2-.03,H/2,bo,.01))
        for x in(-L/2+.03,L/2-.03):A.append(cube((.06,P_,H),x,0,H/2,bo,.01))
        D_.append(cube((L,.06,H),0,-P_/2+.03,H/2,bo,.01));D_.append(cube((L+.06,.05,.07),0,-P_/2,H-.02,ac,.01));D_.append(cube((L+.06,.05,.07),0,-P_/2,.12,ac,.01))
        for x in(-L/2,L/2):D_.append(cube((.07,.07,H+.02),x,-P_/2,H/2,ac,.01));A.append(cube((.07,.07,H+.02),x,P_/2,H/2,ac,.01))
        A.append(cube((L+.06,.05,.07),0,P_/2,H-.02,ac,.01))
        for x in(-L/2+.02,L/2-.02):A.append(cube((.07,.07,1.55),x,0,H+.72,ac,.015))
        A.append(cube((L+.1,.09,.09),0,0,H+1.5,ac,.02));A.append(cube((.5,.16,.2),0,0,H+1.62,so,.03))
        for x in(-.17,.17):
            o=rond(.13,.07,0,ac,0,0,40);o.rotation_euler=(rad(90),0,0);o.location=(x,0,H+1.8);A.append(o)
        o=rond(.2,.05,0,so,0,0,40);o.rotation_euler=(rad(90),0,0);o.location=(L/2-.16,-.12,H+.35);A.append(o);A.append(cube((.05,.14,.05),L/2-.16,-.2,H+.5,ro,.01))
        for o in (A if n=='benne_dv' else []):o.hide_render=True
        monde(n,2.5,2.95,1.28)
    elif n in('luge_0','luge_g','luge_d'): # la grande luge de Givrepic, qui descend vers le bas de l'écran
        L=glb(HO+'sled-long.glb');teindre({'hue':(.53,.55,.72)});lisse(L);Q=[o.matrix_world@Vector(c) for o in L if o.type=='MESH' for c in o.bound_box];ly=max(q.y for q in Q)-min(q.y for q in Q);p=pivot(L,1,(0,0,{'luge_0':0,'luge_g':-20,'luge_d':20}[n]));k=1.75/max(ly,p['l'],.01);print('DIM',p['l'],ly,p['h']);p.scale=(k,)*3;p.location=(0,0,p['h']*k/2);bpy.context.view_layer.update()
        monde(n,2.0,2.1,.2)
    elif n=='porte': # une porte de la piste : deux piquets, une corde, des fanions, la planche du numéro
        for x in(-1.2,1.2):cube((.09,.09,2.3),x,0,1.15,bo,.02);rond(.07,.06,2.33,ro,x,0,20)
        corde((-1.2,0,2.18),(1.2,0,2.18),.014);cube((1.15,.04,.62),0,-.02,1.78,bl,.02);cube((1.21,.03,.68),0,0,1.78,so,.02)
        for i,x in enumerate((-.95,-.72,.72,.95)):cube((.16,.012,.2),x,0,2.06,ro if i%2==0 else bl,.004)
        monde('porte',2.8,2.6,1.2)
    elif n in('tambour','tambour_h'): # le tambour du deuxième câble, sur son berceau de planches ; nu (le câble enroulé), ou sous sa housse de toile
        for x in(-.36,.36):cube((.08,.5,.62),x,0,.31,bo,.02)
        cube((.9,.6,.07),0,0,.035,bo,.02)
        if n=='tambour':
            o=rond(.25,.56,0,so,0,0,48);o.rotation_euler=(0,rad(90),0);o.location=(0,0,.62)
            for x in(-.29,.29):q=rond(.31,.03,0,ac,0,0,48);q.rotation_euler=(0,rad(90),0);q.location=(x,0,.62)
            for i in range(9):q=tore(.262,.016,0,mat('cb',lin('#2b303c'),.5,.6));q.rotation_euler=(0,rad(90),0);q.location=(-.2+i*.05,0,.62)
        else:
            to=tissu('to','#6f5f44');o=rond(.33,.66,0,to,0,0,48);o.rotation_euler=(0,rad(90),0);o.location=(0,0,.62)
            for x in(-.33,.33):q=tore(.33,.012,0,mat('fi',lin('#6b4a2e'),.8));q.rotation_euler=(0,rad(90),0);q.location=(x,0,.62)
        monde(n,1.3,1.5,.5)
    elif n in('toile','planches','fer'): # un carré de matière, vu d'en haut, pour les faces des patrons
        if n=='toile':m=tissu('to','#b7a27a');T_=m.node_tree;w=T_.nodes.new('ShaderNodeTexBrick');w.inputs['Scale'].default_value=26;w.inputs['Mortar Size'].default_value=.012;w.inputs['Color1'].default_value=(*lin('#bca77c'),1);w.inputs['Color2'].default_value=(*lin('#ad9870'),1);w.inputs['Mortar'].default_value=(*lin('#8a7650'),1);T_.links.new(w.outputs[0],T_.nodes['Principled BSDF'].inputs['Base Color'])
        elif n=='planches':m=bo
        else:m=ac
        cube((2,2,.04),0,0,0,m,.001);carre(n,2,2,256)
