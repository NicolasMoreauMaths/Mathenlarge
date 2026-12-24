"""La vue commune de la salle et des personnages : même angle, même échelle, même lumière."""
from outils import *

PX = 130               # pixels par mètre à l'écran (planches des personnages)
INCLINE = 32           # degrés sous l'horizontale
TAILLE_HUMAINE = 1.72  # mètres


def axes():
    """droite et haut de l'écran, et direction de la caméra ; la caméra est du côté +x, −y"""
    a = math.radians(INCLINE); d = Vector((1, 1, 0)).normalized(); v = Vector((math.cos(a) / math.sqrt(2), -math.cos(a) / math.sqrt(2), math.sin(a))); return d, v.cross(d), v


def ecran(p, px=PX):
    d, h, _ = axes(); p = Vector(p); return p.dot(d) * px, -p.dot(h) * px


def camera_iso(s, l, h, vise, ancre=(.5, .5), px=PX):
    """Le point `vise` tombe à la fraction `ancre` de l'image (0,0 = en haut à gauche)"""
    d, ha, v = axes(); cam = bpy.data.cameras.new("c"); o = bpy.data.objects.new("c", cam); s.collection.objects.link(o); s.camera = o; cam.type = "ORTHO"; cam.sensor_fit = "HORIZONTAL"; cam.ortho_scale = l / px; cam.clip_end = 200
    c = Vector(vise) + d * ((.5 - ancre[0]) * l / px) + ha * ((ancre[1] - .5) * h / px); o.location = c + v * 60; o.rotation_euler = Matrix((d, ha, v)).transposed().to_euler()
    s.render.resolution_x, s.render.resolution_y = l, h; return o


def lumieres(jour=True):
    if jour: ciel("#fff0dd", .6); soleil(3.0, "#ffe2bd", (38, 6, 62), .12); soleil(.5, "#cfe0ee", (50, 60, 0), .6)
    else: ciel("#8ea0d8", .22); soleil(.5, "#b9c6ff", (38, 6, 62), .3)
