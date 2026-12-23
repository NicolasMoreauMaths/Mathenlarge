#!/usr/bin/env python3
"""Fabrique le jeu à partir de duel.json et d'une copie de Tuxemon (https://github.com/Tuxemon/Tuxemon).

    python3 importer.py /chemin/vers/tuxemon

Lit les fiches de Tuxemon (monstres, attaques, types, états, décor, sons, traduction française),
copie les images et les sons utiles dans ressources/, et écrit donnees.json et CREDITS.md.
Télécharge aussi les kits d'interface nommés dans duel.json.
Demande PyYAML, Pillow et ffmpeg."""
import io, json, pathlib, re, shutil, subprocess, sys, urllib.request, zipfile
import yaml
from PIL import Image

ICI = pathlib.Path(__file__).resolve().parent
SRC = pathlib.Path(sys.argv[1]).resolve()
MOD = SRC / "mods/tuxemon"
RES = ICI / "ressources"
CHARGEUR = getattr(yaml, "CSafeLoader", yaml.SafeLoader)
VITESSES = ["extremely_slow", "very_slow", "slow", "normal", "fast", "very_fast", "extremely_fast"]

lire = lambda p: yaml.load(p.read_text(encoding="utf-8"), CHARGEUR)
fiche = lambda genre, slug: lire(MOD / f"db/{genre}/{slug}.yaml")
par_slug = lambda genre: {e["slug"]: e for f in sorted((MOD / "db" / genre).glob("*.yaml")) for e in lire(f)}

duel = json.loads((ICI / "duel.json").read_text(encoding="utf-8"))
if RES.exists():
    shutil.rmtree(RES)
images, sons, utilises = {}, {}, []

def image(cle, chemin):
    but = RES / "images" / f"{cle}.png"
    but.parent.mkdir(parents=True, exist_ok=True)
    shutil.copyfile(MOD / chemin, but)
    utilises.append(pathlib.Path(chemin).name)
    images[cle] = f"ressources/images/{cle}.png"
    return cle

def son(slug, catalogue, dossier):
    """Copie un son en MP3, lu par tous les navigateurs (l'OGG ne l'est pas partout)."""
    if not slug or slug in sons:
        return slug
    source = MOD / dossier / catalogue[slug]["file"]
    but = RES / "sons" / f"{slug}.mp3"
    but.parent.mkdir(parents=True, exist_ok=True)
    qualite = ["-b:a", "96k"] if dossier == "music" else ["-ac", "1", "-b:a", "64k"]
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", str(source), "-map_metadata", "-1", "-vn", *qualite, str(but)], check=True)
    utilises.append(source.name)
    sons[slug] = f"ressources/sons/{slug}.mp3"
    return slug

# --- Traduction française de Tuxemon, complétée par duel.json
tr = {}
morceaux = lambda s: "".join(re.findall(r'^(?:msgid |msgstr )?"(.*)"$', s, re.M)).replace("\\n", " ").replace('\\"', '"')
for bloc in (MOD / "l18n/fr_FR/LC_MESSAGES/base.po").read_text(encoding="utf-8").split("\n\n"):
    m = re.search(r'(msgid .*?)(msgstr .*)', bloc, re.S)
    if m:
        tr[morceaux(m[1])] = morceaux(m[2])
ajouts = duel["textes"]["ajouts"]
def nom(slug):
    if not (ajouts.get(slug) or tr.get(slug)):
        sys.exit(f"« {slug} » n'est pas traduit dans Tuxemon : ajoute-le dans duel.json, textes > ajouts.")
    return ajouts.get(slug) or tr[slug]
textes = {**ajouts, **{k: nom(v) for k, v in duel["textes"]["tuxemon"].items()}}

# --- Règles
combat, monstre_cfg = lire(SRC / "mods/config_combat.yaml"), lire(SRC / "mods/config_monster.yaml")
regles = {
    **duel["regles"], "coef": monstre_cfg["coeff_stats"], "bornes": combat["multiplier_range"],
    "efficacite": {str(float(k)): nom(v) for k, v in combat["multiplier_map"].items()},
    "vitesse": combat["speed_factor"], "esquive": combat["dodge_modifier"], "lettre": combat["letter_time"],
    "portees": {k: [next(e["user_stat"] for e in v if "user_stat" in e), next(e["target_stat"] for e in v if "target_stat" in e)]
                for k, v in lire(SRC / "mods/range_map.yaml").items()},
}
types = {}
for f in sorted((MOD / "db/element").glob("*.yaml")):
    e = lire(f)
    types[e["slug"]] = {"nom": tr.get(e["slug"]) or e["slug"], "contre": {t["against"]: t["multiplier"] for t in e["types"]}}

# --- Attaques, états, monstres
bruits, animations_db = par_slug("sounds"), par_slug("animation")
attaques, etats, animations, monstres = {}, {}, {}, {}
effets = lambda f: [{"type": e["type"], "parametres": e.get("parameters") or []} for e in f["effects"]]

def etat(slug):
    if slug in etats:
        return
    e = fiche("status", slug)
    etats[slug] = {"nom": nom(slug), "effets": effets(e), "debut": nom(e["gain_cond"]), "icone": image(f"etat-{slug}", e["icon"]),
                   "modificateurs": e["modifiers"], "son": son((e.get("sound") or {}).get("sfx"), bruits, "sounds")}

def attaque(slug):
    if slug in attaques:
        return
    t = fiche("technique", slug)
    a = (t.get("visuals") or {}).get("animation")
    if a and a not in animations:
        d = animations_db[a]
        animations[a] = {"image": image(f"anim-{a}", f"animations/{d['file']}/{a}.png"), "l": d["frame_x"], "h": d["frame_y"], "duree": d["duration"]}
    for ty in t["types"]:
        types[ty]["nom"] = nom(ty)
        image(f"type-{ty}", f"gfx/ui/icons/element/{ty}_type.png")
    for e in effets(t):
        if e["type"] == "give":
            etat(e["parametres"][0])
    attaques[slug] = {
        "nom": nom(slug), "types": t["types"], "portee": t["range"], "puissance": t["power"], "precision": t["accuracy"],
        "chance": t["potency"], "recharge": t["recharge"], "vitesse": VITESSES.index(t["speed"]) - 3, "effets": effets(t),
        "sur_soi": bool(t["target"]["own_monster"]) and not t["target"]["enemy_monster"],
        "animation": a, "miroir": (t.get("visuals") or {}).get("flip_axes") or "",
        "son": son((t.get("sound") or {}).get("sfx"), bruits, "sounds"),
    }

formes = {f["slug"]: f["attributes"] for f in lire(MOD / "db/shape/shapes.yaml")}
attaque(duel["regles"]["attaque_de_secours"])
for c in duel["combattants"]:
    s, m = c["monstre"], fiche("monster", c["monstre"])
    appris = {x["technique"]: x["level_learned"] for x in m["moveset"]}
    for a in c["attaques"]:
        if a not in appris:
            sys.exit(f"{s} n'apprend jamais {a} dans Tuxemon. Attaques possibles : {', '.join(appris)}")
        attaque(a)
    for ty in m["types"]:
        types[ty]["nom"] = nom(ty)
        image(f"type-{ty}", f"gfx/ui/icons/element/{ty}_type.png")
    monstres[s] = {"nom": nom(s), "types": m["types"], "stats": formes[m["shape"]], "niveau": c["niveau"], "attaques": c["attaques"],
                   "image": image(f"monstre-{s}", f"gfx/sprites/battle/{s}-sheet.png"),
                   "cri": son(m["sounds"]["combat_call"]["sfx"], bruits, "sounds"), "cri_ko": son(m["sounds"]["faint_call"]["sfx"], bruits, "sounds")}

# --- Décor, cadres, musiques, police
d, musique_db = fiche("environment", duel["environnement"]), par_slug("music")
decor = {"fond": image("fond", d["battle_graphics"]["background"]),
         "cadre_joueur": image("cadre-joueur", d["battle_graphics"]["hud"]["hud_player"]),
         "cadre_adversaire": image("cadre-adversaire", d["battle_graphics"]["hud"]["hud_opponent"]),
         "barre": image("barre", "gfx/ui/monster/hp_bar_2.png"),
         "musiques": {k: son(d["battle_music"][v]["music"], musique_db, "music")
                      for k, v in {"combat": "battle", "gagne": "victory_music", "perdu": "defeat_music"}.items()}}
# --- Interface : pièces découpées dans les kits, utilisées par style.css
kits = {}
for k in duel["interface"]["kits"]:
    with zipfile.ZipFile(io.BytesIO(urllib.request.urlopen(k["archive"], timeout=60).read())) as z:
        kits |= {pathlib.PurePosixPath(n).stem: z.read(n) for n in z.namelist() if n.endswith(".png")}
(RES / "interface").mkdir()
for piece, (fichier, *planche) in duel["interface"]["pieces"].items():
    im = Image.open(io.BytesIO(kits[fichier])).convert("RGBA")
    if planche:
        l = im.width // planche[0]
        im = im.crop((l * planche[1], 0, l * (planche[1] + 1), im.height))
    if piece == "souris":  # un pointeur de souris ne s'agrandit pas en CSS
        im = im.resize((im.width * 2, im.height * 2), Image.NEAREST)
    im.save(RES / "interface" / f"{piece}.png")
for s in duel["interface"]["sons"].values():
    son(s, bruits, "sounds")

shutil.copyfile(MOD / "font/Pizel.ttf", RES / "Pizel.ttf")

(ICI / "donnees.json").write_text(json.dumps({
    "titre": duel["titre"], "combattants": [c["monstre"] for c in duel["combattants"]], "regles": regles, "adversaire": duel["adversaire"],
    "scene": duel["scene"], "volumes": duel["volumes"], "textes": textes, "types": types, "monstres": monstres, "attaques": attaques,
    "etats": etats, "animations": animations, "decor": decor, "interface": {"sons": duel["interface"]["sons"]}, "images": images, "sons": sons,
}, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")

# --- Crédits : les entrées d'ATTRIBUTIONS.md qui parlent des fichiers copiés
entrees = [re.sub(r"\n[ \t]+\n", "\n\n", e).strip() for e in re.split(r"\n(?=\* )", (SRC / "ATTRIBUTIONS.md").read_text(encoding="utf-8"))]
entrees = [e.split("\n\n")[0] for e in entrees if e.startswith("* ")]
cles = {re.sub(r"\.\w+$", "", u).lower() for u in utilises} | {"pizel"}
cles |= {re.sub(r"-sheet$", "", c) for c in cles} | {re.sub(r"_\d+$", "", c) for c in cles} | {c.split("reverse_")[-1] for c in cles}
norme = lambda s: re.sub(r"[\s_]+", " ", s.lower())
def concerne(e):
    titres = [norme(re.sub(r"\.\w+$", "", t)) for t in re.findall(r'"([^"]+)"', e.split(") by")[0] if "](" in e.split("\n")[0] and e.count('"') == 2 else e)]
    return any(norme(c) in titres for c in cles)
gardees = [e for e in entrees if concerne(e) or "JRPG Collection" in e]
version = subprocess.run(["git", "-C", str(SRC), "rev-parse", "HEAD"], capture_output=True, text=True).stdout.strip()
(ICI / "CREDITS.md").write_text(f"""# Crédits

Fichier écrit par `importer.py`.

- **Tuxemon** (monstres, attaques, règles, traductions, images, sons) : <https://github.com/Tuxemon/Tuxemon>, version `{version[:12]}`.
  Code et fiches sous licence GPL 3.0, images et sons sous les licences ci-dessous (surtout CC BY-SA 4.0).
  Liste complète des auteurs : <https://github.com/Tuxemon/Tuxemon/blob/development/ATTRIBUTIONS.md>
{chr(10).join(f"- **{k['nom']}** (cadres, boutons, bannière, curseurs), par {k['auteur']} : <{k['page']}>, licence {k['licence']}." for k in duel["interface"]["kits"])}
- **Phaser** 3.90.0 (moteur d'affichage) : <https://phaser.io>, licence MIT.
- Changements : les sons sont convertis en MP3, les fiches en JSON. Les cadres et boutons sont découpés dans leurs planches.

## Fichiers utilisés, tels que Tuxemon les crédite

""" + "\n\n".join(gardees) + "\n", encoding="utf-8")
print(len(images), "images,", len(sons), "sons,", len(attaques), "attaques,", len(gardees), "crédits")
