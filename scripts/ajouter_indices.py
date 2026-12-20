"""Ajoute les indices progressifs (indices.js) aux feuilles d'exercices.

Usage : python3 scripts/ajouter_indices.py
Le script est sans danger : une page qui a déjà indices.js n'est pas modifiée.
Les fiches au format « question par question » (boutons « Vérifier »),
qui ont déjà leurs propres indices, ne sont pas concernées.
"""
import glob
import os
import re

RACINE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BALISE = '<script src="indices.js" defer></script>'
MOTIFS = ['*_exercice[0-9]*.html']

ajoutes = deja = ignores = 0
fichiers = sorted({f for m in MOTIFS for f in glob.glob(os.path.join(RACINE, m))})
for chemin in fichiers:
    with open(chemin, encoding='utf-8') as f:
        html = f.read()
    if 'indices.js' in html:
        deja += 1
        continue
    if 'btn-verif' in html:
        ignores += 1
        continue
    fins = [m.start() for m in re.finditer(r'</body>', html, re.I)]
    if not fins:
        ignores += 1
        print('⚠️  pas de </body> :', os.path.basename(chemin))
        continue
    i = fins[-1]
    html = html[:i] + BALISE + '\n' + html[i:]
    with open(chemin, 'w', encoding='utf-8') as f:
        f.write(html)
    ajoutes += 1

print(f'{ajoutes} page(s) modifiée(s), {deja} déjà équipée(s), {ignores} ignorée(s).')
