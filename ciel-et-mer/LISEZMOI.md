# Entre ciel et mer

Thème de `5eme_ch9_exercice1.html` (additionner des nombres relatifs, 5ème).

Le lien avec la notion : un nombre relatif est une altitude (+ au-dessus de la mer, − en dessous), et additionner, c'est se déplacer.
Pour (−5) + (−9), la cabine part de −5 m, descend de 9 m et arrive à −14 m. **Le résultat trouvé décide où elle s'arrête**, et toute la page suit :
ciel en haut, eau qui monte près de 0, profondeurs et bulles en dessous. Les jalons du haut gardent les résultats.

- `mer.js` : la cabine, la couleur de la page, les phrases. `mer.css` : mise en page, écran et impression.
- Boutons, indices, corrections, mémoire : `../station-polaire/station.js`, partagé avec la 4ème.
- `coupe.webp` : la falaise et la mer. L'échelle est exacte, de +40 m en haut à −26 m en bas.
- Visuels masqués : il ne reste que les exercices.

## Changer une question

Changer aussi `data-pas` sur la question : les altitudes successives, la dernière est le résultat. Pour 2 + (−5) + (−8) + 7 : `data-pas="2 -3 -11 -4"`.
Les décimaux s'écrivent avec un point. Tout doit rester entre −24 et +37. `data-double="1"` : la dernière étape multiplie par 2.

## Refaire les images (dossier `atelier/`, non publié)

`rendu.py` (Blender en module Python) fait la coupe et la cabine, `eau.py` ajoute le ciel, l'eau et les poissons. Puis passage en WebP.

## Sources

Scène modélisée pour Mathenlarge, avec les kits Pirate Kit, Nature Kit, Fish Pack et Background Elements Remastered de Kenney (kenney.nl), licence CC0.
