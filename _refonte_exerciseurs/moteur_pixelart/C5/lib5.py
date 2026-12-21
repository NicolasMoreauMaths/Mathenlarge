"""Aides communes au lot C5 (pixel arts) : extraction de l'image d'origine,
écriture des nombres, fractions, facteurs entourés, vérifications."""
from common import *
from math import gcd

def orig_src(fn):
    return open(os.path.join(C3, 'orig', fn), encoding='utf8').read()

def orig_grid(src):
    g = re.search(r'const GRID\s*=\s*(\[.*?\]);', src, re.S).group(1)
    G = json.loads(re.sub(r',\s*\]', ']', g))
    assert len(G) == 15 and all(len(r) == 15 for r in G)
    return G

def pal(names_hex):
    return [{'nom': n, 'hex': h} for n, h in names_hex]

NBSP = '\u00a0'

def num(x, sep=True):
    """nombre décimal exact en écriture française (virgule, espace des milliers, signe −)"""
    x = F(x)
    neg = x < 0; x = abs(x)
    ip = x.numerator // x.denominator
    fp = x - ip
    dec = ''
    k = 0
    while fp and k < 12:
        fp *= 10; d = fp.numerator // fp.denominator; dec += str(d); fp -= d; k += 1
    assert fp == 0, 'non décimal'
    s = str(ip)
    if sep and len(s) > 4:
        g = []
        while s:
            g.insert(0, s[-3:]); s = s[:-3]
        s = NBSP.join(g)
    elif sep and len(s) == 4:
        s = s[0] + NBSP + s[1:]
    if dec: s += ',' + dec
    return (MINUS if neg else '') + s

def is_dec(x):
    x = F(x); d = x.denominator
    for p in (2, 5):
        while d % p == 0: d //= p
    return d == 1

def frac(x):
    """fraction irréductible affichée (entier si possible)"""
    x = F(x)
    if x.denominator == 1: return num(x)
    s = MINUS if x < 0 else ''
    return s + '<span class="fr"><span>%d</span><span>%d</span></span>' % (abs(x.numerator), x.denominator)

def fr2(a, b):
    """fraction écrite telle quelle (a et b html)"""
    return '<span class="fr"><span>%s</span><span>%s</span></span>' % (a, b)

def primes(n):
    n = abs(n); f = []; p = 2
    while n > 1:
        while n % p == 0: f.append(p); n //= p
        p += 1
    return f

def prod(fs):
    return ' × '.join(str(p) for p in fs) if fs else '1'

def entoure_frac(numf, denf):
    """numf, denf : listes de facteurs premiers. Entoure en rouge les facteurs communs
    (méthode du prof : on entoure, on ne barre jamais). Renvoie (html, reste_num, reste_den)."""
    den_left = list(denf); mark_n = []; mark_d = [False] * len(denf)
    for p in numf:
        j = next((j for j, q in enumerate(denf) if q == p and not mark_d[j]), None)
        if j is None: mark_n.append(False)
        else: mark_n.append(True); mark_d[j] = True
    def row(fs, mk):
        if not fs: return '1'
        return ' × '.join('<span class="entoure">%d</span>' % p if m else str(p) for p, m in zip(fs, mk))
    rn = [p for p, m in zip(numf, mark_n) if not m]
    rd = [p for p, m in zip(denf, mark_d) if not m]
    return fr2(row(numf, mark_n), row(denf, mark_d)), rn, rd

def lin(a, b, var='x'):
    """a·x + b en html (ordre : terme en x puis constante)"""
    parts = []
    if a:
        if a == 1: t = '<i>%s</i>' % var
        elif a == -1: t = MINUS + '<i>%s</i>' % var
        else: t = num(a) + '<i>%s</i>' % var
        parts.append(t)
    if b or not parts:
        if parts: parts.append(('+ ' if b > 0 else MINUS + ' ') + num(abs(b)))
        else: parts.append(num(b))
    return '<span class="m">' + ' '.join(parts) + '</span>'

def pick(correct, cands, n=2, ok=lambda v: True):
    """garde les n premières erreurs (valeur, explication) distinctes entre elles et du bon résultat"""
    out = []; seen = {correct}
    for v, why in cands:
        if v in seen or not ok(v): continue
        seen.add(v); out.append((v, why))
        if len(out) == n: break
    assert len(out) == n, (correct, cands)
    return out

def finish(fn, extra_html=''):
    """ajoute un éventuel module propre au fichier juste avant </body>"""
    p = os.path.join(REPO, fn)
    h = open(p, encoding='utf8').read()
    if extra_html:
        h = h.replace('</body>\n</html>', extra_html + '\n</body>\n</html>')
        open(p, 'w', encoding='utf8').write(h)
    # contrôles de conformité
    src = orig_src(fn)
    for pat in [r'<title>.*?</title>', r'<!-- seo-auto:start -->.*?<!-- seo-auto:end -->']:
        m = re.search(pat, src, re.S)
        assert m is None or m.group(0) in h
    assert h.count('🏠 Menu') == 1
    assert 'cdn' not in h.lower().replace('fonts.googleapis', '').replace('fonts.gstatic', '')
    return h

def ptab(rows):
    return '<table class="ptab">' + ''.join('<tr>' + ''.join('<td>%s</td>' % c for c in r) + '</tr>' for r in rows) + '</table>'
