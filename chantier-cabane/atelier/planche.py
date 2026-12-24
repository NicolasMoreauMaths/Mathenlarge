"""Quatre planches vues de face, avec leurs clous, pour les titres d'exercice."""
import re, sys
src = open(__file__.replace('planche.py','cabane.py')).read()
sys.argv = ['x', '', '10', '1', '0']
exec(src[:src.index('etape = 0; OBJ')]); etape = 0; OBJ = {}
exec(src[src.index('def range_'):src.index('def objet')])
SORTIE = 'images'
w = bpy.data.worlds.new('w'); S.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = lin('#e8f0f7'); w.node_tree.nodes['Background'].inputs[1].default_value = .8
s = bpy.data.lights.new('s','SUN'); s.energy = 2.6; s.angle = .05; so = bpy.data.objects.new('s',s); so.rotation_euler = (math.radians(38),0,math.radians(-35)); S.collection.objects.link(so)
cam = bpy.data.cameras.new('c'); cam.type = 'ORTHO'; cam.ortho_scale = 12; co = bpy.data.objects.new('c',cam); co.location = (0,0,5); S.collection.objects.link(co); S.camera = co
R = S.render; R.engine = 'CYCLES'; R.resolution_x = 1600; R.resolution_y = 128; R.image_settings.file_format = 'PNG'
S.cycles.samples = 24; S.cycles.use_denoising = True; S.view_settings.view_transform = 'Standard'
for k,m in enumerate([bois('a','#e2ad66','#e2ad66',.22),bois('b','#d39a58','#d39a58',.24),bois('c','#e9bb7c','#e9bb7c',.24),bois('d','#d9a35f','#d9a35f',.2)],1):
    for o in list(bpy.data.objects):
        if o.type=='MESH': bpy.data.objects.remove(o)
    poutre((-6.05,0,0),(6.05,0,0),.99,.1,m,bis=.02).location.x = k*.013
    for x in (-5.72,5.72):
        for y in (-.24,.24): cyl((x,y,.055),.055,.03,METAL)
    R.filepath = f'{SORTIE}/planche-{k}.png'; bpy.ops.render.render(write_still=True)
