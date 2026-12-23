"""Range les images rendues dans images/ et écrit src/data/sprites.json.  python manifeste.py rendus_objets rendus_personnages textures"""
import glob, json, os, shutil, sys
HERE = os.path.dirname(os.path.abspath(__file__)); GAME = os.path.join(HERE, ".."); objects_dir, people_dir, textures_dir = sys.argv[1:4]
recipe = json.load(open(os.path.join(HERE, "objets.json"))); info = {}
for f in sorted(glob.glob(objects_dir + "/info-*.json"), key=os.path.getmtime): info.update(json.load(open(f)))
for d in ("objets", "personnages", "textures"): shutil.rmtree(os.path.join(GAME, "images", d), ignore_errors=True); os.makedirs(os.path.join(GAME, "images", d))
objects = {}
for kind, sizes in sorted(recipe.items()):
    for size in sizes: objects.setdefault(kind, {})[size] = [round(v, 2) for v in info[f"{kind}-{size}"]]; shutil.copy(f"{objects_dir}/{kind}-{size}.webp", f"{GAME}/images/objets/")
figures = list(json.load(open(os.path.join(HERE, "personnages.json"))))
for n in figures:
    for m in ("", "-calm", "-uneasy", "-caught"): shutil.copy(f"{people_dir}/{n}{m}.webp", f"{GAME}/images/personnages/")
textures = json.load(open(textures_dir + "/textures-info.json"))
for n in textures: shutil.copy(f"{textures_dir}/{n}.webp", f"{GAME}/images/textures/")
line = lambda d: "{\n" + ",\n".join(f"    {json.dumps(k)}: {json.dumps(v)}" for k, v in d.items()) + "\n  }"
open(os.path.join(GAME, "src/data/sprites.json"), "w").write('{\n  "objects": ' + line(objects) + ',\n  "textures": ' + line(textures) + ',\n  "figures": ' + json.dumps(figures) + ',\n  "player": "detective",\n  "fixtures": { "water": "floor_water", "sill": "floor_boards", "door": "door_front", "window": "wall_window", "sconce": "wall_sconce" },\n  "sheet": { "width": 132, "height": 204, "cell": 118, "foot": 14, "steps": 8 }\n}\n')
print(len(info), "objets,", len(figures), "personnages,", len(textures), "textures")
