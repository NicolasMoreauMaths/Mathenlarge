"""Ajoute la reprise de la série en cours (reprise-serie.js) aux exerciseurs.

Usage : python3 scripts/ajouter_reprise_serie.py
Pages visées : tous les exerciseurs (*_exerciseur*.html), sauf ceux qui ont
déjà sauvegarde.js (parcours, pixel art… : ils gardent leur propre système) et
ceux de la liste EXCLUS. Une page déjà équipée n'est pas modifiée.

Après avoir créé ou beaucoup modifié un exerciseur, vérifier la reprise :
    node scripts/essai_reprise_serie.js ma_page.html
"""
import glob
import os
import re

RACINE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BALISE = '<script src="reprise-serie.js"></script>'

# Exerciseurs où la reprise ne convient pas (nom du fichier : raison).
EXCLUS = {'4eme_ch11_exerciseur3.html': 'garde lui-même son chantier (chantier-maison/jeu.js)',
          '5eme_ch20_exerciseur3.html': 'garde lui-même ses missions réussies (geogebra-college/jeu.js)',
          '5eme_ch20_exerciseur4.html': 'garde lui-même ses missions réussies (geogebra-college/jeu.js)',
          '5eme_ch20_exerciseur5.html': 'garde lui-même ses missions réussies (geogebra-college/jeu.js)',
          '4eme_ch22_exerciseur3.html': 'garde lui-même ses missions réussies (geogebra-college/jeu.js)',
          '4eme_ch22_exerciseur4.html': 'garde lui-même ses missions réussies (geogebra-college/jeu.js)',
          '4eme_ch22_exerciseur5.html': 'garde lui-même ses missions réussies (geogebra-college/jeu.js)',
          '3eme_ch19_exerciseur3.html': 'garde lui-même ses missions réussies (geogebra-college/jeu.js)',
          '3eme_ch19_exerciseur4.html': 'garde lui-même ses missions réussies (geogebra-college/jeu.js)',
          '3eme_ch19_exerciseur5.html': 'garde lui-même ses missions réussies (geogebra-college/jeu.js)',
          '6eme_ch20_exerciseur1.html': 'garde lui-même ses missions réussies (geogebra-college/jeu.js)',
          '6eme_ch20_exerciseur2.html': 'garde lui-même ses missions réussies (geogebra-college/jeu.js)',
          '6eme_ch20_exerciseur3.html': 'garde lui-même ses missions réussies (geogebra-college/jeu.js)',
          '6eme_ch5_exerciseur1.html': 'garde lui-même sa partie (ile-aux-cercles/jeu.js)',
          '5eme_ch20_exerciseur2.html': 'garde lui-même sa progression (tableur/jeu.js)',
          '4eme_ch22_exerciseur2.html': 'garde lui-même sa progression (tableur/jeu.js)',
          '3eme_ch19_exerciseur2.html': 'garde lui-même sa progression (tableur/jeu.js)'}

ajoutes = deja = laisses = 0
for chemin in sorted(glob.glob(os.path.join(RACINE, '*_exerciseur*.html'))):
    with open(chemin, encoding='utf-8', newline='') as f:
        html = f.read()
    if 'src="reprise-serie.js"' in html:
        deja += 1
        continue
    if 'src="sauvegarde.js"' in html or os.path.basename(chemin) in EXCLUS:
        laisses += 1
        continue
    m = re.search(r'<head[^>]*>', html, re.I)
    if not m:
        print('⚠️  pas de <head> :', os.path.basename(chemin))
        continue
    fin = '\r\n' if html[m.end():m.end() + 2] == '\r\n' else '\n'
    html = html[:m.end()] + fin + BALISE + html[m.end():]
    with open(chemin, 'w', encoding='utf-8', newline='') as f:
        f.write(html)
    ajoutes += 1

print(f'{ajoutes} page(s) modifiée(s), {deja} déjà équipée(s), {laisses} laissée(s) de côté.')
