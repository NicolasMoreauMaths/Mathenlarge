# Repeint les personnages (Open Peeps), leurs tenues et la foule dans la matière d'un style. Lancé par dessiner.ts.
#   python3 personnages.py <copie du dossier assets> <style> <characters.json>
import sys, glob, os, json, numpy as np
from PIL import Image
from scipy import ndimage as nd
root, theme = sys.argv[1], sys.argv[2]
H = lambda h: np.array([int(h[i:i+2], 16) for i in (1, 3, 5)], float)
INK = {"papier": "#35264A", "serigraphie": "#1E2C7A", "neon": "#120A2A", "cahier": "#23388F", "pixel": "#181425"}[theme]
RISO = "#F7F1E3 #FFFFFF #FF4B45 #FFB3A8 #FFD21F #FFEB99 #00A79B #9FE0D6 #FF9226 #FFCB94 #2FA35B #B7DD8C #3E63DD #A9BDF5 #7B3FA0 #CDB2E6 #8E4636 #C98362 #D9D6DB #E0338A #FFA9CF #5A2A4F".split()
ENDESGA = ["#"+x for x in "be4a2f d77643 ead4aa e4a672 b86f50 733e39 3e2731 a22633 e43b44 f77622 feae34 fee761 63c74d 3e8948 265c42 193c3e 124e89 0099db 2ce8f5 ffffff c0cbdc 8b9bb4 5a6988 3a4466 262b44 181425 68386c b55088 f6757a e8b796 c28569".split()]
def lab(c):
    c = np.asarray(c, float)/255; c = np.where(c <= .04045, c/12.92, ((c+.055)/1.055)**2.4)
    m = np.cbrt(c @ np.array([[.4122214708,.2119034982,.0883024619],[.5363325363,.6806995451,.2817188376],[.0514459929,.1073969566,.6299787005]]))
    return m @ np.array([[.2104542553,1.9779984951,.0259040371],[.793617785,-2.428592205,.7827717662],[-.0040720468,.4505937099,-.808675766]])
def nearest(rgb, pal):
    P = np.array([H(x) for x in pal]); u, inv = np.unique(rgb.reshape(-1, 3).astype(np.uint8), axis=0, return_inverse=True)
    a, b = lab(u)[:, None], lab(P)[None]; d = .8*(a[..., 0]-b[..., 0])**2 + 2.2*((a[..., 1:]-b[..., 1:])**2).sum(-1)
    return P[d.argmin(1)][inv.ravel()].reshape(rgb.shape)
def split(a):
    """Sépare l'encre des aplats : part d'encre (0 à 1) et couleur de l'aplat le plus proche, en tout point."""
    rgb, al = a[..., :3], a[..., 3]/255; dark = np.array([20, 16, 28.]); dist = np.sqrt(((rgb-dark)**2).sum(-1))
    solid = (al > .9) & (dist > 38); solid = nd.binary_erosion(solid, iterations=2) | (solid & (nd.uniform_filter(dist, 3) > 0) & (nd.maximum_filter(dist, 5)-nd.minimum_filter(dist, 5) < 8))
    if not solid.any(): return np.where(dist < 120, 1., 0.), rgb, dist
    _, ix = nd.distance_transform_edt(~solid, return_indices=True); base = rgb[ix[0], ix[1]]
    k = base-dark; t = np.clip(((rgb-dark)*k).sum(-1)/np.maximum((k*k).sum(-1), 1), 0, 1)
    return 1-t, base, nd.distance_transform_edt(~solid)
def over(base, c, k): return base*(1-k[..., None]) + np.asarray(c, float)*k[..., None]
# Les tenues : chaque aplat échangé, comme dans src/ui/cast.ts, sur l'image d'origine.
DARK = np.array([20, 16, 28.])
for c in json.load(open(sys.argv[3]))["characters"]:
    for o in c["friend"]["outfits"]:
        for layer in ("corps", "tete", "devant"):
            f = f"{root}/personnages/{c['id']}.{layer}.webp"
            if not os.path.exists(f): continue
            a = np.array(Image.open(f).convert("RGBA")).astype(float); v = a[..., :3]-DARK; best = np.full(v.shape[:2], 30.); new = a[..., :3].copy()
            for d in o["dyes"]:
                fr, to = H(d["from"])-DARK, H(d["to"])-DARK; t = (v*fr).sum(-1)/(fr*fr).sum(); off = np.sqrt(((v-t[..., None]*fr)**2).sum(-1))
                ok = (t > .12) & (t < 1.16) & (off < best) & (a[..., 3] > 0); best[ok] = off[ok]; new[ok] = DARK+np.minimum(1, t[ok])[:, None]*to
            if (np.abs(new-a[..., :3]).sum(-1) > 30).sum() < 60: continue
            a[..., :3] = np.clip(new, 0, 255); Image.fromarray(a.astype(np.uint8)).save(f"{root}/personnages/{c['id']}.{layer}@{o['id']}.webp", lossless=True)
for f in sorted(glob.glob(root+"/personnages/*.webp")) + glob.glob(root+"/decors/*.webp"):
    a = np.array(Image.open(f).convert("RGBA")).astype(float); h, w = a.shape[:2]; yy, xx = np.mgrid[:h, :w]
    crowd = "/decors/" in f; face = "visage" in f or "devant" in f; al = a[..., 3]
    ink, base, far = split(a); thick = nd.distance_transform_edt(ink > .5); blot = nd.maximum_filter(thick, 17) > (12 if not crowd else 6); out = al.copy()
    if theme == "papier":
        col = base; line = np.where(blot[..., None] | face, H(INK), col*.74)
        rgb = col*(1-ink[..., None]) + line*ink[..., None]
        if not face: # bord blanc du découpage
            inner = nd.distance_transform_edt(np.pad(al > 128, 1))[1:-1, 1:-1]
            cut = np.clip((8.5-inner)/1.5, 0, 1)*(al > 0); rows = np.ones_like(cut);
            if "corps" in f: rows[int(h*.975):] = 0; neck = np.clip((yy-h*.07)/8, 0, 1); cut *= neck
            rgb = over(rgb, [255, 251, 241], cut*rows)
    elif theme == "serigraphie":
        col = nearest(base, RISO); d = 9 if not crowd else 7; u, v = (xx+yy)/1.414, (xx-yy)/1.414
        if not face:
            shade = np.clip((xx/w*.9+yy/h*.55-.72)*1.25, 0, .8); dot = np.hypot((u % d)-d/2, (v % d)-d/2) < np.sqrt(shade/np.pi)*d; light = lab(col)[..., 0] > .5
            col = np.where((dot & light)[..., None], col*.52+H(INK)*.48, col)
            s = 5; col = nd.shift(col, (s-1, s, 0), order=0, mode="nearest"); fa = nd.shift(np.where(al > 128, 255., 0), (s-1, s), order=0); out = np.maximum(fa, al*np.clip((ink-.3)*2.2, 0, 1)*(al > 60)); ink = np.where(al > 60, ink, 0)
        rgb = over(col, H(INK), np.clip((ink-.3)*2.2, 0, 1))
    elif theme == "neon":
        col = base*np.array([.66, .54, .86])+np.array([6, 0, 22]); rgb = over(col, H(INK), ink)
        if not face:
            inner = nd.distance_transform_edt(np.pad(al > 128, 1))[1:-1, 1:-1]; rim = np.clip((15-inner)/3, 0, 1)*ink
            if "corps" in f: rim[int(h*.985):] = 0
            side = np.clip(xx/w*1.5-.25, 0, 1)[..., None]; neon = np.array([255, 78, 190.])*(1-side)+np.array([70, 226, 255.])*side
            rgb = rgb*(1-rim[..., None])+neon*rim[..., None]; halo = np.clip(1-np.abs(inner-14)/34, 0, 1)*.34*(inner > 9); rgb = rgb*(1-halo[..., None])+neon*halo[..., None]
    elif theme == "cahier":
        r = np.random.default_rng(3); n = nd.gaussian_filter(r.standard_normal((h, w)), 9)*16; n2 = nd.gaussian_filter(r.standard_normal((h, w)), 1); q = (xx*.62+yy*.78+n) % 9
        line = np.clip(1.25-np.abs(q-4.5)/3.1+n2*.9, .06, 1); tint = 255-(255-np.clip(base*1.04, 0, 255))*(.34+.56*line)[..., None]
        rgb = tint if not face else base; dx = nd.gaussian_filter(r.standard_normal((h, w)), 14)*34; ink2 = nd.map_coordinates(ink*(al/255), [yy+dx*.5, xx+dx], order=1, mode="nearest") if not face else ink
        thin = np.clip((ink2-.5)*2.4, 0, 1); rgb = over(rgb, H(INK), thin)
    if theme == "pixel":
        fr = json.load(open(root+"/personnages/cadres.json")); cell = 5.0 if crowd else None
        if not crowd: i, k = os.path.basename(f)[:-5].split(".", 1); cell = w/max(1, round(fr[i][k.split("@")[0]][2]/100*92))
        W, Hh = max(1, round(w/cell)), max(1, round(h/cell)); K = 5
        src = np.array(Image.fromarray(a.astype(np.uint8)).resize((W*K, Hh*K), Image.BOX)).astype(float); ik, bs, _ = split(src); pal = nearest(bs, ENDESGA); isink = (ik > .5)
        o = np.zeros((Hh, W, 4), np.uint8)
        for y in range(Hh):
            for x in range(W):
                s = np.s_[y*K:y*K+K, x*K:x*K+K]; m = src[s][..., 3] > 128
                if m.sum() < 11: continue
                if (isink[s] & m).sum() > m.sum()*(.38 if not face else .45): o[y, x] = (*H(INK), 255); continue
                u, c = np.unique(pal[s][m & ~isink[s]].reshape(-1, 3), axis=0, return_counts=True); o[y, x] = (*u[c.argmax()], 255)
        Image.fromarray(o).save(f, lossless=True); continue
    a[..., :3] = np.clip(rgb, 0, 255); a[..., 3] = out; Image.fromarray(a.astype(np.uint8)).save(f, quality=86, method=4)
print(theme, "personnages repeints")
