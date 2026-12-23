"""Ajoute la sauvegarde de progression (sauvegarde.js) aux pages interactives.

Usage : python3 scripts/ajouter_sauvegarde.py
Pages visées : leçons, exercices et « le starter » (rejeu des actions),
plus les exerciseurs qui déclarent leur état avec MelSauvegarde.etat(…)
(pixel art, coloriage magique… : voir sauvegarde.js) et ceux de la liste
EXERCISEURS_REJEU ci-dessous.
Une page qui a déjà le script, ou qui gère déjà sa propre sauvegarde
(localStorage), n'est pas modifiée — sauf si elle déclare son état.

Les autres exerciseurs ne sont pas visés : le motif « *_exercice* » ne
correspond PAS à « exerciseur » (c'est voulu, ils ne sont pas tous adaptés).
Eux gardent leur série en cours grâce à reprise-serie.js : voir
scripts/ajouter_reprise_serie.py.
"""
import glob
import os
import re

RACINE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BALISE = '<script src="sauvegarde.js"></script>'
MOTIFS = ['*_lecon*.html', '*_exercice*.html', '*lestarter*.html', '*lestarer*.html', '*_exerciseur*.html']

# Exerciseurs longs où le rejeu des actions a été testé et fonctionne
# (parcours fléchés, TP Python de 1re, puzzle de trigonométrie).
EXERCISEURS_REJEU = {
    '3eme_ch15_exerciseur2.html', '4eme_ch13_exerciseur3.html', '3eme_ch6_exerciseur7.html',
    '1ere_ch8_exerciseur1.html', '1ere_ch8_exerciseur2.html', '1ere_ch8_exerciseur3.html',
    '1ere_ch8_exerciseur4.html', '3eme_ch10_exerciseur2.html',
}

ajoutes = deja = propres = sans_head = 0
fichiers = sorted({f for m in MOTIFS for f in glob.glob(os.path.join(RACINE, m))})
for chemin in fichiers:
    with open(chemin, encoding='utf-8') as f:
        html = f.read()
    if re.search(r'<script[^>]*src="sauvegarde\.js"', html):
        deja += 1
        continue
    declare_etat = 'MelSauvegarde.etat(' in html
    nom = os.path.basename(chemin)
    exerciseur_vise = declare_etat or nom in EXERCISEURS_REJEU
    if '_exerciseur' in nom and not exerciseur_vise:
        continue
    if 'localStorage' in html and not exerciseur_vise:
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
