# Les images fixes. images.py SP largeur échantillons étapes sortie jour|nuit [train]
import sys,time; SP,L,ECH=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); N=[int(v) for v in sys.argv[4].split(',')]; SORTIE,MODE=sys.argv[5:7]; sys.path[:0]=[SP+'/ville',SP+'/parc']
import outils as O; O.debut(); import bpy,rapide,parc,camera,nuit; rapide.pose(O); O.SP=SP; M=O.matieres(); parc.fait(O,M); camera.pose(O,L,ECH,MODE)
if MODE=='nuit': nuit.fait(O,M)
for n in N:
    import os
    if os.path.exists(f"{SORTIE}-{n:02d}.png"): continue
    for k,LO in O.E.items():
        for o,_ in LO: o.hide_render=(k==0 or (k>=100 and k-100>n)) if MODE=='nuit' else ((n>=17) if k==0 else k>n)
    t=time.time(); O.S.render.filepath=f'{SORTIE}-{n:02d}.png'; bpy.ops.render.render(write_still=True); print('>>',n,round(time.time()-t,1),'s',flush=True)
