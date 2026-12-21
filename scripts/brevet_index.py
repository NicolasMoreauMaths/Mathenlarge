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
