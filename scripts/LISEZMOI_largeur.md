# Pages trop larges sur téléphone

Deux outils :

- **`largeur-mobile.js`** (à la racine) : un garde-fou chargé par toutes les pages.
  - Sur téléphone ou tablette (écran de 820 px de large ou moins), si la page dépasse à droite, il corrige seulement les éléments fautifs :
    - un titre qui ne va pas à la ligne passe à la ligne ;
    - une formule ou un tableau trop long défile dans son cadre ;
    - une image est réduite ;
    - une grille passe sur une colonne ;
    - un mot trop long est coupé.
  - Il revérifie après un clic, un changement d'orientation ou un changement dans la page.
  - Il ne fait rien sur ordinateur, ni quand la page tient dans l'écran.
  - Une page peut le désactiver avec `<html data-largeur="libre">`.
  - Dans la console du navigateur, `__melLargeur.coupables()` liste ce qui dépasse.
- **`scripts/ajouter_largeur_mobile.py`** : ajoute la balise `<script src="largeur-mobile.js" defer>` aux pages qui ne l'ont pas encore. Relance-le après avoir créé de nouvelles pages : il ne modifie pas deux fois la même page.
- **`scripts/audit_debordement.js`** : ouvre chaque page à 320, 360, 390 et 412 px de large, d'abord corrections fermées, puis ouvertes. Il écrit la liste de ce qui dépasse encore dans `scripts/audit_debordement.txt`.

  ```bash
  npm install playwright && npx playwright install chromium
  node scripts/audit_debordement.js                 # tout le site (environ 25 min)
  node scripts/audit_debordement.js '3eme_ch5*.html'  # quelques pages
  node scripts/audit_debordement.js --sans-polices  # avec la police de secours (hors connexion)
  ```

## État au 21/12/2026

- Avant : 161 pages sur 941 dépassaient au moins à une largeur.
- Après : il en reste 4, toutes laissées volontairement : les outils prof `dm-prof`, `dm1-prof`, `dm3-prof` et `3emedm1-prof-2026` (ancienne page de correction du DM n°1, gardée en archive). Leur zone d'annotation a une taille fixe : la réduire fausserait les annotations. (Depuis, `dm-prof`, `dm1-prof` et `dm3-prof` ont été supprimés : il ne reste que `3emedm1-prof`.)
- Audit complet refait le 21/12/2026, avec et sans les polices Google Fonts : seules ces pages dépassent encore (plus `bureau.html`, corrigé depuis : voir ci-dessous).
- `bureau.html` (mode Bureau) a ensuite été adapté au téléphone : sous 768 px, une seule barre en haut et deux onglets « Leçon » / « Exercice ». Il ne déborde plus, même à 320 px.

## Autres corrections faites au passage

- `calculatrice.js` : son style ne s'applique plus qu'à la calculatrice elle-même. Avant, il s'appliquait aussi à la classe `.calc-expr` des énoncés, ce qui les mettait sur une seule ligne, coupés par « … », dans `4eme_ch4_exercice1` à `4`.
- QCM de `1ere_ch8_exerciseur1`, `1ere_ch8_exerciseur3`, `2nde_ch15_exerciseur2` et `2nde_ch15_lecon1` : le texte de chaque réponse est enveloppé dans un `<span>`. Sinon, la mise en page flex découpait la phrase en colonnes dès qu'elle contenait du `<code>` ou du gras.

## Formules et polices hors connexion (21/12/2026)

- **KaTeX** (566 pages) est hébergé dans `katex/`. Ses 20 polices sont mises en cache dès l'installation du site.
- **MathJax** 3.2.2 (19 pages) est maintenant hébergé dans `mathjax/` (licence Apache 2.0) au lieu de cdnjs ou jsdelivr. On n'y garde que les 4 variantes du script utilisées, les polices et les extensions TeX.
  - Les 23 polices des formules sont mises en cache dès l'installation.
  - Les scripts sont mis en cache à la première visite de la page.
  - Avant : une page MathJax ouverte hors connexion affichait du LaTeX brut.
- **Google Fonts** (polices du texte) : `sw.js` les garde dans un cache à part, `mathenlarge-polices`, qui n'est pas vidé quand la version du site change. Hors connexion, le texte garde sa police.
- Reste vrai comme avant : une page n'est disponible hors connexion que si elle a été ouverte une fois en ligne, ou si elle figure dans `URLS_TO_CACHE`.

## Cache plus léger sur téléphone (21/12/2026, v249)

- Avant : à chaque nouvelle version, `sw.js` retéléchargeait les 526 fichiers de `URLS_TO_CACHE` (environ 35 Mo), ce qui coûtait cher en données mobiles.
- Maintenant :
  - `URLS_TO_CACHE` ne contient plus que l'essentiel : l'accueil, `retravailler.html`, `margot.webp` et les scripts et feuilles de style communs. Il n'est plus nécessaire d'y ajouter les nouvelles pages.
  - Les polices des formules (`POLICES_FORMULES`) vont dans `mathenlarge-polices` et ne sont téléchargées que si elles manquent.
  - Les pages, scripts et images déjà ouverts vont dans `mathenlarge-pages`, qui n'est pas vidé quand la version change. Hors connexion, on retrouve donc tout ce qu'on a déjà ouvert, même après une mise à jour.
  - Les images sont servies depuis le cache, puis mises à jour discrètement en arrière-plan.
- L'accueil ne se recharge plus tout seul quand une nouvelle version s'installe, pour ne pas effacer une question à Margot en cours d'écriture.
