# Les meubles que l'élève pose dans sa chambre : quatre côtés chacun, vus comme le monde.  python meubles_chambre.py [noms]
#   -> images/meubles/<nom>.webp (les quatre côtés à la suite), images/objets/m_<nom>.webp (portrait), rendu/meubles/<nom>.json (cadres, encombrement)
import sys;sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from commun import *
import json,numpy as np;from PIL import Image;from mathutils import Matrix;from peinture import peindre
from meubles import meuble
K='kit:' # objets du grand ensemble, chargés tels quels
PR=S+'/src/fantasy_props_megakitstandard/Exports/glTF/';PPM=120
# nom : [[modèle, x, y, z, tourne, taille], ...]
L={'lit':[[K+'Bed_Twin2',0,0,0,0,.72]],'chevet':[['chevet',0,0,0,0,1],['lampe',0,0,'haut',0,.9]],'fauteuil':[['fauteuil',0,0,0,0,1]],'chaudron':[[K+'Cauldron',0,0,0,0,.95]],
'bibliotheque':[[K+'Bookcase_2',0,0,0,0,1]]+[[K+'BookGroup_Medium_%d'%(1+i%3),0,-.02,z,0,1.12] for i,z in enumerate((.77,1.15,1.53,1.92))],'gateau':[['cake_strawberry',0,0,0,0,1.15]],'canape':[['canape',0,0,0,0,1]],'mannequin':[[K+'Dummy',0,0,0,0,1]],
'poele':[['poele',0,0,0,0,1]],'voilier':[['voilier',0,0,0,0,.8]],'navire':[['navire2',0,0,0,0,1.5]],'lit_haut':[['lit_haut',0,0,0,0,1]],'champignon':[['champignon',0,0,0,0,1.9]],'baignoire':[['baignoire',0,0,0,0,1]],
'chaise':[['chaise_coussin',0,0,0,0,1]],'table_ronde':[['table_ronde',0,0,0,0,1]],'tabouret':[['tabouret',0,0,0,0,1]],'commode':[[K+'Cabinet',0,0,0,0,1]],'tapis_rond':[['tapis_rond',0,0,0,0,1.25]],'tapis_carre':[['tapis_carre',0,0,0,0,1.15]],'plante':[['grande_plante',0,0,0,0,1]],
'lampadaire':[['lampadaire',0,0,0,0,1]],'coussin':[['coussin',0,0,0,0,1]],'tonneau':[[K+'Barrel_Apples',0,0,0,0,.9]],'cactus':[['plante1',0,0,0,0,1.2]],'livres':[['livres',0,0,0,0,1]],'bureau':[['bureau',0,0,0,0,1]],'horloge':[['montage:horloge',0,0,0,0,.9]],'longuevue':[['montage:longuevue',0,0,0,0,1]],'coffre':[[K+'Chest_Wood',0,0,0,0,.95]],'miroir':[['montage:miroir_pied',0,0,0,0,.92]]}
def montage(s,n): # une pièce de montages.py, posée au centre
    import re,montages;src=open(S+'/atelier/interieur.py').read();g=dict(globals());exec(src[src.index('def mat('):src.index('def chaine(')],g);montages.lier({**g,'chaine':None,'poser':None,'LAMPES':[],'OBST':[],'s':s});av=set(s.objects);getattr(montages,n)({'ou':[0,0]});bpy.context.view_layer.update();d=bpy.context.evaluated_depsgraph_get();N=[o for o in s.objects if o not in av];R=[(bpy.data.meshes.new_from_object(o.evaluated_get(d)),o.matrix_world.copy()) for o in N]
    for o in N:bpy.data.objects.remove(o)
    return R
def une(nom):
    s=neuve();s.cycles.samples=20;s.render.threads_mode='FIXED';s.render.threads=int(os.environ.get('FILS','2'));V=[];haut=0;R=bpy.data.objects.new('R',None);s.collection.objects.link(R)
    for m,x,y,z,r,e in L[nom]:
        if m.startswith(K):
            av=set(s.objects);bpy.ops.import_scene.gltf(filepath=PR+m[4:]+'.gltf');bpy.context.view_layer.update();G=[(o.data,o.matrix_world.copy()) for o in s.objects if o not in av and o.type=='MESH' and not o.name.startswith('Icosphere')]
            for o in [o for o in s.objects if o not in av]:bpy.data.objects.remove(o)
        elif m.startswith('montage:'):G=montage(s,m[8:])
        else:G=meuble(s,m)
        z=haut if z=='haut' else z;T=Matrix.Translation((x,y,z))@Matrix.Rotation(math.radians(r),4,'Z')@Matrix.Scale(e,4);h=0
        for me,M in G:
            o=bpy.data.objects.new('m',me);s.collection.objects.link(o);o.parent=R;o.matrix_local=T@M;X=T@M;P=[X@v.co for v in me.vertices];V+=P;h=max(h,max(p.z for p in P))
        haut=max(haut,h)
    if os.environ.get('MESURE'):print('MESURE',nom,[round(max(v[i] for v in V)-min(v[i] for v in V),2) for i in range(3)],flush=True);return
    a=[min(v[i] for v in V) for i in range(3)];b=[max(v[i] for v in V) for i in range(3)];cx,cy=(a[0]+b[0])/2,(a[1]+b[1])/2;plat=nom.startswith('tapis')
    R.location=(-cx,-cy,-a[2]);soleil(s,lin('#ffd9a6'),2.2,-60,58,.12);fond(s,lin('#cbbccb'),.95);la=bpy.data.lights.new('l','AREA');la.energy=60;la.size=2;la.color=lin('#ffcf9a');lo=bpy.data.objects.new('l',la);lo.location=(-1.5,-2.5,3.4);lo.rotation_euler=Vector((1.5,2.5,-3)).to_track_quat('-Z','Y').to_euler();s.collection.objects.link(lo)
    t=int(PPM*(max(b[0]-a[0],b[1]-a[1])*1.5+(b[2]-a[2])+.5))//2*2;camera(s,0,0,0,t,t,PPM);s.camera.data.shift_y=(b[2]-a[2])*.7071/2*PPM/t
    rd=s.render;rd.image_settings.file_format='PNG';rd.image_settings.color_mode='RGBA';os.makedirs(S+'/rendu/meubles',exist_ok=True);I=[]
    def tirer(f):
        rd.filepath=f;bpy.ops.render.render(write_still=True);q=np.asarray(Image.open(f).convert('RGBA')).astype(np.float32)/255;al=q[...,3:];c=np.clip(peindre(q[...,:3]*al,2,.45,.5)/np.maximum(al,.02),0,1);l=(c@np.array([.3,.59,.11],np.float32))[...,None];c=np.clip(l+(c-l)*1.1,0,1);return Image.fromarray((np.concatenate([np.where(al>.02,c,0),al],-1)*255+.5).astype(np.uint8))
    rond=nom in('tapis_rond','chaudron','tonneau','gateau','cactus','lampadaire');N=1 if rond else 2 if nom in('tapis_carre','table_ronde','tabouret','coussin') else 4
    for i in range(N):
        R.rotation_euler=(0,0,-math.pi/2*i);q=Matrix.Rotation(-math.pi/2*i,4,'Z')@Vector((cx,cy,0));R.location=(-q.x,-q.y,-a[2]);I.append(tirer(S+f'/rendu/meubles/{nom}_{i}.png'))
    pied=t/2+(b[2]-a[2])*.7071/2*PPM;C=[];X=0;D=[]
    for im in I:
        q=im.getchannel('A').point(lambda v:255 if v>8 else 0).getbbox();D.append((im.crop(q),q[0]-t/2,q[1]-pied))
    A=Image.new('RGBA',(sum(d[0].width+4 for d in D),max(d[0].height for d in D)))
    for im,ox,oy in D:A.paste(im,(X,0));C.append([X,0,im.width,im.height,round(ox,1),round(oy,1)]);X+=im.width+4
    A.save(S+f'/jeu/images/meubles/{nom}.webp',quality=90);o=D[0][0];e=max(o.size);p=Image.new('RGBA',(e,e));p.paste(o,((e-o.width)//2,e-o.height));p=p.crop(p.getbbox());p.thumbnail((256,256),Image.LANCZOS);p.save(S+f'/jeu/images/objets/m_{nom}.webp',quality=90)
    json.dump({"cadres":C,"large":round(b[0]-a[0],2),"prof":round(b[1]-a[1],2),"haut":round(b[2]-a[2],2)},open(S+f'/rendu/meubles/{nom}.json','w'));print('MEUBLE',nom,round(b[0]-a[0],2),round(b[1]-a[1],2),round(b[2]-a[2],2),flush=True)
os.makedirs(S+'/jeu/images/meubles',exist_ok=True)
for n in sys.argv[1:] or L:une(n)
