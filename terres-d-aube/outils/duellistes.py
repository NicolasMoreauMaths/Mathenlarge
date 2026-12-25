# Photographie en grand les Familiers et les personnages pour les duels (trois quarts face, tournés vers la droite ; le jeu retourne l'image pour l'autre camp).
# python duellistes.py <nom> geste:images ...   ->  rendu/duel/<nom>/<geste>_<image>.png
import sys,os;os.environ['ELEV']=os.environ.get('PLONGEE','11')
S=__import__('os').environ['ATELIER'];nom=sys.argv[1];humain=nom not in __import__('json').load(open(S+'/jeu/contenu/familiers.json'))['familiers'] and nom not in __import__('json').load(open(S+'/atelier/monstres.json'));Z=3.6 if humain else 5
CADRE=int(os.environ.get('CADRE','250')) # un peu plus large pour les grandes coiffes : CADRE=310
src=open(S+'/atelier/persos.py').read()
src=src.replace("Z=int(os.environ.get('ZOOM','1'))",f"Z={Z}").replace("C=(290 if humain else 260 if MONSTRE else 210)*Z","C=int((CADRE if humain else 260 if MONSTRE else 210)*Z)").replace("z=.8 if humain else .7 if MONSTRE else .45","z=.86 if humain else .87 if MONSTRE else .62")
src=src.replace("s.cycles.samples=40","s.cycles.samples=20").replace("'/rendu/persos/' if Z==1 else '/rendu/portraits/'",repr('/rendu/'+os.environ.get('DOSSIER','duel')+'/'))
# lumière de duel : un liseré plus marqué, côté mer
src=src.replace("soleil(s,(.62,.78,1),1.5,62,30,.3)","soleil(s,(.62,.78,1),2.6,58,30,.3)")
src=src.replace("math.radians(45*int(d))","math.radians(float(d))").replace("{geste}_{d}_{i:02d}","{geste}_{i:02d}")
src=src.replace("f=lon*i/int(n)","f=lon*i/(int(n)-(geste in UNE))")
if not humain and nom in __import__('json').load(open(S+'/atelier/monstres.json')): # moins de passes : le filtre peint efface le grain
    src=src.replace('s.cycles.samples=20','s.cycles.samples=int(os.environ.get("PASSES","10"));s.render.use_persistent_data=True')
if humain: # la partie utile seulement, et moins de passes : le reste de l'image est vide
    src=src.replace("for geste,n,dirs in gestes:","s.render.use_border=True;s.render.use_crop_to_border=False;s.render.border_min_x,s.render.border_max_x,s.render.border_min_y,s.render.border_max_y=.2 if CADRE<260 else .1,.8 if CADRE<260 else .9,.08,.97;s.cycles.samples=14\nfor geste,n,dirs in gestes:",1)
if os.environ.get('DOSSIER')=='luge':src=src.replace(",.08,.97;",",0,1;") # assis sur la luge : on garde aussi le bas
UNE={'Bite_Front','HitRecieve','Death','Jump','Throw','Hit_A','No','Yes'}
sys.argv=[sys.argv[0],nom]+[a+':D' for a in sys.argv[2:]]
src=src.replace("gestes=[a.split(':') for a in sys.argv[2:]]","gestes=[(*a.split(':')[:2],[os.environ.get('TOUR','50')]) for a in sys.argv[2:]]")
# contours arrondis : on soude les points puis on lisse après l'animation
src=src.replace("piv=bpy.data.objects.new('pivot',None)",'''import bmesh
for o in s.objects:
    if o.type=='MESH':
        m=o.data;b=bmesh.new();b.from_mesh(m);bmesh.ops.remove_doubles(b,verts=b.verts,dist=1e-5*max(1,max(o.dimensions)));b.to_mesh(m);b.free()
        if m.has_custom_normals:
            with bpy.context.temp_override(object=o,active_object=o,selected_objects=[o]):bpy.ops.mesh.customdata_custom_splitnormals_clear()
        for f in m.polygons:f.use_smooth=True
        d=o.modifiers.new('lisse','SUBSURF');d.levels=d.render_levels=int(os.environ.get('LISSE','2')) if not humain else 1;d.boundary_smooth='PRESERVE_CORNERS'
piv=bpy.data.objects.new('pivot',None)''')
src=src.replace("soleil(s,(1,.93,.82),2.9,","soleil(s,(1,.93,.82),3.5,").replace("fond(s,(.80,.86,1),.62)","fond(s,(.86,.88,1),.85 if not humain else .7)")
exec(compile(src,'persos.py','exec'),{**globals(),'UNE':UNE})
