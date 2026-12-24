"""L'affiche animée du jeu, dans les Ateliers de l'accueil : le comptoir vu de près, une image par élément qui bouge.
   MODELES=dossier python affiche.py essai           → un aperçu d'ensemble (affiche-essai.png, dans le dossier temporaire)
   MODELES=dossier python affiche.py [motif]         → ../../ateliers-affiches/espresso-*.webp, et les positions (en % du cadre)"""
import json, re
from outils import *
import icones as I, personnages as G
from PIL import ImageFilter

SORTIE = os.path.join(os.path.dirname(JEU), "ateliers-affiches")
LC, HC = 5.0, 4.3                 # le cadre, en mètres de décor
PXM = int(os.environ.get("PXM", "190"))
BAS = -.66                        # hauteur du bas du cadre, au premier plan
XT, YT = -1.3, -.95               # le verre
RT, HT = .37, .98
VERS = (.4, .75)                  # la serveuse
XC = 1.62                         # la caisse


def groupe(f):
    avant = set(bpy.data.objects); f(); return [o for o in bpy.data.objects if o not in avant and o.type in ("MESH", "CURVE", "FONT")]


def verre_mat():
    """Du verre qui se voit sur fond transparent : presque rien au centre, blanc sur les bords"""
    m = bpy.data.materials.new("verre"); m.use_nodes = True; nt = m.node_tree; b = nt.nodes["Principled BSDF"]; lw = nt.nodes.new("ShaderNodeLayerWeight"); lw.inputs[0].default_value = .5
    r = nt.nodes.new("ShaderNodeMapRange"); r.inputs["From Min"].default_value = .45; r.inputs["From Max"].default_value = 1; r.inputs["To Min"].default_value = .02; r.inputs["To Max"].default_value = .5
    nt.links.new(lw.outputs["Facing"], r.inputs["Value"]); nt.links.new(r.outputs[0], b.inputs["Alpha"]); b.inputs["Base Color"].default_value = lin("#eef6f4"); b.inputs["Roughness"].default_value = .06; return m


def degrade(etapes, z0, z1, rug=.35):
    m = bpy.data.materials.new("degrade"); m.use_nodes = True; nt = m.node_tree; b = nt.nodes["Principled BSDF"]; g = nt.nodes.new("ShaderNodeNewGeometry"); s = nt.nodes.new("ShaderNodeSeparateXYZ"); r = nt.nodes.new("ShaderNodeMapRange"); c = nt.nodes.new("ShaderNodeValToRGB")
    r.inputs["From Min"].default_value = z0; r.inputs["From Max"].default_value = z1; L = nt.links.new; L(g.outputs["Position"], s.inputs[0]); L(s.outputs[2], r.inputs["Value"]); L(r.outputs[0], c.inputs[0]); L(c.outputs[0], b.inputs["Base Color"]); b.inputs["Roughness"].default_value = rug
    L(c.outputs[0], b.inputs["Emission Color"]); b.inputs["Emission Strength"].default_value = .16
    e = c.color_ramp.elements; e[0].position, e[0].color = etapes[0][0], lin(etapes[0][1]); e[1].position, e[1].color = etapes[-1][0], lin(etapes[-1][1])
    for p, h in etapes[1:-1]: n = e.new(p); n.color = lin(h)
    return m


# ——— Les éléments ———
def fond():
    mur = mat("#3f5f57", .9); boite((14, .2, 9), mur, (0, 4.1, 2), arrondi=0)
    for i in range(28): boite((.44, .06, 2.4), mat("#2f4a44", .75), (-6.1 + i * .45, 3.97, .1), arrondi=.02, seg=2)
    boite((13, .16, .12), bois("bois", .8), (0, 3.92, 1.32), arrondi=.03)
    # les étagères, en verre et en grains
    random.seed(4)
    for x0, z in ((-3.4, 1.95), (-3.4, 2.95), (1.0, 1.95), (1.0, 2.95)):
        boite((2.5, .42, .08), bois("bois", 1), (x0 + 1.25, 3.72, z), arrondi=.02)
        for i in range(7):
            x = x0 + .22 + i * .34; k = (i + int(z * 3)) % 4
            if k == 0: tour([(0, 0), (.12, 0), (.135, .05), (.135, .36), (.1, .42), (0, .42)], mat(("caramel", "brique", "chocolat")[i % 3], .3), (x, 3.7, z + .04)); cyl(.1, .08, mat("dore", .3, .6), (x, 3.7, z + .5))
            elif k == 1: [tour([(0, 0), (.09, 0), (.13, .13), (.115, .13), (.08, .02), (0, .02)], mat(("lait", "brique", "lait")[j], .4), (x, 3.7, z + .04 + j * .085)) for j in range(3)]
            elif k == 2: boite((.25, .2, .46), mat("kraft", .9), (x, 3.7, z + .27), arrondi=.03); boite((.15, .01, .17), mat("espresso"), (x, 3.59, z + .26), arrondi=.006)
            else: gob = tour([(0, 0), (.1, 0), (.13, .32), (.115, .32), (.09, .02), (0, .02)], mat("sauge_clair", .5), (x, 3.7, z + .04))
def lampes():
    for x, z in ((-1.95, 2.72), (.0, 2.98), (1.95, 2.72)): cyl(.014, 3, mat("noir"), (x, 1.6, z + 1.9)); tour([(0, .42), (.07, .42), (.13, .33), (.38, .03), (.41, 0), (.38, 0), (.1, .28), (0, .29)], mat("cuivre", .28, .6), (x, 1.6, z)); boule(.12, mat("#ffe2a0", lueur=5), (x, 1.6, z + .05))
def comptoir():
    boite((12, 2.9, .16), bois("#a9703f", .55, rug=.32), (0, -.25, -.08), arrondi=.05)
    for i in range(24): boite((.47, .1, 2.2), bois("#7d5233" if i % 2 else "#875a39", .8, "Z"), (-5.6 + i * .49, -1.6, -1.27), arrondi=.02, seg=2)
def machine():
    c, inox, noir = mat("#a3c095", .28), mat("#dcd8d0", .22, .75), mat("noir", .45); x = XT - .12
    boite((1.95, 1.5, .16), inox, (x, -.15, .1), arrondi=.06); boite((1.7, .9, .03), noir, (x, -.4, .19), arrondi=.01)
    boite((1.95, .62, 1.7), c, (x, .28, .98), arrondi=.14); boite((2.02, 1.5, .62), c, (x, -.15, 1.86), arrondi=.2, seg=6); boite((1.75, 1.25, .06), mat("#cfcac0", .62, .3), (x, -.12, 2.19), arrondi=.02); boite((1.9, .03, .07), mat("dore", .3, .6), (x, -.9, 1.66), arrondi=.012)
    for s in (-1, 1): [cyl(.08, .1, noir, (x + s * .82, y, .02)) for y in (-.75, .4)]
    tube([(x - 1.0, -.55, 1.7), (x - 1.07, -.72, 1.3), (x - 1.08, -.8, .75)], .035, inox)
    gx = XT; cyl(.27, .2, inox, (gx, YT + .06, 1.5)); cyl(.3, .13, noir, (gx, YT + .06, 1.37)); cyl(.07, .5, bois("brun", 1, "Z"), (gx, YT - .36, 1.4), (78, 0, 0))
    for d in (-.085, .085): tube([(gx, YT + .04, 1.33), (gx + d, YT + .02, 1.27), (gx + d, YT, 1.18)], .036, inox)
    cyl(.2, .06, mat("lait", .4), (x - .62, -.91, 1.9), (90, 0, 0)); tour([(.17, 0), (.2, 0), (.2, .05), (.17, .05)], mat("dore", .3, .7), (x - .62, -.92, 1.9), (90, 0, 0))
    for k in range(7): a = math.radians(-120 + 40 * k); boite((.014, .01, .045), mat("espresso"), (x - .62 + .13 * math.sin(a), -.945, 1.9 + .13 * math.cos(a)), (0, math.degrees(a), 0), 0)
    for i, k in enumerate(("lait", "dore", "sauge_clair")): cyl(.07, .06, mat(k, .4), (x + .78 - i * .2, -.91, 1.9), (90, 0, 0))
    for i, k in enumerate(("lait", "sauge_clair", "lait", "caramel")): [tour([(0, 0), (.13, 0), (.19, .24), (.17, .24), (.12, .03)], mat(k, .4), (x - .62 + i * .41, -.1, 2.22 + j * .09)) for j in range(2 if i % 2 else 1)]
def verre():
    m = verre_mat(); tour([(0, .02), (RT - .04, .02), (RT - .005, .03), (RT, .07), (RT, HT - .02), (RT - .012, HT), (RT - .026, HT - .02), (RT - .026, .09), (0, .08)], m, (XT, YT, 0), seg=72)
    for i in range(1, 4):   # les graduations : un quart, un demi, trois quarts
        z = .09 + (HT * .86 - .09) * i / 4; tour([(RT + .001, z - .007), (RT + .003, z), (RT + .001, z + .007)], mat("lait", .5, lueur=.4), (XT, YT, 0), seg=96)
        o = bpy.context.scene.objects[-1]; w = .16 if i == 2 else .1; bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.delete(bm, geom=[f for f in bm.faces if abs(f.calc_center_median().x - .06) > w or f.calc_center_median().y > 0], context="FACES"); bm.to_mesh(o.data); bm.free()
ZV = (.09, HT * .86)
def liquide(): cyl(RT - .032, ZV[1] - ZV[0], degrade([(0, "#3a1a0b"), (.5, "#6b3516"), (.88, "#a9642f"), (1, "#c98d52")], *ZV), (XT, YT, sum(ZV) / 2), arrondi=.012)
def creme(): cyl(RT - .031, .05, mat("#e8c394", .5), (XT, YT, ZV[1]), arrondi=.012); cyl(RT - .1, .006, mat("#f6e2c2", .5), (XT, YT, ZV[1] + .025), arrondi=.002); plaque(I.coeur(.15), .008, mat("#a65f2f", .5), (XT, YT - .01, ZV[1] + .034), (0, 0, 0), .002)
def caisse(): tourne(groupe(I.p_caisse), (0, 0, -9), (XC, -.5, 0), .74)
def croissant():
    x, y = .08, -1.12; tour([(0, .0), (.3, .0), (.42, .05), (.4, .062), (.29, .02), (0, .02)], mat("lait", .35), (x, y, .005)); modele(I.P + "croissant", .62, (x, y, .03), 14, selon="max")


def camera(s, px=PXM, large=LC):
    cam = bpy.data.cameras.new("c"); o = bpy.data.objects.new("c", cam); s.collection.objects.link(o); s.camera = o; d, a = 17., math.radians(9)
    vise = Vector((0, -1.2, BAS + HC / 2)); o.location = vise + Vector((0, -d * math.cos(a), d * math.sin(a))); o.rotation_euler = (math.radians(90) - a, 0, 0); cam.sensor_fit = "HORIZONTAL"; cam.angle = 2 * math.atan(large / 2 / d); cam.clip_end = 100
    s.render.resolution_x, s.render.resolution_y = round(large * px), round(HC * px); return o
def lumieres():
    ciel("#ffe9cf", .42); soleil(2.5, "#ffdcae", (52, -34, 0), .25); soleil(.55, "#bfe0d4", (62, 70, 0), .5)
    for x in (-1.9, 1.9): l = bpy.data.lights.new("p", "POINT"); l.energy = 95; l.color = lin("#ffc27a")[:3]; l.shadow_soft_size = .5; o = bpy.data.objects.new("p", l); bpy.context.scene.collection.objects.link(o); o.location = (x, 1.9, 2.7)


# ——— La serveuse ———
class Serveuse:
    def __init__(self, humeur="joie"):
        r = G.RECETTES["serveuse"]; self.rig, self.corps = G.amene(r["body"], cache=r.get("hide", ()), humeur=humeur); G.teinte([self.corps], {"Face": "#2a1c18", "Shoes": "#3a2a26", **r["c"]})
        self.pivot = bpy.data.objects.new("pivot", None); bpy.context.scene.collection.objects.link(self.pivot); self.rig.parent = self.pivot; self.pivot.location = (*VERS, -1.2); self.pivot.scale = (1.08,) * 3
        self.tete = next(b.name for b in self.rig.pose.bones if b.name.lower().startswith("head"))
        bm = bmesh.new(); bm.from_mesh(self.corps.data); face = [m.name for m in self.corps.data.materials].index(mat("#2a1c18", .7).name); W = self.corps.matrix_world; self.yeux = []; vus = set()
        for f in bm.faces:
            if f.material_index != face or f in vus: continue
            ile = [f]; vus.add(f)
            for g in ile:
                for v in g.verts:
                    for h in v.link_faces:
                        if h not in vus and h.material_index == face: vus.add(h); ile.append(h)
            vs = {v.index: W @ v.co for g in ile for v in g.verts}; xs = [p.x for p in vs.values()]
            if max(xs) - min(xs) < .15: z = sum(p.z for p in vs.values()) / len(vs); self.yeux.append({i: (W.inverted() @ p, W.inverted() @ Vector((p.x, p.y, z + (p.z - z) * .14))) for i, p in vs.items()})
        bm.free()
    def cligne(self, ferme):
        for o in self.yeux:
            for i, p in o.items(): self.corps.data.vertices[i].co = p[ferme]
        self.corps.data.update()
    def lit(self, action, image):
        G.pose([self.rig], action, image); bpy.context.view_layer.update(); return {b.name: b.matrix_basis.copy() for b in self.rig.pose.bones}
    def met(self, a, b=None, t=0., tete=(0, 0)):
        """Pose a, mêlée à la pose b (t de 0 à 1) ; tete : rotation vers le verre (tourner, pencher), en degrés"""
        self.rig.animation_data.action = None
        for os_ in self.rig.pose.bones: os_.matrix_basis = a[os_.name] if b is None else a[os_.name].lerp(b[os_.name], t)
        bpy.context.view_layer.update(); h = self.rig.pose.bones[self.tete]; W = self.rig.matrix_world; p = W @ h.head
        R = Matrix.Translation(p) @ Matrix.Rotation(math.radians(tete[0]), 4, "Z") @ Matrix.Rotation(math.radians(tete[1]), 4, "X") @ Matrix.Translation(-p); h.matrix = W.inverted() @ R @ W @ h.matrix; bpy.context.view_layer.update()


ELEMENTS = {"fond": fond, "lampes": lampes, "comptoir": comptoir, "machine": machine, "liquide": liquide, "creme": creme, "verre": verre, "caisse": caisse, "croissant": croissant}
LARGE = 7.2                       # le fond et le comptoir débordent du cadre, pour les cartes larges
COUCHES = {"fond": (fond, lampes), "comptoir": (comptoir, machine, croissant), "caisse": (caisse,), "verre": (verre,), "liquide": (liquide,), "creme": (creme,), "piece": (lambda: I.piece((0, -1.2, .8), (84, 0, 0), .3),)}
N_ATTENTE, N_JOIE = 16, 24


def pose_joie(v, base, t):
    """t de 0 à 1 : elle lève les bras, sautille, puis revient à la pose d'attente"""
    a, b = v.debut, v.fin; k = min(1, t / .16, (1 - t) / .2); k = k * k * (3 - 2 * k); v.met(base, v.lit("Victory", a + (b - a) * min(1, .12 + t)), k, tete=(TETE[0] * (1 - k), TETE[1] * (1 - k)))
TETE = (-7, 9)


def place_pc(b, l, h, large=LC): d = (large - LC) / 2; return dict(left=round((b[0] / l * large - d) / LC * 100, 2), top=round(b[1] / h * 100, 2), width=round((b[2] - b[0]) / l * large / LC * 100, 2), height=round((b[3] - b[1]) / h * 100, 2))
def rogne(ims):
    bs = [i.getchannel("A").point(lambda v: 255 if v > 6 else 0).filter(ImageFilter.MedianFilter(5)).getbbox() for i in ims]; return (min(b[0] for b in bs), min(b[1] for b in bs), max(b[2] for b in bs), max(b[3] for b in bs))


def couche(nom):
    s = reset(64); large = LARGE if nom in ("fond", "comptoir", "caisse", "verre") else LC; [f() for f in COUCHES[nom]]
    if nom in ("caisse", "verre"): b = boite((12, 2.9, .16), mat("bois"), (0, -.25, -.08), arrondi=.05); b.is_shadow_catcher = True
    camera(s, large=large); lumieres(); im = rend()
    if nom == "fond":
        im = im.convert("RGB").filter(ImageFilter.GaussianBlur(PXM / 75)); b = (0, 0, *im.size)
    else:
        if nom in ("caisse", "verre"): im.putalpha(im.getchannel("A").point(lambda v: max(0, round((v - 18) * 255 / 237))))   # le voile d'ombre très léger, au loin, ne sert à rien
        b = rogne([im])
    ecrit(im.crop(b), f"{SORTIE}/espresso-{nom}.webp", 82); return place_pc(b, *im.size, large)


def serveuse(quoi):
    s = reset(28); s.render.use_persistent_data = True; v = Serveuse(); camera(s, px=min(PXM, 150)); lumieres(); base = v.lit("Idle", 1); acts = {a.name.split("|")[-1].split(".")[0]: a for a in bpy.data.actions}; v.debut, v.fin = acts["Victory"].frame_range; f0, f1 = acts["Idle"].frame_range; ims = []
    print(quoi, "Idle", f0, f1, "Victory", v.debut, v.fin, "yeux", len(v.yeux), flush=True); part, total = map(int, os.environ.get("PART", "0/1").split("/")); n = N_ATTENTE if quoi == "attente" else N_JOIE
    for i in list(range(n))[part::total]:
        if quoi == "attente": v.cligne(i in (10, 11)); v.met(v.lit("Idle", f0 + (f1 - f0) * i / n), tete=(TETE[0], TETE[1] + 1.5 * math.sin(2 * math.pi * i / n)))
        else: pose_joie(v, base, i / (n - 1))
        rend().save(os.path.join(tempfile.gettempdir(), f"s-{quoi}-{i:02d}.png"))


def planche(quoi):
    """Assemble les images de la serveuse en une bande, sans ce que le comptoir cache"""
    n = N_ATTENTE if quoi == "attente" else N_JOIE; ims = [Image.open(os.path.join(tempfile.gettempdir(), f"s-{quoi}-{i:02d}.png")) for i in range(n)]; b = rogne(ims); b = (*b[:3], round(ims[0].height * .755)); l, h = b[2] - b[0], b[3] - b[1]; out = Image.new("RGBA", (l * n, h)); [out.paste(im.crop(b), (i * l, 0)) for i, im in enumerate(ims)]
    ecrit(out, f"{SORTIE}/espresso-serveuse-{quoi}.webp", 58); return place_pc(b, *ims[0].size)


if __name__ == "__main__":
    motif = sys.argv[1] if len(sys.argv) > 1 else "."
    if motif == "essai":
        s = reset(24); [f() for f in ELEMENTS.values()]; v = Serveuse(); v.met(v.lit(sys.argv[2], float(sys.argv[3])), tete=(float(sys.argv[4]), float(sys.argv[5]))); camera(s); lumieres(); rend().convert("RGB").save(os.path.join(tempfile.gettempdir(), f"affiche-{sys.argv[2]}.png")); sys.exit()
    for n in COUCHES:
        if re.search(motif, n): print(n, json.dumps(couche(n)), flush=True)
    for n in ("attente", "joie"):
        if re.search(motif, "serveuse-" + n):
            if "PLANCHE" not in os.environ: serveuse(n)
            if "PART" not in os.environ: print("serveuse-" + n, json.dumps(planche(n)), flush=True)
