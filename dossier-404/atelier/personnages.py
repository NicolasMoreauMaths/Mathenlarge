"""Rend les personnages décrits dans personnages.json : planche de marche et trois portraits.
MODELES=dossier python personnages.py sortie [part/total] [motif]"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from outils_blender import *
from PIL import Image
OUT = sys.argv[1]; part, total = map(int, (sys.argv[2] if len(sys.argv) > 2 else "0/1").split("/")); pattern = sys.argv[3] if len(sys.argv) > 3 else "."; what = sys.argv[4] if len(sys.argv) > 4 else "planche portrait"
FW, FH, P, STEPS = 132, 204, 118, 8       # taille d'une image, points par case, pas du cycle de marche
RECIPE = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "personnages.json"))); FILES = {os.path.basename(f)[:-4]: f for f in glob.glob(os.path.join(OGA, "perso/**/*.fbx"), recursive=True)}

def bring(name, only=None, hide=(), below=None):
    """Importe un modèle et n'en garde que certaines matières ; hide accepte « Matière>hauteur » et « Matière<hauteur » ; below coupe au-dessus d'une hauteur"""
    before = set(bpy.data.objects); load(FILES[name]); new = [o for o in bpy.data.objects if o not in before]; rig = next(o for o in new if o.type == "ARMATURE"); body = next(o for o in new if o.type == "MESH")
    names = [m.name.split(".")[0] for m in body.data.materials]; drop = {i for i, n in enumerate(names) if n in hide or (only and n not in only)}; over = {h.split(">")[0]: float(h.split(">")[1]) for h in hide if ">" in h}; under = {h.split("<")[0]: float(h.split("<")[1]) for h in hide if "<" in h}
    import bmesh; bm = bmesh.new(); bm.from_mesh(body.data); z = lambda f: (body.matrix_world @ f.calc_center_median()).z
    if "Skin" in names and not only:  # des chaussures : le bas des jambes prend sa propre matière
        body.data.materials.append(bpy.data.materials.new("Shoes"))
        for f in bm.faces:
            if names[f.material_index] == "Skin" and z(f) < .24: f.material_index = len(names)
        names.append("Shoes")
    bmesh.ops.delete(bm, geom=[f for f in bm.faces if f.material_index in drop or z(f) > over.get(names[f.material_index], 99) or z(f) < under.get(names[f.material_index], -99) or (below and z(f) > below)], context="FACES"); bm.to_mesh(body.data); bm.free()
    return rig, body

def pose(rigs, action, frame):
    for r in rigs:
        a = next(a for a in bpy.data.actions if a.name.split(".")[0].endswith("|" + action)); r.animation_data_create().action = a
        if r.animation_data.action_suitable_slots: r.animation_data.action_slot = r.animation_data.action_suitable_slots[0]
    bpy.context.scene.frame_set(int(frame), subframe=frame - int(frame))

def shoot(path):
    s = bpy.context.scene; s.render.filepath = path; n = os.open(os.devnull, os.O_WRONLY); k = os.dup(1); os.dup2(n, 1); bpy.ops.render.render(write_still=True); os.dup2(k, 1); os.close(n); os.close(k)
    im = Image.open(path).convert("RGBA"); im.load(); os.remove(path); return im

for who in [k for k in RECIPE if re.search(pattern, k)][part::total]:
    r = RECIPE[who]; s = reset(); s.render.use_persistent_data = True; s.cycles.samples = int(os.environ.get("RAYONS", 24)); parts = [bring(r["body"], hide=r.get("hide", ()))] + [bring(n, mats, below=(rest or [None])[0]) for n, mats, *rest in r.get("add", [])]; rigs = [p[0] for p in parts]
    paint([p[1] for p in parts], {"Face": "#2a1c18", "Shoes": "#3a2a26", **r["c"]}); pose(rigs, "Idle", 1); bpy.context.view_layer.update()
    pivot = bpy.data.objects.new("pivot", None); s.collection.objects.link(pivot)
    for a in rigs: a.parent = pivot
    cam = bpy.data.cameras.new("c"); eye = bpy.data.objects.new("c", cam); s.collection.objects.link(eye); s.camera = eye; tmp = f"{OUT}/{who}-{part}.png"
    if "planche" in what:
        world((1, .93, .86), .75); sun = light("SUN", 2.4, (1, .93, .82), (28, -24, 0), .2); H = 3.05; unit = H / 1.42; pitch = math.radians(34)  # hauteur du modèle, unités par case
        cam.type = "ORTHO"; cam.sensor_fit = "HORIZONTAL"; cam.ortho_scale = FW / P * unit; s.render.resolution_x, s.render.resolution_y = FW, FH
        mid = Vector((0, 0, (FH / 2 - 14) / P * unit / math.cos(pitch))); eye.location = mid + Vector((0, -math.cos(pitch), math.sin(pitch))) * 40; eye.rotation_euler = (math.pi / 2 - pitch, 0, 0)
        sheet = Image.new("RGBA", (FW * (STEPS + 1), FH * 3))
        for row, turn in enumerate((0, 90, 180)):
            pivot.rotation_euler = (0, 0, math.radians(turn))
            for i in range(STEPS + 1): pose(rigs, "Walk" if i else "Idle", 1 + (i - 1) * 30 / STEPS if i else 1); sheet.paste(shoot(tmp), (i * FW, row * FH))
        sheet.save(f"{OUT}/{who}.webp", quality=88, method=6)
    if "portrait" in what:
        for l in [o for o in bpy.data.objects if o.type == "LIGHT"]: bpy.data.objects.remove(l)
        world((.62, .62, .85), .5); light("SUN", 3.2, (1, .84, .62), (48, -42, 0), .3); light("SUN", 1.3, (.6, .7, 1), (60, 130, 0), .3)
        cam.type = "PERSP"; cam.lens = 135; s.render.resolution_x, s.render.resolution_y = 400, 440; top = max((o.evaluated_get(bpy.context.evaluated_depsgraph_get()).matrix_world @ v.co).z for o in (p[1] for p in parts) for v in o.data.vertices); eye.location = (0, -9.6, 2.5 + max(0, top - 3.5)); eye.rotation_euler = (math.radians(89.5), 0, 0)
        for mood, action, frame, turn in (("calm", "Idle", 1, 16), ("uneasy", "Defeat", 9, -26), ("caught", "Defeat", 40, 8)): pivot.rotation_euler = (0, 0, math.radians(turn)); pose(rigs, action, frame); shoot(tmp).save(f"{OUT}/{who}-{mood}.webp", quality=88, method=6)
    print(who, flush=True)
