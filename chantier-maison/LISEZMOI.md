# La maison de Basile

Exerciseur `4eme_ch11_exerciseur3.html` (chapitre « Réciproque et contraposée du théorème de Pythagore », 4ème) :
12 chantiers, 61 questions (dont 9 rédactions que l'élève construit au fur et à mesure, dans l'ordre des leçons : On a, Or, calculs, Donc ; contrôlé par calculs.cjs), sur Pythagore, sa réciproque, sa contraposée, les périmètres, les aires et la proportionnalité.

- `chantiers.js` : les énoncés, les réponses (calculées), les erreurs reconnues, la rédaction du carnet et le lexique.
  `PLANS` contient trois jeux de mesures ; « Nouvelle maison » passe au suivant. La première maison est tirée au hasard.
- `jeu.js` : le déroulé, les schémas et la sauvegarde (clé `chantier-maison`). La page n'utilise donc pas `reprise-serie.js`.
- `maison-00` à `maison-12.webp` : le chantier après chaque étape. `scene-01` à `scene-12.webp` : la vue de près de chaque problème.
- `points.js` : position des lettres A, B, C… dans les vues de près, calculée par l'atelier 3D.
- `atelier/` et `tests/` : non publiés sur le site.

## Rédaction

Le carnet reprend la rédaction des leçons : « On a / Or / Donc » (données, hypoténuse, « On cherche », valeur exacte puis arrondie)
pour Pythagore (`4eme_ch3_lecon1`), « Gauche / Droite » pour la réciproque et la contraposée (`4eme_ch11_lecon1`),
les quatre étapes pour la proportionnalité (`4eme_ch2_lecon1`). La garder en cas de modification.

## Vérifier après une modification

    node chantier-maison/tests/calculs.cjs            # recalcule les trois maisons
    node chantier-maison/tests/jouer.cjs 0 390 780    # joue tout (maison 0, 1 ou 2 ; largeur ; hauteur)

## Refaire les images

    KITS=kits/ python3 chantier-maison/atelier/maison.py sortie 1200 36 m00 m01 … s12
    python3 chantier-maison/atelier/publier.py sortie

## Sources

La maison est faite pour Mathenlarge. Arbres, outils et personnages en 3D : Nature Kit, Survival Kit et Mini Characters de Kenney
(kenney.nl, pris sur opengameart.org), CC0. Portraits de Basile : Open Peeps de Pablo Stanley, CC0. Icônes : Lucide, licence ISC.
