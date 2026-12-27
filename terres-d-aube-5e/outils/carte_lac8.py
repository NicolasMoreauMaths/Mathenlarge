# Le lac sous la ville : le gué des Passeurs de Mirelac, soixante ans plus tard. Zénith a été bâtie par-dessus ; l'eau luit encore un peu. Même plan que carte_lac8s.py.
# Fabrique cinq/zones/lac8/carte.json (pour cinq/ruines.py). La moitié sud du ponton tient encore ; la moitié nord a disparu : Naël la refera, à l'envers de l'autre.
import json,os,math,numpy as np
S='/atelier';FD=json.load(open(S+'/cinq/zones/fonds/carte.json'));PO=json.load(open(S+'/jeu/contenu/zones/lac8s/carte.json'));rng=np.random.default_rng(88)
PC={'matiere':'pierre_claire'};CA=lambda n:'oga2/castle/Models/GLB format/'+n+'.glb'
O0=(0,1);U=1.5;GUE=[(-5,-6),(-5,-5),(-4,-5),(-4,-4),(-3,-4),(-2,-4),(-2,-3),(-1,-3),(-1,-2)];W=lambda c:(O0[0]+U*c[0],O0[1]+U*c[1]);SUD,NORD=-7.6,9.6
MO={k:v for k,v in FD['modeles'].items() if k in('Imm_a','Imm_h','Imm_i','Imm_l','Imm_n','gravats','gravats2','bloc','poutre','muret','muret2','Caisse','Caisse_l','Coffre','Ecran','Ecran_p','Cuve','Fut','Borne','Capsule','Plaque','Radar','Antenne','Barriere','Panneau','Tuyaux','Mort_a','Mort_b','Roc','Roc2','tole_p','baril','seau','Herbe_c','Fougere','barque','bache','palette','lampadaire','citerne','conteneur_a','conteneur_b','Bench','pneu')}
MO.update({'Tour_r':[CA('tower-hexagon-base'),2.0,0,PC],'Tour_m':[CA('tower-hexagon-mid'),2.3,0,PC],'Grille':[CA('metal-gate'),3.0,0,{'nuance':[.5,.3,.5]}],'Fontaine':['oga2/town/Models/GLB format/fountain-round-detail.glb',1.25,0,PC],'Socle':[CA('tower-hexagon-base'),.95,0,PC],
 'Cristal_b':['oga4/cristaux/crystal_2_bevel.glb',2.2,0,{'luit':'cyan','eclat':.55}],'Cristal_c':['oga4/cristaux/crystal_4_bevel.glb',1.3,0,{'luit':'rose','eclat':.4}],'Cristal_a':['oga4/cristaux/crystal_3_bevel.glb',1.6,0,{'luit':'violet','eclat':.4}]})
D={'_lisez-moi':'Le lac sous la ville : le gué des Passeurs, soixante ans après. Fabriqué par outils/carte_lac8.py. Même plan que le souvenir de Mamina (lac8s).','nom':'Zénith','sous':'Le lac sous la ville','cadre':dict(PO['cadre']),'marche':dict(PO['marche']),'modeles':MO,
 'sol':{'maille':.2,'clair':.78,'teinte':'#5f6aa0','vif':.25},'ambiance':{'ciel':'#3e4c9c','force_ciel':1.35,'lune':'#a2b6ff','force_lune':2.3},'plans_maisons':PO['plans_maisons'],
 'fosses':[{'de':SUD,'a':NORD,'fond':-.55,'eau':'#07102c','lueur':'#144a86','force':.2}]}
O,B,C=[],[],[]
def o(n,x,y,r=0,e=1,z=0,p=None,b=None,c=False):
    O.append([n,round(float(x),2),round(float(y),2),r,e,0,round(float(z),2),p])
    if b:
        w,h=(b,b) if not isinstance(b,(list,tuple)) else b;R=[round(float(v),2) for v in(x-w,y-h,x+w,y+h)];B.append(R)
        if c:C.append(R)
# --- l'îlot, coulé dans le béton ; la borne et son cristal y sont toujours ---
D['boites']=[[-3.75,-2.75,-.6,3.75,4.75,.0,'beton'],[-3.9,-2.9,-.6,3.9,-2.75,.1,'acier_s'],[-3.9,4.75,-.6,3.9,4.9,.1,'acier_s'],[-3.9,-2.9,-.6,-3.75,4.9,.1,'acier_s'],[3.75,-2.9,-.6,3.9,4.9,.1,'acier_s']]
D['socles']=[[0,1,1.05,.42]];o('Cristal_b',0,1,20,.6,.42,b=.9);o('Bench',2.5,2.3,-70,.8,b=.5);o('gravats',-2.4,3.2,30,.7,b=.4);o('Borne',-2.6,-1.4,0,1,b=.4)
# --- la moitié sud du ponton : des caillebotis d'acier, encore debout ---
P=[W(c) for c in GUE]
for i in range(len(P)-1):
    (x0,y0),(x1,y1)=P[i],P[i+1];D['boites'].append([min(x0,x1)-.72,min(y0,y1)-.72,-.6,max(x0,x1)+.72,max(y0,y1)+.72,.05+.004*i,'beton'])
D['neons']=[[x-.1,y-.1,.06,x+.1,y+.1,.1,'cyan'] for x,y in P[1:-1]]
# --- l'eau : tout est fermé, sauf le ponton, l'îlot, et les sept cases du nord où Naël posera ses plaques ---
LIBRE={c for c in GUE}|{(-c[0],-c[1]) for c in GUE}|{(i,j) for i in range(-2,3) for j in range(-2,3)}
for j in range(-5,6):
    i=-18
    while i<=18:
        if (i,j) in LIBRE:i+=1;continue
        k=i
        while k+1<=18 and (k+1,j) not in LIBRE:k+=1
        B.append([O0[0]+U*(i-.5) if i>-18 else -27,O0[1]+U*(j-.5),O0[0]+U*(k+.5) if k<18 else 27,O0[1]+U*(j+.5)]);i=k+1
B+=[[-27,SUD-.1,-8.25,-7.25],[-6.75,SUD-.1,27,-7.25],[-27,9.25,6.75,NORD+.1],[8.25,9.25,27,NORD+.1]]
D['neons']+=[[-26,SUD+.0,.02,-8.3,SUD+.05,.07,'cyan'],[-6.7,SUD+.0,.02,26,SUD+.05,.07,'cyan'],[-26,NORD-.05,.02,6.7,NORD,.07,'rose'],[8.3,NORD-.05,.02,26,NORD,.07,'rose']]
for x in(-21,-15,-9.4,-5.6,0,6,12,18,23):D['boites'].append([x-.14,SUD-.05,0,x+.14,SUD+.25,.7,'acier'])
for x in(-21,-15,-9,-3,3,5.9,9.1,15,21):D['boites'].append([x-.14,NORD-.25,0,x+.14,NORD+.05,.7,'acier'])
# --- les piliers de la ville : des moignons dans l'eau, les grands tout au fond et sur les bords ---
for x,y,h in((-15.5,-1.5,1.6),(13.5,4,2.2),(-20,5.5,1.2),(19.5,-3.5,1.4),(-10,6.5,.9),(9.5,-4.5,1.1)):D['boites'].append([x-1,y-1,-.6,x+1,y+1,h,'beton'])
for x,h in((-20,22),(-7.5,26),(7.5,26),(20,22)):D['boites'].append([x-1.6,27.6,0,x+1.6,30.4,h,'beton']);B.append([x-1.6,27.4,x+1.6,31])
for y in(-14,2,17):D['boites']+=[[-27.5,y-1.5,0,-24.6,y+1.5,24,'beton'],[24.6,y-1.5,0,27.5,y+1.5,24,'beton']]
D['anneaux']=[[-15.5,-2.55,1.0,.7,.04,'cyan',5],[13.5,2.95,1.4,.7,.04,'rose',5]]
# --- la rive sud : le hameau du gué, en ruine ; les pompes de Midi boivent le lac ---
D['maisons']=[{'modele':'auberge','ou':[12.6,-14.6],'tourne':-6,'trous':.6,'murs':.3,'clair':.64},{'modele':'cabane','ou':[-16.6,-13.6],'tourne':8,'trous':.55,'murs':.25,'clair':.66},{'modele':'maison','ou':[-8.6,-16.4],'tourne':-4,'trous':.7,'murs':.5,'clair':.66},
 {'modele':'cabane','ou':[-12.4,19.6],'tourne':10,'trous':.66,'murs':.4,'clair':.66},{'modele':'maison','ou':[14.6,19.6],'tourne':-12,'trous':.6,'murs':.3,'clair':.64},{'modele':'maison','ou':[-20.4,15.4],'tourne':16,'trous':.72,'murs':.5,'clair':.66}]
for m in D['maisons']:x,y=m['ou'];w=4.1 if m['modele']=='auberge' else 2.1;h=3.1 if m['modele']=='auberge' else 2.1;B.append([x-w,y-h,x+w,y+h])
o('Fontaine',2.0,-12.4,0,.8,b=1.1);o('Bench',5.0,-10.0,-30,.9,b=.6);o('Bench',-.8,-9.6,10,.9,.3,84);o('barque',-11.6,-9.6,70,1,.1,170,b=(1.3,.7));o('barque',17.4,-9.4,-20,1,.05,12,b=(.7,1.3))
o('citerne',9.6,-9.6,0,.9,b=1.5);o('Cuve',6.6,-8.9,0,1.1,b=.7);o('Tuyaux',9.6,-7.0,90,1.6,.05);o('Tuyaux',9.6,-4.0,90,1.6,-.2);o('citerne',-19.6,-9.6,0,.9,b=1.5);o('Tuyaux',-19.6,-7.0,90,1.6,.05)
for x,y,r in((-3.6,-14.6,14),(16.6,-10.4,-20)):o('Ecran',x,y,r,1,b=.6,c=True)
o('Panneau',-1.6,-16.4,8,1.5,b=(1.5,1.0),c=True);o('conteneur_a',19.6,-15.0,10,1,b=(1.6,3.2),c=True);o('Caisse',-9.4,-10.8,10,1,b=.6,c=True);o('Caisse',-10.5,-11.3,-20,1,b=.6,c=True);o('Fut',-6.2,-8.8,0,1,b=.42);o('Fut',7.6,-13.2,0,1,b=.42)
o('lampadaire',-5.2,-9.6,0,1,b=.3);o('lampadaire',3.8,-9.4,180,1,b=.3);o('Barriere',-12.6,-8.2,0,1,b=(.9,.2));o('Barriere',-14.6,-8.2,0,1,b=(.9,.2));o('Barriere',1.6,-8.2,0,1,b=(.9,.2))
for x,y,e in((-12.4,-13.4,.75),(7.4,-16.4,.8),(19.6,-12.6,.8),(-21.4,-13.0,.8),(-4.6,-17.4,.7)):o('Mort_a' if x<0 else 'Mort_b',x,y,x*20,e*.8,b=.4)
# --- la rive nord : le débarcadère, le relais des drones, la grille du funiculaire entre les deux tours ---
o('Tour_r',-4.2,24.4,0,1,b=1.3);o('Tour_m',-4.2,24.4,0,1,2.0);o('Tour_r',4.2,24.4,0,1,b=1.3);o('Tour_m',6.6,22.8,40,1,.9,82,b=(1.3,1.0));o('Grille',0,24.4,0,1,b=(2.9,.4));o('Capsule',0,26.6,0,1.2,b=.8)
o('Antenne',2.5,16.5,0,1.5,b=.5);o('Borne',2.5,16.5,0,1.3);D['anneaux']+=[[2.5,16.3,2.6,.6,.04,'rose',6]]
o('conteneur_b',11.4,16.4,-6,1,b=(3.2,1.6),c=True);o('conteneur_a',-5.6,15.0,6,1,b=(1.6,3.2),c=True);o('Caisse',4.6,12.4,14,1,b=.6,c=True);o('Caisse_l',-.8,20.4,10,1,b=(.9,.5),c=True);o('muret',6.9,20.6,20,1,b=(1.0,.4),c=True);o('muret2',-1.2,12.6,-10,1,b=(1.0,.4),c=True)
o('Ecran',9.6,12.2,-14,1,b=.6,c=True);o('Panneau',-14.6,13.0,10,1.5,b=(1.5,1.0),c=True);o('citerne',17.6,13.2,0,.9,b=1.5);o('Tuyaux',17.6,10.6,90,1.6,.05);o('lampadaire',6.2,10.6,0,1,b=.3);o('lampadaire',-2.6,21.6,180,1,b=.3);o('lampadaire',2.6,21.6,0,1,b=.3)
o('barque',-9.4,11.6,20,1,.1,172,b=(.7,1.3));o('Bench',10.4,12.6,-20,.9,b=.6);o('Fut',-7.6,12.2,0,1,b=.42);o('bache',-9.6,17.6,10,1,b=1.0)
for x,y,e in((12.4,12.6,.75),(-16.4,13.6,.8),(9.4,22.6,.85),(-8.4,22.4,.85),(21.0,17.4,.8),(-21.6,21.6,.85)):o('Mort_b' if x<0 else 'Mort_a',x,y,x*17,e*.8,b=.4)
for x,y,n,r in((-6.4,23.0,'Cristal_c',30),(6.4,21.2,'Cristal_a',140),(-15.6,11.2,'Cristal_c',60),(19.6,11.4,'Cristal_a',10),(21.4,-10.6,'Cristal_c',80),(-21.6,-9.4,'Cristal_a',10)):o(n,x,y,r,.75,b=.5)
for x,y,r,e in((-1.6,-10.4,20,1),(14.4,-9.0,70,1),(-15.4,-9.6,10,1),(20.4,13.6,40,.8),(-12.6,12.2,140,.8),(13.6,22.4,30,.9),(-17.4,20.4,60,1)):o(('gravats','gravats2','bloc')[int(abs(x))%3],x,y,r,e,b=.5)
D['enseignes']=[['TOUT VA BIEN',-1.6,-16.9,2.5,.5,'rose',5,8],['POMPE 2',9.6,-11.3,2.9,.5,'cyan',5,0],['FUNICULAIRE',0,24.0,3.5,.6,'violet',6,0]]
D['epars']=[[['gravats','bloc','Roc','Herbe_c'],-23,-17,23,-8.4,90,.18,.45],[['gravats','bloc','Roc','Herbe_c'],-23,10.4,23,26,110,.18,.45],[['Herbe_c','Fougere'],-23,-17,23,-8.6,90,.7,1.3],[['Herbe_c','Fougere'],-23,10.6,23,26,110,.7,1.3]]
D['eviter']=[[-9,-11,-5,-7.6],[-1.5,-18,3,-8.6],[5.5,9.6,9.5,13],[-1,12,9,24.5],[-3,19,3,24.5],[-2.5,-15,6,-9.6]]
D['cables']=[[[-5.2,-9.6,4.2],[3.8,-9.4,4.2],.7,.04],[[3.8,-9.4,4.2],[9.6,-9.6,3.2],.4,.04],[[6.2,10.6,4.2],[2.5,16.5,6.6],.8,.04],[[2.5,16.5,6.6],[2.6,21.6,4.2],.6,.04],[[-2.6,21.6,4.2],[-4.2,24.4,4.2],.3,.04]]
D['guirlandes']=[[[-14.6,-11.6,3.3],[-10.6,-15.0,3.1],.5,['rose','violet']],[[10.6,-12.0,3.6],[16.6,-12.4,3.4],.5,['cyan','bleu']]]
D['lampes']=[[-5.2,-9.8,4.0,'cyan',420],[3.8,-9.6,4.0,'bleu',420],[0,1,2.2,'cyan',520],[6.2,10.8,4.0,'rose',420],[-2.6,21.4,4.0,'violet',360],[2.6,21.4,4.0,'cyan',360],[2.5,16.3,3.0,'rose',300],[2,-12.4,2.6,'bleu',300],[-16.6,-10.6,3.0,'rose',260],[12.6,-10.6,3.2,'violet',300],[-19.6,-7,2.4,'cyan',240],[9.6,-6,2.2,'cyan',240],
 [-12.4,16.6,3.0,'bleu',260],[14.6,16.6,3.0,'rose',240],[-20,12,3.2,'violet',260],[20,15,3.2,'cyan',260],[0,25.6,3.4,'violet',420],[-15.5,-1.5,2.4,'cyan',200],[13.5,4,2.8,'rose',200],[-7.5,-6,1.6,'bleu',120],[-3,-4.2,1.6,'cyan',120],[20,-15,3,'bleu',240],[-21,-16,3,'violet',220],[-8,4,1.6,'bleu',90],[8,-3,1.6,'violet',90],[5,6,1.6,'cyan',110]]
D['objets']=O;D['bloque']=B;D['cachettes']=C
L=S+'/cinq/zones/lac8/';os.makedirs(L,exist_ok=True);json.dump(D,open(L+'carte.json','w'),ensure_ascii=False,indent=1);print('lac8',len(O),len(B))
