#!/usr/bin/env python3
"""Branche starter-chrono.js sur toutes les fiches « Le Starter ».

    python3 scripts/ajouter_starter_chrono.py

Le script est ajouté juste après le <script> de la fiche (celui qui contient
le chrono), donc avant starter-classe.js quand la fiche l'utilise. L'astuce du
pied de page est mise à jour au passage. Peut être relancé sans risque : une
fiche déjà à jour n'est pas modifiée.
"""
import glob
import os
import sys

RACINE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BALISE = '<script src="starter-chrono.js"></script>'
REPERE = "document.addEventListener('fullscreenchange'"
ASTUCE_AVANT = 'Le bouton ⛶ met le chrono en plein écran.'
ASTUCE_APRES = ('Le bouton ⛶ affiche le chrono en grand&nbsp;: il reste visible même si vous '
                'réduisez la fenêtre ou la rangez sur un côté de l\'écran.')


def main():
    fiches = sorted(glob.glob(os.path.join(RACINE, '*lestar*er*.html')))
    modifiees, problemes = 0, []
    for chemin in fiches:
        nom = os.path.basename(chemin)
        with open(chemin, encoding='utf-8', newline='') as f:
            page = f.read()
        avant = page
        if BALISE not in page:
            if page.count(REPERE) != 1:
                problemes.append(nom + ' : chrono introuvable')
                continue
            fin = page.index('</script>', page.index(REPERE)) + len('</script>')
            page = page[:fin] + '\n' + BALISE + page[fin:]
        page = page.replace(ASTUCE_AVANT, ASTUCE_APRES)
        if page != avant:
            with open(chemin, 'w', encoding='utf-8', newline='') as f:
                f.write(page)
            modifiees += 1
    print('%d fiches, %d modifiées' % (len(fiches), modifiees))
    for p in problemes:
        print('  ⚠ ' + p)
    return 1 if problemes else 0


if __name__ == '__main__':
    sys.exit(main())
