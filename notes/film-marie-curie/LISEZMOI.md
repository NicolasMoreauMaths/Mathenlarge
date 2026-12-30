# Film « Marie Curie » (1 min 14)

Scripts qui fabriquent le film, à garder pour refaire ou prolonger la série. La vidéo n'est pas dans le dépôt (trop lourde).

- `dl.py` télécharge les modèles et textures Poly Haven (CC0).
- `decor.py`, `plans.py` : le hangar, les lumières et les sept plans (Blender en module Python, `bpy` 5.3.1).
- `calcul.py 1280 24 img` : calcule les 280 images clés (environ 3 h sur 4 cœurs) ; relancé, il reprend où il en était.
- `montage.py 1 2 3 4 5 6 7`, `son.py`, `fin.py sortie.mp4` : images intermédiaires, textes (`titres.py`), son, assemblage.

Les chemins des scripts pointent vers un dossier temporaire : à adapter. Portrait : `Marie_Curie_c1920.jpg` (photo d’Henri Manuel, 1874–1947, vers 1920 ; domaine public : https://commons.wikimedia.org/wiki/File:Marie_Curie_c1920.jpg). Musique : « Another August », The Cynic Project (CC0). Polices : Cormorant Garamond, Jost.

## Sources des textes
- Pechblende plus active que l'uranium, polonium et radium (1898), mot « radioactivité » : https://www.aps.org/apsnews/2004/12/curies-1898-discover-radium
- Propriété de l'atome, tonnes de minerai, un dixième de gramme (1902) : https://history.aip.org/exhibits/curie/resbr2.htm
- Première femme prix Nobel, seule personne récompensée dans deux sciences : https://www.nobelprize.org/womenwhochangedscience/stories/marie-curie
