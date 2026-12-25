# Version du lien (256 Mo au plus) : les planches de duel de l'ordinateur sont recompressées, sans différence visible. Le dépôt garde les originales.
#   lien_alleger.py <dossier du jeu> <dossier de réserve : ce qui est déjà fait n'est pas refait>
import os,sys,glob,hashlib,shutil
from concurrent.futures import ProcessPoolExecutor
from PIL import Image
def un(f):
    r=os.path.join(sys.argv[2],hashlib.sha256(open(f,'rb').read()+b'q77').hexdigest()+'.webp')
    if not os.path.exists(r):Image.open(f).save(r+'.tmp','WEBP',quality=77,alpha_quality=75,method=6);os.replace(r+'.tmp',r)
    if os.path.getsize(r)<os.path.getsize(f):shutil.copyfile(r,f)
if __name__=='__main__':
    os.makedirs(sys.argv[2],exist_ok=True);F=[f for f in glob.glob(sys.argv[1]+'/persos/duel/*.webp') if not f.endswith('_l.webp')];a=sum(map(os.path.getsize,F))
    with ProcessPoolExecutor(4) as P:list(P.map(un,F))
    print(len(F),a//10**6,'→',sum(map(os.path.getsize,F))//10**6,'Mo ; total',sum(os.path.getsize(os.path.join(r,n)) for r,_,N in os.walk(sys.argv[1]) for n in N)/2**20,'Mio')
