# Zénith : la grande salle de l'usine, soixante ans après. Midi en a fait sa « salle des chiffres ». Même plan que carte_machine.py. Fabrique cinq/zones/chiffres/carte.json (pour cinq/ruines.py).
import json,os,math,numpy as np
S='/atelier';FD=json.load(open(S+'/cinq/zones/fonds/carte.json'));K=lambda p,n:f'kit:{p}:{n}';rng=np.random.default_rng(15)
n_=lambda t=.5,s=.55,v=.55:{'nuance':[t,s,v]}
MO={k:v for k,v in FD['modeles'].items() if k in('gravats','gravats2','bloc','poutre','muret','muret2','Caisse','Coffre','Ecran','Plaque','Ecran_p','Cuve','Fut','tole_p','seau','baril','Tuyaux','distributeur','Roc','Roc2')}
F=lambda n,h,r=0,**q:[K('factory-kit',n),h,r,{'nuance':[.5,.55,.42],**q}]
MO.update({'Machine_f':F('machine-fortified',2.0,0,allume='cyan'),'Machine':F('machine-window',1.9,0,allume='rose'),'Tremie_c':F('hopper-square',1.5),'Tremie':F('hopper-high-round',2.1),'Piston':F('piston-round',1.3),'Grue':F('crane',4.6,0,allume='violet'),'Tapis_r':F('conveyor-long',.55),'Engrenage':F('cog-a',3.8,0,debout=1),'Engrenage_p':F('cog-b',1.7,0,debout=1),'Ecran_m':F('screen-wide',1.7,180),'Ecran_s':F('screen-small',1.5,180),'Bras':F('robot-arm-a',2.6),'Vanne':F('pipe-large-valve',1.1),'Coude':F('pipe-large-bend',1.1),'Tube':F('pipe-large',1.0),'Portique':F('scanner-high',1.8,90,allume='cyan'),'Porte':F('door-wide-closed',2.6,0,allume='rose')})
N=14.0
D={'_lisez-moi':'La salle des chiffres de Midi, dans la vieille usine de Montrempart. Fabriqué par outils/carte_chiffres.py. Même plan que la grande salle d’Hélène.','nom':'Zénith','sous':'La salle des chiffres','interieur':True,
 'cadre':{'ouest':-14.2,'est':14.2,'sud':-3.2,'nord':21.0,'points_par_metre':100,'tuiles':[2,2]},'marche':{'ouest':-11.6,'est':11.6,'sud':-1.2,'nord':12.9},'modeles':MO,
 'ambiance':{'ciel':'#5a68b8','force_ciel':1.05,'lune':'#c4ceff','force_lune':1.6}}
O,B,C=[],[],[]
def o(n,x,y,r=0,e=1,z=0,p=None,b=None,c=False):
    O.append([n,round(float(x),2),round(float(y),2),r,e,0,round(float(z),2),p])
    if b:
        w,h=(b,b) if not isinstance(b,(list,tuple)) else b;R=[round(float(v),2) for v in(x-w,y-h,x+w,y+h)];B.append(R)
        if c:C.append(R)
# les murs : ceux de l'usine, doublés de tôle ; au-dessus, l'écran géant
D['nappes']=[[-12,0,12,N,'pave',0],[-1.6,-1.6,1.6,0,'beton',.0],[-10,5.6,-5.4,12.2,'beton',.02],[4,6,10,11.4,'beton',.02],[4.2,0,12,4.2,'beton',.02]]
D['boites']=[[-12.3,N,0,12.3,N+.4,6.0,'pierre'],[-12.4,-.2,0,-12.0,N+.4,6.0,'acier_s'],[12.0,-.2,0,12.4,N+.4,6.0,'acier_s'],[-1.6,-1.7,-.4,1.6,-1.6,0,'acier_s',1],
 [-6.0,N-.16,2.35,6.0,N-.02,5.85,'nuit'],[-5.85,N-.2,2.5,5.85,N-.16,5.7,'vitre'],[-11.4,N-.14,3.1,-7.4,N-.02,5.3,'nuit'],[-11.28,N-.17,3.22,-7.52,N-.14,5.18,'vitre'],[7.4,N-.14,3.1,11.4,N-.02,5.3,'nuit'],[7.52,N-.17,3.22,11.28,N-.14,5.18,'vitre'],[-12,-.12,-.5,-1.6,0,0,'acier_s',1],[1.6,-.12,-.5,12,0,0,'acier_s',1]]
for x in(-12,-6.6,6.6,12):D['boites'].append([x-.22,N-.3,0,x+.22,N,6.05,'acier'])
D['neons']=[[-6.0,N-.24,2.3,6.0,N-.18,2.36,'cyan'],[-6.0,N-.24,5.84,6.0,N-.18,5.9,'cyan'],[-6.05,N-.24,2.3,-5.98,N-.18,5.9,'cyan'],[5.98,N-.24,2.3,6.05,N-.18,5.9,'cyan'],[-11.4,N-.2,3.05,-7.4,N-.15,3.1,'rose'],[7.4,N-.2,3.05,11.4,N-.15,3.1,'rose'],[-11.9,.05,.02,-1.7,.1,.06,'violet'],[1.7,.05,.02,11.9,.1,.06,'violet']]
D['enseignes']=[['MIDI',9.4,N-.3,5.62,.5,'rose',5,0],['TOUT VA BIEN',-9.4,N-.3,5.62,.42,'cyan',5,0]]
# la machine d'Hélène, éteinte, toujours à sa place
D['socles']=[[0,10.4,2.5,.28]];D['colonnes']=[[-1.75,12.9,.3,.36,3.0,.05,'blanc'],[1.75,12.9,.3,.36,3.0,.0,'blanc']]
for k in(-1,1):o('Machine_f',k*3.9,12.4,0,1.15,0,b=(1.4,1.2));o('Piston',k*2.75,12.7)
B.append([-2.3,11.9,2.3,13.6])
o('Engrenage',-7.0,1.6,0,1,-.5,22,b=(1.5,.5),c=True);o('Engrenage_p',-4.7,1.2,20,1,-.25,-16,b=(.7,.4),c=True)
for i in range(3):o('Tapis_r',-11.0,4.6+i*2.0,90,1,0)
B.append([-11.8,3.4,-10.2,11.4]);o('Tremie_c',-11.0,10.4,0,1,-.2,9);o('Grue',-6.3,9.4,-120,.95,b=.8);o('Machine',10.9,7.2,90,1,b=(.8,1.1));o('Vanne',10.9,8.9);o('Piston',10.9,5.6);B.append([10.0,4.8,11.8,9.6])
# ce que Midi a ajouté : des pupitres, des bras, des câbles
for x,y,r in((-8.6,12.6,0),(-7.0,12.7,-6),(7.4,12.7,6),(9.2,12.6,0)):o('Ecran_m',x,y,r,1,b=(.8,.5))
o('Ecran_s',-8.0,3.4,16,1,b=.5);o('Ecran_s',6.4,2.0,-12,1,b=.5,c=True);o('Bras',8.8,8.6,30,1,b=.6);o('Portique',0,2.6,0,1)
for x,y,r in((8.4,2.0,10),(9.6,2.2,-8),(9.0,1.0,4),(10.8,1.4,30)):o('Caisse',x,y,r,1,b=.55,c=True)
o('Caisse',9.0,1.7,24,.85,1.0);o('Fut',5.6,.9,b=.4);o('Fut',-3.6,3.0,b=.4,c=True);o('Coffre',4.6,4.6,-14,1,b=.6,c=True);o('Cuve',-9.6,.9,0,.8,b=.7);o('Tuyaux',11.2,12.0,90,1,b=.6)
for x,y,r,e in((-2.8,5.4,20,1),(3.0,1.2,70,1),(-10.6,2.4,10,.9),(6.6,5.0,130,.8),(-4.6,6.6,50,.8)):o(('gravats','gravats2','bloc')[int(abs(x))%3],x,y,r,e)
D['epars']=[[['gravats','bloc','Roc'],-11.6,.3,11.6,12,46,.18,.42]]
D['eviter']=[[-1.4,-1.6,1.4,8.6],[-2.6,7.8,2.6,13]]
D['dalles']=[['Plaque',-.95,-1.2,2,5,2,.25]]
D['objets']=O;D['bloque']=B;D['cachettes']=C
c=lambda a,b,f=.9,e=.035:[list(a),list(b),f,e]
D['cables']=[c((-6,14,5.8),(-3.9,12.4,2.2),.6),c((6,14,5.8),(3.9,12.4,2.2),.6),c((-12,8,5.6),(-6,13.8,5.8),1.0),c((12,6,5.6),(6,13.8,5.8),1.1),c((-3.9,12.2,2.3),(3.9,12.2,2.3),.5,.05),c((8.8,8.6,2.4),(10.9,7.2,1.8),.3),c((-9.4,13.8,3.1),(-8.6,12.6,1.6),.2),c((9.4,13.8,3.1),(9.2,12.6,1.6),.2)]
D['lampes']=[[0,12.4,3.6,'cyan',240],[-9.4,12.4,3.4,'rose',120],[9.4,12.4,3.4,'rose',120],[0,8.0,4.4,'bleu',260],[-7.4,7.6,3.6,'violet',190],[7.4,7.6,3.6,'cyan',160],[-7.4,2.4,3.2,'rose',130],[7.8,2.8,3.2,'violet',170],[0,2.2,3.4,'bleu',170],[0,-.6,2.0,'rose',60]]
L=S+'/cinq/zones/chiffres/';os.makedirs(L,exist_ok=True);json.dump(D,open(L+'carte.json','w'),ensure_ascii=False,indent=1);print('chiffres',len(O))
