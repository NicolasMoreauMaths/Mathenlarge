# Livre le jeu en peu de fichiers : tout le code en un, tous les textes en un ; les images et les sons ne changent pas.  python paquet.py <dossier du jeu> <dossier de sortie>
import sys,os,json,shutil,subprocess
J,P=[os.path.abspath(x)+'/' for x in sys.argv[1:3]];E=os.environ.get('ESBUILD','/atelier/outils_npm/node_modules/.bin/esbuild')
if os.path.exists(P) and not os.path.exists(P+'.paquet'):sys.exit('ce dossier n’est pas un paquet : '+P)
shutil.rmtree(P,ignore_errors=True);shutil.copytree(J,P,ignore=lambda d,L:[x for x in L if os.path.abspath(d)+'/'==J and x in('moteur','lib','outils','LISEZ-MOI.md')]);open(P+'.paquet','w').close()
subprocess.run([E,J+'moteur/jeu.js','--bundle','--format=esm','--minify','--charset=utf8','--target=es2022','--outfile='+P+'moteur/jeu.js','--log-level=warning'],check=True)
C={}
for r,_,F in os.walk(J+'contenu'):
    for f in F:
        k=os.path.relpath(os.path.join(r,f),J+'contenu')[:-5]
        if f.endswith('.json') and not k.startswith('lieux/'):C[k]=json.load(open(os.path.join(r,f)));os.remove(P+'contenu/'+k+'.json')
if os.path.isdir(P+'contenu/vie') and not os.listdir(P+'contenu/vie'):os.rmdir(P+'contenu/vie')
json.dump(C,open(P+'contenu/tout.json','w'),ensure_ascii=False,separators=(',',':'))
t=open(P+'index.html').read();a='<script type="module" src="moteur/jeu.js"></script>';assert a in t
open(P+'index.html','w').write(t.replace(a,"<script>window.CONTENU=fetch('contenu/tout.json').then(r=>r.json())</script>\n"+a))
print(sum(len(F) for _,_,F in os.walk(P))-1,'fichiers')
