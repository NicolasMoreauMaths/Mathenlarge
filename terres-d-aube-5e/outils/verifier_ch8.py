# Vérifie le chapitre 8 : tous les tirages des épreuves et du duel (calculs refaits ici), les scènes appelées par le déroulé, les portraits cités, les objectifs.
import json,re,os
import sys;S=(sys.argv[1] if len(sys.argv)>1 else '.').rstrip('/')+'/';C=json.load(open(S+'contenu/chapitre8.json'));PA=json.load(open(S+'contenu/partie.json'));JS=open(S+'moteur/chapitre8.js').read();E=[]
def v(c,m):
    if not c:E.append(m)
# --- le gué : les sept jumelles, par rapport à la borne (0 ; 0), hors de l'îlot et dans le plan 13 x 11 ---
G=C['gue'];sud=[tuple(c) for c in G['sud']];nord=[(-i,-j) for i,j in sud];il=G['ilot']
v(len(sud)==7 and len(set(sud))==7,'gué : sept dalles distinctes')
for (i,j),(a,b) in zip(sud,nord):
    v(abs(a)<=6 and abs(b)<=5,f'gué : jumelle hors du plan {a,b}');v(not(abs(a)<=il and abs(b)<=il) and not(abs(i)<=il and abs(j)<=il),f'gué : case sur l\'îlot {i,j}')
    v((a,b) not in sud,f'gué : jumelle sur une dalle {a,b}');v((-i,j)!=(a,b) and (i,-j)!=(a,b),f'gué : miroir = demi-tour pour {i,j}')
for k in range(6):v(abs(sud[k][0]-sud[k+1][0])+abs(sud[k][1]-sud[k+1][1])==1,f'gué : dalles {k} et {k+1} pas voisines')
v(0<=G['montre']<7 and G['bruits']>=2,'gué : réglages')
# --- le relais : le drone éteint, symétrique par rapport à un centre qui n'est pas le milieu du plan ---
for k in C['relais']['cas']:
    o,a=k['o'],k['a'];b=(2*o[0]-a[0],2*o[1]-a[1]);v(abs(b[0])<=6 and abs(b[1])<=5 and abs(a[0])<=6 and abs(a[1])<=5,f'relais hors du plan {k} -> {b}')
    v(tuple(o)!=(0,0) and b!=tuple(a),f'relais centre {k}');faux={(-a[0],-a[1]),(2*o[0]-a[0],a[1]),(a[0],2*o[1]-a[1])};v(b not in faux,f'relais : une erreur classique donne la bonne case {k}')
    m=((o[0]+a[0])/2,(o[1]+a[1])/2);v(b!=m,f'relais milieu {k}')
v(len(C['relais']['cas'])>C['relais']['manches'],'relais : pas assez de cas pour changer après une erreur')
# --- la tringle : même longueur, à 180° ---
T=C['tringle']
for k in T['cas']:
    l,a=k['l'],k['a'];v(10<=l<=70 and l%T['pas_l']==0 and a%T['pas_a']==0,f'tringle {k}');d=l-20 if l>40 else l+15;v(d!=l and (a+115)%360!=(a+180)%360,f'tringle départ {k}')
for k in T['garde']['cas']:v(10<k['n']<60 and 20<k['g']<160 and k['n']!=k['g'],f"battant {k}")
# --- les huit Pierres : les lettres (majuscules bâton) ---
CENTRE=set('HINOSXZ');AXE_V=set('AHIMOTUVWXY');AXE_H=set('BCDEHIKOX');Sg=C['signes']
v(set(Sg['oui'])<=CENTRE,'signes : une lettre sans centre dans oui');v(not set(Sg['non'])&CENTRE,'signes : une lettre à centre dans non')
v(set(Sg['axe_v'])<=AXE_V-CENTRE and set(Sg['axe_h'])<=AXE_H-CENTRE,'signes : axes');v(set(Sg['axe_v'])|set(Sg['axe_h'])==set(Sg['non']) and not set(Sg['axe_v'])&set(Sg['axe_h']),'signes : non = axe_v + axe_h')
v(set(Sg['deux'])==set(Sg['oui'])&AXE_V&AXE_H,'signes : deux axes');v(len(set(Sg['oui'])-set(Sg['deux']))>=2 and len(Sg['deux'])>=3 and len(Sg['axe_v'])>=3 and len(Sg['axe_h'])>=3,'signes : de quoi tirer 4 et 4, et remplacer après une erreur')
# --- la serrure de verre ---
for N in C['plaque']['niveaux']:
    l,h=N['l'],N['h']
    for cas in N['cas']:
        A={tuple(c) for c in cas};v(len(A)==len(cas) and all(0<=x<l and 0<=y<h for x,y in A),f'serrure : tuiles {cas}')
        sym={(l-1-x,h-1-y) for x,y in A};mir={(l-1-x,y) for x,y in A};bon=sym-A;v(len(bon)>=3,f'serrure : moins de 3 tuiles à allumer {cas}');v(mir-A!=bon,f'serrure : le miroir donne la même chose {cas}')
        if N.get('moitie')=='gauche':v(all(x<l/2 for x,y in A) and len(bon)==len(A),f'serrure : moitié gauche {cas}')
        else:v(((l-1)/2,(h-1)/2) not in A and any(s in A for s in sym) and len(bon)<len(A),f'serrure 2 : il faut des tuiles qui ont déjà leur jumelle {cas}')
# --- le médaillon ---
for k in C['calque']['choisir']['cas']:v(0<=k['t']<360 and -180<k['r']<=180,f'médaillon {k}')
v(len(C['calque']['choisir']['cas'])>=3,'médaillon : cas')
# --- le duel : chaque mensonge de Midi, refait ---
Du=C['duel'];F={f['id']:f for f in Du['phrases']}
def chaque(n,f):
    for V in F[n]['variantes']:v(f(V),f'duel {n} {V}')
chaque('lampes',lambda V:V['a']*V['c']+V['b']==V['v'] and (V['a']+V['b'])*V['c']==V['f'] and V['a']+V['c']+V['b']==V['w'] and len({V['v'],V['f'],V['w']})==3)
chaque('quartiers',lambda V:V['t']%4==0 and V['q']==V['t']//4 and V['v']==3*V['q'] and V['w']==V['t']-3 and len({V['v'],V['f'],V['w']})==3)
chaque('froid',lambda V:V['v']==V['a']+V['b'] and V['f']==abs(V['a']-V['b']) and V['f']!=V['v'])
chaque('piles',lambda V:divmod(V['n'],V['k'])==(V['q'],V['r']) and V['r']>0 and V['p']==V['k']*V['q'] and V['f']==V['q']+1)
chaque('cuves',lambda V:V['p']*V['t']==100*V['v'] and V['f']==V['p'] and V['w']==V['t']-V['p'] and len({V['v'],V['f'],V['w']})==3 and V['w']>0)
chaque('moyenne',lambda V:V['s']==V['a']+V['b']+V['c'] and V['s']==3*V['v'] and V['f']==max(V['a'],V['b'],V['c']) and V['b']!=V['v'] and V['f']!=V['v'])
chaque('triangle',lambda V:V['s']==V['a']+V['b'] and V['v']==180-V['s'] and V['f']!=V['v'] and V['f']>0)
def panne(V):
    d=(V['h2']*60+V['m2'])-(V['h']*60+V['m']);return V['c']==60-V['m'] and d==V['vh']*60+V['vm'] and d==V['c']+60+V['m2'] and V['fm']==100+V['m2']-V['m'] and V['fm']>=60 and V['h2']-V['h']==2
chaque('panne',panne)
v(set(F)=={'lampes','quartiers','froid','piles','cuves','moyenne','triangle','panne'},'duel : huit phrases');v(sum(1 for f in F.values() if f.get('premiere'))==1,'duel : une première phrase')
for f in F.values():
    v(f['dit'].count('[*')==1 and f['dit'].count('[')>=3,f"duel {f['id']} : un seul morceau faux, au moins trois morceaux");v(set(f['repliques'])=={'juste','faux','mou','mechant'} and len(f['repliques']['faux'])==3 and len(f['repliques']['mou'])==2,f"duel {f['id']} : répliques")
    cles=set(re.findall(r'\{(\w+)',json.dumps(f,ensure_ascii=False)))-{'a_','h2'}|({'h2'} if f['id']=='panne' else set())
    for V in f['variantes']:v(cles<=set(V),f"duel {f['id']} : variable absente {cles-set(V)}")
    v(len(f['variantes'])>=3,f"duel {f['id']} : variantes")
for h,x,r in Du['reglages']['sommeil']:v(r['r']-h==-1 and x=='−1' and r['r']>0,f'botte {h} {r}')
v('−1' in Du['botte']['choix'] and sum(p['p'] for p in Du['botte']['propos'])==2 and Du['botte']['propos'][0]['p'] and Du['botte']['propos'][1]['p'],'botte : les deux phrases et le choix')
for q in('moi','adversaire'):
    for p in set(Du[q]['poses'].values())|({'calme','surpris','touche'} if q=='adversaire' else set()):v(os.path.exists(S+f"portraits/{Du[q]['visage']}_{p}.webp"),f'duel : portrait absent {q} {p}')
# --- le déroulé : scènes, objectifs, gestes, notes ---
appel=set(re.findall(r"scene\('(\w+)'",JS))|set(re.findall(r"C\.scenes\.(\w+)",JS))
for a,b in re.findall(r"scene\([^)?]*\?'(\w+)':'(\w+)'\)",JS):appel|={a,b}
appel|=set(re.findall(r"'(banc_\w+|midi_\w+|rive_\w+|borne_\w+|aube_\w+|ville_\w+)'",JS))
for n in appel:v(n in C['scenes'],f'scène appelée mais absente : {n}')
for n in C['scenes']:v(n in appel or n in('pris',),f'scène écrite mais jamais jouée : {n}')
for n in set(re.findall(r"\bO\.(\w+)",JS)):v(n in C['objectifs'],f'objectif absent : {n}')
for n in set(re.findall(r"\bA\.(\w+)",JS)):v(n in C['agir'],f'geste absent : {n}')
for n in set(re.findall(r"note\('(\w+)'",JS))|{'blanc','mur'}:v(n in C['notes'],f'note absente : {n}')
for n in C['objectifs']:v(re.search(r"\bO\."+n+r"\b",JS),f'objectif jamais montré : {n}')
for n in C['agir']:v(re.search(r"\bA\."+n+r"\b",JS),f'geste jamais proposé : {n}')
for n,L in C['notes'].items():v(os.path.exists(S+f'images/icones/{L[0]}.svg'),f'icône absente : {L[0]}')
for L in (C['choix']['note_dire'],C['choix']['note_taire']):v(os.path.exists(S+f'images/icones/{L[0]}.svg'),f'icône absente : {L[0]}')
qui=set();tout=json.dumps(C,ensure_ascii=False)
for L in list(C['scenes'].values())+[x for Q in C['causeries'].values() for x in Q]:
    for q,t in L:
        if q:qui.add(q)
        v(t.count('{')==t.count('}') and '  ' not in t,f'texte bancal : {t[:40]}')
for q in qui:
    n,p=q.split(':');v(os.path.exists(S+f'portraits/{n}_{p}.webp'),f'portrait absent : {q}');v(n in PA['noms'],f'nom absent : {n}')
v(not re.search(r'[dD] ?= ?v ?[×x*] ?t',tout),'la formule d = v × t est interdite')
for lieu in('lac8','lac8s','aube8'):
    V=json.load(open(S+f'contenu/vie/{lieu}.json'))
    for g in V['gens']+V['betes']:
        if g.get('parle'):v(g['parle'] in C['causeries'],f"causerie absente : {g['parle']}")
        v(os.path.exists(S+f"persos/{g['qui']}.webp") or isinstance(g['qui'],list),f"personnage absent : {g['qui']}")
    v(lieu in PA['entrees'] and lieu in PA['lieux'] and lieu in PA['musiques'],f'partie.json : {lieu}')
vies=[g.get('parle') for l in('lac8','lac8s','aube8') for g in json.load(open(S+f'contenu/vie/{l}.json'))['gens']]
for k in C['causeries']:v(k in vies,f'causerie sans habitant : {k}')
print('chapitre 8 :',len(E),'erreur(s)');[print(' ',e) for e in E]
