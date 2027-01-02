#!/usr/bin/env python3
"""Prépare le dossier réellement publié sur mathenlarge.fr.

Le dépôt contient des fichiers de travail (scripts, notes, archives, modes
d'emploi…) qui n'ont rien à faire sur le site. Ce script copie le dépôt dans un
dossier de publication en laissant ces fichiers de côté. Rien n'est supprimé du
dépôt.

    python3 scripts/publication.py _site     # construit _site/ (fait par deploy.yml)
    python3 scripts/publication.py --liste   # affiche seulement ce qui n'est pas publié

Les listes ci-dessous servent aussi à scripts/generate_sitemap.py : une page
qui n'est pas publiée n'apparaît donc jamais dans sitemap.xml.
"""
import os
import shutil
import sys

import classes_hors_ligne

RACINE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

# ─── Ce qui N'EST PAS publié ──────────────────────────────────────────────
# Dossiers entiers (chemin depuis la racine du dépôt).
DOSSIERS_EXCLUS = {
    '.git',
    '.github',
    'scripts',        # outils de fabrication du site
    'notes',          # notes de travail
    'node_modules',
    '_site',          # le dossier de publication lui-même
    # Femmes de science : l'essai jouable, abandonné au profit du documentaire
    # (documentaire-femmes-de-science/, lui, est publié).
    'femmes-de-science',
    # Essai d'atelier, pas retenu.
    'club-basket',
    # Plume & Compas : seul le jeu construit est publié (index.html, sw.js,
    # manifest.webmanifest, icons/, fonts/), pas ses sources ni ses tests.
    'plume-et-compas/src',
    'plume-et-compas/tests',
    'plume-et-compas/node_modules',
    # Cordée : le jeu construit (jeu_cordee.html, à la racine) et ses ressources
    # (cordee/images/, cordee/audio/, cordee/fonts/), pas ses sources ni ses tests.
    'cordee/src',
    'cordee/tests',
    'cordee/node_modules',
    # Dossier 404 : seul le jeu construit est publié (index.html et images/),
    # pas ses sources ni ses tests (les enquêtes contiennent les solutions).
    'dossier-404/src',
    'dossier-404/tests',
    'dossier-404/atelier',
    'dossier-404/node_modules',
    # Bureau de Contrôle : seul le jeu construit est publié (index.html, sw.js,
    # manifest.webmanifest, icons/, licences.txt), pas ses sources ni ses tests.
    'bureau-de-controle/src',
    'bureau-de-controle/tests',
    'bureau-de-controle/node_modules',
    # Click'Maths : le jeu construit (click-maths.html, à la racine), ses images
    # (click-maths/images/) et ses sons (click-maths/sons/), pas ses sources, ses tests ni son atelier 3D.
    'click-maths/src',
    'click-maths/tests',
    'click-maths/atelier',
    'click-maths/node_modules',
    # La dernière ombre : le jeu construit (index.html), ses modèles, ses sons et licences.txt,
    # pas ses sources, ses tests ni son atelier.
    'la-derniere-ombre/src',
    'la-derniere-ombre/tests',
    'la-derniere-ombre/atelier',
    'la-derniere-ombre/node_modules',
    'la-derniere-ombre/.tmp',
    # Après la tempête : le jeu construit (index.html), ses images et licences.txt, pas ses
    # sources, ses tests ni son atelier.
    'apres-la-tempete/src',
    'apres-la-tempete/tests',
    'apres-la-tempete/atelier',
    'apres-la-tempete/node_modules',
    'apres-la-tempete/.tmp',
    # La cantine des monstres : la page, ses images, ses sons, ses polices et licences.txt,
    # pas ses tests ni son atelier.
    'cantine-des-monstres/tests',
    'cantine-des-monstres/atelier',
    # Chantier de la cabane (4ème, réciproque de Pythagore) : les images, pas l'atelier 3D.
    'chantier-cabane/atelier',
    # La maison de Basile (4ème, exerciseur Pythagore) : la page et ses images, pas l'atelier 3D ni les tests.
    'chantier-maison/atelier',
    'chantier-maison/tests',
    # La ville grise (4ème, proportionnalité) : les images et le script, pas l'atelier 3D.
    'ville-grise/atelier',
    # Le parc d'attractions (4ème, calcul littéral partie 2) : les images et les scripts, pas l'atelier 3D.
    'parc-attractions/atelier',
    # Le chantier de l'aire de jeux (3ème, réciproque de Thalès) : les images et les scripts, pas l'atelier 3D.
    'aire-de-jeux/atelier',
    # La caserne (4ème, théorème de Pythagore) : les images et les scripts, pas l'atelier 3D.
    'caserne/atelier',
    # La station polaire (4ème, nombres relatifs) : les images et les scripts, pas l'atelier 3D.
    'station-polaire/atelier',
    # Le skatepark miniature (4ème, périmètres, aires et volumes) : les images et les scripts, pas l'atelier 3D.
    'skatepark/atelier',
    # Les thèmes des fiches de 5ème : les scènes et leurs images, pas l'atelier.
    'theme-5e/atelier',
    # L'atelier de papier (4ème, symétries) : les images et les scripts, pas l'atelier 3D.
    'atelier-papier/atelier',
    # Le plateau télé (4ème, probabilités) : l'image et les scripts, pas l'atelier 3D.
    'plateau-tele/atelier',
    # Le jardin partagé (3ème, fractions) : les images et les scripts, pas l'atelier 3D.
    'jardin-partage/atelier',
    # La séance (3ème, théorème de Thalès) : les images, les vidéos et le script, pas l'atelier 3D.
    'seance/atelier',
    # Jour de marché (3ème, proportionnalité) : les images et les scripts, pas l'atelier 3D.
    'jour-de-marche/atelier',
    # L'Écho du collège (3ème, statistiques) : les images et les scripts, pas l'atelier 3D.
    'journal-college/atelier',
    # Espresso & Équations : le jeu construit sera publié, pas ses sources ni ses tests
    # (les audits contiennent les réponses).
    'espresso-et-equations/src',
    'espresso-et-equations/tests',
    'espresso-et-equations/atelier',
    'espresso-et-equations/node_modules',
    # Press'Maths : en cours de fabrication. Seul le jeu construit sera publié,
    # pas ses sources ni ses tests (les banques contiennent les réponses).
    'calculware/src',
    'calculware/tests',
    'calculware/node_modules',
    # Vue 3D de l'atelier Échecs : vue3d.js, pont.js, pont.css, les modèles, les images et licences.txt,
    # pas ses sources, ses tests ni son atelier.
    'echecs-3d/src',
    'echecs-3d/tests',
    'echecs-3d/atelier',
    'echecs-3d/node_modules',
    'echecs-3d/.tmp',
    # Effets des combos du Cube et de la Cordée : effets.js et licences.txt, pas les sources ni les tests.
    'effets-combos/src',
    'effets-combos/tests',
    'effets-combos/node_modules',
    # La Grande Plongée : seul le jeu construit est publié (index.html, modeles/, images/,
    # sons/, licences.txt), pas ses sources ni ses tests.
    'grande-plongee/src',
    'grande-plongee/tests',
    'grande-plongee/atelier',
    'grande-plongee/node_modules',
    'grande-plongee/.tmp',
    # Plan B : le jeu construit (index.html), ses modèles, sons, images, polices et licences.txt,
    # pas ses sources, ses tests ni son atelier.
    # Pile poil : pas l'atelier des images ni les tests.
    'pile-poil/atelier',
    'pile-poil/tests',
    # Décoder un énoncé et Guide le robot : pareil.
    'decoder/atelier',
    'decoder/tests',
    'train-du-jour/atelier',
    'train-du-jour/tests',
    'guide-robot/atelier',
    'guide-robot/tests',
    'geogebra-college/tests',
    'tableur/tests',
    'quiz-direct/tests',
    'quiz-direct/atelier',
    # Bouquet final : pas l'atelier des images ni les tests.
    'bouquet-final/atelier',
    'bouquet-final/tests',
    'plan-b/src',
    'plan-b/tests',
    'plan-b/atelier',
    'plan-b/node_modules',
    'plan-b/.tmp',
    # L'Archipel effacé : le jeu construit (index.html, jeu.js, style.css) et licences.txt,
    # pas ses sources ni ses tests.
    'archipel/src',
    'archipel/tests',
    'archipel/atelier',
    'archipel/node_modules',
    # BD Lab ! : seul le jeu construit est publié (index.html, sw.js, manifest.webmanifest,
    # images/, licences.txt), pas ses sources ni ses tests (les banques contiennent les solutions).
    'labo-bd/src',
    'labo-bd/tests',
    'labo-bd/node_modules',
    # L'Aube enfouie : le jeu et ses images, pas l'atelier qui les fabrique (scènes, mesures, essais).
    'terres-d-aube/outils',
    # L'Aube enfouie : Le Dernier Matin (5e) : pareil, le jeu sans son atelier.
    'terres-d-aube-5e/outils',
}
# Dossiers exclus où qu'ils soient.
NOMS_DE_DOSSIERS_EXCLUS = {'__pycache__'}

# Fichiers précis (chemin depuis la racine du dépôt).
FICHIERS_EXCLUS = {
    '.gitignore',
    'polices/icones/maison.svg',        # la maison, lue par fabriquer.py
    'polices/icones/fabriquer.py',      # fabrique les dessins à la place des emojis
    'polices/google/index.json',        # mémoire de scripts/polices_locales.py
    'plume-et-compas/package.json',     # fabrication de Plume & Compas
    'plume-et-compas/package-lock.json',
    'plume-et-compas/tsconfig.json',
    'plume-et-compas/.gitignore',
    'cordee/package.json',              # fabrication de Cordée
    'cordee/package-lock.json',
    'cordee/tsconfig.json',
    'cordee/.gitignore',
    'bureau-de-controle/package.json',  # fabrication de Bureau de Contrôle
    'bureau-de-controle/package-lock.json',
    'bureau-de-controle/tsconfig.json',
    'bureau-de-controle/.gitignore',
    'click-maths/package.json',         # fabrication de Click'Maths
    'click-maths/package-lock.json',
    'click-maths/tsconfig.json',
    'click-maths/.gitignore',
    'dossier-404/package.json',  # fabrication de Dossier 404
    'dossier-404/package-lock.json',
    'dossier-404/tsconfig.json',
    'dossier-404/.gitignore',
    'la-derniere-ombre/package.json',  # fabrication de La dernière ombre
    'la-derniere-ombre/package-lock.json',
    'la-derniere-ombre/tsconfig.json',
    'la-derniere-ombre/.gitignore',
    'apres-la-tempete/package.json',  # fabrication d'Après la tempête
    'apres-la-tempete/package-lock.json',
    'apres-la-tempete/tsconfig.json',
    'apres-la-tempete/.gitignore',
    'espresso-et-equations/package.json',  # fabrication d'Espresso & Équations
    'espresso-et-equations/package-lock.json',
    'espresso-et-equations/tsconfig.json',
    'espresso-et-equations/.gitignore',
    'calculware/package.json',  # fabrication de Press'Maths
    'calculware/package-lock.json',
    'calculware/tsconfig.json',
    'calculware/.gitignore',
    'plan-b/package.json',  # fabrication de Plan B
    'plan-b/package-lock.json',
    'plan-b/tsconfig.json',
    'plan-b/.gitignore',
    'plan-b/LISEZMOI.md',
    'bouquet-final/LISEZMOI.md',
    'la-ronde/LISEZMOI.md',
    'la-ronde/essais.mjs',
    'quiz-direct/LISEZMOI.md',
    'pile-poil/LISEZMOI.md',
    'train-du-jour/LISEZMOI.md',
    'archipel/package.json',  # fabrication de L'Archipel effacé
    'archipel/package-lock.json',
    'archipel/.gitignore',
    'grande-plongee/package.json',  # fabrication de La Grande Plongée
    'grande-plongee/package-lock.json',
    'grande-plongee/tsconfig.json',
    'grande-plongee/.gitignore',
    'labo-bd/package.json',  # fabrication de BD Lab !
    'labo-bd/package-lock.json',
    'labo-bd/tsconfig.json',
    'labo-bd/.gitignore',
    'echecs-3d/package.json',  # fabrication de la vue 3D des échecs
    'echecs-3d/package-lock.json',
    'echecs-3d/.gitignore',
    'echecs-3d/LISEZMOI.md',
    'effets-combos/package.json',  # fabrication des effets de combo
    'effets-combos/package-lock.json',
    'effets-combos/.gitignore',
    'terres-d-aube/contenu/histoire.ink',  # source de l'histoire (le jeu lit histoire.json)
    # L'Aube enfouie : deux cartes que seul l'atelier lit (décors « pre » et « refuge »), jamais le jeu.
    'terres-d-aube/contenu/zones/pre/carte.json',
    'terres-d-aube/contenu/zones/refuge/carte.json',
}

# Types de fichiers jamais publiés, où qu'ils soient.
EXTENSIONS_EXCLUES = {
    '.md',       # README, LISEZMOI, notes…
    '.py', '.pyc',
    '.rules',    # règles Firestore (à coller dans la console Firebase)
    '.bak', '.orig', '.log',
}

# Exceptions : ces fichiers restent publiés. Ce sont les mentions de licence
# qui doivent accompagner des fichiers venus d'ailleurs (polices, Stockfish).
TOUJOURS_PUBLIES = {
    'polices/google/LISEZMOI.md',
    'polices/confort/LISEZMOI.md',
    'stockfish/LISEZMOI.md',
    'terres-d-aube/CREDITS.md',
    'terres-d-aube-5e/CREDITS.md',
}

# Sans ces fichiers, le site ne fonctionne pas : la publication s'arrête.
INDISPENSABLES = [
    'index.html', 'data.js', 'sw.js', 'manifest.json', 'sitemap.xml',
    'robots.txt', 'CNAME', '.nojekyll', '.well-known/assetlinks.json',
    'icon-192.png', 'icon-512.png',
]
# ──────────────────────────────────────────────────────────────────────────


# Fin de nom jamais publiée : un corrigé de devoir maison serait lisible par les élèves avant la date limite.
FIN_DE_NOM_EXCLUE = '-corrige.js'


def est_publie(rel):
    """Vrai si le fichier (chemin depuis la racine, avec des /) est publié."""
    rel = rel.replace(os.sep, '/')
    if rel in TOUJOURS_PUBLIES:
        return True
    morceaux = rel.split('/')
    for i in range(1, len(morceaux)):
        if '/'.join(morceaux[:i]) in DOSSIERS_EXCLUS or morceaux[i - 1] in NOMS_DE_DOSSIERS_EXCLUS:
            return False
    if rel in FICHIERS_EXCLUS or rel.endswith(FIN_DE_NOM_EXCLUE):
        return False
    return os.path.splitext(rel)[1].lower() not in EXTENSIONS_EXCLUES


def fichiers(destination=None):
    """Tous les fichiers du dépôt, en deux listes : (publiés, laissés de côté)."""
    publies, exclus = [], []
    for dossier, sous_dossiers, noms in os.walk(RACINE):
        rel_dossier = os.path.relpath(dossier, RACINE).replace(os.sep, '/')
        rel_dossier = '' if rel_dossier == '.' else rel_dossier + '/'
        # On n'entre ni dans .git, ni dans le dossier de publication.
        sous_dossiers[:] = sorted(
            d for d in sous_dossiers
            if rel_dossier + d != '.git'
            and os.path.abspath(os.path.join(dossier, d)) != destination)
        for nom in sorted(noms):
            rel = rel_dossier + nom
            (publies if est_publie(rel) else exclus).append(rel)
    return publies, exclus


def construire(destination):
    destination = os.path.abspath(destination)
    if destination == RACINE or RACINE.startswith(destination + os.sep):
        sys.exit('Dossier de publication refusé : ' + destination)
    if os.path.exists(destination):
        shutil.rmtree(destination)
    publies, exclus = fichiers(destination)
    for rel in publies:
        cible = os.path.join(destination, rel)
        os.makedirs(os.path.dirname(cible), exist_ok=True)
        shutil.copy2(os.path.join(RACINE, rel), cible)
    manquants = [f for f in INDISPENSABLES if not os.path.isfile(os.path.join(destination, f))]
    if manquants:
        sys.exit('Publication arrêtée, fichiers indispensables absents : ' + ', '.join(manquants))
    # Bouton « Télécharger ma classe » : en cas de souci on publie quand même (le bouton ne s'affiche pas).
    try:
        for niveau, r in classes_hors_ligne.construire_listes(destination).items():
            print('Classe hors connexion %s : %d pages, %.1f Mo' % (niveau, r['pages'], r['octets'] / 1e6))
    except Exception as e:
        shutil.rmtree(os.path.join(destination, classes_hors_ligne.DOSSIER), ignore_errors=True)
        print('::warning::Listes hors connexion non construites :', e)
    return publies, exclus


def resume(exclus):
    """Les fichiers laissés de côté, regroupés par dossier pour rester lisible."""
    groupes = {}
    for rel in exclus:
        tete = rel.split('/')[0]
        if '/' in rel and tete in DOSSIERS_EXCLUS:
            groupes[tete + '/'] = groupes.get(tete + '/', 0) + 1
        else:
            groupes[rel] = 0
    for nom in sorted(groupes):
        print('  -', nom + (' (%d fichiers)' % groupes[nom] if groupes[nom] else ''))


def main():
    # « --help » et autres options inconnues : ne pas les prendre pour un dossier de destination
    if len(sys.argv) != 2 or (sys.argv[1].startswith('-') and sys.argv[1] != '--liste'):
        sys.exit(__doc__)
    if sys.argv[1] == '--liste':
        publies, exclus = fichiers()
    else:
        publies, exclus = construire(sys.argv[1])
    print(len(publies), 'fichiers publiés ;', len(exclus), 'laissés de côté :')
    resume(exclus)


if __name__ == '__main__':
    main()
