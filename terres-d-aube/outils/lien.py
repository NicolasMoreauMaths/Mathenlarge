# Prépare la version du lien (512 fichiers au plus) : lien.py <dossier du jeu, modifié sur place>. Les petites images sont rangées sur des planches WebP.
import os,sys,re,json,shutil
from PIL import Image
O=sys.argv[1];T=[os.path.relpath(os.path.join(r,n),O) for r,_,N in os.walk(O) for n in N];L=2048
fixes=set(re.findall(r'(?:images|portraits)/[\w/-]+\.\w+',''.join(open(f'{O}/{f}').read() for f in('style.css','ordinateur.css','telephone.css','index.html'))))
G={'portraits':r'portraits/[\w-]+\.webp$','objets':r'images/(objets|effets)/[\w-]+\.webp$','manip':r'images/manip/[\w-]+\.webp$','donnees':r'peintures/duel/\w+_donnees\.webp$'}
os.makedirs(O+'/planches');I={}
for g,m in G.items():
    F=[(f,Image.open(f'{O}/{f}').convert('RGBA')) for f in T if re.match(m,f) and f not in fixes];F.sort(key=lambda q:-q[1].height);x=y=h=0;I[g+'.webp']=P=[]
    for f,im in F:
        if x+im.width>L:x=0;y+=h+2;h=0
        P.append([f,x,y,im.width,im.height]);x+=im.width+2;h=max(h,im.height)
    o=Image.new('RGB' if g=='donnees' else 'RGBA',(L,y+h))
    for(f,im),q in zip(F,P):o.paste(im,(q[1],q[2]));os.remove(f'{O}/{f}')
    o.save(f'{O}/planches/{g}.webp',**(dict(lossless=True,quality=60,method=3) if g=='donnees' else dict(quality=92,alpha_quality=100,method=4)));print(g,len(F),o.size,os.path.getsize(f'{O}/planches/{g}.webp')//1000,'Ko')
json.dump(I,open(O+'/planches/index.json','w'))
# Les grands portraits : images inchangées, écrites en texte (data URI) dans un seul fichier.
F=sorted(f for f in T if re.match(r'portraits/grand/[\w-]+\.webp$',f) and f not in fixes);P={}
for f in F:P[f]='data:image/webp;base64,'+__import__('base64').b64encode(open(f'{O}/{f}','rb').read()).decode();os.remove(f'{O}/{f}')
json.dump(P,open(O+'/planches/grands.json','w'));print('grands',len(F),os.path.getsize(O+'/planches/grands.json')//1000,'Ko')
# Les bruits courts et les calques, tels quels, en texte dans un seul fichier chacun ; et les décors de duel en très grand, qui ne sont que des agrandissements, ne partent pas.
b64=lambda f,t:f'data:{t};base64,'+__import__('base64').b64encode(open(f'{O}/{f}','rb').read()).decode()
for nom,F,t in(('sons',[f for f in T if f.startswith('sons/') and os.path.getsize(f'{O}/{f}')<120000],'audio/mpeg'),('calques',[f for f in T if f.startswith('images/calques/') and f.endswith('.webp')],'image/webp')):
    json.dump({f:b64(f,t) for f in sorted(F)},open(f'{O}/planches/{nom}.json','w'));print(nom,len(F),os.path.getsize(f'{O}/planches/{nom}.json')//1000,'Ko')
    for f in F:os.remove(f'{O}/{f}')
for f in T:
    if re.match(r'peintures/duel/\w+_g\.webp$',f):os.remove(f'{O}/{f}')
# Les décors de duel du téléphone : un lot par lieu, chargé seulement quand un duel de ce lieu commence.
import glob;ou={a:f.replace(os.sep,'/').split('/')[-2] for f in sorted(glob.glob(O+'/contenu/zones/*/carte.json')) for a in json.load(open(f)).get('arenes',{})};lots={}
for f in T:
    m=re.match(r'peintures/duel/(\w+)_(?:aube|nuit)_l\.webp$',f)
    if m:lots.setdefault('decors_'+ou.get(m[1],'divers'),[]).append(f)
# Les morceaux des peintures du monde, version téléphone : un lot par lieu et par ciel, puisqu'ils se chargent ensemble.
for f in T:
    m=re.match(r'peintures/(\w+)/(aube|nuit)_\d+_l\.webp$',f)
    if m:lots.setdefault(f'monde_{m[1]}_{m[2]}',[]).append(f)
for nom,F in lots.items():
    json.dump({f:b64(f,'image/webp') for f in sorted(F)},open(f'{O}/planches/{nom}.json','w'));print(nom,len(F),os.path.getsize(f'{O}/planches/{nom}.json')//1000,'Ko')
    for f in F:os.remove(f'{O}/{f}')
json.dump({f:n for n,F in lots.items() for f in F},open(O+'/planches/lots.json','w'))
# Les petits dessins (SVG) que seules les feuilles de style demandent sont écrits dedans.
import base64
STY=[f for f in('style.css','ordinateur.css','telephone.css') if f in T];UR=r'url\((["\']?)(images/[\w/-]+\.svg)\1\)';vus=set()
def dedans(m):vus.add(m[2]);return "url('data:image/svg+xml;base64,"+base64.b64encode(open(f'{O}/{m[2]}','rb').read()).decode()+"')"
for f in STY:t=open(f'{O}/{f}').read();open(f'{O}/{f}','w').write(re.sub(UR,dedans,t))
ailleurs=''.join(open(f'{O}/{f}').read() for f in T if re.match(r'(moteur/.*\.js|contenu/.*\.(json|ink)|index\.html)$',f))
for f in vus:
    if f not in ailleurs and f.split('/')[1]=='menus':os.remove(f'{O}/{f}')
C=[os.path.relpath(os.path.join(r,n),O) for r,_,N in os.walk(O+'/contenu') for n in N if n.endswith('.json')]
D=set(re.findall(r'images/[\w/-]+\.svg',open(O+'/moteur/jeu.js').read()))|{f'images/icones/{n}.svg' for n in('moon-stars','moon','sun','sun-horizon','speaker-high','speaker-slash','device-mobile','device-tablet')}|fixes # posées par le style : elles restent en fichiers
C+=[f for f in T if re.match(r'images/(icones|touches)/[\w-]+\.svg$',f) and f not in D]+[f for f in('CREDITS.md','LISEZ-MOI.md','contenu/histoire.ink') if f in T][2:]
json.dump({f:open(f'{O}/{f}').read() for f in sorted(C)},open(O+'/planches/contenu.json','w'),ensure_ascii=False)
for f in C:os.remove(f'{O}/{f}')
h=open(O+'/index.html').read();assert 'src="moteur/jeu.js"' in h;open(O+'/index.html','w').write(h.replace('src="moteur/jeu.js"','src="moteur/lien.js"'))
shutil.copy(os.path.dirname(os.path.abspath(__file__))+'/lien.js',O+'/moteur/lien.js');print(sum(len(N) for _,_,N in os.walk(O)),'fichiers')
