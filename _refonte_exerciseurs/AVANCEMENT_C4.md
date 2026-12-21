# Avancement C4 (pixel arts, vague 3)

Sources : `_refonte_exerciseurs/moteur_pixelart/C4/` (gen_*.py : `python3 gen_xxx.py` réécrit le fichier du site ;
`sh get_orig.sh` recrée orig/ = anciens fichiers ; tests : `node tests/pass.js <fichiers>` depuis la racine du repo).
Moteur commun v1 de C3 recopié à l'identique (engine.css / engine.js) sauf mention.
Calculs d'origine gardés (pas de variation aléatoire, comme C3) ; coloriage à la main ; notation inchangée (cases justes / 25).

| Fichier | Statut | Univers | Hésitations |
|---|---|---|---|
| 6eme_ch4_exerciseur2 | FINI et testé | tricot (pull, mailles en V) | ancien : cliquer le code remplissait la case tout seul → supprimé (coloriage à la main) ; couleur « beige » de la palette d'origine jamais utilisée dans l'image, gardée |
| 5eme_ch9_exerciseur5 | FINI et testé | vitrail (rosace, plomb) | calculs d'origine gardés, dont (+3) + (−13) cinq fois |
| 5eme_ch5_exerciseur5 | FINI et testé | carreaux de ciment | « plus grand diviseur commun » (3 cases) gardé de l'ancien mais absent de la leçon 5eme_ch5 ; divisions très simples (15 ÷ 5…) gardées |
| 5eme_ch4_exerciseur3 | FINI et testé | taches d'encre (pliage), moteur symétrie propre | axe affiché, explication de chaque erreur, niveaux « Feuille n » |
| 5eme_ch10_exerciseur5 | FINI et testé | fresque au pochoir (street art ; l'arcade était déjà prise par C5) | « Les ratios 2:3 et 8:12 sont-ils proportionnels ? » reformulé comme la leçon : « Les nombres 8 et 12 sont-ils dans le ratio 2:3 ? » (correction par tableau + quotients) ; pour ces 4 cases Oui/Non, 3e choix « Impossible à savoir » (l'ancien proposait un ratio sans rapport) ; simplification par divisions successives (méthode 1 de la leçon) |
| 5eme_ch14_exerciseur3 | FINI et testé | art du sable (sablier) | image en 2 couleurs : une 3e couleur « gris » ajoutée à la palette, seulement pour que les 3 motifs proposés soient différents (motif juste / inversé comme l'ancien / gris) ; durées entre deux horaires corrigées par soustraction arrivée − départ (heures avec heures, minutes avec minutes, emprunt 1 h = 60 min), méthode de 5eme_ch14_exercice2 |
| 5eme_ch18_exerciseur2 | FINI et testé | station spatiale (plaques rivetées, hublot) | texte « révèle le panda » supprimé (dessin : personnage d'Among Us, nommé à la fin) ; ERREUR D'ORIGINE corrigée case 2 : urne 3 R / 3 B / 2 V, « ne pas tirer une verte » = 6/8 = 3/4 (l'ancien attendait 7/8) ; réponses en fractions simplifiées comme l'ancien |
| 5eme_ch19_exerciseur2 | FINI et testé | enseigne au néon | ERREURS D'ORIGINE corrigées : cases 16, 21, 25 demandaient la VALEUR de l'effectif total mais attendaient le mot « Eff. total » (et la case 16 le proposait parmi des nombres) → réponses 40, 45, 48 ; le total était écrit dans l'énoncé (« 40 élèves »…), retiré pour qu'il faille additionner ; case 4 « la série ci-dessous » sans série → reformulée ; « Eff. total » écrit « Effectif total » |
| 4eme_ch4_exerciseur6 | FINI et testé | feutrine (pièces cousues) | mauvaises réponses : erreur de signe, facteur oublié, addition au lieu de multiplication, multiplication au lieu de division (les distracteurs « valeur proche » de l'ancien n'étaient pas des erreurs explicables) |
| 4eme_ch9_exerciseur2 | FINI et testé | planche de BD (trame Ben-Day) | image 10×10 en cases 2×2 gardée → MOTEUR ÉTENDU v1.1 (C4/engine_k.js : PIXEL.k = taille de case, identique à v1 pour k = 3) ; indices « (pair) / (impair) » de l'ancien gardés sous la question |
