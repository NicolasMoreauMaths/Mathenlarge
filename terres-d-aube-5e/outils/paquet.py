# Livre le jeu en peu de fichiers : tout le code en un, tous les textes en un ; les images et les sons ne changent pas.
# python paquet.py <dossier du jeu> <dossier de sortie> <dossier 5e du dépôt mathenlarge-aube> [salle]
# Le paquet se suffit à lui-même : persos/, peintures/ et sons/ y sont copiés depuis le dépôt, et depot.js y est remplacé par une adresse locale.
# « salle » : la page s'ouvre sur la salle d'essai (outils/salle : tous les mini-jeux, un par un). Seulement pour l'essai du professeur, jamais sur mathenlarge.fr.
import sys,os,re,json,base64,glob,shutil,subprocess
J,P,A=[os.path.abspath(x)+'/' for x in sys.argv[1:4]];SALLE='salle' in sys.argv[4:];E=os.environ.get('ESBUILD','/atelier/outils_npm/node_modules/.bin/esbuild')
if os.path.exists(P) and not os.path.exists(P+'.paquet'):sys.exit('ce dossier n’est pas un paquet : '+P)
shutil.rmtree(P,ignore_errors=True);shutil.copytree(J,P,ignore=lambda d,L:[x for x in L if os.path.abspath(d)+'/'==J and x in('moteur','lib','outils','LISEZ-MOI.md','curseur.js','xp-ateliers.js','garder-partie.js')]);open(P+'.paquet','w').close()
for d in('persos','peintures','sons'):shutil.copytree(A+d,P+d)
# le dépôt des images : ici, à côté du code
TMP=P+'.code/';shutil.copytree(J+'moteur',TMP+'moteur');shutil.copytree(J+'lib',TMP+'lib')
open(TMP+'moteur/depot.js','w').write("export const depot=c=>c;export const trouverDepot=()=>fetch('persos/persos.json').then(r=>r.json());")
subprocess.run([E,TMP+'moteur/jeu.js','--bundle','--format=esm','--minify','--charset=utf8','--target=es2022','--outfile='+P+'moteur/jeu.js','--log-level=warning'],check=True);shutil.rmtree(TMP)
C={}
for r,_,F in os.walk(J+'contenu'):
    for f in F:
        k=os.path.relpath(os.path.join(r,f),J+'contenu')[:-5]
        if f.endswith('.json') and not k.startswith('lieux/'):C[k]=json.load(open(os.path.join(r,f)));os.remove(P+'contenu/'+k+'.json')
if os.path.isdir(P+'contenu/vie') and not os.listdir(P+'contenu/vie'):os.rmdir(P+'contenu/vie')
json.dump(C,open(P+'contenu/tout.json','w'),ensure_ascii=False,separators=(',',':'))
t=open(P+'index.html').read();t=re.sub(r'<link rel="(?:modulepreload|preconnect)"[^>]*>\n?','',t);t=re.sub(r'<link rel="preload"[^>]*(?:github\.io|contenu/)[^>]*>\n?','',t);a='<script type="module" src="moteur/jeu.js"></script>';assert a in t
# le paquet se joue hors du site : pas de curseur ni d'XP de Mathenlarge
for s in('<script src="../curseur.js" defer></script>\n','<script src="../xp-ateliers.js"></script>'):assert s in t,s;t=t.replace(s,'')
open(P+'index.html','w').write(t.replace(a,"<script>window.CONTENU=fetch('contenu/tout.json').then(r=>r.json())</script>\n"+a))
# les petits dessins (icônes, cadres) entrent dans la feuille de style et la page, les bruits courts dans un seul fichier
b64=lambda f:base64.b64encode(open(f,'rb').read()).decode()
data=lambda f:'data:image/svg+xml;base64,'+b64(f)
I={os.path.basename(f)[:-4]:data(f) for f in glob.glob(P+'images/icones/*.svg')}
dedans=lambda t:re.sub(r'url\((images/(?:icones|menus|touches)/[\w-]+\.svg)\)',lambda m:'url('+data(P+m[1])+')',t)
js=open(P+'moteur/jeu.js').read()
js=re.sub(r'url\(images/icones/(speaker-)?\$\{(.+?)\}\.svg\)',lambda m:'url(${ICONES["'+(m[1] or '')+'"+('+m[2]+')]})',js)
m=re.search(r'fetch\((\w+)\("sons/"\+(\w+)\+"\.mp3"\)\)',js) or re.search(r'fetch\((\w+)\(`sons/\$\{(\w+)\}\.mp3`\)\)',js);assert m,'sons introuvables';n=m[2];js=js[:m.start()]+f'(window.BRUITS??=fetch("sons/bruits.json").then(r=>r.json())).then(B=>B[{n}]?{{arrayBuffer:()=>Uint8Array.from(atob(B[{n}]),c=>c.charCodeAt()).buffer}}:fetch("sons/"+{n}+".mp3"))'+js[m.end():]
css=dedans(open(P+'style.css').read());h=dedans(open(P+'index.html').read()).replace('<script>window.CONTENU','<script>window.ICONES='+json.dumps(I)+';window.CONTENU')
B={}
for f in glob.glob(P+'sons/*.mp3'):
    if os.path.getsize(f)<40000:B[os.path.basename(f)[:-4]]=b64(f);os.remove(f)
json.dump(B,open(P+'sons/bruits.json','w'))
# les tuiles de chaque peinture : un fichier par lieu et par qualité (le moteur les découpe, images.js)
TU={}
for d in sorted(glob.glob(P+'peintures/*/')):
    n=os.path.basename(d[:-1]);TU[n]={}
    for fin in('','_l'):
        F=sorted(f for f in glob.glob(d+'*.webp') if re.fullmatch(r'(aube|coupe)_\d+'+fin+r'\.webp',os.path.basename(f)))
        if not F:continue
        with open(d+'tuiles'+fin+'.bin','wb') as o:
            o.write(b'TUILES DE TERRES D AUBE\n'.ljust(32,b'\0')) # un en-tête, pour que le fichier ne soit pas pris pour une image
            for f in F:b=open(f,'rb').read();TU[n][os.path.basename(f)[:-5]]=[o.tell(),len(b)];o.write(b);os.remove(f)
h=h.replace('<script>window.ICONES=','<script>window.TUILES='+json.dumps(TU,separators=(',',':'))+';window.ICONES=')
# les portraits : un seul fichier, que la page lit avant les textes ; le code demande PORTRAIT(nom) au lieu d'une adresse
PO={os.path.basename(f)[:-5]:b64(f) for f in sorted(glob.glob(P+'portraits/*.webp'))}
for f in glob.glob(P+'portraits/*.webp'):os.remove(f)
json.dump(PO,open(P+'portraits/tous.json','w'),separators=(',',':'))
n0=js.count('portraits/')
js=re.sub(r"""=(["'])portraits/((?:\w|\$\{[^{}]*\})+)\.webp\1""",lambda m:'="${PORTRAIT(`'+m[2]+'`)}"',js) # dans une balise écrite dans un texte à trous
js=re.sub(r"""(["'])portraits/(\w+)\.webp\1""",lambda m:'PORTRAIT("'+m[2]+'")',js)
js=re.sub(r'portraits/((?:\w|\$\{[^{}]*\})+)\.webp',lambda m:'${PORTRAIT(`'+m[1]+'`)}',js)
assert 'portraits/' not in js,re.search(r'.{60}portraits/.{60}',js)
print(n0,'adresses de portraits remplacées,',len(PO),'portraits réunis')
a1="<script>window.ICONES=";assert h.count('<script>window.TUILES=')==1
h=h.replace('<script>window.TUILES=',"<script>window.PORTRAITS={};window.PORTRAIT=n=>window.PORTRAITS[n]||'portraits/'+n+'.webp';window.PORTRAITS_PRETS=fetch('portraits/tous.json').then(r=>r.json()).then(B=>{for(const n in B)window.PORTRAITS[n]='data:image/webp;base64,'+B[n]});window.TUILES=")
a2="window.CONTENU=fetch('contenu/tout.json').then(r=>r.json())";assert h.count(a2)==1
h=h.replace(a2,"window.CONTENU=Promise.all([fetch('contenu/tout.json').then(r=>r.json()),window.PORTRAITS_PRETS]).then(x=>x[0])")
for x,f in((js,'moteur/jeu.js'),(css,'style.css'),(h,'index.html')):
    assert not re.search(r'images/(icones|menus)/',x),(f,re.search(r'.{80}images/(icones|menus)/.{60}',x))
    open(P+f,'w').write(x)
if SALLE:
    shutil.copytree(J+'outils/salle',P+'salle');h=open(P+'index.html').read();assert '</head>' in h and '</body>' in h
    h=h.replace('</head>','<link rel="stylesheet" href="salle/salle.css">\n</head>',1).replace('</body>','<script src="salle/liste.js"></script>\n<script src="salle/salle.js"></script>\n</body>',1);import re;h=re.sub(r'(</title>)',r'''\1\n<meta name="claude:search" content="Jeu d'aventure en français pour réviser les maths de 5e, Terres d'Aube : Le Dernier Matin. La page s'ouvre sur la salle d'essai : la liste illustrée des 125 mini-jeux, chapitre par chapitre. On en choisit un, on y joue tout de suite, on note une remarque et on passe au suivant. On peut aussi y jouer l'histoire entière.">''',h,count=1);open(P+'index.html','w').write(h)
for d in('icones','menus'):shutil.rmtree(P+'images/'+d)
print(sum(len(F) for _,_,F in os.walk(P))-1,'fichiers')
