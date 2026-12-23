#!/usr/bin/env python3
"""Assemble le technicien et la main gantée du joueur : images/technicien.bin et leurs textures.

    python3 atelier/personnage.py <dossier assets du paquet npm ara3d-data>

Source : données MakeHuman, licence CC0 1.0 (domaine public), telles que rangées dans le paquet « ara3d-data ».
Le corps, le visage, les yeux, la salopette et les chaussures viennent de là ; le pull, le bonnet, le gant et la
manche sont taillés dans la surface du corps, un peu gonflée. Besoin de Pillow et de numpy.
"""
import gzip
import json
import os
import struct
import sys
import numpy as np
from PIL import Image, ImageFilter

SRC = sys.argv[1]
SORTIE = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'images')
TYPES = {'Uint32Array': '<u4', 'Uint16Array': '<u2', 'Uint8Array': 'u1', 'Float32Array': '<f4'}


def lire(f):
    b = gzip.decompress(open(os.path.join(SRC, f), 'rb').read())
    n = struct.unpack('<I', b[4:8])[0]
    h = json.loads(b[8:8 + n])
    return h['meta'], {a['name']: np.frombuffer(b, TYPES[a['type']], a['length'], 8 + n + a['offset']) for a in h['arrays']}


# ── Le corps et sa morphologie ──
meta, base = lire('base.pack')
P = base['positions'].reshape(-1, 3).astype(float).copy()
FV, FU, UV = base['faceVerts'].reshape(-1, 4).astype(int), base['faceUVs'].reshape(-1, 4).astype(int), base['uvs'].reshape(-1, 2).astype(float)
REGION = base['regions']
mt, tg = lire('targets.pack')


def cible(nom, k):
    d, n, e = mt['targets'][nom]
    s = slice(d, d + n)
    i = np.cumsum(tg['idx'][s].astype(int))
    for a, c in enumerate('xyz'):
        v = np.cumsum(tg[c + 'lo'][s].astype(int) | tg[c + 'hi'][s].astype(int) << 8) & 65535  # écarts successifs
        P[i, a] += np.where(v > 32767, v - 65536, v) * e * k


JEUNE, VIEUX = .52, .48
for age, k in (('young', JEUNE), ('old', VIEUX)):
    cible(f'macrodetails/caucasian-male-{age}', k)
    cible(f'macrodetails/universal-male-{age}-averagemuscle-averageweight', k * .5)
    cible(f'macrodetails/universal-male-{age}-maxmuscle-averageweight', k * .5)
    cible(f'macrodetails/proportions/male-{age}-averagemuscle-averageweight-idealproportions', k * .5)
for nom, k in {'head/head-square': .35, 'chin/chin-width-incr': .3, 'nose/nose-curve-convex': .3, 'head/head-age-incr': .25}.items():
    if nom in mt['targets']:
        cible(nom, k)
sol = P[REGION == 9][:, 1].min()

# ── Squelette complet, puis réduit à ce que le jeu anime ──
OS = {b['name']: b for b in meta['bones']}
NOMS = [b['name'] for b in meta['bones']]
tete = {n: P[meta['joints'][b['head']]].mean(0) for n, b in OS.items()}
bout = {n: P[meta['joints'][b['tail']]].mean(0) for n, b in OS.items()}
NB = len(P)
W = np.zeros((NB, len(NOMS)))
off = base['wOff'].astype(int)
W[np.repeat(np.arange(NB), np.diff(off)), base['wBone'][:off[-1]]] = base['wVal'][:off[-1]]
W /= np.maximum(W.sum(1, keepdims=True), 1e-9)

GARDES = {'root': 'bassin', 'spine03': 'dos', 'spine01': 'torse', 'neck01': 'cou', 'head': 'tete', 'jaw': 'machoire', 'eye.L': 'oeilG', 'eye.R': 'oeilD',
          'orbicularis03.L': 'paupiereG', 'orbicularis03.R': 'paupiereD', 'clavicle.L': 'epauleG', 'clavicle.R': 'epauleD', 'upperarm01.L': 'brasG', 'upperarm01.R': 'brasD',
          'lowerarm01.L': 'avantG', 'lowerarm01.R': 'avantD', 'lowerarm02.L': 'poignetG', 'lowerarm02.R': 'poignetD', 'wrist.L': 'mainG', 'wrist.R': 'mainD'}
LISTE = list(GARDES)


def ancetre(n):
    while n not in GARDES:
        n = OS[n]['parent']
    return n


R = np.zeros((NB, len(LISTE)))
for i, n in enumerate(NOMS):
    R[:, LISTE.index(ancetre(n))] += W[:, i]


def unit(v):
    return v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-12)


def normales(Q, F):
    n = np.zeros_like(Q)
    a, b, c = Q[F[:, 0]], Q[F[:, 1]], Q[F[:, 2]]
    q = np.cross(b - a, c - a)
    if F.shape[1] == 4:
        q = q + np.cross(c - a, Q[F[:, 3]] - a)
    for k in range(F.shape[1]):
        np.add.at(n, F[:, k], q)
    return unit(n)


def tourne(axe, angle):
    x, y, z = unit(axe)
    c, s = np.cos(angle), np.sin(angle)
    return np.array([[c + x * x * (1 - c), x * y * (1 - c) - z * s, x * z * (1 - c) + y * s], [y * x * (1 - c) + z * s, c + y * y * (1 - c), y * z * (1 - c) - x * s], [z * x * (1 - c) - y * s, z * y * (1 - c) + x * s, c + z * z * (1 - c)]])


def repere_main(c):
    """Axes de la main : doigts, dos de la main vers l'extérieur de la paume, et centre de la paume."""
    p, a, b, m = tete[f'wrist.{c}'], tete[f'finger2-1.{c}'], tete[f'finger5-1.{c}'], tete[f'finger3-1.{c}']
    d = unit(m - p)
    paume = unit(np.cross(a - p, b - p)) * (1 if c == 'R' else -1)
    return p, d, unit(paume - d * (paume @ d)), m


def plier(Q, c, angles, pouce):
    """Replie les doigts : angles des trois phalanges, puis (rotation, pli) du pouce."""
    _, d, paume, _ = repere_main(c)
    M = {n: np.eye(4) for n in NOMS}
    for f in range(1, 6):
        T = np.eye(4)
        for k in range(1, 4):
            n = f'finger{f}-{k}.{c}'
            sens = unit(bout[n] - tete[n])
            if f == 1:
                axe, ang = np.cross(sens, unit(paume + .9 * unit(tete[f'finger5-1.{c}'] - tete[f'finger2-1.{c}']))), pouce[k - 1]
            else:
                axe, ang = np.cross(sens, paume), angles[k - 1] * (1 + .07 * (f - 2))
            A = np.eye(4)
            A[:3, :3] = tourne(axe, ang)
            A[:3, 3] = tete[n] - A[:3, :3] @ tete[n]
            T = T @ A
            M[n] = T
    S = np.stack([M[n] for n in NOMS])
    h = np.c_[Q, np.ones(len(Q))]
    return np.einsum('vb,bij,vj->vi', W, S, h)[:, :3]


REPOS = P.copy()

# ── Tenir le talkie : chaque doigt se referme jusqu'à le toucher ──
TALKIE = np.array([.28, .65, .18])  # demi-largeur, demi-hauteur, demi-épaisseur (en décimètres, comme construireTalkie)


def distance(q):
    """Distance au boîtier du talkie, dans son repère ; négative dedans. L'antenne compte aussi."""
    e = np.abs(q) - (TALKIE - .05)
    boite = np.linalg.norm(np.maximum(e, 0), axis=-1) + np.minimum(e.max(-1), 0) - .05
    y = np.clip(q[:, 1], .65, 1.55)
    return np.minimum(boite, np.linalg.norm(q - np.c_[np.full(len(q), -.17), y, np.zeros(len(q))], axis=1) - .075)


def doigt(Q, c, f, a):
    """Un doigt et ses quatre réglages : écart (ou opposition, pour le pouce), puis pli des trois phalanges."""
    _, d, paume, _ = repere_main(c)
    noms = [f'finger{f}-{k}.{c}' for k in (1, 2, 3)]
    sens = unit(bout[noms[0]] - tete[noms[0]])
    pli = np.cross(sens, unit(paume + .9 * unit(tete[f'finger5-1.{c}'] - tete[f'finger2-1.{c}'])) if f == 1 else paume)
    v = W[:, [NOMS.index(n) for n in noms]]
    i = np.flatnonzero(v.sum(1) > .02)
    T, S, axes = np.eye(4), [], []
    for k in range(3):
        A = np.eye(4)
        A[:3, :3] = tourne(pli, a[k + 1])
        if k == 0:
            A[:3, :3] = tourne(d if f == 1 else paume, a[0] * (1 if c == 'R' else -1)) @ A[:3, :3]
        A[:3, 3] = tete[noms[k]] - A[:3, :3] @ tete[noms[k]]
        T = T @ A
        S.append(T - np.eye(4))
    return i, np.einsum('vb,bij,vj->vi', v[i], np.stack(S), np.c_[Q[i], np.ones(len(i))])[:, :3], v[i], T


def saisir(c, repere, centre, appui, bouts, marge=0.):
    """Règle les cinq doigts autour du talkie. repere : ses axes x, y, z en lignes ; appui : où va le pouce, dans son repère ;
    bouts : distance au milieu et hauteur où se posent les quatre autres."""
    from scipy.optimize import minimize
    _, d, paume, _ = repere_main(c)
    Q = REPOS.copy()
    but = np.array([np.sign(repere[0] @ d) * bouts[0] if abs(repere[0] @ d) > .5 else np.nan, 0, bouts[1]])
    for f in range(1, 6):
        i, _, v, _ = doigt(REPOS, c, f, np.zeros(4))
        # La pulpe : le dessous de chaque phalange
        nn = NORM[i]
        dessous = paume if f > 1 else unit(paume + .9 * unit(tete[f'finger5-1.{c}'] - tete[f'finger2-1.{c}']))
        pulpe = [np.flatnonzero((v[:, k] > .7) & (nn @ dessous > .45)) for k in range(3)]

        def cout(a):
            _, e, _, _ = doigt(REPOS, c, f, a)
            q = (REPOS[i] + e - centre) @ repere.T
            z = distance(q) - marge
            r = 4000 * (np.minimum(z, 0) ** 2).mean() + 2 * (np.minimum(z, 0) ** 2).max() * 100
            for k, g in ((0, .3), (1, 1.), (2, 2.)):
                if len(pulpe[k]) and not (f == 1 and k == 0):
                    r += g * 6 * max(z[pulpe[k]].min(), 0) ** 2 + g * .6 * max(z[pulpe[k]].mean(), 0) ** 2
            bas, haut = ([-.9, -.5, -.35, -.3], [.9, .9, .9, .9]) if f == 1 else ([-.22 if bouts[1] > 0 else -.05, -.1, 0, 0], [.22, 1.5, 1.8, 1.2] if bouts[1] > 0 else [.05, .6, .5, .4])
            r += 40 * (np.maximum(np.array(bas) - a, 0) ** 2 + np.maximum(a - np.array(haut), 0) ** 2).sum()
            if f == 1:
                r += 3 * ((q[pulpe[2]].mean(0) - appui) ** 2).sum() + .02 * (a ** 2).sum()
            else:
                b = q[pulpe[2]].mean(0) - but
                r += 3 * np.nansum(b[[0, 2]] ** 2) + .1 * a[0] ** 2 + .03 * (a[3] - .6 * a[2]) ** 2
            return r
        departs = [[0, .1, .1, .1], [.5, .3, .3, .3], [-.4, .3, .3, .3]] if f == 1 else [[0, .1, .1, .1], [0, .3, .3, .2]] if bouts[1] < 0 else [[0, .1, 1.3, .6], [0, .5, .9, .5], [0, .9, 1.1, .6], [0, .2, 1.5, .9]]
        m = min((minimize(cout, a, method='Nelder-Mead', options={'maxiter': 500, 'xatol': 2e-3, 'fatol': 1e-6}) for a in departs), key=lambda m: m.fun)
        for ecart in ([.1, .3, -.3, .2], [-.1, -.3, .3, .2]):  # on repart d'à côté, pour ne pas rester coincé
            m = min(m, minimize(cout, m.x + ecart, method='Nelder-Mead', options={'maxiter': 500, 'xatol': 2e-3, 'fatol': 1e-6}), key=lambda m: m.fun)
        _, e, _, _ = doigt(REPOS, c, f, m.x)
        Q[i] += e
        z = distance((REPOS[i] + e - centre) @ repere.T) - marge
        print(f'  {c}{f} plis {m.x.round(2)} enfoncé de {max(0, -z.min()) * 100:.1f} mm, pulpe à {[round(float(z[q].min()) * 100, 1) if len(q) else None for q in pulpe]} mm')
    return Q


def installer(c, genre):
    """Place le talkie dans la main : « poing » (dos contre la paume) ou « pince » (tenu par le haut, pour le donner)."""
    p, d, paume, m = repere_main(c)
    pouce = unit(tete[f'finger2-1.{c}'] - tete[f'finger5-1.{c}'])
    pouce = unit(pouce - d * (pouce @ d) - paume * (pouce @ paume))
    haut = pouce * np.cos(PENTE) + d * np.sin(PENTE) if genre == 'poing' else -d
    B = np.stack([np.cross(haut, paume), haut, paume])
    creux = (W[:, [i for i, n in enumerate(NOMS) if n.startswith(('wrist.', 'metacarpal')) and n.endswith(c)]].sum(1) > .5) & (NORM @ paume > .5)
    o = m + (-d * .22 - pouce * .14 if genre == 'poing' else d * .46 - pouce * .16)
    dans = creux & (np.abs((REPOS - o) @ B.T)[:, :2] < TALKIE[:2] - .06).all(1)
    fond = np.percentile((REPOS[dans] - m) @ paume, 80) if dans.sum() > 4 and genre == 'poing' else .25
    return B, o + paume * (fond + TALKIE[2])


PENTE = .38
CORPS = FV[(REGION[FV] < 10).all(1)]
NORM = normales(REPOS, CORPS)
TENU = {c: installer(c, g) for c, g in (('L', 'poing'), ('R', 'pince'))}
PRISE = [.95, 1.1, .6], [.35, .45, .5]
OUVERTE = [.25, .3, .2], [.05, .1, .1]
print('talkie du technicien')
gauche, droite_ = saisir('L', *TENU['L'], np.array([-.3, .16, .06]), (.12, .2)), saisir('R', *TENU['R'], np.array([.05, .42, .2]), (0, -.2))
pose = np.where(REPOS[:, :1] > 0, gauche, droite_)
pose2 = np.where(REPOS[:, :1] > 0, gauche, plier(REPOS, 'R', *OUVERTE))  # la main droite une fois vide


# ── Outils de couture ──


def lisser(Q, F, fois, k=.5):
    a = np.concatenate([F[:, i] for i in range(4)] + [F[:, (i + 1) % 4] for i in range(4)])
    b = np.concatenate([F[:, (i + 1) % 4] for i in range(4)] + [F[:, i] for i in range(4)])
    n = np.maximum(np.bincount(a, minlength=len(Q)), 1)[:, None]
    for _ in range(fois):
        s = np.zeros_like(Q)
        np.add.at(s, a, Q[b])
        Q = Q + k * (np.where(n > 1, s / n, Q) - Q)
    return Q


def bruit(p, f, g=0):
    return (np.sin(p[:, 0] * f * 1.3 + g + 2 * np.sin(p[:, 1] * f * .7 + g)) + np.sin(p[:, 1] * f * 1.7 + 1.9 * g + 1.5 * np.sin(p[:, 2] * f + g)) + np.sin(p[:, 2] * f * 1.9 + p[:, 0] * f * .8 + g)) / 3


PIECES = []


def piece(nom, Q, F, uvf, poids, N=None, Q2=None, N2=None, origine=None):
    """Q : points, F : quadrilatères, uvf : uv par coin. Rassemble les coins identiques et enregistre la pièce (en mètres, pieds au sol)."""
    N = normales(Q, F) if N is None else N
    cle = np.c_[F.reshape(-1), np.round(uvf.reshape(-1, 2) * 65535).astype(int)]
    u, inv = np.unique(cle, axis=0, return_inverse=True)
    q = inv.reshape(-1, 4)
    T = np.concatenate([q[:, [0, 1, 2]], q[:, [0, 2, 3]]])
    T = T[(T[:, 0] != T[:, 1]) & (T[:, 1] != T[:, 2]) & (T[:, 0] != T[:, 2])]
    i = u[:, 0]
    d = {'nom': nom, 'position': ((Q[i] - (origine if origine is not None else [0, sol, 0])) / 10), 'normal': N[i], 'uv': np.clip(u[:, 1:] / 65535, 0, 1), 'index': T}
    if poids is not None:
        o = np.argsort(-poids[i], 1)[:, :4]
        w = np.take_along_axis(poids[i], o, 1)
        d['os'], d['poids'] = o, w / w.sum(1, keepdims=True)
    if Q2 is not None:
        d['coins'] = i
        d['position2'], d['normal2'] = (Q2[i] - (origine if origine is not None else [0, sol, 0])) / 10, N2[i]
    PIECES.append(d)


def ourlet(F, Qe, Qi):
    """Ferme les bords d'un vêtement vers le corps, pour qu'il ait une épaisseur."""
    e = {}
    for f in F:
        for k in range(4):
            e[(f[k], f[(k + 1) % 4])] = 1
    bords = [(a, b) for (a, b) in e if (b, a) not in e and a != b]
    n = len(Qe)
    return np.r_[Qe, Qi], np.r_[F, np.array([[b, a, a + n, b + n] for a, b in bords])]


def vetement(nom):
    m, a = lire(f'proxies/{nom}.pack')
    r, w = a['refs'].reshape(-1, 3).astype(int), a['weights'].reshape(-1, 3).astype(float)
    ech = np.array([abs(REPOS[i, k] - REPOS[j, k]) / d for k, (i, j, d) in zip((0, 1, 2), m['scale'])])
    Q = np.einsum('vk,vkj->vj', w, REPOS[r]) + a['offsets'].reshape(-1, 3) * ech
    p = np.einsum('vk,vkj->vj', np.maximum(w, 0), R[r])
    return Q, a['faceVerts'].reshape(-1, 4).astype(int), a['uvs'].reshape(-1, 2)[a['faceUVs'].reshape(-1, 4).astype(int)].astype(float), p / p.sum(1, keepdims=True)


corps = FV[(REGION[FV] < 10).all(1)]
corpsU = UV[FU[(REGION[FV] < 10).all(1)]]
Nc = normales(pose, corps)
reg = REGION[corps]
y = pose[corps][:, :, 1].mean(1)

# ── Peau visible : tête, cou, mains. Deux morceaux de la grande texture, rangés côte à côte ──
T = 2048
TETE, MAINS = (1290, 340, 758, 1420), (0, 1690, 1520, 358)  # x, y, largeur, hauteur dans l'image d'origine
LA, HA = TETE[2] + 8 + MAINS[3], MAINS[2]


def ranger(u):
    x, yy = u[..., 0] * T, (1 - u[..., 1]) * T
    m = (yy > MAINS[1]) & (x < MAINS[2])
    m = m.mean(1, keepdims=True) > .5
    ax = np.where(m, TETE[2] + 8 + (yy - MAINS[1]), x - TETE[0])
    ay = np.where(m, x - MAINS[0], yy - TETE[1])
    bouche = ~m & ((x.mean(1, keepdims=True) < TETE[0] + 4) | (yy.mean(1, keepdims=True) > TETE[1] + TETE[3] - 60))  # l'intérieur de la bouche : une bande sombre entre les deux morceaux
    ax, ay = np.where(bouche, TETE[2] + 4, ax), np.where(bouche, HA / 2, ay)
    return np.stack([ax / LA, 1 - ay / HA], -1)


COL = tete['neck01'][1] * .72 + tete['head'][1] * .28  # haut du col roulé
main = (reg == 6).any(1) | ((reg == 5).all(1) & (R[corps][:, :, [LISTE.index('wrist.L'), LISTE.index('wrist.R')]].sum(2).mean(1) > .25))
visage = ((reg == 0).all(1) & (y > COL - .95)) | ((reg == 1).any(1) & (y > COL - .95))
s = main | visage
piece('peau', pose, corps[s], ranger(corpsU[s]), R, Nc, pose2, normales(pose2, corps))
Q, F, U, p = vetement('eyes_high-poly')
iris = ~((U[:, :, 0] > .86) & (U[:, :, 1] < .14)).all(1)  # sans la cornée transparente
piece('yeux', Q, F[iris], U[iris], p)
Qs, Fs, Us, ps = vetement('eyebrows_eyebrow001')
Qc, Fc, Uc, pc = vetement('eyelashes_eyelashes01')
cils = Qc[Fc][:, :, 1].mean(1) > P[meta['joints']['eye.L____head']].mean(0)[1]  # ceux du haut suffisent
Fc, Uc = Fc[cils], Uc[cils]
piece('poils', np.r_[Qs, Qc], np.r_[Fs, Fc + len(Qs)], np.r_[Us * [.5, 1], Uc * [.5, 1] + [.5, 0]], np.r_[ps, pc])

# ── Salopette (le tee-shirt fourni est enlevé), un peu gonflée comme un tissu enduit ──
Q, F, U, p = vetement('outfit_male_worksuit01')
tee = ((U[:, :, 0] > .31) & (U[:, :, 0] < .69) & (U[:, :, 1] > .655)).all(1)
F, U = F[~tee], U[~tee]
piece('salopette', Q + normales(Q, F) * .11, F, U, p)
Q, F, U, p = vetement('shoes_shoes03')
piece('bottes', Q, F, U, p)

# ── Pull à col roulé et bonnet, taillés sur le corps ──
haut = (np.isin(reg, (1, 2, 3, 4, 5)).all(1) | (np.isin(reg, (0, 1)).all(1) & (pose[corps][:, :, 2].mean(1) < tete['neck02'][2] + .35)))  # le col passe sous le menton
haut &= (y > .2) & (y < COL + .12 * (pose[corps][:, :, 2].mean(1) < tete['neck02'][2])) & ~(main & (reg == 5).all(1) & (R[corps][:, :, [LISTE.index('wrist.L'), LISTE.index('wrist.R')]].sum(2).mean(1) > .45))
F = corps[haut]
S = lisser(REPOS, F, 5)
n = normales(S, F)
cou = np.clip((S[:, 1] - tete['neck01'][1] - .1) / .3, 0, 1) * (np.abs(S[:, 0]) < 1.1)
bras = np.clip((np.abs(S[:, 0]) - 1.7) / .6, 0, 1)
ep = .1 + .07 * bras + .13 * cou + .055 * bruit(S, 2.1, 1.) * bras + .02 * bruit(S, 4.3)
Qe = S + n * ep[:, None]
e = {(f[k], f[(k + 1) % 4]) for f in F for k in range(4)}
bord = np.zeros(NB, bool)
bord[[a for (a, b) in e if (b, a) not in e]] = True
bord &= (S[:, 1] > tete['neck01'][1]) & (np.abs(S[:, 0]) < 1.2)
Qe[bord, 1] = COL - .1 + .12 * np.clip((tete['neck02'][2] - S[bord, 2]) / .8, -1, 1)  # le col finit bien droit
Q, F2 = ourlet(F, Qe, REPOS - n * .02)
U = np.r_[corpsU[haut], np.zeros((len(F2) - len(F), 4, 2))]
Ub = U * [1, 1]
piece('pull', Q, F2, Ub, np.r_[R, R], np.r_[n, n])

# Le bonnet : un quadrillage régulier posé sur le crâne, avec un revers
oeil = P[meta['joints']['eye.L____head']].mean(0)
tt = np.unique(corps[(reg == 0).all(1)])
c = np.array([0, oeil[1] + .35, tete['head'][2] + .15])
v = REPOS[tt] - c
loin = np.linalg.norm(v, axis=1)
dirs = v / loin[:, None]


def crane(d):
    """Distance du centre au crâne dans chaque direction."""
    k = np.exp((d @ dirs.T - 1) * 260)
    return (k * loin).sum(1) / np.maximum(k.sum(1), 1e-30)


NT, NR = 56, 18
th = np.arange(NT + 1) / NT * 2 * np.pi
phi = np.linspace(-.5, 1.3, 120)
grille = np.stack([np.cos(phi)[:, None] * np.sin(th), np.repeat(np.sin(phi)[:, None], NT + 1, 1), np.cos(phi)[:, None] * np.cos(th)], -1)
surf = c + grille * crane(grille.reshape(-1, 3)).reshape(120, NT + 1)[:, :, None]
ligne = oeil[1] + .62 - .5 * np.clip((oeil[2] - surf[:, :, 2]) / 1.5, 0, 1.1)
p0 = phi[(surf[:, :, 1] > ligne).argmax(0)]
p0 = np.convolve(np.r_[p0[-5:-1], p0, p0[1:5]], np.ones(9) / 9, 'valid')
rangs = []
for k in range(NR + 1):
    a = p0 + (np.pi / 2 - p0) * (k / NR) ** 1.05
    d = np.stack([np.cos(a) * np.sin(th), np.sin(a), np.cos(a) * np.cos(th)], -1)
    h = k / NR
    rev = [.12, .21, .235, .22][k] if k < 4 else .14
    q = c + d * (crane(d) + rev + .03 * bruit(d * 2, 2.) * (k > 3))[:, None]
    q[:, 1] += h ** 2 * .22
    q[:, 2] -= h ** 2 * .1
    rangs.append(q)
rangs = [c + (rangs[0] - c) * .93] + rangs
Q = np.concatenate(rangs)
i0 = np.arange(NR + 1)[:, None] * (NT + 1) + np.arange(NT)
F = np.stack([i0, i0 + 1, i0 + NT + 2, i0 + NT + 1], -1).reshape(-1, 4)
uv = np.stack([np.tile(th / (2 * np.pi), NR + 2), np.repeat(np.arange(NR + 2) / (NR + 1), NT + 1)], 1)
N = normales(Q, F).reshape(NR + 2, NT + 1, 3)
N[:, 0] = N[:, -1] = unit(N[:, 0] + N[:, -1])
N[-1] = [0, 1, 0]
poids = np.zeros((len(Q), len(LISTE)))
poids[:, LISTE.index('head')] = 1
piece('bonnet', Q, F, uv[F], poids, N.reshape(-1, 3))

# ── La main du joueur : gant et manche de ciré, main droite. Repère : doigts vers −z, paume vers −x, pouce en haut ──
p0, d, paume, m = repere_main('R')
pouce = unit(np.cross(d, paume))
if pouce @ (tete['finger2-1.R'] - tete['finger5-1.R']) < 0:
    pouce = -pouce
B = np.stack([-paume, pouce, -d])  # lignes : x, y, z du jeu
if np.linalg.det(B) < 0:
    raise SystemExit('repère de main retourné')
BR, centre = installer('R', 'poing')
centre = centre + paume * .035  # l'épaisseur du gant
droite = REPOS[corps][:, :, 0].mean(1) < 0
gant = droite & ((reg == 6).any(1) | ((reg == 5).all(1) & (R[corps][:, :, LISTE.index('wrist.R')].mean(1) > .02)))
coude = tete['lowerarm01.R']
avance = (REPOS - coude) @ unit(tete['wrist.R'] - coude) / np.linalg.norm(tete['wrist.R'] - coude)
manche = droite & np.isin(reg, (4, 5)).all(1) & (avance[corps].mean(1) > -.25) & (avance[corps].mean(1) < .93)
POIGNET = .5  # le poignet se casse vers le bas : le talkie reste droit alors que le bras monte


def casser(Q, N=None):
    """Plie l'avant-bras vers le bas, autour du poignet."""
    k = np.clip((.12 - (Q - p0) @ d) / .5, 0, 1)
    k = (k * k * (3 - 2 * k))[:, None]
    A = tourne(paume, POIGNET)
    if (A @ -d) @ pouce > 0:
        A = A.T
    Q2 = Q * (1 - k) + ((Q - p0) @ A.T + p0) * k
    return Q2 if N is None else (Q2, unit(N * (1 - k) + (N @ A.T) * k))


formes = []
print('talkie du joueur')
for Qm in (saisir('R', BR, centre, np.array([.3, .18, .05]), (.12, .2), .035), plier(REPOS, 'R', *OUVERTE), plier(REPOS, 'R', *PRISE)):
    Ng = normales(Qm, corps[gant])
    G, Ng = casser(lisser(Qm, corps[gant], 1, .4) + Ng * .035, Ng)
    formes.append(((G - centre) @ B.T, Ng @ B.T))
piece('gant', formes[0][0], corps[gant], corpsU[gant] * 1., None, formes[0][1], formes[1][0], formes[1][1], np.zeros(3))
PIECES[-1]['poing'] = formes[2]
F = corps[manche]
S = lisser(REPOS, F, 10)
n = normales(S, F)
Qe = S + n * (.1 + .16 * np.clip(avance, 0, 1) + .05 * bruit(S, 2.6, 2.))[:, None]
recul = np.maximum(.15 - avance, 0)[:, None] * unit(tete['wrist.R'] - coude) * 14  # la manche se prolonge hors de l'image
Q, F2 = ourlet(F, Qe - recul, S + n * .03 - recul)
Q, nn = casser(Q, np.r_[normales(Qe, F), n])
nn = nn @ B.T
q = (Q - centre) @ B.T
piece('manche', q, F2, np.zeros((len(F2), 4, 2)) + .5, None, nn, q, nn, np.zeros(3))

# ── Fichier ──
corpsbin, entete = b'', {'os': [], 'pieces': []}
entete['mains'] = {}
for k, c in (('G', 'L'), ('D', 'R')):
    _, dd, pp, _ = repere_main(c)
    BT, o = TENU[c]
    entete['mains'][k] = {'doigts': dd.round(4).tolist(), 'paume': pp.round(4).tolist(), 'talkie': {'o': ((o - tete[f'wrist.{c}']) / 10).round(5).tolist(), 'haut': BT[1].round(5).tolist(), 'face': BT[2].round(5).tolist()}}
entete['mains']['joueur'] = {'haut': (B @ BR[1]).round(5).tolist(), 'face': (B @ BR[2]).round(5).tolist()}
for n in LISTE:
    par = OS[n]['parent']
    entete['os'].append({'nom': GARDES[n], 'parent': LISTE.index(ancetre(par)) if par else -1, 'p': [round(float(v), 4) for v in (tete[n] - [0, sol, 0]) / 10]})


def ajoute(a):
    global corpsbin
    d = len(corpsbin)
    b = a.tobytes()
    corpsbin += b + b'\0' * (-len(b) % 4)
    return d


for d in PIECES:
    if 'poing' in d:
        d['position3'], d['normal3'] = d['poing'][0][d['coins']] / 10, d['poing'][1][d['coins']]
    mn, mx = d['position'].min(0), d['position'].max(0)
    for k in ('position2', 'position3'):
        if k in d:
            mn, mx = np.minimum(mn, d[k].min(0)), np.maximum(mx, d[k].max(0))
    e = {'nom': d['nom'], 'n': len(d['position']), 'i': int(d['index'].size), 'min': mn.round(5).tolist(), 'taille': (mx - mn).round(5).tolist()}
    q = lambda p: np.c_[np.round((p - np.array(e['min'])) / np.maximum(e['taille'], 1e-6) * 65535).clip(0, 65535), np.zeros(len(p))].astype('<u2')
    v = lambda p: np.c_[np.round(p * 127), np.zeros(len(p))].astype('i1')
    e['position'], e['normal'], e['uv'], e['index'] = ajoute(q(d['position'])), ajoute(v(d['normal'])), ajoute(np.round(d['uv'] * 65535).astype('<u2')), ajoute(d['index'].astype('<u2'))
    if 'os' in d:
        w = np.round(d['poids'] * 255)
        w[:, 0] += 255 - w.sum(1)
        e['os'], e['poids'] = ajoute(d['os'].astype('u1')), ajoute(w.astype('u1'))
    if 'position2' in d:
        e['position2'], e['normal2'] = ajoute(q(d['position2'])), ajoute(v(d['normal2']))
    if 'position3' in d:
        e['position3'], e['normal3'] = ajoute(q(d['position3'])), ajoute(v(d['normal3']))
    entete['pieces'].append(e)
    print(e['nom'], e['n'], 'points', e['i'] // 3, 'triangles')
t = json.dumps(entete, separators=(',', ':')).encode()
t += b' ' * (-len(t) % 4)
open(f'{SORTIE}/technicien.bin', 'wb').write(struct.pack('<I', len(t)) + t + corpsbin)

# ── Textures ──
tex = lambda f, mode='RGB': Image.open(os.path.join(SRC, 'textures', f)).convert(mode)
nom = 'skin_middleage_caucasian_male.jpg'
g = tex(nom if os.path.exists(os.path.join(SRC, 'textures', nom)) else 'skin_middleage_caucasian_male_bare.jpg').resize((T, T))
a = np.asarray(g, dtype=float)
yy, xx = np.mgrid[0:T, 0:T].astype(float)
yy -= TETE[1]
xx -= TETE[0]
taille = lambda cx, cy, rx, ry, d=.25: np.clip((1.12 - np.hypot((xx - cx) / rx, (yy - cy) / ry)) / d, 0, 1)
barbe = np.maximum(taille(575, 715, 105, 205), taille(545, 640, 20, 300) * 0) * (1 - taille(562, 712, 26, 62, .3)) * (1 - taille(470, 715, 62, 90, .3)) * (1 - taille(470, 560, 90, 70, .4)) * (1 - taille(470, 870, 90, 70, .4))
rng = np.random.default_rng(4)
poil = np.asarray(Image.fromarray((rng.random((T, T)) > .62).astype('u1') * 255).filter(ImageFilter.GaussianBlur(.8)), dtype=float) / 255
k = (barbe * (.26 + .42 * poil))[:, :, None]
g = Image.fromarray((a * (1 - k) + np.array([58, 44, 38]) * k).clip(0, 255).astype('u1'))
at = Image.new('RGB', (LA, HA), (52, 18, 16))
at.paste(g.crop((TETE[0], TETE[1], TETE[0] + TETE[2], TETE[1] + TETE[3])), (0, 0))
at.paste(g.crop((0, MAINS[1], MAINS[2], T)).transpose(Image.TRANSPOSE), (TETE[2] + 8, 0))
at.save(f'{SORTIE}/peau.webp', quality=86, method=6)
tex('eyes_bluegreen.png').resize((384, 384), Image.LANCZOS).save(f'{SORTIE}/yeux.webp', quality=86, method=6)
po = Image.new('RGBA', (1024, 512))
po.paste(tex('eyebrows_eyebrow001.png', 'RGBA').resize((512, 512), Image.LANCZOS), (0, 0))
po.paste(tex('eyelashes_eyelashes01.png', 'RGBA').resize((512, 512), Image.LANCZOS), (512, 0))
po.save(f'{SORTIE}/poils.webp', quality=88, method=6)
# Salopette orange : on garde le relief du tissu d'origine, on change la teinte
b = np.asarray(tex('outfit_male_worksuit01.jpg').resize((1024, 1024), Image.LANCZOS), dtype=float) / 255
mx, mn = b.max(2), b.min(2)
bleu = np.clip((b[:, :, 2] - b[:, :, 0]) * 4, 0, 1)[:, :, None]
l = (b @ [.3, .59, .11])[:, :, None] / .55
o = b * (1 - bleu) + bleu * np.clip(l ** 1.5 * np.array([.80, .37, .06]), 0, 1)
Image.fromarray((o * 255).astype('u1')).save(f'{SORTIE}/salopette.webp', quality=84, method=6)
tex('outfit_male_worksuit01_normal.jpg').resize((1024, 1024), Image.LANCZOS).save(f'{SORTIE}/salopette_n.webp', quality=84, method=6)
tex('outfit_shoes03.jpg').resize((512, 512), Image.LANCZOS).save(f'{SORTIE}/bottes.webp', quality=80, method=6)
# Tricot : des mailles en V, qui se raccordent
N = 256
yy, xx = np.mgrid[0:N, 0:N] / N
col = xx * 8 % 1
v = np.abs(col - .5) * 2
rang = (yy * 10 + v * .55) % 1
z = np.sin(np.pi * v) ** .6 * (.35 + .65 * np.sin(np.pi * rang) ** .7)
z = np.asarray(Image.fromarray((np.tile(z, (3, 3)) * 255).astype('u1')).filter(ImageFilter.GaussianBlur(1.6)), dtype=float)[N:2 * N, N:2 * N] / 255
gx, gy = (np.roll(z, -1, 1) - np.roll(z, 1, 1)) * 5, (np.roll(z, -1, 0) - np.roll(z, 1, 0)) * 5
nr = unit(np.stack([-gx, gy, np.ones_like(z)], -1))
Image.fromarray(((.45 + .55 * z[:, :, None] * np.ones(3)) * 255).astype('u1')).save(f'{SORTIE}/tricot.webp', quality=85, method=6)
Image.fromarray(((nr * .5 + .5) * 255).astype('u1')).save(f'{SORTIE}/tricot_n.webp', quality=88, method=6)
