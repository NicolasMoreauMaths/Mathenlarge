# Le wagon détouré de la barre du haut. wagon.py SP échantillons sortie.png
import sys,math; SP,ECH,OUT=sys.argv[1],int(sys.argv[2]),sys.argv[3]; sys.path[:0]=[SP+'/ville',SP+'/parc']
import outils as O; O.debut(); import bpy,rapide,camera,gens; from mathutils import Matrix,Vector
rapide.pose(O); O.SP=SP; M=O.matieres(); camera.pose(O,880,ECH,'jour'); O.element(1); S=O.S
v=O.prends('fair','coaster-train-front',(0,0,0),1); v.matrix_world=Matrix.Scale(.72,4); m=v.matrix_world.copy(); G=gens.passagers(O,v,.72,['b','f']); O.S.view_layers.update()
for obs,rel in G:
    for o in obs: o.matrix_world=m@rel@Matrix.Scale(1/.72,4)@o.matrix_world.copy()
c=S.camera; T=Vector((0,.02,.40)); a=math.radians(58); d=9; c.location=T+Vector((math.sin(a)*d,math.cos(a)*d,2.6)); c.rotation_euler=(T-c.location).to_track_quat('-Z','Y').to_euler(); c.data.lens=165
S.render.resolution_x,S.render.resolution_y=880,600; S.render.filepath=OUT; bpy.ops.render.render(write_still=True)
