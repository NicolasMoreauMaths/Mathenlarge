# Le quai sec : le quai du Phare de Port-Sablier, soixante ans plus tard. La mer est partie, Zénith est montée derrière. Même plan que carte_port7.py.
# Fabrique cinq/zones/sec7/carte.json (pour cinq/ruines.py).
import json,os,math,numpy as np
S='/atelier';FD=json.load(open(S+'/cinq/zones/fonds/carte.json'));PO=json.load(open(S+'/jeu/contenu/zones/port7/carte.json'));rng=np.random.default_rng(77)
PC={'matiere':'pierre_claire'};NU={'nuance':[.5,.35,.5]};G='oga5/pirate/Models/GLB format/'
MO={k:v for k,v in FD['modeles'].items() if k in('Gratte_a','Gratte_b','Gratte_c','Gratte_d','Gratte_e','Imm_a','Imm_h','Imm_i','Imm_l','Imm_n','gravats','gravats2','bloc','poutre','muret','muret2','Caisse','Caisse_l','Coffre','Ecran','Ecran_p','Cuve','Fut','Borne','Capsule','Plaque','Radar','Antenne','Barriere','Panneau','Tuyaux','Mort_a','Mort_b','Roc','Roc2','tole_p','baril','seau','Herbe_c','Fougere','epave','barque','chalutier','remorqueur','bache','palette','lampadaire','citerne','conteneur_a','conteneur_b','etabli','Bench','pneu')}
MO.update({'Ph_bas':[G+'tower-base-door.glb',2.3,0,PC],'Ph_mil':[G+'tower-middle.glb',2.3,0,PC],'Ph_fen':[G+'tower-middle-windows.glb',2.3,0,PC],'Ph_haut':[G+'tower-top.glb',3.0,0,PC],
 'Voilier':['kit:pirate:ship-small',5.6,0,NU],'Remise':['kit:pirate:structure',3.1,0,NU],'Remise_toit':['kit:pirate:structure-roof',4.4,0,NU],'Balise':['kit:bateau:buoy-flag',2.7,0,{'nuance':[.5,.4,.5]}],'Bouee':['kit:bateau:buoy',1.5,0,{'nuance':[.5,.4,.5]}],
 'Roche':['kit:pirate:rocks-b',1.9,0,{'nuance':[.5,.25,.5]}],'Roche_s':['kit:pirate:rocks-sand-b',1.9,0,{'nuance':[.5,.25,.55]}],'Tonneau':['kit:pirate:barrel',.92,0,NU],'Caisse_b':['kit:pirate:crate',.72,0,NU],'Mat':['kit:pirate:mast',9.5,0,NU]})
D={'_lisez-moi':'Le quai sec : le quai du Phare, soixante ans après. Fabriqué par outils/carte_sec7.py. Même plan que le port de Céleste.','nom':'Zénith','sous':'Le quai sec','cadre':dict(PO['cadre']),'marche':{'ouest':-23.5,'est':23.6,'sud':-17.2,'nord':13.4},'modeles':MO,
 'sol':{'maille':.2,'clair':.8,'teinte':'#626c9e','vif':.25},'ambiance':{'ciel':'#4658ae','force_ciel':1.6,'lune':'#a8baff','force_lune':2.8},'plans_maisons':PO['plans_maisons']}
O,B,C=[],[],[]
def o(n,x,y,r=0,e=1,z=0,p=None,b=None,c=False):
    O.append([n,round(float(x),2),round(float(y),2),r,e,0,round(float(z),2),p])
    if b:
        w,h=(b,b) if not isinstance(b,(list,tuple)) else b;R=[round(float(v),2) for v in(x-w,y-h,x+w,y+h)];B.append(R)
        if c:C.append(R)
# --- le fond de la mer : de la vase craquelée ; la pointe du phare et le quai restent en dur ---
D['nappes']=[[-60,-60,60,-4.9,'vase',.008],[11.2,-15.8,24.2,-4.9,'beton',.02],[-21.4,-7.8,9.8,-4.8,'planches',.12],[-9.1,-16.2,-6.9,-7.8,'planches',.12],[1.6,-12.8,3.6,-7.8,'planches',.12]]
D['boites']=[[-21.5,-7.85,-.4,9.85,-7.7,.16,'acier_s'],[11.1,-15.9,-.4,24.3,-15.75,.06,'acier_s']]
for x in(-21,-16,-11,-5,0,5,9.5):D['boites'].append([x-.14,-7.9,0,x+.14,-7.62,.75,'acier'])
D['neons']=[[-21.4,-7.92,.1,-12.2,-7.87,.15,'cyan'],[-3.4,-7.92,.1,9.8,-7.87,.15,'cyan'],[11.2,-15.96,.02,24.2,-15.9,.07,'rose']]
# --- le phare : les deux derniers étages sont tombés ---
for i,(n,r) in enumerate((('Ph_bas',-70),('Ph_fen',-70),('Ph_mil',-70),('Ph_fen',110))):o(n,18.6,-11.0,r,1,2.3*i,b=2.0 if i==0 else None)
o('Ph_mil',22.4,-17.6,30,1,1.3,84);o('Ph_haut',13.4,-17.9,200,1,1.2,70,b=None);o('Antenne',18.6,-11.0,0,1.6,9.2);o('Radar',18.9,-10.6,40,.8,9.2)
D['anneaux']=[[18.6,-11.9,9.5,1.75,.05,'cyan',6]]
# --- la remise : l'atelier, sous une bâche ---
o('Remise',11.8,.4,0,1,b=1.3);o('Remise_toit',13.9,2.4,24,1,.2,58);o('etabli',10.5,-2.0,0,1,b=.6);o('tole_p',12.6,-1.9,80,1,.5,70,b=.5);o('bache',9.0,.6,10,1,b=1.0);o('Caisse',14.0,-1.6,20,1,b=.6,c=True);o('pneu',9.4,-1.8,0,1);o('baril',13.6,1.2,0,1,b=.4)
# --- la ville, montée derrière le vieux port ---
for n,x,y,z in(('Gratte_c',-20.5,21.6,-3),('Imm_n',-13.0,24.6,-1),('Gratte_a',-5.6,27.4,-4),('Imm_l',1.6,24.8,-1),('Gratte_e',8.4,27.6,-3),('Imm_h',15.4,24.6,0),('Gratte_b',22.0,21.4,-3),('Imm_i',-24.6,13.6,-1),('Gratte_d',25.2,12.6,-5),('Imm_a',-9.0,19.4,0),('Imm_i',10.6,19.6,0)):o(n,x,y,0,1,z)
B.append([-26,15.4,26,30])
D['maisons']=[{'modele':'maison_heros','ou':[-14.4,7.4],'tourne':5,'trous':.55,'murs':.2,'clair':.66},{'modele':'criee','ou':[2.4,7.6],'tourne':-3,'trous':.62,'murs':.3,'clair':.64},{'modele':'maison_blanche','ou':[-21.4,3.6],'tourne':12,'trous':.7,'murs':.5,'clair':.66},
 {'modele':'maison_blanche','ou':[-6.8,9.4],'tourne':-6,'trous':.5,'murs':.25,'clair':.66},{'modele':'maison_haute','ou':[11.4,12.6],'tourne':-10,'trous':.6,'murs':.3,'clair':.64},{'modele':'maison_blanche','ou':[19.4,8.4],'tourne':-16,'trous':.66,'murs':.45,'clair':.66}]
for m in D['maisons']:x,y=m['ou'];w=4.1 if m['modele']=='criee' else 2.1;h=3.1 if m['modele']=='criee' else 2.1;B.append([x-w,y-h,x+w,y+h])
# --- les bateaux, posés sur la vase ---
o('Voilier',-14.0,-12.4,96,1,-.3,24,b=(2.6,1.3),c=True);o('barque',-5.6,-12.6,8,1,-.05,14,b=(.7,1.3));o('barque',-10.2,-9.9,-80,1,-.05,-10,b=(1.3,.7));o('chalutier',5.8,-11.0,6,.8,-.2,18,b=(1.2,2.0),c=True);o('barque',-.2,-9.6,100,1,.1,170,b=(1.3,.7));o('remorqueur',-19.6,-10.6,60,.75,-.2,-16,b=(1.8,1.4),c=True)
o('epave',1.6,-17.4,80,.8,-.9,10);o('Bouee',9.4,-15.6,0,1,.2,80);o('Balise',-2.6,-16.6,40,1,.3,82,b=.5);o('Balise',22.9,-18.4,120,1,.3,76);o('Mat',-12.6,-15.6,20,.7,.2,86)
for x,y,r,e in((11.2,-12.9,30,1),(14.2,-17.4,120,.9),(24.6,-13.4,200,1),(21.4,-18.0,60,.8),(-23.4,-9.6,40,.9)):o('Roche',x,y,r,e,-.2,b=.8)
for x,y,r in((21.6,-8.2,10),(23.0,-2.6,60)):o('Roche_s',x,y,r,1,b=.9)
# --- ce que Midi a posé sur le quai : pompes, tuyaux, écrans, panneaux ---
o('citerne',-17.6,-1.6,0,.9,b=1.5);o('Cuve',-15.0,-3.4,0,1.1,b=.7);o('Tuyaux',-16.2,-5.6,90,1.6,.1);o('Tuyaux',-16.2,-8.6,90,1.6,-.02);o('Tuyaux',-16.2,-11.6,90,1.6,-.02)
for x,y,r in((-4.6,1.6,14),(5.4,2.0,-16),(16.6,-5.4,-30)):o('Ecran',x,y,r,1,b=.6,c=True)
for x,y,r in((20.6,-2.6,-14),(21.6,1.6,12)):o('Panneau',x,y,r,1.5,b=(1.5,1.0),c=True)
for x,y,r,e in((-17.2,-4.2,14,1),(-12.4,-4.0,-20,1),(7.6,-4.0,24,1),(8.6,-3.6,-10,1),(8.1,-3.8,30,.85)):o('Caisse',x,y,r,e,1.0 if e<1 else 0,b=.6 if e==1 else None,c=True)
o('conteneur_a',-9.6,3.2,8,1,b=(1.6,3.2),c=True);o('conteneur_b',14.6,4.6,-70,1,b=(3.2,1.6),c=True) if 'conteneur_b' in MO else 0
for x,y in((-3.6,-4.2),(4.4,-3.0),(15.2,-8.6),(-20.6,-3.4)):o('Fut',x,y,0,1,b=.42)
o('Capsule',-2.2,3.0,0,1.1,b=.7);o('Borne',0,-.6,0,1.2,b=.5);o('Bench',-16.6,5.0,60,.9,b=.6);o('Bench',-3.4,-2.6,-90,.9,b=.6);o('Bench',3.4,-2.6,90,.9,.3,84)
o('lampadaire',-8,-4.2,0,1,b=.3);o('lampadaire',6.2,-4.2,180,1,b=.3);o('lampadaire',12.8,-7.0,90,1,b=.3)
for x,y,e in((-10.6,-2.4,1),(10.8,3.2,.9),(-18.6,.6,1),(21.4,5.0,1),(7.6,3.6,.8)):o('Mort_a' if x<0 else 'Mort_b',x,y,x*20,e*.8,b=.4)
for x,y,r,e in((-1.6,-5.4,20,1),(3.4,-9.4,70,1),(-7.4,-13.6,10,1),(15.6,-13.0,130,1),(20.4,-13.6,40,.8),(-12.6,2.2,140,.8),(6.6,-1.4,30,.9)):o(('gravats','gravats2','bloc')[int(abs(x))%3],x,y,r,e,b=.5)
D['enseignes']=[['QUAI 3',-.4,-7.0,2.4,.7,'cyan',5,0],['TOUT VA BIEN',-13.2,12.0,3.6,.62,'rose',5,0],['NIVEAU −3',17.4,12.9,3.0,.55,'violet',5,0]]
D['boites']+=[[-2.6,-7.05,1.9,1.8,-6.95,2.9,'nuit'],[-2.4,-7.04,0,-2.3,-6.96,2.0,'acier'],[1.5,-7.04,0,1.6,-6.96,2.0,'acier']]
D['epars']=[[['gravats','bloc','Roc','Herbe_c'],-23,-4.6,23,14,120,.18,.45],[['Roc','Roc2','gravats2'],-25,-19,25,-8.2,70,.25,.7],[['Herbe_c','Fougere'],-23,-4,23,14,160,.7,1.3]]
D['eviter']=[[-21.4,-7.8,9.8,-4.8],[-9.1,-16.2,-6.9,-7.8],[1.6,-12.8,3.6,-7.8],[-1.5,-4.8,1.5,9],[15,-13.5,22,-7.5],[9,-3.6,14.6,2.2]]
o('Mat',-19.6,-4.3,0,.45,b=.3)
D['dalles']=[['Plaque',-17.6,-3.7,14,1,2,0],['Plaque',16.6,-12.6,3,2,2,.35]]
D['cables']=[[[18.6,-11.0,9.0],[12.8,-7.0,4.2],.9,.04],[[12.8,-7.0,4.2],[6.2,-4.2,4.2],.5,.04],[[6.2,-4.2,4.2],[-8,-4.2,4.2],1.0,.04],[[-8,-4.2,4.2],[-17.6,-1.6,5.2],.7,.04]]
D['guirlandes']=[[[-12.4,6.2,3.4],[-6.2,7.8,3.2],.5,['rose','violet']]]
D['lampes']=[[-8,-4.4,4.0,'cyan',420],[6.2,-4.4,4.0,'bleu',420],[12.8,-7.2,4.0,'rose',300],[18.6,-13.4,3.2,'cyan',340],[18.6,-11,9.9,'cyan',520],[11.8,-1.6,3.2,'violet',300],[-13.4,3.6,3.0,'rose',260],[0,-1,4.4,'bleu',380],[-19,-3,3.2,'violet',300],[2.4,3.4,3.6,'cyan',260],[-14,-12.6,3.2,'bleu',300],[5.8,-12,3.0,'violet',260],[-4,-13,2.6,'rose',200],[20.6,2.6,3.2,'bleu',260],[-21,9,3.6,'cyan',260],[12,9,3.6,'rose',240],[-4,13,4,'violet',300],[22,-17.4,2.2,'bleu',220],[-21.6,-14.6,2.6,'cyan',240],[10,-17,2.4,'rose',200]]
D['objets']=O;D['bloque']=B;D['cachettes']=C
L=S+'/cinq/zones/sec7/';os.makedirs(L,exist_ok=True);json.dump(D,open(L+'carte.json','w'),ensure_ascii=False,indent=1);print('sec7',len(O),len(B))
