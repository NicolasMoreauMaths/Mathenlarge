#!/usr/bin/env python3
"""Met l'icône d'onglet du site (le logo) sur toutes les pages .html, et sur
les modèles de scripts/.

Sans balise, le navigateur va chercher favicon.ico tout seul, mais il retient
très longtemps ce qu'il a trouvé la première fois (rien, ou un ancien logo).
Avec une adresse qui porte un numéro de version, il recharge l'icône.

Changer de logo : remplacer favicon.ico et logo/mathenlarge.svg, augmenter
VERSION ci-dessous, relancer ce script.

À relancer aussi après avoir ajouté de nouvelles pages : une page déjà à jour
n'est pas modifiée. Une page qui a sa propre icône (ateliers de géométrie,
Click-Maths, Pause-Maths…) la garde.

Usage (depuis la racine du site) :
    python3 scripts/ajouter_icone.py
"""
import pathlib
import re

RACINE = pathlib.Path(__file__).resolve().parent.parent
VERSION = 2
BALISES = [
    f'<link rel="icon" href="favicon.ico?v={VERSION}" sizes="32x32">',
    '<link rel="icon" href="logo/mathenlarge.svg" type="image/svg+xml">',
]

# Une ligne qui déclare l'icône d'onglet (pas « apple-touch-icon »).
LIGNE_ICONE = re.compile(r'^[ \t]*<link\b[^\n]*\brel=["\']icon["\'][^\n]*$', re.M)
# Icônes du site, actuelles ou anciennes : on les remplace. Toute autre icône
# est celle d'une page qui a la sienne : on n'y touche pas.
DU_SITE = re.compile(
    r'href=["\'](?:favicon\.ico|logo/mathenlarge\.svg|icon-192\.png)(?:\?[^"\']*)?["\']'
    r'|✦'  # l'étoile de l'ancien en-tête
)


def ajouter(texte: str):
    """Renvoie la page corrigée, ou None s'il n'y a rien à changer."""
    fin = '\r\n' if '\r\n' in texte else '\n'
    lignes = list(LIGNE_ICONE.finditer(texte))
    if any(not DU_SITE.search(m.group()) for m in lignes):
        return None  # la page a sa propre icône
    if lignes:
        retrait = re.match(r'[ \t]*', lignes[0].group()).group()
        bloc = fin.join(retrait + b for b in BALISES)
        # On enlève les anciennes lignes en partant de la fin, la première reçoit le bloc.
        nouveau = texte
        for m in reversed(lignes[1:]):
            suite = m.end() + len(fin) if nouveau.startswith(fin, m.end()) else m.end()
            nouveau = nouveau[:m.start()] + nouveau[suite:]
        m = lignes[0]
        nouveau = nouveau[:m.start()] + bloc + nouveau[m.end():]
    else:
        m = re.search(r'^([ \t]*)<title>[^\n]*</title>[ \t]*$', texte, re.M)
        if not m:
            return None
        bloc = ''.join(fin + m.group(1) + b for b in BALISES)
        nouveau = texte[:m.end()] + bloc + texte[m.end():]
    return None if nouveau == texte else nouveau


def main():
    fichiers = sorted(RACINE.glob('*.html')) + sorted((RACINE / 'scripts').glob('*template*.html'))
    modifies, propres, sans_titre = 0, [], []
    for f in fichiers:
        with open(f, encoding='utf-8', newline='') as h:  # garde les fins de ligne
            texte = h.read()
        nouveau = ajouter(texte)
        if nouveau is None:
            if BALISES[0] in texte:
                continue
            (propres if LIGNE_ICONE.search(texte) else sans_titre).append(f.name)
            continue
        with open(f, 'w', encoding='utf-8', newline='') as h:
            h.write(nouveau)
        modifies += 1
    print(f'{modifies} page(s) modifiée(s) sur {len(fichiers)}.')
    if propres:
        print(f'{len(propres)} page(s) gardent leur propre icône :', ', '.join(propres))
    for n in sans_titre:
        print('  ⚠ pas de ligne <title> où poser l\'icône :', n)


if __name__ == '__main__':
    main()
