# Ajouter un sujet de brevet

> **Sujet au format 2027** (Partie 1 Automatismes + Partie 2 Problèmes) :
> voir la section « Format 2027 » en bas de cette page. Les méthodes de
> rédaction à respecter dans toutes les corrections sont dans
> [`METHODES.md`](METHODES.md).

Tout ce qui est commun aux sujets est déjà prêt :

| Fichier | Rôle |
|---|---|
| `scripts/brevet_sujet_template.html` | Modèle d'un sujet, commenté, à copier |
| `brevet/brevet.css` | Style commun (celui du sujet DNB 2025 – Métropole) |
| `brevet/brevet.js` | Chrono, barre de progression, boutons « Voir la correction », bilan final |
| `brevet-mobile.js` | Bouton « 📐 Figure », chrono compact sur téléphone, page jamais plus large que l'écran |
| `brevet/img/` | Les figures des sujets |
| `scripts/brevet_index.py` | Génère la page « Réviser le brevet par thème » (`3eme_ch20_lecon2.html`) |

## Étapes

1. **Copier le modèle** à la racine sous le prochain numéro libre, par exemple
   `scripts/brevet_sujet_template.html` → `3eme_ch20_exercice11.html`.
   Remplacer tout ce qui est écrit EN MAJUSCULES.

2. **Les figures** : enregistrer chaque image dans `brevet/img/`, nommée d'après
   le sujet (`dnb2026-metropole-01.png`, `-02.png`…), et l'insérer ainsi :

   ```html
   <div class="fig-box">
       <img src="brevet/img/dnb2026-metropole-01.png" loading="lazy" decoding="async" alt="Description de la figure">
       <p class="fig-caption">Légende</p>
   </div>
   ```

   Pas d'image en base64. Le texte `alt` décrit la figure sans donner la réponse :
   il est lu aux élèves malvoyants et sert de légende dans la vue plein écran.

3. **Chaque exercice** est une carte `<div class="exercise" id="card-ex1">`.
   Pour une sous-partie (Partie A, Partie B…), utiliser `card-ex2a`, `card-ex2b`…
   - Le bouton `<button class="reveal-btn" data-target="ex1">` ouvre la correction
     `<div class="correction" id="ex1">` (même nom).
   - Les questions de l'énoncé (liste numérotée 1., 2.…) et les titres
     `<h3>Question 1 – …</h3>` de la correction doivent se correspondre :
     `corrections.js` donne alors à chaque question sa propre correction.
   - Pour qu'une sous-partie affiche la figure d'une autre carte dans le bouton
     « 📐 Figure » : `<div class="exercise" id="card-ex2b" data-figures="card-ex2a">`.

4. **Le chrono** : régler sa durée en secondes avec `data-duree` sur
   `<div class="chrono-bar" id="chronoBar" data-duree="7200">` (7200 = 2 h).

5. **Le rendre visible sur le site** :
   - `data.js`, chapitre `"3eme:Brevet"` : ajouter
     `{ n: "DNB 2026 – Métropole", url: "3eme_ch20_exercice11.html", g: "Session 2026" }` dans `exercices`,
     à côté des autres sujets de la même session (le champ `g` affiche l'intertitre « Session 2026 » dans le menu) ;
   - `sw.js` : augmenter `CACHE_NAME` (v252 → v253…) pour que le nouveau menu soit rechargé ; inutile d'y lister la page et ses images, elles sont gardées dès leur première ouverture

6. **L'index par thème** : dans `scripts/brevet_index.py`, ajouter le sujet dans
   `SUJETS` et ses exercices dans `EXOS` (numéro, id de la carte, libellé,
   thèmes), puis lancer :

   ```bash
   python3 scripts/brevet_index.py
   ```

   Le script vérifie que chaque id de carte existe bien dans le sujet.

## Ordre des scripts en bas de page

Garder l'ordre du modèle : `brevet/brevet.js`, `calculatrice.js`, `imprimer.js`,
`brevet-mobile.js`, puis `indices.js` et `corrections.js`.
`brevet-mobile.js` doit passer avant `corrections.js`, qui déplace les morceaux de
correction : les figures de l'énoncé doivent être repérées avant.

## Les 10 sujets existants

Ils gardent leur propre style et leur propre script (écrits avant ce modèle) ;
seuls `brevet-mobile.js` et les images de `brevet/img/` leur sont communs.

## Format 2027 (deux parties, deux chronos)

Les sujets de 2027 (`3eme_ch20_exercice11.html`, `…12.html`) reprennent
exactement la coquille des Sujets Zéro 2026 (`3eme_ch20_exercice1.html`) :
en-tête, « Organisation de l'épreuve », chrono Partie 1 (20 min) et chrono
Partie 2 (1 h 40), une carte par question d'automatisme, bilan final.
Le nombre de corrections est compté tout seul.

1. Écrire le **corps** de la page (de `<!-- ═══ HEADER ═══ -->` jusqu'à la
   dernière carte), en copiant le corps d'un sujet 2027 existant.
   Les cartes s'appellent `card-ex1` … dans l'ordre, la correction `ex1` …
2. Assembler :

   ```bash
   python3 scripts/brevet_sujet_2parties.py corps.html 3eme_ch20_exerciceN.html "DNB 2028 – Métropole" N "Métropole – DNB 2028" "DNB 2028 · Métropole · Mathématiques · Correction interactive"
   ```

   Macros disponibles dans le corps : `<!--ARROW \(-3\) | \(-3\)-->` (flèches
   des équations) et `<!--THALES [Rapport 1/Rapport 2/Rapport 3] AE|AB ; AD|AC ; DE|BC-->`.
3. Puis les étapes 5 et 6 ci-dessus (`data.js`, `sw.js`, `brevet_index.py`).

