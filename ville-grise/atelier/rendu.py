# python rendu.py <dossier> <quartier 1 à 4> <largeur> <échantillons> <ce qu'il faut rendre : gris,couleur,id>
import sys,importlib,json,math,bpy
SP,num,L,ECH,QUOI=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4]),sys.argv[5].split(','); sys.path.insert(0,SP+'/ville')
import outils as O; O.debut(); import cameleon as CA
from bpy_extras.object_utils import world_to_camera_view
BANDES=json.load(open(SP+'/ville/bandes.json'))[str(num)]; M=O.matieres(); Q=importlib.import_module('quartier%d'%num); O.socle(M); Q.fait(O,M); O.estrade(M,BANDES,**getattr(Q,'ESTRADE',{})); O.lumiere_camera(L,ECH); S=O.S; n=len(BANDES)
manque=[i for i in range(1,n+1) if i not in O.E]; print('éléments sans objet',manque,'en trop',[k for k in O.E if k>n])
gris=O.mat('gris','#c9ced5',.75); eau=O.mat('eau','#b4bbc4',.25); FR=getattr(Q,'CACHE_GRIS',())      # objets absents tant qu'ils ne sont pas peints
sortie=f'{SP}/ville/final/q{num}-'
for q in QUOI:
    if q in ('gris','couleur'):
        for k,LO in O.E.items():
            for o,ms in LO:
                o.hide_render=(q=='gris' and k in FR)
                for s,m in zip(o.material_slots,ms): s.material=m if (k<0 or q=='couleur') else (eau if m==M['mer'] else gris)
        c=CA.fait(SP,BANDES,q); S.view_layers.update(); v=world_to_camera_view(S,S.camera,O.Vector(c['oeil'])); print('OEIL',num,round(v.x*100,2),round((1-v.y)*100,2)); S.render.filepath=sortie+q+'.png'; bpy.ops.render.render(write_still=True); CA.retire(c)
    else:
        S.cycles.use_denoising=False; S.cycles.samples=24; S.cycles.max_bounces=0; S.cycles.transparent_max_bounces=8; S.view_settings.view_transform='Raw'; S.world.node_tree.nodes['Background'].inputs[1].default_value=0; noir=O.emission((0,0,0))
        for g in range(math.ceil(n/3)):
            G=[g*3,g*3+1,g*3+2]; c=CA.fait(SP,BANDES,'id',G); S.render.filepath=sortie+f'bande{g}.png'
            for k,LO in O.E.items():
                for o,ms in LO:
                    o.hide_render=k in FR
                    for s in o.material_slots: s.material=noir
            bpy.ops.render.render(write_still=True); CA.retire(c); c=CA.fait(SP,BANDES,'id'); T=[O.emission([1. if j==k else 0. for j in range(3)]) for k in range(3)]
            for k,LO in O.E.items():
                for o,ms in LO:
                    o.hide_render=(k in FR and k-1 not in G)
                    for s,m in zip(o.material_slots,ms):
                        t=T[G.index(k-1)] if k-1 in G else noir
                        if k in FR and k-1 in G and m.name.startswith('image'): t=Q.masque(O,m,G.index(k-1))
                        s.material=t
            S.render.filepath=sortie+f'objet{g}.png'; bpy.ops.render.render(write_still=True); CA.retire(c)
