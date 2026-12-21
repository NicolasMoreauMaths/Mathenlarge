# Avancement lot C6 (vague 3 : coloriages magiques, parcours fléchés, puzzle)

Sources : `_refonte_exerciseurs/C6/`
- `col/engine.html` + `col/build.py` + `col/*.cfg` : moteur commun des coloriages ; `cd C6/col && python3 build.py <nom>`.
  build.py lit le SEO dans `col/orig/<nom>.html` (originaux = version git avant la refonte : `git show <commit_avant>:<nom>.html > col/orig/<nom>.html`).
- `par/base.css`, `par/map.js`, `par/build_par.py`, `par/<nom>.py` : parcours fléchés (le script d'origine est repris et modifié par remplacements ; même dépendance à `col/orig/`). `python3 par/build_par.py <nom>`.
- Tests Playwright : `testcol.js <noms>`, `testpar13.js`, `testpar6.js 3eme_ch6_exerciseur7`, `testpar15.js` (lancer avec `NODE_PATH=$(npm root -g)`).

| Fichier | Statut | Hésitations |
|---|---|---|
| 6eme_ch2_exerciseur2 (pizza, aquarelle) | FINI et testé | — |
| 6eme_ch6_exerciseur2 (maison, vitrail, palette 1–8) | FINI et testé | décomposition écrite « (6 × 0,1) » comme la leçon (l'original écrivait × 1/10) ; la zone 5 donnait le résultat dans l'original (conservé) |
| 4eme_ch4_exerciseur7 (fusée, affiche) | FINI et testé | — |
| 4eme_ch13_exerciseur2 (maison, kraft) | FINI et testé | — |
| 3eme_ch6_exerciseur6 (papillon, naturaliste) | FINI et testé | ellipses du corps passées en dernier dans le SVG (sinon cachées) |
| 3eme_ch11_exerciseur3 (fleur, faïence) | FINI et testé | — |
| 3eme_ch17_exerciseur3 (château, enluminure) | FINI et testé | — |
| 2nde_ch4_exerciseur3 (fleur, papier découpé) | FINI et testé | même dessin que 3eme_ch11_ex3, habillage différent |
| 4eme_ch13_exerciseur3 (parcours, descente en canoë) | FINI et testé | — |
| 3eme_ch6_exerciseur7 (parcours, carte au trésor) | FINI et testé | KaTeX supprimé (rendu HTML) ; ajout d'un mini-clavier x² x + − |
| 3eme_ch15_exerciseur2 (parcours, montgolfière) | FINI et testé | urne : « RV » accepté en plus de « (R;V) » |
| 3eme_ch10_exerciseur2 (puzzle trigo, atelier du puzzle en bois) | FINI et testé | QCM inchangé (mêmes propositions, essais illimités) ; la bonne réponse n’est plus montrée dès la 1re erreur : diagnostic d’abord, correction complète (méthode de la leçon) à la 2e erreur. Sources : C6/puz (tpl.html, main.js, build.py) |

Bugs corrigés dans les parcours : 1re remédiation sautée (seule la 2e était proposée), « du 1er coup » qui comptait les étapes réussies après remédiation, Entrée sur l'écran d'accueil (erreur JS), 4e ch13 : « -50 » accepté pour « -5 », 3e ch15 : QCM qui montrait la bonne réponse dès le 1er essai raté, QCM sans choix compté comme essai, options en double.
