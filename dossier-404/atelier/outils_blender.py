"""Outils Blender : importer n'importe quel modèle, régler scène et lumière."""
import bpy, bmesh, os, sys, math, glob, json, re
from mathutils import Vector, Matrix
OGA = os.environ.get("MODELES", "modeles")  # dossier où les paquets de modèles ont été décompressés
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene; s.render.engine = "CYCLES"; s.cycles.device = "CPU"; s.cycles.use_denoising = True; s.cycles.max_bounces = 4
    s.view_settings.view_transform = "Standard"; s.render.film_transparent = True; s.render.image_settings.file_format = "PNG"; s.render.image_settings.color_mode = "RGBA"
    return s
def models():
    out, rank = {}, {".glb": 5, ".gltf": 4, ".fbx": 3, ".blend": 2, ".obj": 1, ".dae": 0}
    for f in glob.glob(OGA + "/kits/x/**/*", recursive=True) + glob.glob(OGA + "/perso/**/*", recursive=True) + glob.glob(OGA + "/maison/**/*", recursive=True) + glob.glob(OGA + "/seuls/**/*", recursive=True):
        ext = os.path.splitext(f)[1].lower()
        if ext not in rank: continue
        p = os.path.relpath(f, OGA).split(os.sep); pack = p[2] if p[0] == "kits" else p[1] if p[0] == "seuls" else p[0]
        k = pack + "/" + os.path.splitext(p[-1])[0]
        r = 9 if pack == "kfurn" and ext == ".obj" else rank[ext]
        if k not in out or r > out[k][0]: out[k] = (r, f)
    return {k: v[1] for k, v in out.items()}
def load(path, only=None):
    """Importe un modèle et renvoie ses objets"""
    before = set(bpy.data.objects); ext = os.path.splitext(path)[1].lower()
    devnull = os.open(os.devnull, os.O_WRONLY); keep = os.dup(1); os.dup2(devnull, 1)
    try:
        if ext in (".glb", ".gltf"): bpy.ops.import_scene.gltf(filepath=path)
        elif ext == ".fbx": bpy.ops.import_scene.fbx(filepath=path)
        elif ext == ".obj": bpy.ops.wm.obj_import(filepath=path)
        elif ext == ".blend":
            with bpy.data.libraries.load(path) as (src, dst): dst.objects = src.objects
            for o in dst.objects:
                if o and o.name not in bpy.context.scene.collection.all_objects: bpy.context.scene.collection.objects.link(o)
    finally: os.dup2(keep, 1); os.close(devnull); os.close(keep)
    bpy.context.view_layer.update()
    obs = [o for o in bpy.data.objects if o not in before]
    for o in [o for o in obs if o.type in ("LIGHT", "CAMERA")]: obs.remove(o); bpy.data.objects.remove(o)
    for o in obs:  # certains FBX arrivent transparents ou trop brillants
        for sl in getattr(o, "material_slots", []):
            m = sl.material
            if not m or not m.use_nodes: continue
            for n in m.node_tree.nodes:
                if n.type == "BSDF_PRINCIPLED":
                    if not n.inputs["Alpha"].is_linked: n.inputs["Alpha"].default_value = 1
    return obs
def bake(obs):
    """Remplace les objets par des maillages simples, déformations comprises, exprimés dans le repère du monde"""
    dg = bpy.context.evaluated_depsgraph_get(); out = []
    for o in obs:
        if o.type not in ("MESH", "CURVE", "SURFACE") or o.hide_render: continue
        e = o.evaluated_get(dg); me = bpy.data.meshes.new_from_object(e, preserve_all_data_layers=True, depsgraph=dg)
        if not me.vertices: continue
        me.transform(e.matrix_world.copy()); seen, double = set(), []
        for q in me.polygons:  # deux faces superposées se font de l'ombre et deviennent noires
            k = tuple(round(v, 4) for v in q.center) + (round(q.area, 5),); double.append(q.index) if k in seen else seen.add(k)
        if double:
            bm = bmesh.new(); bm.from_mesh(me); bm.faces.ensure_lookup_table(); bmesh.ops.delete(bm, geom=[bm.faces[i] for i in double], context="FACES"); bm.to_mesh(me); bm.free()
        n = bpy.data.objects.new(o.name + "·", me); out.append(n)
    for o in obs: bpy.data.objects.remove(o)
    for n in out: bpy.context.scene.collection.objects.link(n)
    return out
def move(obs, matrix):
    for o in obs: o.data.transform(matrix); o.data.update()
def bounds(obs):
    lo, hi = Vector((1e9,) * 3), Vector((-1e9,) * 3)
    for o in obs:
        for v in o.data.vertices: lo = Vector(map(min, lo, v.co)); hi = Vector(map(max, hi, v.co))
    return lo, hi
def hexa(h):
    c = [int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    return (*[x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in c], 1)
def paint(obs, colors=None, tint=None, glow=None, glows=".*", image=None):
    """Recolore les matières : { nom: couleur }, « * » pour toutes ; tint multiplie la texture ; glow fait briller"""
    done = set()
    for o in obs:
        if o.type != "MESH": continue
        if not o.data.materials: o.data.materials.append(bpy.data.materials.new("nu"))
        for sl in o.material_slots:
            if sl.material is None: sl.material = bpy.data.materials.new("nu")
            m = sl.material
            if m.name in done: continue
            done.add(m.name); m.use_nodes = True; nt = m.node_tree; b = next((n for n in nt.nodes if n.type == "BSDF_PRINCIPLED"), None)
            if not b and not colors: continue
            base = b.inputs["Base Color"] if b else None; pick = next((c for k, c in (colors or {}).items() if k != "*" and re.match(re.escape(k) + r"(\.|$|_)", m.name)), (colors or {}).get("*"))
            if pick:  # matière neuve : on oublie textures manquantes, brillance et lumière du modèle d'origine
                nt.nodes.clear(); b = nt.nodes.new("ShaderNodeBsdfPrincipled"); end = nt.nodes.new("ShaderNodeOutputMaterial"); nt.links.new(b.outputs[0], end.inputs[0])
                base = b.inputs["Base Color"]; base.default_value = hexa(pick); b.inputs["Roughness"].default_value = .75
            if not b: continue
            if image:
                t = nt.nodes.new("ShaderNodeTexImage"); t.image = bpy.data.images.load(os.path.join(OGA, image)); nt.links.new(t.outputs[0], base); b.inputs["Roughness"].default_value = .8
            if tint:
                if base.is_linked:
                    mx = nt.nodes.new("ShaderNodeMixRGB"); mx.blend_type = "MULTIPLY"; mx.inputs[0].default_value = 1; mx.inputs[2].default_value = hexa(tint); src = base.links[0].from_socket; nt.links.new(src, mx.inputs[1]); nt.links.new(mx.outputs[0], base)
                else: base.default_value = tuple(a * c for a, c in zip(base.default_value, hexa(tint)))
            if glow and re.search(glows, m.name): b.inputs["Emission Color"].default_value = hexa(glow); b.inputs["Emission Strength"].default_value = 1.6
def light(kind, energy, color, rot, size=0.3):
    l = bpy.data.lights.new("l", kind); l.energy = energy; l.color = color
    if kind == "SUN": l.angle = size
    o = bpy.data.objects.new("l", l); o.rotation_euler = [math.radians(a) for a in rot]; bpy.context.scene.collection.objects.link(o); return o
def world(color, strength):
    w = bpy.data.worlds.new("w"); bpy.context.scene.world = w; w.use_nodes = True; b = w.node_tree.nodes["Background"]; b.inputs[0].default_value = (*color, 1); b.inputs[1].default_value = strength
