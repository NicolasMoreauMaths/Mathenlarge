# Les calques animés, découpés dans l'image : train, file, grande roue et manège.
# calques.py SP largeur échantillons jour|nuit quoi  n° de morceau / nombre de morceaux  dossier  [pas]
import sys,time,os,json,math; SP,L,ECH,MODE,QUOI=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),sys.argv[4],sys.argv[5]; IM,NM=map(int,sys.argv[6].split('/')); DOS=sys.argv[7]; PAS=int(sys.argv[8]) if len(sys.argv)>8 else 1; sys.path[:0]=[SP+'/ville',SP+'/parc']
import outils as O; O.debut(); import bpy,rapide,parc,camera,nuit,gens,numpy as np; from mathutils import Matrix,Vector; import trace as TR
rapide.pose(O); O.SP=SP; S=O.S; os.makedirs(DOS,exist_ok=True); NUIT=MODE=='nuit'; R=S.render; H=int(L*camera.RATIO)
def decor(M,phi=0):
    parc.fait(O,M,phi); camera.pose(O,L,ECH,MODE)
    if NUIT: nuit.fait(O,M,phi)
    for k,LO in O.E.items():
        for o,_ in LO: o.hide_render=(k==0) or (QUOI=='file' and k>=101) 
def cadre(P,marge=0):                                   # rectangle en pixels -> bordure de rendu
    xs=[p[0]*L for p in P]; ys=[p[1]*H for p in P]; x0,x1=max(0,int(min(xs)-marge)),min(L,int(max(xs)+marge)+1); y0,y1=max(0,int(min(ys)-marge)),min(H,int(max(ys)+marge)+1); return borde(x0,y0,x1,y1)
def borde(x0,y0,x1,y1): R.use_border=True; R.use_crop_to_border=True; R.border_min_x=(x0+.01)/L; R.border_max_x=(x1+.01)/L; R.border_min_y=1-(y1-.01)/H; R.border_max_y=1-(y0-.01)/H; return x0,y0,x1-x0,y1-y0
def rend(nom): R.filepath=f'{DOS}/{nom}.png'; bpy.ops.render.render(write_still=True)
M=O.matieres(); J={}; t0=time.time()
def cache():
    for LO in O.E.values():
        for o,_ in LO:
            if o.type!='LIGHT': o.is_holdout=True
if QUOI=='train':
    decor(M); cache(); O.element(200); W=[]
    for i,f in enumerate(('coaster-train-front','coaster-train','coaster-train')):
        v,place=parc.wagon(O,f,0); q=[gens.MANNEQUIN]*2 if not NUIT else [gens.qui(i,0),gens.qui(i,1)]; W.append((v,place,gens.passagers(O,v,.72,q)))
    s,Q,D,U,T,(TT,LL)=TR.courbe(); base={o:o.matrix_world.copy() for w in W for g in w[2] for o in g[0]}
    if NUIT: ph=nuit.lampe(O,(0,0,0),'#fff0c8',10); acc=[nuit.lampe(O,(0,0,0),'#ffd9a0',9) for _ in W]
    def train(t,gens_=6):
        x=float(np.interp(t,TT,LL)); P=[]
        for i,(v,place,g) in enumerate(W):
            place(x-.62-.97*i); m=v.matrix_world.copy(); P+=[camera.ecran(O,m@Vector(c)) for c in ((-.55,-.95,-.1),(.55,-.95,-.1),(-.55,1.0,-.1),(.55,1.0,-.1),(-.55,-.95,1.25),(.55,-.95,1.25),(-.55,1.0,1.25),(.55,1.0,1.25))]
            for j,(obs,rel) in enumerate(g):
                for o in obs: o.matrix_world=m@rel@Matrix.Scale(1/.72*1.0,4)@base[o]; o.hide_render=i*2+j>=gens_
            if NUIT: acc[i].location=m@Vector((0,-.3,1.7)); ph.location=(W[0][0].matrix_world@Vector((0,1.5,.5))) if i==0 else ph.location
        return P
    F=[('q%d'%n,0,n) for n in (0,2,4,6)]+[('t%03d'%k,float(np.interp(k*LL[-1]/300,LL,TT)),6) for k in range(300)]
    for n,(nom,t,g) in enumerate(F):
        if n%NM!=IM or (n//NM)%PAS or os.path.exists(f'{DOS}/{nom}.png'): continue
        J[nom]=cadre(train(t,g),3); rend(nom); json.dump(J[nom],open(f'{DOS}/{nom}.json','w'))
if QUOI=='file':
    decor(M); cache()
    for k in (-1,1,6,14):
        for o,_ in O.E.get(k,[]):
            if o.type=='MESH': o.is_holdout=False; o.is_shadow_catcher=True
    O.element(200); pose=gens.cree_file(O); b=cadre([camera.ecran(O,p) for p in ((-7.6,-3.3,.9),(-7.6,-5.1,0),(-1.4,-3.3,.9),(-1.4,-5.1,0),(-1.9,-2.7,1.1))],4); json.dump(b,open(f'{DOS}/file.json','w'))
    for n in (range(18*4+1) if NUIT else (0,72)):
        if (n%NM==IM or not NUIT) and not (n//NM)%PAS and not os.path.exists(f'{DOS}/f{n:03d}.png'): pose(n/4); rend(f'f{n:03d}')
if QUOI=='tours':
    for n in range(24):
        if n%NM!=IM or (n//NM)%PAS: continue
        O.debut(); S=O.S; R=S.render; rapide.pose(O); M=O.matieres(); decor(M,n/24); bpy.context.view_layer.update()   # sinon la caméra n'est pas encore en place pour le premier calque
        for nom,(x,y,z,r,h0,h1) in dict(roue=(-6.55,4.15,2.75,2.6,-2.75,2.6),manege=(-.95,.6,0,1.5,0,2.75)).items():
            if nom=='manege' and os.path.exists(f'{DOS}/manege{n:02d}.png'): continue
            b=cadre([camera.ecran(O,(x+u*r,y+v,z+w)) for u in (-1,1) for v in ((-.6,.6) if nom=='roue' else (-1.4,1.4)) for w in (h0,h1)],2); json.dump(b,open(f'{DOS}/{nom}.json','w')); rend(f'{nom}{n:02d}')
print('>>',QUOI,MODE,round(time.time()-t0,1),'s',flush=True)
