"""Rend les monstres et le chef avec Blender (Cycles), image par image. Même cadrage que les planches du jeu.
   python monstres_blender.py <dossier des kits> <dossier de sortie> <images par animation, 12> <monstre>..."""
import bpy, glob, math, os, sys
from mathutils import Vector
DL, SORTIE, N, NOMS = sys.argv[1], sys.argv[2], int(sys.argv[3]), sys.argv[4:]
SRC = glob.glob(DL + 'cute/*/FBX')[0]
P = lambda x, y, z: Vector((x, -z, y))
def lin(c): return tuple((((c >> s) & 255) / 255) ** 2.2 for s in (16, 8, 0))
def pan(x, y, z, vise, w, c, t):
    a = bpy.data.lights.new('a', 'AREA'); a.energy = w; a.color = lin(c); a.size = t; o = bpy.data.objects.new('a', a); bpy.context.collection.objects.link(o); o.location = P(x, y, z); o.rotation_euler = (P(*vise) - P(x, y, z)).to_track_quat('-Z', 'Y').to_euler()
def toque():
    m = bpy.data.materials.new('toque'); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = (*lin(0xf6f0e4), 1); b.inputs['Roughness'].default_value = .9; b.inputs['Subsurface Weight'].default_value = .15
    e, h = .62, .93; g = []
    bpy.ops.mesh.primitive_cylinder_add(vertices=48, radius=.48 * e, depth=.42 * e, location=P(0, h + .2 * e, 0)); g.append(bpy.context.object)
    for i in range(9):
        a = i / 9 * 2 * math.pi; bpy.ops.mesh.primitive_uv_sphere_add(segments=32, ring_count=24, radius=.27 * e, location=P(math.cos(a) * .36 * e, h + (.56 + (i % 2) * .04) * e, math.sin(a) * .36 * e)); g.append(bpy.context.object)
    bpy.ops.mesh.primitive_uv_sphere_add(segments=32, ring_count=24, radius=.42 * e, location=P(0, h + .66 * e, 0)); g.append(bpy.context.object)
    for o in g: o.data.materials.append(m); [setattr(f, 'use_smooth', True) for f in o.data.polygons]
for nom in NOMS:
    chef = nom == 'Skull'; bpy.ops.wm.read_factory_settings(use_empty=True); s = bpy.context.scene
    bpy.ops.import_scene.fbx(filepath=f'{SRC}/{nom}.fbx'); objs = list(bpy.data.objects); arm = next(o for o in objs if o.type == 'ARMATURE'); mailles = [o for o in objs if o.type == 'MESH']
    mat = bpy.data.materials.new('peau'); mat.use_nodes = True; t = mat.node_tree; b = t.nodes['Principled BSDF']; im = t.nodes.new('ShaderNodeTexImage'); im.image = bpy.data.images.load(f'{os.path.dirname(SRC)}/Textures/{nom}_Texture.png'); im.interpolation = 'Cubic'
    t.links.new(im.outputs[0], b.inputs['Base Color']); b.inputs['Roughness'].default_value = .5; b.inputs['Subsurface Weight'].default_value = .12; b.inputs['Subsurface Radius'].default_value = (.12, .05, .03); b.inputs['Coat Weight'].default_value = .12; b.inputs['Coat Roughness'].default_value = .35
    for o in mailles:
        o.data.materials.clear(); o.data.materials.append(mat); [setattr(f, 'use_smooth', True) for f in o.data.polygons]
    for o in mailles: q = o.modifiers.new('lisse', 'SUBSURF'); q.levels = q.render_levels = 2; q.uv_smooth = 'PRESERVE_BOUNDARIES'
    if arm.animation_data is None: arm.animation_data_create()
    actes = {a.name.split('|')[-1]: a for a in bpy.data.actions if a.name.count('|') >= 1}
    def jouer(a):
        arm.animation_data.action = a
        if hasattr(arm.animation_data, 'action_slot') and a.slots: arm.animation_data.action_slot = a.slots[0]
    # La taille se mesure au repos : hauteur 1, pieds au sol
    arm.animation_data.action = None; arm.data.pose_position = 'REST'; bpy.context.view_layer.update()
    pts = [o.matrix_world @ Vector(c) for o in mailles for c in o.bound_box]; bas, haut = min(p.z for p in pts), max(p.z for p in pts); e = (1.12 if nom == 'Tree' else 1) / (haut - bas)
    v = bpy.data.objects.new('v', None); s.collection.objects.link(v)
    for o in objs:
        if o.parent is None: o.parent = v
    v.scale = (e, e, e); v.location.z = -bas * e; arm.data.pose_position = 'POSE'
    if chef: toque()
    s.world = bpy.data.worlds.new('w'); s.world.use_nodes = True; w = s.world.node_tree.nodes['Background']; w.inputs[0].default_value = (*lin(0xb9b0ec), 1); w.inputs[1].default_value = .55
    pan(-1.8, 2.6, 3.0, (0, .5, 0), 105, 0xffe2bd, 1.4); pan(2.2, 1.9, -2.0, (0, .6, 0), 95, 0xa584ff, 1.0); pan(-2.4, 1.6, -1.6, (0, .6, 0), 55, 0xffb066, 1.0); pan(2.4, .6, 2.4, (0, .4, 0), 16, 0xffa060, 1.6)
    c = bpy.data.cameras.new('c'); cam = bpy.data.objects.new('c', c); s.collection.objects.link(cam); s.camera = cam; c.sensor_fit = 'VERTICAL'; c.angle = math.radians(20); h = .72 if chef else .5
    a = P(0, h + .3, 4.35 if chef else 3.9 if nom == 'Tree' else 3.75); cam.location = a; cam.rotation_euler = (P(0, h, 0) - a).to_track_quat('-Z', 'Y').to_euler()
    s.render.engine = 'CYCLES'; y = s.cycles; y.samples = 24; y.use_adaptive_sampling = True; y.adaptive_threshold = .04; y.use_denoising = True; y.max_bounces = 4; y.diffuse_bounces = 2; y.caustics_reflective = y.caustics_refractive = False
    s.view_settings.view_transform = 'AgX'; s.view_settings.look = 'AgX - Medium High Contrast'; s.view_settings.exposure = .35; T = 420 if chef else 340
    s.render.resolution_x = s.render.resolution_y = T; s.render.film_transparent = True; s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_mode = 'RGBA'; s.render.use_persistent_data = True
    i = 0
    for acte in ['Idle', 'Bite_InPlace', 'Yes', 'No'] if chef else ['Idle', 'Bite_InPlace', 'No', 'Dance', 'Walk']:
        A = actes[acte]; jouer(A); d, f = A.frame_range
        for k in range(12):
            if k < N: q = d + (f - d) * k / 12; s.frame_set(int(q), subframe=q % 1); s.render.filepath = f'{SORTIE}/m-{"Chef" if chef else nom}-{i:02d}.png'; bpy.ops.render.render(write_still=True)
            i += 1
