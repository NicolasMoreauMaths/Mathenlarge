#!/usr/bin/env python3
"""Ajoute largeur-mobile.js (garde-fou contre les pages trop larges sur
téléphone) à toutes les pages .html du site, et aux modèles de scripts/.

À relancer après avoir ajouté de nouvelles pages : une page qui a déjà la
balise n'est pas modifiée.

Usage (depuis la racine du site) :
    python3 scripts/ajouter_largeur_mobile.py
"""
import pathlib
import re

RACINE = pathlib.Path(__file__).resolve().parent.parent
BALISE = '<script src="largeur-mobile.js" defer></script>'
CURSEUR = '<script src="curseur.js" defer></script>'


def ajouter(texte: str):
    if 'largeur-mobile.js' in texte:
        return None
    fin = '\r\n' if '\r\n' in texte else '\n'
    # Juste après curseur.js (présent dans le <head> de presque toutes les pages).
    if CURSEUR in texte:
        return texte.replace(CURSEUR, CURSEUR + fin + BALISE, 1)
    m = re.search(r'<head[^>]*>', texte, re.I)
    if m:
        return texte[:m.end()] + fin + BALISE + texte[m.end():]
    return None


def main():
    fichiers = sorted(RACINE.glob('*.html')) + sorted((RACINE / 'scripts').glob('*template*.html'))
    modifies, sans_head = 0, []
    for f in fichiers:
        with open(f, encoding='utf-8', newline='') as h:  # garde les fins de ligne
            texte = h.read()
        nouveau = ajouter(texte)
        if nouveau is None:
            if 'largeur-mobile.js' not in texte:
                sans_head.append(f.name)
            continue
        with open(f, 'w', encoding='utf-8', newline='') as h:
            h.write(nouveau)
        modifies += 1
    print(f'{modifies} page(s) modifiée(s) sur {len(fichiers)}.')
    for n in sans_head:
        print('  ⚠ ni curseur.js ni <head> :', n)


if __name__ == '__main__':
    main()
