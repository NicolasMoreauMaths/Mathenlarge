"""Étape 2 des médailles (Blender, module bpy + scipy) : chaque dessin devient un vrai relief, éclairé puis photographié.

    python atelier/medailles.py dossier_de_travail [nom:matiere …]

Matières : or (gagné), argent (nulle, défaite, temps…), bois (badge pas encore gagné). Sort <nom>-<matiere>.png, 400 px.
"""
import bpy, math, sys, os
import numpy as np
from scipy import ndimage as nd

T = sys.argv[1]
BADGES = 'etoile livre club coupe diamant flamme fusee diplome'.split()
TOUT = [(n, m) for n in BADGES for m in ('or', 'bois')] + [(n, 'or') for n in 'sablier drapeau boussole puzzle'.split()] + [(n, 'argent') for n in 'roi mains sablier drapeau prise arrivee boussole reussi'.split()]
LISTE = [tuple(a.split(':')) for a in sys.argv[2:]] or TOUT
N = 620                                # points du relief par côté


def relief(nom):
    """Hauteurs et zones : bord, fond, dessin. Les arêtes sont arrondies selon la distance au contour."""
    g = np.fromfile(f'{T}/{nom}.gris', np.uint8).reshape(1024, 1024) / 255.
    if nom == 'roi': g = nd.shift(nd.rotate(g, -24, reshape=False, order=1), (0, 0))   # le roi qui bascule
    ys, xs = np.where(g > .5); cote = max(np.ptp(ys), np.ptp(xs)); cy, cx = (ys.max() + ys.min()) / 2, (xs.max() + xs.min()) / 2
    rayon = np.sqrt(((ys - cy) ** 2 + (xs - cx) ** 2).max()); k = min(.72 / rayon, .62 / (cote / 2))     # tient dans le cercle du fond
    L = np.linspace(-1, 1, N); X, Y = np.meshgrid(L, -L); R = np.hypot(X, Y)
    m = nd.map_coordinates(g, [cy + (-Y) / k, cx + X / k], order=1, mode='constant')
    d = nd.distance_transform_edt(m > .5) * 2 / N
    bombe = lambda d, l: np.sqrt(np.clip(1 - (1 - np.clip(d / l, 0, 1)) ** 2, 0, 1))
    h = np.zeros_like(R) + .02 * (1 - R ** 2)
    h = np.maximum(h, .105 * bombe(d, .05) * (d > 0) + .02 * np.clip(d / .16, 0, 1))
    plein = nd.gaussian_filter((d > 0).astype(float), N * .045); h = np.where(d > 0, h + .30 * plein * bombe(d, .12), h)      # le dessin est bombé, il accroche la lumière
    b = np.minimum(R - .80, .985 - R); h = np.where(b > 0, .15 * bombe(b, .0925), h)
    b2 = .018 - np.abs(R - .755); h = np.where(b2 > 0, np.maximum(h, .035 * bombe(b2, .018)), h)      # petit filet
    h = nd.gaussian_filter(h, .8); metal = np.clip(np.maximum.reduce([nd.gaussian_filter((d > 0).astype(float), .7), (R > .80) * 1., (np.abs(R - .755) < .018) * 1.]), 0, 1)
    return X, Y, R, h, metal


def matiere(nom, metal, teinte, rugueux, metallique):
    """Le métal (ou l'ivoire du bois clair) sur le relief, le noyer sombre au fond."""
    m = bpy.data.materials.new('m'); m.use_nodes = True; n, l = m.node_tree.nodes, m.node_tree.links; p = n['Principled BSDF']
    a = n.new('ShaderNodeVertexColor'); a.layer_name = 'zone'
    co = n.new('ShaderNodeTexCoord'); ech = n.new('ShaderNodeMapping'); ech.inputs['Scale'].default_value = (1.1, 7, 1); ech.inputs['Location'].default_value = (sum(map(ord, nom)) % 7, 3, 0)
    br = n.new('ShaderNodeTexNoise'); br.inputs['Scale'].default_value = 2.4; br.inputs['Detail'].default_value = 7; br.inputs['Distortion'].default_value = .6
    l.new(co.outputs['Object'], ech.inputs[0]); l.new(ech.outputs[0], br.inputs['Vector'])
    def rampe(c0, c1):
        r = n.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position = .32; r.color_ramp.elements[1].position = .68
        r.color_ramp.elements[0].color = (*c0, 1); r.color_ramp.elements[1].color = (*c1, 1); l.new(br.outputs[0], r.inputs[0]); return r
    fond = rampe(*metal['fond']); haut = rampe(*metal['haut'])
    mix = n.new('ShaderNodeMix'); mix.data_type = 'RGBA'; l.new(a.outputs['Color'], mix.inputs[0]); l.new(fond.outputs[0], mix.inputs[6]); l.new(haut.outputs[0], mix.inputs[7]); l.new(mix.outputs[2], p.inputs['Base Color'])
    def entre(x, y, s):
        q = n.new('ShaderNodeMapRange'); q.inputs[3].default_value = x; q.inputs[4].default_value = y; l.new(a.outputs['Color'], q.inputs[0]); l.new(q.outputs[0], p.inputs[s])
    entre(0, metallique, 'Metallic'); entre(.42, rugueux, 'Roughness'); p.inputs['Coat Weight'].default_value = .25; p.inputs['Coat Roughness'].default_value = .2
    return m


NOYER = ((.018, .006, .002), (.075, .026, .010))
MATIERES = {
    'or': (dict(fond=NOYER, haut=((.95, .57, .15), (1.0, .63, .19))), 0, .24, 1),
    'argent': (dict(fond=NOYER, haut=((.70, .62, .50), (.92, .86, .74))), 0, .30, .35),
    'bois': (dict(fond=((.20, .10, .045), (.33, .185, .09)), haut=((.38, .23, .12), (.60, .40, .235))), 0, .5, 0),
}


def scene():
    bpy.ops.wm.read_factory_settings(use_empty=True); s = bpy.context.scene
    s.render.engine = 'CYCLES'; s.cycles.samples = 48; s.cycles.use_denoising = True; s.render.film_transparent = True
    s.render.resolution_x = s.render.resolution_y = 400; s.view_settings.view_transform = 'Standard'; s.view_settings.look = 'None'
    w = bpy.data.worlds.new('w'); s.world = w; w.use_nodes = True; f = w.node_tree.nodes['Background']; f.inputs[0].default_value = (1, .86, .70, 1); f.inputs[1].default_value = .5
    q = w.node_tree; tc = q.nodes.new('ShaderNodeTexCoord'); sx = q.nodes.new('ShaderNodeSeparateXYZ'); mr = q.nodes.new('ShaderNodeMapRange'); q.links.new(tc.outputs['Generated'], sx.inputs[0]); q.links.new(sx.outputs[1], mr.inputs[0])
    mr.inputs[1].default_value = -.7; mr.inputs[2].default_value = .55; mr.inputs[3].default_value = .12; mr.inputs[4].default_value = 1.15; q.links.new(mr.outputs[0], f.inputs[1])      # clair en haut, sombre en bas
    def lampe(pos, taille, force, teinte):
        d = bpy.data.lights.new('l', 'AREA'); d.size = taille; d.energy = force; d.color = teinte; o = bpy.data.objects.new('l', d); o.location = pos
        o.rotation_euler = __import__('mathutils').Vector([-c for c in pos]).to_track_quat('-Z', 'Y').to_euler(); s.collection.objects.link(o)
    lampe((-2.2, 2.6, 3.0), 1.6, 120, (1, .95, .86)); lampe((2.8, -1.4, 2.4), 1.2, 32, (1, .74, .48)); lampe((0, 3.4, 1.0), 2.4, 40, (.92, .95, 1))
    c = bpy.data.cameras.new('c'); c.type = 'ORTHO'; c.ortho_scale = 2.04; o = bpy.data.objects.new('c', c); o.location = (0, 0, 5); s.collection.objects.link(o); s.camera = o
    return s


for nom, mat in LISTE:
    s = scene(); X, Y, R, h, metal = relief(nom); dans = R < .99
    idx = -np.ones(R.shape, int); idx[dans] = np.arange(dans.sum()); a, b, c, d = idx[:-1, :-1], idx[1:, :-1], idx[1:, 1:], idx[:-1, 1:]; ok = (a >= 0) & (b >= 0) & (c >= 0) & (d >= 0)
    me = bpy.data.meshes.new('r'); me.from_pydata(np.c_[X[dans], Y[dans], h[dans]].tolist(), [], np.c_[a[ok], b[ok], c[ok], d[ok]].tolist())
    me.polygons.foreach_set('use_smooth', [True] * len(me.polygons)); z = me.color_attributes.new('zone', 'FLOAT_COLOR', 'POINT'); v = metal[dans]; z.data.foreach_set('color', np.c_[v, v, v, np.ones_like(v)].ravel())
    o = bpy.data.objects.new('r', me); s.collection.objects.link(o); q = MATIERES[mat]; me.materials.append(matiere(nom, q[0], q[1], q[2], q[3]))
    s.render.filepath = f'{T}/{nom}-{mat}.png'; bpy.ops.render.render(write_still=True)
