# Zénith, niveau −9 : Halle-Grain sous verre, soixante ans plus tard. « Le Jardin témoin » de Midi. Même plan que carte_halle.py. Fabrique cinq/zones/verriere/carte.json (pour cinq/ruines.py).
import json,os,math,numpy as np
S='/atelier';FD=json.load(open(S+'/cinq/zones/fonds/carte.json'));HA=json.load(open(S+'/jeu/contenu/zones/halle/carte.json'));K=lambda p,n:f'kit:{p}:{n}';rng=np.random.default_rng(9)
n_=lambda t=.5,s=.55,v=.55:{'nuance':[t,s,v]};G='Models/GLB format/'
MO={k:v for k,v in FD['modeles'].items() if k in('Gratte_a','Gratte_b','Gratte_c','Gratte_d','Gratte_e','Imm_a','Imm_h','Imm_i','Imm_l','Imm_n','gravats','gravats2','bloc','poutre','muret','muret2','Bench','Etal','Caisse','Coffre','Ecran','Ecran_p','Cuve','Porte_d','Plaque','Fut','Buisson','Fougere','Herbe','Herbe_c','Plante','Champi','Champi_r','Roc','Roc2','Mort_a','Mort_b','wall-broken-type-a','wall-broken-type-b','tole_p','seau','baril','carton','Tuyaux','Antenne','distributeur')}
V={'nuance':[.63,.85,.62]}
MO.update({'Fontaine':['oga2/town/'+G+'fountain-round-detail.glb',1.25,0,{'matiere':'pierre_claire'}],'Moulin':['oga2/mill/Windmill/Model/Windmill.fbx',9.5,0,{'nuance':[.07,.5,.42]}],
 'Banc':['oga7/grave/'+G+'bench.glb',1.0,0,n_(.72,.42,.2)],'Vanne':[K('factory-kit','pipe-large-valve'),1.05,0,{'nuance':[.58,.7,.6],'allume':'rose'}],'Tube':[K('factory-kit','pipe-large'),.8,0,n_(.58,.6,.5)],'Coude':[K('factory-kit','pipe-large-bend'),.8,0,n_(.58,.6,.5)],'Verre':[K('factory-kit','pipe-glass-large'),.8,0,n_(.58,.6,.6)],'Tremie':[K('factory-kit','hopper-round'),1.0,0,n_(.6,.6,.45)],'Machine':[K('factory-kit','machine-window'),1.7,0,{'nuance':[.6,.7,.5],'allume':'cyan'}],'Pot':[K('city-kit-suburban','planter'),.62,0,{'nuance':[.70,.7,.26]}],
 'Chene':[K('nature','CommonTree_2'),6.4,0,{'nuance':[.95,.9,2.2]}],'Chene2':[K('nature','CommonTree_1'),5.6,0,{'nuance':[.88,.9,2.2]}],'Fleur':[K('nature','Flower_3_Group'),.7,0,{'nuance':[.72,.9,.9]}],'Fleur2':[K('nature','Flower_4_Single'),.7,0,{'nuance':[.5,.8,.9]}],'Grande':[K('nature','Plant_1_Big'),.52,0,V],'Lierre':[K('nature','Clover_1'),.32,0,V],'Pierre_lisse':[K('nature','Pebble_Round_1'),.16,0,n_(.5,.2,1.1)]})
D={'_lisez-moi':'Zénith, niveau −9 : la place de Halle-Grain sous verre, soixante ans après. Fabriqué par outils/carte_verriere.py. Même plan que la halle de Céleste.','nom':'Zénith','sous':'Niveau −9, le Jardin témoin','cadre':HA['cadre'],'marche':{'ouest':-19.1,'est':19.1,'sud':-17.2,'nord':18},'modeles':MO,'plans_maisons':HA['plans_maisons'],
 'sol':{'maille':.24,'clair':.95,'teinte':'#646ea2','vif':.3},'ambiance':{'ciel':'#4a5cb0','force_ciel':2.0,'lune':'#9db0ff','force_lune':3.6}}
O,B,C=[],[],[]
def o(n,x,y,r=0,e=1,z=0,p=None,b=None,c=False):
    O.append([n,round(float(x),2),round(float(y),2),r,e,0,z,p])
    if b:
        w,h=(b,b) if not isinstance(b,(list,tuple)) else b;R=[round(float(v),2) for v in(x-w,y-h,x+w,y+h)];B.append(R)
        if c:C.append(R)
mais=lambda m,x,y,r,t,mu,w,h,**k:(D.setdefault('maisons',[]).append({'modele':m,'ou':[x,y],'tourne':r,'trous':t,'murs':mu,**k}),B.append([round(v,2) for v in(x-w,y-h,x+w,y+h)]))
mais('arene_grain',0,15.4,0,.62,.26,4.3,5.4,clair=.66);mais('tour',-6.6,13.0,6,.5,.2,2.4,2.4,clair=.62);mais('tour',6.6,13.0,-6,.66,.34,2.4,2.4,clair=.62)
mais('boulangerie',13.6,7.6,-10,.66,.3,3.4,3.5,clair=.62);mais('auberge',14.2,-7.2,-6,.78,.42,4.4,3.5,clair=.62);mais('chaumiere',-14.6,-6.2,12,.7,.3,2.5,2.5,clair=.64)
D['maisons'].append({'modele':'halle','ou':[-13,4.6],'tourne':90,'trous':.93,'murs':0,'clair':.75,'tout':2.9});B+=[[-18.3,1.3,-17.7,1.9],[-13.3,1.3,-12.7,1.9],[-8.3,1.3,-7.7,1.9],[-18.3,7.3,-17.7,7.9],[-13.3,7.3,-12.7,7.9],[-8.3,7.3,-7.7,7.9]]
o('Moulin',-13.0,14.4,-25,1,b=(4.6,3.2))
# --- la place ---
o('Fontaine',0,.4,0,1,b=(1.75,1.75),c=True);o('Banc',0,-4.2,0,1.05,b=(.95,.34));o('Pierre_lisse',.28,-4.25,30,1)
for i in range(30):
    x,k=rng.uniform(-.92,.92),i%3;o(('Lierre','Lierre','Herbe_c')[k] if k<2 else 'Fougere',x,-4.2+(rng.uniform(-.28,.02) if i<18 else .24),rng.uniform(0,360),rng.uniform(.28,.5) if k<2 else rng.uniform(.2,.32),.5 if i<18 else rng.uniform(.62,.98)) # la mousse et le lierre sur le banc
for x in(-1.75,1.75):o('Pot',x,-4.0,rng.uniform(-9,9),1,b=.42)
for x,y,r,n in((-5.3,4.3,34,'Etal'),(5.6,4.4,-34,'Etal')):o(n,x,y,r,1,b=(1.2,.8),c=True)
for x,y,r in((-3.5,2.9,70),(3.6,-2.2,-60),(-4.6,-2.8,100)):o('muret',x,y,r,1,b=(.6,.75),c=True)
# --- le champ de blé d'autrefois : des bacs sous les lampes roses ---
D['boites']=[];BACS=[(-17.6,-13.7),(-13.3,-13.7),(-9.0,-13.7),(-4.9,-13.7),(-15.4,-11.2),(-11.1,-11.2),(-6.8,-11.2)]
for x,y in BACS:
    D['boites']+=[[x-1.35,y-.42,0,x+1.35,y+.42,.5,'acier_s'],[x-1.27,y-.35,.5,x+1.27,y+.35,.54,'nuit']];R=[x-1.35,y-.42,x+1.35,y+.42];B.append(R);C.append(R)
    for i in range(9):o(n:=('Fougere','Plante','Fleur','Fougere','Fleur2','Buisson')[rng.integers(6)],x-1.15+i*.29,y+rng.uniform(-.14,.14),rng.uniform(0,360),rng.uniform(.6,.95)*(.42 if n=='Buisson' else .3 if n=='Plante' else 1),.5)
# --- et d'autres bacs, un peu partout sur le chemin ---
for x,y in((-17.2,-1.2),(-13.8,-1.0),(-10.2,-2.6),(-9.2,.2),(-3.6,8.4),(1.0,6.6),(4.2,8.8),(8.2,1.0),(10.4,-1.4),(6.6,-3.4),(5.4,-9.4),(9.4,-12.6),(15.4,-13.4),(17.2,2.0)):
    D['boites']+=[[x-.95,y-.4,0,x+.95,y+.4,.5,'acier_s'],[x-.87,y-.33,.5,x+.87,y+.33,.54,'nuit']];R=[round(v,2) for v in(x-.95,y-.4,x+.95,y+.4)];B.append(R);C.append(R)
    for i in range(6):o(n:=('Fougere','Plante','Fleur','Fougere','Buisson','Fleur2')[rng.integers(6)],x-.76+i*.3,y+rng.uniform(-.13,.13),rng.uniform(0,360),rng.uniform(.6,.95)*(.42 if n=='Buisson' else .3 if n=='Plante' else 1),.5)
# --- les trois vannes et leurs tuyaux ---
VA=[[-18.0,-9.4],[-10.4,9.6],[9.6,3.4]];D['vannes']=VA
for x,y in VA:o('Vanne',x,y,0,1,b=(.6,.5))
for x in(-19.2,-16.8,-15.7):o('Tube',x,-9.4,0,1,b=(.6,.4))
for x in(-11.7,-9.1,-7.9):o('Tube',x,9.7,0,1,b=(.6,.4))
for x in(10.9,12.0):o('Tube',x,3.3,0,1,b=(.6,.4))
for x,y in((-15.9,8.9),(16.8,-1.4),(-18.2,-15.2)):o('Tremie',x,y,0,1,b=.6)
o('Machine',17.0,13.6,-10,1,b=(1.2,1.0));o('Machine',-18.0,11.6,10,1,b=(1.2,1.0))
# --- le mur des dates, et la borne du registre ---
D['boites']+=[[5.7,1.72,.35,10.3,1.9,2.75,'nuit'],[5.6,1.68,.2,5.75,1.94,2.9,'acier'],[10.25,1.68,.2,10.4,1.94,2.9,'acier']] if 0 else []
o('Ecran',-6.4,-3.6,18,1,b=.6)
# --- les arbres qui ont tenu ---
o('Chene',-8.6,-6.0,20,1,b=.4);o('Chene2',9.0,9.8,60,1,b=.4);o('Mort_a',18.0,-3.0,0,1,b=.35);o('Mort_b',-18.2,7.0,40,.9,b=.35)
# --- la serre : muret, montants, vitres et arceaux ---
W,Ys,Yn=19.6,-15.9,18.4;H=4.2;NE,BO=[],D['boites'];AR=[]
def paroi(xa,ya,xb,yb,h,pas,trou=.16):
    L=math.hypot(xb-xa,yb-ya);n=max(1,round(L/pas));ux,uy=(xb-xa)/L,(yb-ya)/L
    BO.append([min(xa,xb)-.16,min(ya,yb)-.16,0,max(xa,xb)+.16,max(ya,yb)+.16,.7,'acier_s'])
    for i in range(n+1):
        x,y=xa+(xb-xa)*i/n,ya+(yb-ya)*i/n;BO.append([x-.09,y-.09,0,x+.09,y+.09,h,'acier'])
    BO.append([min(xa,xb)-.1,min(ya,yb)-.1,h-.08,max(xa,xb)+.1,max(ya,yb)+.1,h+.1,'acier'])
    if h>2:
        BO.append([min(xa,xb)-.06,min(ya,yb)-.06,h*.55,max(xa,xb)+.06,max(ya,yb)+.06,h*.55+.08,'acier'])
        for i in range(n):
            if rng.random()<trou:continue
            a,b=(i+.06)/n,(i+.94)/n;x0,y0,x1,y1=xa+(xb-xa)*a,ya+(yb-ya)*a,xa+(xb-xa)*b,ya+(yb-ya)*b;BO.append([min(x0,x1)-.02,min(y0,y1)-.02,.75,max(x0,x1)+.02,max(y0,y1)+.02,h-.1,'vitre'])
paroi(-W,Yn,W,Yn,H,2.45);paroi(-W,Ys,-W,Yn,H,2.45);paroi(W,Ys,W,Yn,H,2.45);paroi(-W,Ys,-1.5,Ys,.9,2.45);paroi(2.3,Ys,W,Ys,.9,2.45)
B+=[[-W-1,Ys-.2,-1.5,Ys+.2],[2.3,Ys-.2,W+1,Ys+.2]]
D['arceaux']=[[-W,y,H,W,y,H,7.6,.085] for y in(-9.6,-2.4,4.8,11.8,18.4)]+[[-W*.5,Ys+6.3,0,0,0,0,0,0]][:0]
D['pannes']=[[u,-9.6,18.4,.05] for u in(-.8,-.55,-.26,.26,.55,.8)] # les longerons, d'un arceau à l'autre
o('Porte_d',.4,Ys-.05,0,1);BO+=[[-1.6,Ys-.3,0,-1.2,Ys+.3,3.3,'acier'],[2.0,Ys-.3,0,2.4,Ys+.3,3.3,'acier'],[-1.6,Ys-.3,3.0,2.4,Ys+.3,3.5,'acier']] if 0 else []
O.pop();D['fermetures']={'porte':{'objets':[['Porte_d',.4,Ys,0,.95]],'neons':[[-.9,Ys-.1,2.45,1.7,Ys,2.52,'rose']]}}
BO+=[[-1.62,Ys-.22,0,-1.22,Ys+.22,2.9,'acier'],[2.02,Ys-.22,0,2.42,Ys+.22,2.9,'acier'],[-1.62,Ys-.22,2.7,2.42,Ys+.22,3.1,'acier']]
B+=[[-1.7,Ys-.3,-1.15,Ys+.3],[1.95,Ys-.3,2.5,Ys+.3]]
# --- la ville, dehors ---
for x,k in((-20,'a'),(-13,'d'),(-6,'b'),(2,'c'),(9,'e'),(16,'b'),(22,'d')):o('Gratte_'+k,x,24.8+rng.uniform(-.5,.5),0,1)
for s_ in(-1,1):
    for y,k in((15,'n'),(8,'i'),(1.0,'l'),(-6.4,'h'),(-13.4,'a')):o('Imm_'+k,s_*23.4,y,-90*s_,1)
for x,k in((-20,'a'),(-14.5,'h'),(-9,'a'),(10,'h'),(15.5,'a'),(21,'h')):pass
for x in np.arange(-22,23,3.05):
    if abs(x-.4)<2.4:continue
    o('wall-broken-type-'+('a' if rng.random()<.5 else 'b'),x,-18.6+rng.uniform(-.2,.2),rng.uniform(-6,6),1)
B+=[[-24,-19.5,-2,-18],[2.8,-19.5,24,-18],[-24,-18,-6.4,-16.2],[7.2,-18,24,-16.2]]
o('Caisse',5.6,-17.3,14,1,b=.6);o('Fut',-4.6,-17.2,0,1,b=.4);o('distributeur',4.3,-16.9,0,1,b=.5) if 0 else None
D['epars']=[[['gravats','gravats2','bloc'],-18.5,-15,18.5,17,34,.5,1.1],[['Herbe','Herbe_c','Lierre','Fougere'],-18.8,-15.2,18.8,17.6,620,.6,1.4],[['Champi','Champi_r'],-18,-14.6,18,17,46,.6,1.2],[['Fleur','Fleur2'],-18.4,-15,18.4,17,70,.5,.95],[['Lierre','Herbe_c'],-1.3,-5.2,1.3,-3.6,34,.6,1.2],[['Buisson','Plante','Fougere'],-19,-15,-17.8,17,26,.7,1.2],[['Buisson','Plante','Fougere'],17.8,-15,19,17,26,.7,1.2],[['Lierre','Fougere'],-2.0,-1.4,2.0,2.2,20,.6,1.2]]
D['eviter']=[[b[0]-.1,b[1]-.1,b[2]+.1,b[3]+.1] for b in B if (b[2]-b[0])*(b[3]-b[1])<60 and b!=[-.95,-4.54,.95,-3.86]]+[[-.8,-15.6,1.6,-6.4]]
D['nappes']=[[-1.2,-19,2.0,-16.1,'asphalte',.014],[-18.9,-15.6,-2.6,-9.9,'terre',.012],[6,-.6,19.4,1.0,'asphalte',.013]]
D['dalles']=[['Plaque',-5.2,-7.0,6,5,2,.4],['Plaque',-15.4,2.4,4,3,2,.3]]
D['objets']=O;D['bloque']=B;D['cachettes']=C
c=lambda a,b,f=.9,e=.035:[list(a),list(b),f,e]
D['cables']=[c((-8,2,3.2),(-6.2,10.6,5.6)),c((6,10.8,5.6),(11.2,5.2,4.6)),c((-18,-9.4,1),(-14.4,-6,4.2),.4),c((9.6,3.4,1),(12,5,4),.4)]
D['guirlandes']=[]
D['enseignes']=[['JARDIN TÉMOIN',.4,Ys-.3,3.5,.62,'cyan',5,0],['TOUT VA BIEN',0,8.9,4.5,.8,'cyan',5,0],['NE PAS S\'ASSEOIR',1.72,-3.55,1.42,.2,'rose',6,0]]
BO+=[[-3.4,8.98,3.85,3.4,9.08,5.15,'nuit'],[-3.3,9.0,0,-3.2,9.06,3.9,'acier_s'],[3.2,9.0,0,3.3,9.06,3.9,'acier_s'],[.95,-3.52,1.24,2.5,-3.44,1.6,'nuit'],[1.68,-3.5,0,1.76,-3.44,1.3,'acier_s']]
N=[[-3.45,8.9,3.8,3.45,8.96,3.87,'violet'],[-3.45,8.9,5.12,3.45,8.96,5.19,'violet']]
for x,y in BACS:N+=[[x-1.3,y-.03,1.75,x+1.3,y+.03,1.81,'rose']];BO+=[[x-1.33,y-.03,.5,x-1.27,y+.03,1.8,'acier_s'],[x+1.27,y-.03,.5,x+1.33,y+.03,1.8,'acier_s']]
D['neons']=N
L=[[x,y-.2,1.55,'rose',46] for x,y in BACS]+[[-18,-8.4,1.6,'cyan',70],[-10.4,8.4,1.6,'cyan',80],[9.6,2.2,1.6,'cyan',80],[0,-5.8,3.6,'blanc',300],[0,-1.8,4.2,'violet',200],[-4.4,-7.4,3.4,'bleu',150],[4.6,-7.6,3.4,'bleu',150],[0,8.8,4,'cyan',230],[-13,4.6,3.4,'violet',200],[-12.6,-1.2,3,'bleu',150],[-16.8,-2,3,'violet',150],[6.6,7.2,3.4,'violet',170],[-5.4,7.0,3.2,'bleu',160],[7.6,-1.6,3.2,'rose',150],[14.2,-7.0,2.4,'violet',170],[13.6,7.4,2.4,'rose',140],[-14.6,-6.2,2,'cyan',100],[0,15,3,'violet',160],[.4,-14.2,3,'cyan',190],[.4,-17.6,2.6,'rose',150],[8.6,-10.4,3.4,'bleu',190],[15,-13.6,2.6,'rose',120],[17,2.4,2.6,'cyan',120],[-17,13,3,'cyan',130],[17,12.4,3,'violet',130],[-6.4,-4.4,1.6,'cyan',60],[-22,-6,4,'violet',160],[22,-6,4,'cyan',160],[-22,8,4,'bleu',160],[22,8,4,'rose',160]]
D['lampes']=[l[:4]+[round(l[4]*3.1)] for l in L]
P=S+'/cinq/zones/verriere/';os.makedirs(P,exist_ok=True);json.dump(D,open(P+'carte.json','w'),ensure_ascii=False,indent=1);print('verriere',len(O),'objets',len(B),'murs',len(C),'cachettes')
