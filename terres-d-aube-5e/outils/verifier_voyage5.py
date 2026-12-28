# Vérifie tout ce qui se calcule dans le voyage en train : horaires, durées, heures à virgule, rampe, pelletées, plan, et que chaque texte reçoit ses nombres.
import json,os,re,sys
S=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/';J=(sys.argv[1]+'/') if len(sys.argv)>1 else S
D=json.load(open(J+'contenu/voyage5.json'));V=json.load(open(J+'contenu/voyages/ligne5.json'));vie=json.load(open(J+'contenu/vie/ligne5.json'));code=open(J+'moteur/voyage5.js').read();gare=open(J+'moteur/gare.js').read()
E=[];ok=lambda c,m:c or E.append(m);n=0
def trous(t):return set(re.findall(r'\{(\w+)\}',json.dumps(t,ensure_ascii=False)))
H=D['horaires']
# 1. l'heure d'arrivée : on passe toujours une heure ronde, et l'on reste le matin
G=H['arrivee'];ok(len({tuple(c) for c in G['cas']})==len(G['cas']),'arrivée : cas en double')
for h,m,d in G['cas']:
    n+=1;a=60-m;t=h*60+m+d;ok(0<m<60 and d>a,f'arrivée {h} h {m} + {d} : ne passe pas l\'heure');ok(t//60==h+1 and t<12*60,f'arrivée {h} h {m} + {d} : pas dans l\'heure suivante');ok(d-a>0 and d<=119,'arrivée : durée')
ok(trous({k:v for k,v in G.items() if k!='cas'})<={'h','m','d','h1','a','r','H','M','x'},'arrivée : trou inconnu '+str(trous(G)))
# 2. la durée de l'arrêt
G=H['attente']
for h,m,HH,M in G['cas']:
    n+=1;d=HH*60+M-(h*60+m);ok(HH==h+1 and 0<m<60 and M>=10,f'attente {h} h {m} → {HH} h {M} : mal choisie');ok(d==(60-m)+M and 0<d<1000,f'attente {h} h {m} → {HH} h {M} : {d}');ok(d+40<1000,'attente : la fausse réponse du robot dépasse le pavé');ok(HH*100+M-h*100-m!=d,f'attente {h} h {m} : l\'erreur « une heure = 100 min » donne la bonne réponse')
ok('cent' in G and 'minutes' in G and any(abs(M-m)!=HH*60+M-h*60-m for h,m,HH,M in G['cas']),'attente : phrases des erreurs classiques absentes')
ok(trous({k:v for k,v in G.items() if k!='cas'})<={'h','m','H','M','a','D','x'},'attente : trou inconnu')
# 3. les heures à virgule
G=H['livret'];mots={"un quart d'heure":15,'une demi-heure':30,'une heure':60}
for x,parts in G['cas']:
    n+=1;d=x*60;ok(abs(d-round(d))<1e-9 and 0<d<=180,f'livret {x} h : {d} min');ok(round(x*100)!=round(d),f'livret {x} h : le piège des centièmes ne se voit pas');s=0;p=parts
    for k,v in mots.items():
        c=p.count(k);s+=c*v;p=p.replace(k,'')
    ok(s==round(d),f'livret {x} h : « {parts} » fait {s} min, pas {round(d)}')
ok(trous({k:v for k,v in G.items() if k!='cas'})<={'x','parts','D','D100','hm','t','v'},'livret : trou inconnu')
for x,parts in G['cas']:
    if x>1:ok(60+round((x-1)*100)!=round(x*60) and 60+int(('%g'%x).split('.')[1])!=round(x*60),f'livret {x} h : la virgule lue comme des minutes donne la bonne réponse')
ok('virgule' in G and 'centieme' in G,'livret : phrases des erreurs classiques absentes')
# 4. la rampe : 4 m pour 100 m
P=D['pente'];Z=V['rampe'];ok(Z['pour_cent']==4 and '4 %' in P['vu'] and '4 m' in P['texte'],'rampe : le pourcentage du texte et celui de la voie diffèrent')
ok(abs((Z['a']-Z['de'])*V['echelle']-Z['m'])<1e-6 and P['rampe']==Z['m'],f"rampe : {Z['a']-Z['de']} m du jeu × {V['echelle']} ≠ {Z['m']} m");M=Z['m']*Z['pour_cent']/100
for L in [P['rampe']]+P['aides']:
    n+=1;b=L/100*4;ok(abs(b*100-round(b*100))<1e-9 and len(('%g'%b))<=4 and L!=100,f'rampe : {L} m → {b} m');ok(len('%g'%(b*10))<=4,'rampe : la fausse réponse du robot dépasse le pavé')
ok(P['rampe'] not in P['aides'],'rampe : une aide redonne la question');ok('{M}' not in P['revoir'],'rampe : « revoir » donne la réponse')
ok(trous({k:v for k,v in P.items() if k!='foyer'})<={'L','k','M','x','e','fois','mfois'},'rampe : trou inconnu')
# chaque longueur de la rampe a sa façon de se dire (« la moitié de 100 m »), et la même pour la montée
for L in [P['rampe']]+P['aides']:ok(str(L) in P.get('dit',{}) and str(L) in P.get('mdit',{}),f'rampe : {L} m n\'a pas sa tournure')
for L in [P['rampe']]+P['aides']:ok(L/100*4 not in(L-100+4,4*L,4),f'rampe {L} m : une erreur classique donne la bonne réponse')
ok(all(k in P for k in('ajout','fois','meme','autre','suite')) and not any('{M}' in P[k] or '{k}' in P[k] for k in('ajout','fois','meme','autre','suite')),'rampe : phrase d\'erreur absente, ou qui donne la réponse')
# 5. les pelletées
F=P['foyer']
for c in F['cas']:
    n+=1;q=[int(x) for x in re.findall(r'\d+',c['regle'])];bon=M*q[0]/q[1] if len(q)==2 else M/q[0];ok(bon==c['n'] and c['n']==int(c['n']) and 1<=c['n']<=54,f"foyer : « {c['regle']} » → {bon}, noté {c['n']}");ok(str(c['n']) not in c['regle'],'foyer : la règle donne la réponse')
ok(len({c['n'] for c in F['cas']})==len(F['cas']),'foyer : deux cas ont la même réponse')
for c in F['cas']:ok(c.get('pieges') and all(int(k)!=c['n'] and 1<=int(k)<=60 for k in c['pieges']),f"foyer : une erreur classique vaut la bonne réponse ({c['regle']})");ok(trous(c.get('pieges',{}))<={'M'},'foyer : trou inconnu dans une erreur classique');ok(trous({k:v for k,v in F.items() if k!='cas'})<={'M','regle','p','calcul'},'foyer : trou inconnu')
# 6. le plan : 1 cm pour 20 m
Q=V['plan'];K=D['plan'];ok('1 cm' in K['echelle'] and '20 m' in K['echelle'] and V['plan_cm']*V['echelle']==20,'plan : échelle');arret=V['haltes']['mont']['s'];xq=V['quai_mont'][0]
for b in V['bornes']:
    n+=1;m=(arret-b['s'])*V['echelle'];ok(abs(m-b['m'])<1e-6,f"borne {b['nom']} : {m} m, noté {b['m']}");ok(abs(b['m']/20-b['cm'])<1e-9 and abs((xq-b['ou'][0])/V['plan_cm']-b['cm'])<.02,f"borne {b['nom']} : {b['cm']} cm ne tombe pas sur la règle");ok(b['cm']*10==int(b['cm']*10) and b['cm']<=10 and Q['x0']<b['ou'][0]<xq<Q['x1'],f"borne {b['nom']} : hors du plan ou de la règle")
    p=V['voie'][round(b['s']*2)];ok(abs(p[0]-b['ou'][0])<.05,f"borne {b['nom']} : pas en face de son point de voie")
ok(len({b['m'] for b in V['bornes']})==3,'plan : deux bornes à la même distance');ok(abs(V['voie'][round(arret*2)][0]-xq)<.05,'plan : le repère d\'arrêt n\'est pas à l\'arrêt');ok(V['fin']-arret>1.3,'plan : le heurtoir est dans la tolérance')
ok(trous(K)<={'b','cm','D','x','n'},'plan : trou inconnu')
for b in V['bornes']:ok(b['cm']!=b['m'] and b['cm']*2!=b['m'],f"borne {b['nom']} : une erreur classique donne la bonne distance")
ok(all(k in K['tout'] for k in('papier','zero','rate')) and '{D}' not in json.dumps(K['tout']) and '{cm}' not in json.dumps(K['mesurer']),'plan : phrase d\'erreur absente, ou qui donne la réponse')
# 7. l'allure : les zones lentes existent, et la rampe se monte
ok(all(z['v']<=2.4 for z in V['limites']) and len(V['limites'])>=2,'zones lentes');ok(V['brume']['de']<V['bornes'][0]['s']<V['bornes'][2]['s']<arret,'brume : les bornes ne sont pas dedans')
# 8. l'histoire : chaque scène jouée existe, chaque personnage aussi
for s in set(re.findall(r"scene\('(\w+)'",code))|{'dispute'}-{'dispute'}:ok(s in D['scenes'],f'scène « {s} » absente')
ok(set(D['scenes'])<=set(re.findall(r"'(\w+)'",code)),'scènes jamais jouées : '+str(set(D['scenes'])-set(re.findall(r"'(\w+)'",code))))
for g in set(re.findall(r'g\.(\w+)',code)):ok(any(x.get('id')==g for x in vie['gens']+vie['betes']),f'habitant « {g} » absent du lieu')
for k in set(re.findall(r'\bO\.(\w+)',code)):ok(k in D['objectifs'],f'objectif « {k} » absent')
for k in set(re.findall(r'\bA\.(\w+)',code)):ok(k in D['agir'],f'action « {k} » absente')
for k in set(re.findall(r"note\('(\w+)'",code)):ok(k in D['notes'],f'note « {k} » absente')
for k in set(re.findall(r'\b[DG]\.(\w+)',gare)):ok(any(k in x for x in (H,H['arrivee'],H['attente'],H['livret'],P,F,K,V)) or k in('length',),f'gare.js lit « {k} », absent des textes')
print('voyage5 :',n,'cas vérifiés ;',len(E),'erreur(s)');[print('  -',e) for e in E];sys.exit(1 if E else 0)
