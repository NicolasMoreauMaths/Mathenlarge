#!/usr/bin/env python3
"""
Génère 3eme_ch20_lecon2.html : « Réviser le brevet par thème ».

Chaque exercice des sujets de brevet (3eme_ch20_exerciceN.html) est rangé
dans un ou plusieurs thèmes ; la page liste, thème par thème, des liens qui
ouvrent directement l'exercice dans son sujet (…exerciceN.html#card-…).

AJOUTER UN SUJET :
  1. l'ajouter dans SUJETS (numéro de fichier → nom affiché) ;
  2. ajouter ses exercices dans EXOS : (numéro, id de la carte, libellé, thèmes) ;
     l'id est celui de la <div class="exercise" id="card-…"> dans le sujet ;
  3. relancer :  python3 scripts/brevet_index.py
Le script vérifie que chaque id existe bien dans son sujet.
"""
import html
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SORTIE = ROOT / "3eme_ch20_lecon2.html"

SUJETS = {
    1: "DNB 2026 – Sujet Zéro A",
    2: "DNB 2026 – Sujet Zéro B",
    3: "DNB 2025 – Amérique du Nord",
    4: "DNB 2025 – Métropole",
    5: "DNB 2025 – Polynésie",
    6: "DNB 2025 – Asie",
    7: "DNB 2025 – Centres Étrangers",
    8: "Brevet Pro 2025 – Polynésie",
    9: "Brevet Pro 2025 – Métropole",
    10: "Brevet Métropole 2024",
    11: "DNB 2027 – Sujet de référence 1",
    12: "DNB 2027 – Sujet de référence 2",
    13: "DNB 2026 – Asie",
    14: "DNB 2026 – Centres étrangers",
    15: "DNB 2026 – Métropole",
    16: "DNB 2026 – Amérique du Nord",
}

# clé → (emoji, nom affiché)
THEMES = {
    "nombres":   ("🔢", "Nombres et calculs"),
    "arith":     ("🧮", "Arithmétique"),
    "litteral":  ("✏️", "Calcul littéral et équations"),
    "programme": ("🔁", "Programmes de calcul"),
    "prop":      ("⚖️", "Proportionnalité et pourcentages"),
    "fonctions": ("📈", "Fonctions et lecture graphique"),
    "stats":     ("📊", "Statistiques"),
    "probas":    ("🎲", "Probabilités"),
    "pythagore": ("📐", "Théorème de Pythagore"),
    "thales":    ("🔺", "Thalès et triangles semblables"),
    "trigo":     ("📏", "Trigonométrie"),
    "angles":    ("📍", "Angles et figures"),
    "transfo":   ("🔄", "Transformations"),
    "grandeurs": ("📦", "Aires, volumes et grandeurs"),
    "scratch":   ("🐱", "Algorithmique et Scratch"),
    "tableur":   ("🗂️", "Tableur"),
}

# (sujet, id de la carte, libellé, thèmes)
EXOS = [
    (1, "card-ex1", "Q1 · Le tiers de 18", ["nombres"]),
    (1, "card-ex2", "Q2 · Convertir une durée", ["grandeurs"]),
    (1, "card-ex3", "Q3 · Médiane d'une série de notes", ["stats"]),
    (1, "card-ex4", "Q4 · Fraction sur une droite graduée", ["nombres"]),
    (1, "card-ex5", "Q5 · Angles d'un triangle rectangle", ["angles"]),
    (1, "card-ex6", "Q6 · Cosinus d'un angle", ["trigo"]),
    (1, "card-ex7", "Q7 · Thalès dans un triangle", ["thales"]),
    (1, "card-ex8", "Q8 · Pourcentage d'élèves", ["prop"]),
    (1, "card-ex9", "Q9 · Scratch : dessiner un carré", ["scratch"]),
    (1, "card-ex10", "Ex. 1 · Enquêtes développement durable", ["stats"]),
    (1, "card-ex11", "Ex. 2 · Programme de calcul et identités remarquables", ["programme", "litteral"]),
    (1, "card-ex12", "Ex. 3 · Fonctions affines et leurs droites", ["fonctions"]),
    (1, "card-ex13", "Ex. 4 · Octogone dans un carré, disque", ["grandeurs", "pythagore"]),

    (2, "card-ex1", "Q1 · Mesure d'un angle droit", ["angles"]),
    (2, "card-ex2", "Q2 · Moyenne d'une série", ["stats"]),
    (2, "card-ex3", "Q3 · 25 % de 800 élèves", ["prop"]),
    (2, "card-ex4", "Q4 · Lire un graphique de températures", ["fonctions"]),
    (2, "card-ex5", "Q5 · Vitesse, durée, distance", ["prop"]),
    (2, "card-ex6", "Q6 · Périmètre d'un losange", ["grandeurs"]),
    (2, "card-ex7", "Q7 · Résoudre 4x − 3 = 20", ["litteral"]),
    (2, "card-ex8", "Q8 · Égalité de Thalès", ["thales"]),
    (2, "card-ex9", "Q9 · Algorithme Scratch", ["scratch"]),
    (2, "card-ex10", "Ex. 1 · Angles et droites parallèles", ["angles"]),
    (2, "card-ex11", "Ex. 2 · Urne de 21 jetons", ["probas"]),
    (2, "card-ex12", "Ex. 3 · Paquet de lessive (fonction affine)", ["fonctions"]),
    (2, "card-ex13", "Ex. 4 · Former des groupes (facteurs premiers)", ["arith"]),

    (3, "card-ex1a", "Ex. 1 · Tirer une boule dans une urne", ["probas"]),
    (3, "card-ex1b", "Ex. 1 · Décomposer 1 050", ["arith"]),
    (3, "card-ex1c", "Ex. 1 · Augmentation, agrandissement, moyenne et médiane", ["prop", "transfo", "stats"]),
    (3, "card-ex2", "Ex. 2 · Triangles rectangles", ["pythagore", "thales", "trigo"]),
    (3, "card-ex3", "Ex. 3 · Deux programmes de calcul", ["programme", "litteral"]),
    (3, "card-ex4", "Ex. 4 · Entraînement de Malo (distance-temps)", ["fonctions", "prop"]),
    (3, "card-ex5a", "Ex. 5 · Scratch : les motifs", ["scratch"]),
    (3, "card-ex5b", "Ex. 5 · Scratch : motif tiré au hasard", ["scratch", "probas"]),

    (4, "card-ex1", "Ex. 1 · Urnes et probabilités", ["probas", "arith"]),
    (4, "card-ex2a", "Ex. 2 · Aquathlon : la course à pied", ["pythagore", "thales", "trigo"]),
    (4, "card-ex2b", "Ex. 2 · Aquathlon : la natation", ["stats", "prop"]),
    (4, "card-ex3", "Ex. 3 · QCM : melons, transformation, pourcentage, aire, développement, pyramide",
     ["prop", "transfo", "grandeurs", "litteral"]),
    (4, "card-ex4a", "Ex. 4 · Le programme de Zoé", ["programme", "litteral"]),
    (4, "card-ex4b", "Ex. 4 · Le programme de Fred (Scratch)", ["programme", "scratch", "litteral"]),
    (4, "card-ex5a", "Ex. 5 · Achat ou location (tableur)", ["tableur", "fonctions"]),
    (4, "card-ex5b", "Ex. 5 · Achat ou location (fonctions)", ["fonctions"]),

    (5, "card-corr1", "Ex. 1 · Club d'escalade (tableur et statistiques)", ["tableur", "stats", "prop"]),
    (5, "card-corr2", "Ex. 2 · Jardin botanique", ["pythagore", "trigo", "thales"]),
    (5, "card-qcm1", "Ex. 3 · QCM : carré d'un nombre négatif", ["nombres"]),
    (5, "card-qcm2", "Ex. 3 · QCM : facteurs premiers de 360", ["arith"]),
    (5, "card-qcm3", "Ex. 3 · QCM : aire d'un rectangle", ["grandeurs"]),
    (5, "card-qcm4", "Ex. 3 · QCM : expression d'une longueur", ["litteral"]),
    (5, "card-qcm5", "Ex. 3 · QCM : translation", ["transfo"]),
    (5, "card-corr4", "Ex. 4 · Programme de calcul et fonction affine", ["programme", "litteral", "fonctions"]),
    (5, "card-corr5", "Ex. 5 · Dé à 12 faces et Scratch", ["probas", "scratch"]),

    (6, "card-ex1a", "Ex. 1 · QCM : probabilité dans une urne", ["probas"]),
    (6, "card-ex1b", "Ex. 1 · QCM : 70 % d'une quantité", ["prop"]),
    (6, "card-ex1c", "Ex. 1 · QCM : étendue, médiane, moyenne", ["stats"]),
    (6, "card-ex1d", "Ex. 1 · QCM : expression d'une fonction affine", ["fonctions"]),
    (6, "card-ex2", "Ex. 2 · Pythagore, Thalès, triangles semblables", ["pythagore", "thales"]),
    (6, "card-ex3", "Ex. 3 · Rectangle et carré (périmètres, équation)", ["grandeurs", "litteral", "tableur"]),
    (6, "card-ex4", "Ex. 4 · Scratch : hexagone et triangle équilatéral", ["scratch"]),
    (6, "card-ex5", "Ex. 5 · Poissons : lots, aquariums, remise", ["arith", "grandeurs", "prop"]),

    (7, "card-corr-ex1", "Ex. 1 · QCM : facteurs premiers, tableur, homothétie, factorisation, trigonométrie",
     ["arith", "tableur", "transfo", "litteral", "trigo"]),
    (7, "card-corr-ex2", "Ex. 2 · Transport de colis", ["stats", "probas", "grandeurs"]),
    (7, "card-corr-ex3", "Ex. 3 · Programme de calcul et fonction affine", ["programme", "litteral", "fonctions"]),
    (7, "card-corr-ex4", "Ex. 4 · Terrain agricole", ["pythagore", "thales", "prop"]),
    (7, "card-corr-ex5", "Ex. 5 · Digicode (probabilités et Scratch)", ["probas", "scratch"]),

    (8, "card-ex1", "Ex. 1 · QCM : image, volume, fractions, équation, moyenne",
     ["fonctions", "grandeurs", "nombres", "litteral", "stats"]),
    (8, "card-ex2", "Ex. 2 · Gâteaux et bénéfice (TVA, tableur)", ["tableur", "prop"]),
    (8, "card-ex3", "Ex. 3 · Scratch : motif en créneaux", ["scratch"]),
    (8, "card-ex4a", "Ex. 4 · Terrain de Teiki : aires et Thalès", ["grandeurs", "thales"]),
    (8, "card-ex4b", "Ex. 4 · Terrain de Teiki : Pythagore et clôture", ["pythagore", "fonctions"]),
    (8, "card-ex5", "Ex. 5 · Sondage sur l'uniforme", ["probas"]),

    (9, "card-corr-ex1", "Ex. 1 · QCM : pourcentage, puissance, proportionnalité, cube, équation",
     ["prop", "nombres", "grandeurs", "litteral"]),
    (9, "card-corr-ex2", "Ex. 2 · Trajets en train", ["prop", "fonctions"]),
    (9, "card-corr-ex3", "Ex. 3 · Destinations de vacances", ["stats", "probas"]),
    (9, "card-corr-ex4", "Ex. 4 · La valise de Paul", ["pythagore"]),
    (9, "card-corr-ex5", "Ex. 5 · Scratch : surcoût des bagages", ["scratch"]),

    (10, "card-ex1", "Ex. 1 · La roulette", ["probas"]),
    (10, "card-ex2", "Ex. 2 · Programmes A et B (algèbre et Scratch)", ["programme", "litteral", "scratch"]),
    (10, "card-ex3", "Ex. 3 · Cercle, Pythagore, Thalès, aires", ["pythagore", "thales", "grandeurs"]),
    (10, "card-ex4", "Ex. 4 · QCM : image, puissance, translation, antécédent, médiane, cosinus",
     ["fonctions", "nombres", "transfo", "stats", "trigo"]),
    (10, "card-ex5a", "Ex. 5 · Sachets cadeaux (facteurs premiers)", ["arith"]),
    (10, "card-ex5b", "Ex. 5 · Remplir la piscine", ["grandeurs", "prop"]),

    (11, "card-ex1", "Q1 · Soustraire deux fractions", ["nombres"]),
    (11, "card-ex2", "Q2 · Calcul avec des puissances de 10", ["nombres"]),
    (11, "card-ex3", "Q3 · (5 + 2√3)(5 − 2√3)", ["litteral", "nombres"]),
    (11, "card-ex4", "Q4 · Ranger décimaux et fractions", ["nombres"]),
    (11, "card-ex5", "Q5 · Résoudre 3x − 2 = 25", ["litteral"]),
    (11, "card-ex6", "Q6 · Réduire 3a − 1 − 4(2a + 3)", ["litteral"]),
    (11, "card-ex7", "Q7 · Image d'un triangle par une translation", ["transfo"]),
    (11, "card-ex8", "Q8 · Thalès dans un triangle", ["thales"]),
    (11, "card-ex9", "Q9 · Augmentation de 20 %", ["prop"]),
    (11, "card-ex10", "Ex. 1 · Salaires femmes / hommes (moyenne, étendue, médiane)", ["stats"]),
    (11, "card-ex11", "Ex. 2 · Fonctions affines et tarifs de bateau", ["fonctions", "litteral"]),
    (11, "card-ex12", "Ex. 3 · Pythagore, hauteur, Thalès et angles", ["pythagore", "thales", "angles"]),

    (12, "card-ex1", "Q1 · Priorités avec des décimaux relatifs", ["nombres"]),
    (12, "card-ex2", "Q2 · Écrire 100³ × 10⁻² en puissance de 10", ["nombres"]),
    (12, "card-ex3", "Q3 · Côté d'un carré d'aire 49 cm²", ["nombres", "grandeurs"]),
    (12, "card-ex4", "Q4 · Nombre divisible par 9", ["arith"]),
    (12, "card-ex5", "Q5 · Factoriser 9x² − 25", ["litteral"]),
    (12, "card-ex6", "Q6 · Résoudre 3x − 2 = 2x + 5", ["litteral"]),
    (12, "card-ex7", "Q7 · Patron d'un cylindre", ["grandeurs"]),
    (12, "card-ex8", "Q8 · Rosace et rotations", ["transfo"]),
    (12, "card-ex9", "Q9 · Scratch : dessiner des créneaux", ["scratch"]),
    (12, "card-ex10", "Ex. 1 · Boules dans un sac, événement contraire", ["probas"]),
    (12, "card-ex11", "Ex. 2 · Cercle, médiatrice, cosinus et Pythagore", ["angles", "trigo", "pythagore", "grandeurs"]),
    (12, "card-ex12", "Ex. 3 · Programme de calcul, équation produit, antécédents", ["programme", "litteral", "fonctions"]),

    (13, "card-ex1", "Q1 · Écriture scientifique de 45 310", ["nombres"]),
    (13, "card-ex2", "Q2 · Développer (4x − 3)(4x + 3)", ["litteral"]),
    (13, "card-ex3", "Q3 · Volume d'un pavé droit", ["grandeurs"]),
    (13, "card-ex4", "Q4 · Divisibilité de 2025 et 2026 par 9", ["arith"]),
    (13, "card-ex5", "Q5 · Vitesse : 9 km en 45 min", ["prop", "grandeurs"]),
    (13, "card-ex6", "Q6 · Roue de la fortune", ["probas"]),
    (13, "card-ex7", "Q7 · Baisse de 10 %", ["prop"]),
    (13, "card-ex8", "Q8 · Angle d'un triangle rectangle", ["angles"]),
    (13, "card-ex9", "Q9 · Diagramme en barres : effectif et médiane", ["stats"]),
    (13, "card-ex10", "Ex. 1 · Deux offres de smartphone (fonctions affines)", ["fonctions", "litteral"]),
    (13, "card-ex11", "Ex. 2 · Pythagore, Thalès et volume d'un gobelet", ["pythagore", "thales", "grandeurs"]),
    (13, "card-ex12", "Ex. 3 · Programmes de calcul, tableur, équation produit", ["programme", "tableur", "litteral"]),
    (13, "card-ex13", "Ex. 4 · Angles et Scratch : triangles et carrés", ["angles", "scratch"]),

    (14, "card-ex1", "Q1 · Médiane de températures", ["stats"]),
    (14, "card-ex2", "Q2 · Image d'un motif par une translation", ["transfo"]),
    (14, "card-ex3", "Q3 · Probabilité de piocher une boule rouge", ["probas"]),
    (14, "card-ex4", "Q4 · Cosinus dans un triangle rectangle", ["trigo"]),
    (14, "card-ex5", "Q5 · Notation scientifique de 311 200 000", ["nombres"]),
    (14, "card-ex6", "Q6 · Distance à 40 km/h en 2 h 30", ["prop", "grandeurs"]),
    (14, "card-ex7", "Q7 · Factoriser 5x + 5", ["litteral"]),
    (14, "card-ex8", "Q8 · Calcul d'une baisse de 10 %", ["prop"]),
    (14, "card-ex9", "Q9 · Hauteur d'eau : lecture graphique", ["fonctions"]),
    (14, "card-ex10", "Ex. 1 · Construction, Pythagore, Thalès et périmètres", ["pythagore", "thales", "grandeurs"]),
    (14, "card-ex11", "Ex. 2 · Volume d'un bonbon, conversions, prix", ["grandeurs", "prop"]),
    (14, "card-ex12", "Ex. 3 · Programmes de calcul, Scratch, équation", ["programme", "scratch", "litteral"]),

    (15, "card-ex1", "Q1 · Écrire 0,75 en fraction", ["nombres"]),
    (15, "card-ex2", "Q2 · Calculer −4,7 + 3,5", ["nombres"]),
    (15, "card-ex3", "Q3 · Tableau de proportionnalité", ["prop"]),
    (15, "card-ex4", "Q4 · Probabilité d'une boule bleue", ["probas"]),
    (15, "card-ex5", "Q5 · Résoudre 10x + 16 = −64", ["litteral"]),
    (15, "card-ex6", "Q6 · Notation scientifique de 0,004 58", ["nombres"]),
    (15, "card-ex7", "Q7 · Diagramme circulaire", ["stats"]),
    (15, "card-ex8", "Q8 · Périmètre d'un rectangle", ["grandeurs"]),
    (15, "card-ex9", "Q9 · Cosinus dans un triangle rectangle", ["trigo"]),
    (15, "card-ex10", "Ex. 1 · Médailles paralympiques : pourcentages, médiane", ["stats", "prop"]),
    (15, "card-ex11", "Ex. 2 · Réciproque de Pythagore, Thalès, angles, triangles semblables", ["pythagore", "thales", "angles", "grandeurs"]),
    (15, "card-ex12", "Ex. 3 · Volume d'une boule : lecture graphique, masse volumique", ["fonctions", "grandeurs", "prop"]),
    (15, "card-ex13", "Ex. 4 · Sachets de bonbons : décomposition en facteurs premiers", ["arith"]),

    (16, "card-ex1", "Q1 · Additionner deux fractions", ["nombres"]),
    (16, "card-ex2", "Q2 · Réduction de 10 %", ["prop"]),
    (16, "card-ex3", "Q3 · Nature d'un quadrilatère (diagonales)", ["angles"]),
    (16, "card-ex4", "Q4 · Résoudre 5x − 15 = 20", ["litteral"]),
    (16, "card-ex5", "Q5 · Coordonnées dans un repère", ["fonctions"]),
    (16, "card-ex6", "Q6 · Médiane d'une série", ["stats"]),
    (16, "card-ex7", "Q7 · Cosinus : calculer AB", ["trigo"]),
    (16, "card-ex8", "Q8 · Un diviseur de 387", ["arith"]),
    (16, "card-ex9", "Ex. 1 · Réciproque de Pythagore, aire, Thalès, angles", ["pythagore", "thales", "angles", "grandeurs"]),
    (16, "card-ex10", "Ex. 2 · Fonctions, tableur, lecture graphique, équation", ["fonctions", "tableur", "litteral"]),
    (16, "card-ex11", "Ex. 3 · Intelligence artificielle : pourcentages, probabilité, puissances de 10", ["prop", "probas", "nombres"]),
    (16, "card-ex12", "Ex. 4 · Scratch : carrés et triangles équilatéraux", ["scratch"]),
]


def verifier():
    for n, carte, _, themes in EXOS:
        assert n in SUJETS, f"sujet inconnu : {n}"
        for t in themes:
            assert t in THEMES, f"thème inconnu : {t}"
        page = (ROOT / f"3eme_ch20_exercice{n}.html").read_text(encoding="utf-8")
        assert re.search(r'id="%s"' % re.escape(carte), page), f"{carte} introuvable dans le sujet {n}"


def generer():
    e = html.escape
    puces, sections = [], []
    for cle, (emoji, nom) in THEMES.items():
        liste = [x for x in EXOS if cle in x[3]]
        if not liste:
            continue
        puces.append(f'<button type="button" class="puce" data-theme="{cle}" aria-pressed="false">'
                     f'<span aria-hidden="true">{emoji}</span> {e(nom)} <span class="nb">{len(liste)}</span></button>')
        items = []
        for n, carte, libelle, themes in liste:
            autres = "".join(f'<span class="tag">{e(THEMES[t][1])}</span>' for t in themes if t != cle)
            items.append(f'<li><a href="3eme_ch20_exercice{n}.html#{carte}">'
                         f'<span class="sujet">{e(SUJETS[n])}</span>'
                         f'<span class="lib">{e(libelle)}</span>'
                         f'{"<span class=tags>" + autres + "</span>" if autres else ""}</a></li>')
        sections.append(f'<section class="theme" id="theme-{cle}" data-theme="{cle}">\n'
                        f'<h2><span aria-hidden="true">{emoji}</span> {e(nom)} <span class="nb">{len(liste)} exercice{"s" if len(liste) > 1 else ""}</span></h2>\n'
                        f'<ul>\n' + "\n".join(items) + '\n</ul>\n</section>')
    modele = (ROOT / "scripts" / "brevet_index_template.html").read_text(encoding="utf-8")
    page = (modele.replace("<!--PUCES-->", "\n".join(puces))
                  .replace("<!--SECTIONS-->", "\n\n".join(sections))
                  .replace("<!--NB_EXOS-->", str(len(EXOS)))
                  .replace("<!--NB_SUJETS-->", str(len(SUJETS))))
    SORTIE.write_text(page, encoding="utf-8")
    print(f"{SORTIE.name} : {len(EXOS)} exercices, {len(puces)} thèmes")


if __name__ == "__main__":
    verifier()
    generer()
