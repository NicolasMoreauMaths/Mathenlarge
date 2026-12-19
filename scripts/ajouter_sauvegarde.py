"""Ajoute la sauvegarde de progression (sauvegarde.js) aux pages interactives.

Usage : python3 scripts/ajouter_sauvegarde.py
Pages visées : leçons, exercices, exerciseurs et « le starter ».
Une page qui a déjà le script, ou qui gère déjà sa propre sauvegarde
(localStorage), n'est pas modifiée.
"""
import glob
import os
import re

RACINE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BALISE = '<script src="sauvegarde.js"></script>'
MOTIFS = ['*_lecon*.html', '*_exercice*.html', '*lestarter*.html', '*lestarer*.html']

ajoutes = deja = propres = sans_head = 0
fichiers = sorted({f for m in MOTIFS for f in glob.glob(os.path.join(RACINE, m))})
for chemin in fichiers:
    with open(chemin, encoding='utf-8') as f:
        html = f.read()
    if 'sauvegarde.js' in html:
        deja += 1
        continue
    if 'localStorage' in html:
        propres += 1
        continue
    m = re.search(r'<head[^>]*>', html, re.I)
    if not m:
        sans_head += 1
        print('⚠️  pas de <head> :', os.path.basename(chemin))
        continue
    # juste après <meta charset> s'il est en tête, sinon juste après <head>
    c = re.match(r'\s*<meta charset[^>]*>', html[m.end():], re.I)
    i = m.end() + (c.end() if c else 0)
    html = html[:i] + '\n' + BALISE + html[i:]
    with open(chemin, 'w', encoding='utf-8') as f:
        f.write(html)
    ajoutes += 1

print(f'{ajoutes} page(s) modifiée(s), {deja} déjà équipée(s), '
      f'{propres} avec leur propre sauvegarde (non modifiées), {sans_head} ignorée(s).')
