# Le sommet interdit de Zénith : l'île du Sanctuaire, soixante ans plus tard, tout en haut de la ville. Même plan que carte_ile6.py. Fabrique cinq/zones/sommet6/carte.json (pour cinq/ruines.py).
import json,os,math,numpy as np
S='/atelier';FD=json.load(open(S+'/cinq/zones/fonds/carte.json'));K=lambda p,n:f'kit:{p}:{n}';rng=np.random.default_rng(66)
A='oga7/arena/Models/GLB format/';n_=lambda t=.5,s=.55,v=.55:{'nuance':[t,s,v]};PC={'matiere':'pierre_claire'};F=lambda n,h,r=0,**q:[K('factory-kit',n),h,r,{'nuance':[.5,.55,.42],**q}]
MO={k:v for k,v in FD['modeles'].items() if k in('Gratte_a','Gratte_b','Gratte_c','Gratte_d','Gratte_e','Imm_h','Imm_i','Imm_l','Imm_n','gravats','gravats2','bloc','poutre','muret','muret2','Caisse','Caisse_l','Coffre','Ecran','Ecran_p','Cuve','Fut','Borne','Capsule','Plaque','Radar','Antenne','Barriere','Panneau','Tuyaux','Mort_a','Mort_b','Roc','Roc2','tole_p','baril','seau','Herbe_c','Fougere')}
MO.update({'Muret_v':[A+'border-straight.glb',.66,0,PC],'Col':['oga7/pieces/colonne.glb',3.6,0,PC],'Col_c':[A+'column-damaged.glb',1.5,0,PC],'Col_b':[A+'column-damaged.glb',.8,0,PC],'Statue_v':[A+'statue.glb',2.6,0,PC],'Linteau_v':[A+'border-straight.glb',.5,0,PC],
 'Balance':['oga7/pieces/grande_balance.glb',5.3,0,{'matiere':'acier'}],'Roue_s':['cinq/pieces/roue_soleil.glb',6.75,0,{'matiere':'acier'}],'Roue_m':['cinq/pieces/roue_m.glb',2.62,0,{'matiere':'acier'}],'Roue_p':['cinq/pieces/roue_p.glb',1.68,0,{'matiere':'acier'}],
 'Machine_f':F('machine-fortified',2.0,0,allume='cyan'),'Tremie':F('hopper-high-round',2.1),'Piston':F('piston-round',1.3),'Tube':F('pipe-large',.8),'Coude':F('pipe-large-bend',.8),'Coeur':[K('sf','Props_Teleporter_1'),2.5,0,{'clarte':.5}],'Ecran_m':F('screen-wide',1.7,180),'Grue':F('crane',4.6,0,allume='violet'),'Bras':F('robot-arm-a',2.6)})
D={'_lisez-moi':'Le sommet interdit de Zénith, soixante ans après. Fabriqué par outils/carte_sommet6.py. Même plan que l’île du Sanctuaire.','nom':'Zénith','sous':'Le sommet interdit','cadre':{'ouest':-24,'est':24,'sud':-20,'nord':32,'points_par_metre':80,'tuiles':[2,2]},'marche':{'ouest':-19.4,'est':19.4,'sud':-17,'nord':27},'modeles':MO,
 'sol':{'maille':.2,'clair':.8,'teinte':'#6872a6','vif':.25},'ambiance':{'ciel':'#4456ac','force_ciel':1.7,'lune':'#a8baff','force_lune':3.0},'fosses':[{'de':-32,'a':-10.6,'fond':-7,'eau':'#0a0f2c','lueur':'#1c2f86','force':.5}]}
O,B,C=[],[],[]
def o(n,x,y,r=0,e=1,z=0,p=None,b=None,c=False):
    O.append([n,round(float(x),2),round(float(y),2),r,e,0,round(float(z),2),p])
    if b:
        w,h=(b,b) if not isinstance(b,(list,tuple)) else b;R=[round(float(v),2) for v in(x-w,y-h,x+w,y+h)];B.append(R)
        if c:C.append(R)
rond=lambda cx,cy,r,a:(cx+r*math.cos(math.radians(a)),cy+r*math.sin(math.radians(a)))
# --- les bords du vide : à gauche et à droite, la ville ; au sud, le rail qui monte ---
D['boites']=[[-24,-10.75,-.5,-1.5,-10.45,.5,'acier_s'],[1.5,-10.75,-.5,24,-10.45,.5,'acier_s'],[-1.35,-18.2,-.35,1.35,-10.5,-.02,'acier_s',1],[-1.5,-18.4,-1.2,-1.28,-10.5,.12,'acier'],[1.28,-18.4,-1.2,1.5,-10.5,.12,'acier'],[-1.6,-18.7,-5,1.6,-18.3,.2,'acier']]
D['neons']=[[-24,-10.8,.42,-1.5,-10.74,.5,'cyan'],[1.5,-10.8,.42,24,-10.74,.5,'cyan'],[-1.56,-18.3,.1,-1.5,-10.6,.16,'rose'],[1.5,-18.3,.1,1.56,-10.6,.16,'rose']]
B+=[[-24,-20,-1.45,-10.3],[1.45,-20,24,-10.3]]
for n,x,y,z,e in(('Gratte_c',-19.0,-16.4,-9.5,1),('Gratte_a',-12.4,-18.6,-10.5,1),('Imm_n',-7.0,-15.4,-6.6,1),('Gratte_b',6.6,-18.2,-12.5,1),('Imm_l',11.8,-15.2,-5.6,1),('Gratte_e',17.6,-17.6,-10.0,1),('Imm_h',22.6,-14.4,-5,1),('Imm_i',-23.2,-13.6,-5,1)):o(n,x,y,0,e,z)
for n,x,y,z in(('Imm_l',-22.6,-6,-3.2),('Gratte_a',-23.2,2,-7),('Imm_n',-22.8,10,-4),('Gratte_c',-22.4,18.6,-7),('Imm_i',-21.8,26,-2),('Imm_h',22.4,-5.2,-2.6),('Gratte_e',23.2,3.4,-7),('Imm_l',22.4,11.6,-3),('Gratte_d',22.8,19.6,-7),('Imm_n',22,26.6,-4),('Gratte_b',-15.6,30.6,-9),('Imm_n',-9.4,31,-3.4),('Imm_l',-3.6,31.2,-2.6),('Imm_i',3.4,31.2,-2.4),('Gratte_c',9.4,31,-8.4),('Imm_h',15.8,30.6,-1.6)):o(n,x,y,0,1,z)
# --- l'ancienne lice : le rond des micros ---
for a in range(0,360,12):
    if min(abs(a-90),abs(a-270))<20:continue
    x,y=rond(0,0,6.1,a)
    if rng.random()<.34:o('gravats' if rng.random()<.6 else 'bloc',x,y,a,rng.uniform(.6,.9),b=.4);continue
    o('Muret_v',x,y,a+90+rng.normal(0,3),1,-.05,b=(.62,.62) if a%180>40 and a%180<140 else (.45,.66),c=True)
o('Col',*rond(0,0,6.1,66),0,.62,b=.4);o('Col_c',*rond(0,0,6.1,114),30,1,b=.4);o('Col_c',*rond(0,0,6.1,246),80,1,b=.4);o('Col',*rond(0,0,6.1,294),0,.62,b=.4)
o('Statue_v',-3.6,-9.0,8,1,b=.7,c=True);o('Statue_v',4.3,-8.6,70,1,.4,84,b=(1.3,.6))
# --- la porte du Sanctuaire : une colonne debout, l'autre à terre ---
o('Col',-2.5,9.4,0,1,b=.42);o('Col_c',2.5,9.4,0,1,b=.42)
for i,x in enumerate((3.2,4.4,5.6)):o('Linteau_v',x,8.3+.25*i,20+9*i,1,.0,b=(.6,.4))
o('Linteau_v',-2.3,9.4,0,1,3.55)
D['enseignes']=[['ACCÈS INTERDIT',-7.6,8.0,2.2,.62,'rose',5,0],['TOUT VA BIEN',12.6,11.6,2.3,.62,'cyan',5,0]]
D['boites']+=[[-10.2,8.05,1.7,-5.0,8.15,2.7,'nuit'],[-9.9,8.06,0,-9.8,8.14,1.8,'acier'],[-5.4,8.06,0,-5.3,8.14,1.8,'acier'],[10.0,11.65,1.8,15.2,11.75,2.8,'nuit'],[10.3,11.66,0,10.4,11.74,1.9,'acier'],[14.8,11.66,0,14.9,11.74,1.9,'acier']];B.append([10.0,11.4,15.2,12.0]);B.append([-10.2,7.8,-5.0,8.4])
# --- le Soleil-machine : toujours debout, tout bleu ---
o('Balance',0,20.4,0,1,b=(1.35,1.2));o('Roue_s',0,24.0,0,1,-.1,b=(3.4,.8));D['anneaux']=[[0,23.7,3.45,2.3,.05,'cyan',6],[0,23.68,3.45,1.0,.05,'rose',5]]
D['socles']=[[0,16.2,2.75,.34]];o('Coeur',0,16.3,0,1,.3);B.append([-2.75,13.9,2.75,18.9]);D['anneaux']+=[]
for k in(-1,1):
    o('Machine_f',k*4.3,22.0,0,1.1,b=(1.3,1.2));o('Tremie',k*4.3,22.1,0,.95,2.1);o('Piston',k*3.1,19.6,0,1,b=.5);o('Tube',k*3.4,18.2,90,1,b=.5);o('Coude',k*3.4,17.4,0 if k<0 else 90,1,b=.5)
o('Roue_m',-6.0,20.4,0,1,b=(1.3,.5));o('Roue_m',6.2,19.6,30,1,.2,78,b=(1.4,1.2));o('Roue_p',-5.0,19.5,0,1,b=(.8,.4))
D['colonnes']=[[-2.75,22.4,.1,.36,3.0,.12,'blanc'],[2.75,22.4,.1,.36,3.0,.05,'blanc']]
for i,a in enumerate(range(18,170,18)):
    x,y=rond(0,20.4,7.0,a);o('Col' if i in(0,2,3,5,8) else 'Col_c',x,y,a,1,b=.42)
for a in(200,340):x,y=rond(0,20.4,7.0,a);o('Col_c',x,y,a*1.7,1,b=.45)
for i,a in enumerate((-28,4,34,68,112,146,176,208)):x,y=rond(0,20.4,4.7,a);o('Col_b',x,y,20*i,1,b=.4)
# --- ce que Midi a posé là-haut : antennes, panneaux, écrans, câbles ---
for x,y,e in((-14.6,15.4,1.6),(14.8,16.2,1.5),(-12.0,22.6,1.3)):o('Radar',x,y,rng.uniform(0,360),e,b=.9)
for x,y in((-16.8,20.4),(12.6,22.8),(17.2,8.6),(-10.6,25.6)):o('Antenne',x,y,0,1.5,b=.5)
for x,y,r in((-15.6,-2.2,20),(-17.4,1.6,12),(-15.4,5.2,-14),(15.4,-3.4,-10),(17.6,.4,16),(15.2,4.0,-20)):o('Panneau',x,y,r,1.5,b=(1.5,1.0),c=True)
for x,y,r in((-8.4,-7.4,14),(9.2,-7.0,-16),(9.6,9.0,-8)):o('Ecran',x,y,r,1,b=.6,c=True)
o('Grue',-8.8,11.6,-150,1,b=.8);o('Bras',9.4,12.6,40,1,b=.7)
for x,y,r,e in((-12.4,-5.6,8,1),(-11.2,-6.0,-10,1),(-11.9,-5.8,20,.85),(11.8,-5.2,12,1),(7.4,8.6,-14,1),(8.8,7.4,24,1),(12.6,9.4,6,1)):o('Caisse',x,y,r,e,1.0 if e<1 else 0,b=.6 if e==1 else None,c=True)
for x,y in((-9.8,4.4),(-10.6,4.0),(10.2,3.0),(16.4,13.0),(-13.0,10.4)):o('Fut',x,y,0,1,b=.42)
o('Cuve',-11.4,14.6,0,1.1,b=.7);o('Capsule',11.6,15.6,0,1.1,b=.7);o('Coffre',-13.2,.4,20,1,b=.6)
for x,y,e in((-7.8,14.2,1),(8.2,14.6,.9),(-18.0,11.6,1),(17.8,13.4,1)):o('Mort_a' if x<0 else 'Mort_b',x,y,x*20,e*.8,b=.4)
for x,y,r,e in((-4.8,11.6,20,1),(5.4,11.2,70,1),(-9.6,-2.6,10,1),(9.8,-1.6,130,1),(2.2,11.9,40,.7),(-1.9,11.8,140,.6)):o(('gravats','gravats2','bloc')[int(abs(x))%3],x,y,r,e,b=.5)
D['epars']=[[['gravats','bloc','Roc','Herbe_c'],-19,-9.8,19,27,150,.18,.45]]
D['eviter']=[[-5.2,-5.2,5.2,5.2],[-1.6,-10.4,1.6,14],[-3,13,3,19.2]]
D['nappes']=[[-1.4,-10.5,1.4,13.2,'beton',.012],[-3.4,12.2,3.4,18,'pave',.014]]
D['dalles']=[['Plaque',-12,3.0,2,3,2,.3],['Plaque',9.6,-9.2,3,1,2,.3],['Plaque',-11.6,-9.2,3,1,2,.3]]
D['cables']=[[[-6.4,20.4,1.6],[-14.6,15.4,.4],.5,.05],[[6.4,20.4,.6],[14.8,16.2,.4],.3,.05],[[-3.6,17.4,.5],[-8.4,-7.4,.3],-.1,.0] if 0 else [[-4.3,22,3.8],[-12.0,22.6,1.0],.8,.05],[[4.3,22,3.8],[12.6,22.8,1.6],.8,.05],[[2.6,24,5.6],[10.4,11.7,2.7],1.2,.04]]
D['guirlandes']=[[[-2.5,9.4,4.0],[-9.8,8.1,2.7],.5,['rose','violet']]]
D['lampes']=[[0,14.0,2.6,'cyan',480],[0,17.6,4.2,'cyan',300],[-5.0,22.6,3.4,'bleu',320],[5.0,22.6,3.4,'violet',320],[0,27.4,3.4,'cyan',340],[-7.6,6.8,2.6,'rose',220],[7.0,10.4,3.0,'violet',260],[0,0,4.6,'bleu',430],[-5.4,-5.4,2.6,'cyan',160],[5.4,-5.4,2.6,'rose',160],[-13.0,-4.4,3.0,'violet',280],[13.4,-3.4,3.0,'bleu',280],[-14.0,9.6,3.2,'bleu',300],[14.6,9.8,3.2,'rose',240],[-14.6,19.0,3.2,'violet',300],[14.6,20.2,3.2,'cyan',260],[0,-13.6,3.0,'rose',220],[0,-8.6,3.2,'bleu',240],[-9.0,-18.0,2.0,'rose',500],[10.0,-18.0,2.0,'cyan',500],[-18,26.6,4,'bleu',300],[18,26.6,4,'violet',300]]
D['objets']=O;D['bloque']=B;D['cachettes']=C
L=S+'/cinq/zones/sommet6/';os.makedirs(L,exist_ok=True);json.dump(D,open(L+'carte.json','w'),ensure_ascii=False,indent=1);print('sommet6',len(O),len(B))
