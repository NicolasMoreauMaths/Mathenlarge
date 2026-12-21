from common import *
from c4data import grid as old_grid, colors as old_colors, tiles as tiles_k, src as old_src

def dec(x):
    """Fraction/int -> écriture décimale française (décimal fini exigé)"""
    return nb(F(x))

def check_pats(G, pal_n, remap=None, k=3):
    T = tiles_k(G, k)
    R = remap or [[(c+1) % pal_n for c in range(pal_n)], [(c+2) % pal_n for c in range(pal_n)]]
    for t, p in enumerate(T):
        a = [R[0][c] for c in p]; b = [R[1][c] for c in p]
        assert len({tuple(p), tuple(a), tuple(b)}) == 3, ('motifs non distincts', t)
    return T

def pick2(good, cand, key=lambda v: v):
    """cand = [(valeur, affichage, explication)] -> 2 premières erreurs distinctes du juste"""
    out = []; seen = {key(good)}
    for v, s, w in cand:
        kv = key(v)
        if kv in seen: continue
        seen.add(kv); out.append({'v': s, 'pourquoi': w})
        if len(out) == 2: break
    assert len(out) == 2, (good, cand)
    return out

def finish(FN, tuiles, n_tiles=25):
    assert len(tuiles) == n_tiles
    for i, t in enumerate(tuiles):
        vals = [t['ok']] + [w['v'] for w in t['faux']]
        assert len(t['faux']) == 2 and len(set(vals)) == 3, (FN, i, vals)
        for w in t['faux']: assert w['pourquoi'].strip()
        assert t['corr'].strip() and t['q'].strip()

def lines(*L): return corr_lines(L)
