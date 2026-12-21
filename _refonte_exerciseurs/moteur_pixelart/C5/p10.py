"""Puissances de 10 (4eme_ch18_exerciseur2 et 3eme_ch2_exerciseur3) : mêmes calculs et
même image (alien) dans les deux anciens fichiers ; seul l'habillage diffère."""
from lib5 import *

def tuiles_p10(FN):
    src = orig_src(FN)
    GRID = orig_grid(src)
    P = re.findall(r"\{answer:'([^']*)',\s*expr:'([^']*) × 10<sup>([^<]*)</sup> = \?'\}", src)
    assert len(P) == 25
    tuiles = []
    for ans, a, n in P:
        A = F(a.replace(' ', '').replace(',', '.')); n = int(n.replace('−', '-'))
        res = A * F(10) ** n
        assert res == F(ans.replace(' ', '').replace(',', '.')), (a, n, ans)
        assert num(A) == a.replace(' ', NBSP) or num(A).replace(NBSP, ' ') == a, (num(A), a)
        p = abs(n); sens = 'droite' if n > 0 else 'gauche'
        cands = [(A * F(10) ** (-n), "Tu as déplacé la virgule dans le mauvais sens : avec 10<sup>%s</sup>, l'exposant est %s, donc on déplace la virgule vers la <b>%s</b> (le nombre %s)." % (
            num(n), 'positif' if n > 0 else 'négatif', sens, 'grossit' if n > 0 else 'diminue'))]
        if n > 0:
            digits = F(int(a.replace(' ', '').replace(',', '')))
            if digits != A:
                cands.append((digits * F(10) ** n, "Tu as ajouté %d zéro%s aux chiffres sans tenir compte de la virgule. On <b>déplace la virgule</b> de %d rang%s vers la droite." % (p, 's' if p > 1 else '', p, 's' if p > 1 else '')))
            cands.append((A * F(10) ** (n + 1), "Compte bien : on déplace la virgule de <b>%d</b> rang%s, pas %d." % (p, 's' if p > 1 else '', p + 1)))
        else:
            cands.append((A * F(10) ** (n - 1), "Un rang de trop : on déplace la virgule de <b>%d</b> rang%s vers la gauche, pas %d." % (p, 's' if p > 1 else '', p + 1)))
            cands.append((A * F(10) ** (n + 1), "Un rang de moins : on déplace la virgule de <b>%d</b> rang%s vers la gauche, pas %d." % (p, 's' if p > 1 else '', p - 1)))
        faux = pick(res, cands)
        ip, _, dp = a.replace(' ', '').partition(',')
        pad = (n > 0 and len(dp) < p) or (n < 0 and len(ip.lstrip('0')) <= p)
        expr = '%s × 10<sup>%s</sup>' % (num(A), num(n))
        L = [('Exposant', '%s %s 0 → on déplace la virgule de <b>%d rang%s vers la %s</b> (le nombre %s).' % (num(n), '>' if n > 0 else '<', p, 's' if p > 1 else '', sens, 'grossit' if n > 0 else 'diminue')),
             ('Je décale', '%s → <b>%s</b>%s' % (num(A, False), num(res), ' (on complète avec des zéros)' if pad else '')),
             ('Résultat', expr + ' = <b>%s</b>' % num(res))]
        tuiles.append({'q': 'Écris en écriture décimale :<span class="expr">' + expr + '</span>', 'ok': num(res),
                       'faux': [{'v': num(v), 'pourquoi': w} for v, w in faux], 'corr': corr_lines(L)})
    check_tiles(FN, tuiles)
    return GRID, tuiles

RAPPEL = """<p><b>Multiplier par une puissance de 10</b> (méthode du déplacement de la virgule) :</p>
<ul><li>× 10<sup><i>n</i></sup> avec <i>n</i> &gt; 0 : on déplace la virgule de <i>n</i> rangs vers la <b>droite</b> (le nombre grossit).<br>3,14 × 10<sup>3</sup> = 3 140</li>
<li>× 10<sup>−<i>n</i></sup> : on déplace la virgule de <i>n</i> rangs vers la <b>gauche</b> (le nombre diminue).<br>5,7 × 10<sup>−2</sup> = 0,057</li></ul>
<p>Si on manque de chiffres, on complète avec des zéros.</p>"""

PALETTE = pal([('blanc', '#ffffff'), ('noir', '#1a1a18'), ('vert', '#5dc010'), ('bleu nuit', '#0000a0'), ('bleu ciel', '#4ab0e0'), ('rouge', '#e02020')])
