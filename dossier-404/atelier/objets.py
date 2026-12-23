"""Rend les meubles et objets décrits dans objets.json.
MODELES=dossier python objets.py sortie [part/total] [motif]"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from outils_blender import *
from PIL import Image
OUT = sys.argv[1]; part, total = map(int, (sys.argv[2] if len(sys.argv) > 2 else "0/1").split("/")); pattern = sys.argv[3] if len(sys.argv) > 3 else "."
P, TILT, MARGIN = 96, math.radians(51.3), 0.9   # points par case, inclinaison de la caméra, marge autour de l'objet
RECIPE = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "objets.json"))); M = models(); info, missing = {}, []

def place(spec, first_top):
    key, x, y, w, o = spec; path = M.get(key)
    if not path: missing.append(key); return None
    obs = load(path)
    for a in [a for a in obs if a.type == "MESH" and ((o.get("only") and not re.search(o["only"], a.name)) or (o.get("not") and re.search(o["not"], a.name)))]: obs.remove(a); bpy.data.objects.remove(a)
    obs = bake(obs)
    if not obs: missing.append(f"{key} vide"); return first_top
    paint(obs, o.get("c"), o.get("tint"), o.get("glow"), o.get("glows", ".*"), o.get("img"))
    a, b, c = [math.radians(v) for v in o.get("tilt", [0, 0, 0])]; turn = math.radians(o.get("t", 0) + (180 if key.startswith("kfurn/") else 0))
    move(obs, Matrix.Rotation(turn + c, 4, "Z") @ Matrix.Rotation(b, 4, "Y") @ Matrix.Rotation(a, 4, "X"))
    if "lay" in o or "hang" in o:  # posé à plat (lay) ou suspendu au mur (hang) : la plus grande dimension vaut w, tournée de l'angle donné
        lo, hi = bounds(obs); d = hi - lo; small, mid, big = sorted(range(3), key=lambda i: d[i]); rows = [[0] * 3 for _ in range(3)]
        for axis, row in zip((small, mid, big), (2, 1, 0) if "lay" in o else (1, 0, 2)): rows[row][axis] = 1
        m = Matrix(rows)
        if m.determinant() < 0: m[0] = -m[0]
        spin = Matrix.Rotation(math.radians(o["lay"]), 4, "Z") if "lay" in o else Matrix.Rotation(math.radians(o["hang"]), 4, "Y")
        move(obs, spin @ Matrix.Scale(w / d[big], 4) @ m.to_4x4()); lo, hi = bounds(obs); w = hi.x - lo.x
    lo, hi = bounds(obs); d = hi - lo; sx = w / max(d.x, 1e-6); sy = o["d"] / max(d.y, 1e-6) if "d" in o else sx; sz = o["h"] / max(d.z, 1e-6) if "h" in o else sx; z = first_top if o.get("z") == "top" else o.get("z", 0)
    move(obs, Matrix.Translation((x, -y, z)) @ Matrix.Diagonal((sx, sy, sz, 1)) @ Matrix.Translation((-(lo.x + hi.x) / 2, -(lo.y + hi.y) / 2, -lo.z)))
    return z + d.z * sz

def catcher(wall):
    bpy.ops.mesh.primitive_plane_add(size=60, location=(0, 0.02, 0) if wall else (0, 0, 0), rotation=(math.pi / 2, 0, 0) if wall else (0, 0, 0)); bpy.context.object.is_shadow_catcher = True

jobs = [(n, s, parts) for n, v in RECIPE.items() for s, parts in v.items() if re.search(pattern, n)]
if os.environ.get("MANQUANTS"):  # ne rend que ce qui n'est pas déjà dans la sortie
    done = {k for f in glob.glob(OUT + "/info-*.json") for k in json.load(open(f))}; jobs = [j for j in jobs if f"{j[0]}-{j[1]}" not in done]
save = lambda: json.dump(info, open(f"{OUT}/info-{os.getpid()}.json", "w"))
for n, size, parts in jobs[part::total]:
    s = reset(); s.cycles.samples = int(os.environ.get("RAYONS", 32)); w, h = map(int, size.split("x")); wall = n.startswith("wall_"); top = 0
    for i, spec in enumerate(parts):
        t = place(spec, top)
        if i == 0: top = t or 0
    if not bpy.data.objects: continue
    lo, hi = bounds([o for o in bpy.data.objects if o.type == "MESH"]); catcher(wall)
    world((1, .93, .86), .62); light("SUN", 2.1, (1, .93, .82), (24, -20, 0), .2)
    # Projection oblique : une case du sol reste carrée, les hauteurs sont multipliées par cot(TILT)
    k = 1 / math.tan(TILT); up = hi.z * k + MARGIN; W, H = w + 2 * MARGIN, h + MARGIN + up
    cam = bpy.data.cameras.new("c"); cam.type = "ORTHO"; cam.sensor_fit = "HORIZONTAL"; cam.ortho_scale = W; cam.clip_end = 200; o = bpy.data.objects.new("c", cam); s.collection.objects.link(o); s.camera = o
    mid = Vector((w / 2, -(h + MARGIN - up) / 2, 0)); back = Vector((0, -math.cos(TILT), math.sin(TILT))); o.location = mid + back * 60; o.rotation_euler = (math.pi / 2 - TILT, 0, 0)
    s.render.resolution_x = round(W * P); s.render.resolution_y = round(H * P); s.render.pixel_aspect_x = 1 / math.sin(TILT); s.render.pixel_aspect_y = 1
    cam.ortho_scale = W * s.render.pixel_aspect_x / s.render.pixel_aspect_x
    f = f"{OUT}/{n}-{size}.png"; s.render.filepath = f; devnull = os.open(os.devnull, os.O_WRONLY); keep = os.dup(1); os.dup2(devnull, 1); bpy.ops.render.render(write_still=True); os.dup2(keep, 1); os.close(devnull); os.close(keep)
    im = Image.open(f).convert("RGBA"); box = im.getchannel("A").point(lambda a: 255 if a > 6 else 0).getbbox() or (0, 0, 1, 1); im.crop(box).save(f"{OUT}/{n}-{size}.webp", quality=86, method=6); os.remove(f)
    info[f"{n}-{size}"] = [round(box[0] / P - MARGIN, 3), round(box[1] / P - up, 3), round((box[2] - box[0]) / P, 3), round((box[3] - box[1]) / P, 3)]; save()
save(); print(part, len(info), "manquants :", sorted(set(missing)))
