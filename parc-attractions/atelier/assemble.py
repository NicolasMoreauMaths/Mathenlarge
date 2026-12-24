# Assemble les rendus : images fixes en webp, planches d'animation et plan.js. assemble.py SP dossier_du_site [jour|nuit]
import sys,os,json,glob,numpy as np; from PIL import Image,ImageFilter; SP,OUT=sys.argv[1:3]; sys.path[:0]=[SP+'/parc']; import trace as TR
F=SP+'/parc/ff/'; K=SP+'/parc/ok/'; os.makedirs(OUT,exist_ok=True)
def halo(im,fort=1.0):                                 # la lumière déborde un peu autour des ampoules
    a=np.asarray(im.convert('RGBA')).astype(float)/255; rgb,al=a[...,:3]*a[...,3:],a[...,3:]; m=rgb.max(2,keepdims=True); sat=m-rgb.min(2,keepdims=True); src=rgb*np.clip((m-.86)/.14,0,1)*np.clip(.35+sat*1.6,0,1)
    fl=lambda r:np.stack([np.asarray(Image.fromarray((src[...,i]*255).astype('uint8')).filter(ImageFilter.GaussianBlur(r))).astype(float)/255 for i in range(3)],2)
    g=np.clip((fl(4)*1.1+fl(14)*1.5)*fort,0,1); out=1-(1-rgb)*(1-g); oa=1-(1-al)*(1-g.max(2,keepdims=True)*.9); oa=np.maximum(oa,out.max(2,keepdims=True)*(oa<1)); return Image.fromarray((np.concatenate([np.clip(out/np.maximum(oa,1e-4),0,1),oa],2)*255).round().astype('uint8'))
def planche(L,larg):                                   # range les vignettes (déjà rognées) par étagères
    o=sorted(range(len(L)),key=lambda i:-L[i].height); P=[None]*len(L); x=y=h=0
    for i in o:
        w=L[i].width+2
        if x+w>larg: y+=h; x=h=0
        P[i]=(x,y); x+=w; h=max(h,L[i].height+2)
    im=Image.new('RGBA',(larg,y+h)); [im.paste(v,P[i]) for i,v in enumerate(L)]; return im,P
def lit(d,n): j=json.load(open(f'{d}/{n}.json')) if os.path.exists(f'{d}/{n}.json') else json.load(open(f'{d}/file.json')); im=Image.open(f'{d}/{n}.png').convert('RGBA'); return im,j
def rogne(im,x,y): b=im.getchannel('A').point(lambda v:255*(v>6)).getbbox() or (0,0,1,1); return im.crop(b),x+b[0],y+b[1]
def sauve(im,n,q=82): im.save(f'{OUT}/{n}','WEBP',quality=q,alpha_quality=80,method=6); print(n,im.size,os.path.getsize(f'{OUT}/{n}')//1024,'Ko')
PL=json.load(open(SP+'/parc/plan.json')) if os.path.exists(SP+'/parc/plan.json') else {}
s,_,_,_,_,(TT,LL)=TR.courbe(); PL.update(L=1400,H=840,duree=TR.TF,instants=[round(float(np.interp(k*LL[-1]/300,LL,TT)),3) for k in range(300)],hauteur=[round(float(TR.hauteur(k/4)),2) for k in range(TR.TF*4+1)])
for mode in (sys.argv[3:] or ['jour','nuit']):
    N=mode=='nuit'; P=PL.setdefault(mode,{}); c=mode[0]; av=None; Z=[None]; fx=halo if N else (lambda i:i)
    for n in range(19):
        p=f'{F}{mode}-{n:02d}.png'
        if not os.path.exists(p): continue
        im=Image.open(p).convert('RGBA'); sauve(fx(im),f'{mode}-{n:02d}.webp',80); v=np.asarray(Image.alpha_composite(Image.new('RGBA',im.size,(40,50,110,255) if N else (150,205,238,255)),im).convert('RGB')).astype(int)
        if av is not None and n>0:
            d=np.abs(v-av).max(2)>(60 if N else 40); d=np.asarray(Image.fromarray((d*255).astype('uint8')).filter(ImageFilter.MedianFilter(5)))>0; ys,xs=np.nonzero(d)
            if len(xs)<50: Z.append([70,420,620]); av=v; continue    # la pièce est dans un calque (le train) : on montre la gare
            x0,x1,y0,y1=np.percentile(xs,1),np.percentile(xs,99),np.percentile(ys,1),np.percentile(ys,99); w=min(1400,max(480,(x1-x0)*1.25,(y1-y0)*1.25/.6)); h=w*.6; cx,cy=(x0+x1)/2,(y0+y1)/2; Z.append([round(min(max(0,cx-w/2),1400-w)),round(min(max(-60,cy-h/2),850-h)),round(w)])
        av=v
    if len(Z)==19: P['zones']=Z
    d=K+'t'+c
    if os.path.exists(d+'/t299.png'):
        T=[];pl=[]
        for k in range(300): im,j=lit(d,f't{k:03d}'); T.append(rogne(im,j[0],j[1]))
        src=[];f=[None]*300
        for g in range(3):
            I=list(range(g*100,g*100+100)); im,pos=planche([T[i][0] for i in I],1800); src.append(f'{mode}-tour-{g+1}.webp'); sauve(im,src[-1],74)
            for i,(x,y) in zip(I,pos): f[i]=[x,y,T[i][0].width,T[i][0].height,T[i][1],T[i][2],g]
        P['tour']=dict(src=src,f=f); G=[]
        for n in (0,2,4,6): im,j=lit(d,f'q{n}'); G.append(rogne(im,j[0],j[1]))
        im,pos=planche([g[0] for g in G],700); sauve(im,f'{mode}-quai.webp',82); P['quai']=dict(src=f'{mode}-quai.webp',f=[[x,y,g[0].width,g[0].height,g[1],g[2]] for g,(x,y) in zip(G,pos)])
    d=K+'f'+c
    if os.path.exists(d+'/f072.png'):
        vide=np.asarray(lit(d,'f072')[0])[...,3]/255.; G=[]
        for k in (range(73) if N else (0,)):
            im,j=lit(d,f'f{k:03d}'); a=np.asarray(im).astype(float).copy(); al=a[...,3]/255; nal=np.where(vide>.985,0,1-(1-al)/np.maximum(1-vide,.015)); nal=np.where(al>.99,1,np.clip(nal,0,1)); nal[nal<.10]=0; a[...,3]=nal*255; a[...,:3]=255*(a[...,:3]/255)**(.80 if N else 1); G.append(rogne(Image.fromarray(a.round().astype('uint8')),j[0],j[1]))
        im,pos=planche([g[0] for g in G],1950); sauve(im,f'{mode}-file.webp',78); P['file']=dict(src=f'{mode}-file.webp',f=[[x,y,g[0].width,g[0].height,g[1],g[2]] for g,(x,y) in zip(G,pos)])
    d=K+'r'+c
    if os.path.exists(d+'/manege23.png'):
        L=[]; R={}
        for a in ('roue','manege'):
            j=json.load(open(f'{d}/{a}.json')); G=38 if N else 0; x0,y0,x1,y1=max(0,j[0]-G),max(0,j[1]-G),min(1400,j[0]+j[2]+G),min(840,j[1]+j[3]+G); R[a]=dict(x=x0,y=y0,l=x1-x0,h=y1-y0)
            for k in range(24):                        # la vignette est reposée dans l'image finale avant le halo : aucun raccord visible
                e=Image.open(f'{F}{mode}-18.png').convert('RGBA'); e.paste(Image.open(f'{d}/{a}{k:02d}.png').convert('RGBA'),(j[0],j[1])); L.append(fx(e.crop((max(0,x0-60),max(0,y0-60),x1+60,y1+60))).crop((min(60,x0),min(60,y0),min(60,x0)+x1-x0,min(60,y0)+y1-y0)))
        im,pos=planche(L,2100); sauve(im,f'{mode}-rondes.webp',76)
        for i,a in enumerate(('roue','manege')): R[a]['f']=[list(p) for p in pos[i*24:i*24+24]]; assert L[i*24].size==(R[a]['l'],R[a]['h']),(L[i*24].size,R[a]['l'],R[a]['h'])
        P['rondes']=dict(src=f'{mode}-rondes.webp',**R)
json.dump(PL,open(SP+'/parc/plan.json','w')); open(OUT+'/plan.js','w').write('// Fabriqué par atelier/assemble.py : la place de chaque image, le trajet du train et sa hauteur.\nconst PLAN = '+json.dumps(PL,separators=(',',':'))+';\n')
