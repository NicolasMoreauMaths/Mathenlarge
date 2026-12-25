# Les murs en rectangles exacts : contre eux, le héros glisse au lieu d'accrocher.   python murs.py  -> met à jour essai5/contenu/epoques.json
import json,sys
S='/atelier'
def murs(n):
    V=json.load(open(S+f'/cinq/zones/{n}/carte.json'));PL=json.load(open(S+f'/cinq/zones/{n}/plan.json'));K,q=V['cadre'],V['marche']
    o,e,s,h=q['ouest'],q['est'],q['sud'],q['nord'];bord=[[o-9,s-9,o,h+9],[e,s-9,e+9,h+9],[o-9,s-9,e+9,s],[o-9,h,e+9,h+9]]
    if V.get('bloque'):return{'grille':PL['grille'],'pas':PL['pas'],'rayon':.27,'murs':bord+[[round(v,2) for v in b] for b in V['bloque']],'caches':[[round(v,2) for v in b] for b in V['cachettes']]}
    G=[list(r) for r in PL['grille']];p=PL['pas'];R=[]   # on fusionne les cases bloquées, ligne par ligne puis en hauteur
    for y in range(len(G)):
        for x in range(len(G[0])):
            if G[y][x]!='0':continue
            x1=x
            while x1+1<len(G[0]) and G[y][x1+1]=='0':x1+=1
            y1=y
            while y1+1<len(G) and all(c=='0' for c in G[y1+1][x:x1+1]):y1+=1
            for j in range(y,y1+1):
                for i in range(x,x1+1):G[j][i]='x'
            R.append([round(K['ouest']+x*p,2),round(K['sud']+y*p,2),round(K['ouest']+(x1+1)*p,2),round(K['sud']+(y1+1)*p,2)])
    return{'grille':PL['grille'],'pas':p,'rayon':.03,'murs':R}
if __name__=='__main__':
    f=S+'/essai5/contenu/epoques.json';E=json.load(open(f))
    for n in('usine','zenith'):
        E[n]['plan'].update(murs(n));E[n]['plan'].pop('opaque',None);print(n,len(E[n]['plan']['murs']),'murs',len(E[n]['plan']['grille']))
    json.dump(E,open(f,'w'),ensure_ascii=False,separators=(',',':'))
