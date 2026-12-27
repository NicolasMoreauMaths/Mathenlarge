# L'Écho du collège

Thème des trois feuilles « Statistiques » (3ème) : `3eme_ch16_exercice1.html` à `3eme_ch16_exercice3.html`.

## L'idée

- Chaque exercice est un article de journal. Quand toutes ses questions sont réussies, son **titre** paraît : une phrase qui interprète le résultat (« 45 % des élèves arrivent en bus »). C'est ce que le chapitre demande : faire parler les données.
- Les titres se réunissent en bas de page, dans la une, que l'élève peut imprimer. Tant qu'un exercice n'est pas réussi, rien n'y donne la réponse.
- Dans une liste de nombres, l'élève touche un nombre pour le barrer (compter les effectifs, ranger une série). Rien n'est vérifié.
- Une seule photo par exercice, à côté de l'énoncé (au-dessus sur téléphone), sans animation. « Masquer les visuels » enlève les photos, les titres et la une.

## Changer un exercice

Dans la page, sur `<section class="ex">` :

- `data-une` : le titre qui paraît ; `data-chapo` : la phrase en dessous, à la une. **À corriger si les nombres de l'exercice changent.**
- Une liste à barrer : `<div class="releve"><span class="val">12</span>…</div>` dans l'énoncé.
- Les questions sont réparties dans deux `.col`, lues de haut en bas, puis de gauche à droite.
- `Fiche({ lead:'ex5' })` : l'exercice qui a la grande photo à la une.

## Refaire les photos

Dans `atelier/` (adapter le chemin du début) : `dl.py` télécharge les objets, `photo.py <scène> 900 600 40` calcule une photo, `trame.py` lui donne la trame du journal.
Objets et bois : Poly Haven (CC0) ; le ballon est fait dans `photo.py`. Polices Zilla Slab et Libre Franklin : SIL Open Font License.
