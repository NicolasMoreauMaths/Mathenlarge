# Finitions de « Terres d'Aube : Le Dernier Matin » (jeu de maths, 5e) : erreurs classiques et cohérence des scènes

Tu travailles sur un jeu narratif de maths pour des élèves de 5e (12 ans), écrit pour Nicolas, professeur de maths. Le jeu est fini (8 chapitres, 4 voyages) ; il sera joué UNE fois par Nicolas pour un bilan complet : il demande zéro erreur. Tu fais une passe de finition sur une partie du jeu (ta partie est donnée dans ta consigne).

## Les deux demandes de Nicolas (mot pour mot)

1. « quand on fait une erreur, ce serait bien que si l'erreur est classique, le robot explique pourquoi c'est une erreur. »
   Donc : dans chaque épreuve de ta partie, quand la réponse de l'élève correspond à une erreur TYPIQUE de la notion, le jeu doit la reconnaître et dire en une ou deux phrases POURQUOI c'est une erreur, SANS donner la réponse. Une réponse fausse quelconque garde le retour général.
2. « Attention à ce genre de détails de compréhension » (un personnage tourné vers la gauche alors qu'on attendait un nombre positif) et « Un personnage qui doit faire un carré alors qu'il est à même le sol, c'est pas très cohérent. »
   Donc : pour chaque épreuve, regarde une capture d'écran et demande-toi ce que l'image fait croire (sens du regard, sens de lecture, position de départ, point de vue, geste plausible dans ce décor). Corrige ce qui est simple (un texte, un sens, une position) ; signale le reste dans ton rapport sans le refaire.

Exemples d'erreurs classiques par notion (à adapter à ce que l'épreuve demande vraiment) : priorités (calcul de gauche à droite) ; fractions (ajouter numérateurs ET dénominateurs, comparer seulement les dénominateurs) ; relatifs (signe oublié, −16 cru plus grand que −15, soustraire sans ajouter l'opposé, distance prise pour une position) ; multiples et diviseurs (confondre les deux, prendre le produit au lieu du plus petit multiple commun) ; nombres premiers (1, 9, 15, 21, 27, 51 pris pour premiers) ; symétrie axiale (glisser la figure au lieu de la retourner, même côté du miroir) ; repérage (abscisse et ordonnée inversées) ; proportionnalité (ajouter au lieu de multiplier) ; pourcentages (prendre p au lieu de p % de t) ; durées (compter en base 100 : 1 h 75) ; angles (somme ≠ 180°, angle aigu/obtus lu sur la mauvaise graduation) ; inégalité triangulaire ; aires (base × côté au lieu de base × hauteur, oubli du « divisé par 2 » du triangle, périmètre à la place de l'aire) ; cercle (rayon pris pour le diamètre) ; division euclidienne (reste plus grand que le diviseur, quotient arrondi dans le mauvais sens pour la situation) ; critères de divisibilité (critère de 3 appliqué au dernier chiffre) ; conversions (multiplier au lieu de diviser, 10 au lieu de 100) ; moyenne (prendre le milieu, la plus grande valeur, oublier de diviser) ; expressions littérales (3n + 1 lu « 3 + n + 1 », 3 × n + 1 calculé 3 × (n + 1)) ; distributivité (ne multiplier que le premier terme) ; échelle (sens de la conversion) ; probabilités (cas favorables comptés sur un mauvais total) ; volumes ; médiatrice/cercle circonscrit ; parallélogramme (côtés consécutifs pris pour opposés, diagonales crues égales).

## Ce qu'on attend exactement

Pour CHAQUE épreuve de ta partie :
1. Lis le module JS et ses données ; trouve le chemin « réponse fausse ». Note ce qui est déjà reconnu.
2. Trouve la ou les erreurs classiques de cette épreuve (1 à 3, pas plus ; seulement celles qu'on peut reconnaître sans ambiguïté à partir de la réponse donnée). Si l'épreuve les explique déjà, ne change rien.
3. Sinon ajoute : la détection dans le module, et la phrase dans les données. La phrase : tutoiement, 1 ou 2 phrases courtes, dite dans le ton de l'épreuve (souvent un personnage ou le narrateur), explique pourquoi c'est une erreur, ne donne ni la réponse ni le calcul complet. Si l'épreuve retire des nombres nouveaux après une erreur, garde ce comportement.
4. Assure-toi que, pour chaque tirage, la réponse « erreur classique » est différente de la bonne réponse (sinon on dirait « erreur » à une réponse juste) : ajoute ce contrôle au vérificateur du chapitre quand c'est possible.
5. Regarde une capture de l'épreuve (cohérence de la scène, demande n° 2).

Ne touche pas à ce qui marche : pas de refonte, pas de changement de règle du jeu, pas de nouveau décor. Ne supprime aucun test, aucune vérification.

## Règles de Nicolas à respecter

- Français, tutoiement de l'élève, pas d'emoji. Expliquer chaque mot de spécialité.
- Ne jamais donner la réponse ; simplifier sans faire à la place de l'élève.
- Les données de l'énigme restent visibles pendant toute la réponse.
- Proportionnalité : tableau ou linéarité, JAMAIS la formule d = v × t.
- Niveau : attendus de fin de 5e (fichier `rendu/attendus5.txt`).
- Aucun dessin « en code brut » (pas de formes dessinées au canvas ou en CSS pour remplacer une image) ; pas de jaune dans le monde de Naël (le futur).
- Élèves souvent sur téléphone (paysage, 667×375) : un texte ajouté doit rester court et tenir à l'écran.
- Classes CSS nouvelles : suffixe du chapitre (ex. `.truc4`).

## L'atelier (lis bien, c'est différent d'un dépôt classique)

- Dossier de travail : `S=/atelier`. Chaque commande Bash doit commencer par `cd /atelier` (le shell revient ailleurs entre deux commandes). N'utilise jamais `/tmp` directement, ne touche pas à `/home/user/Mathenlarge` (le dépôt : je m'en occupe), ne fais aucun `git`.
- Le jeu : `$S/essai5/` (`moteur/*.js`, `contenu/*.json`, `style.css`). Mode d'emploi : `/home/user/Mathenlarge/terres-d-aube-5e/LISEZ-MOI.md` (lecture seule ; `/atelier` y désigne `$S`, `outils/` y désigne `$S/cinq/`).
- IMPORTANT : `essai5/contenu/chapitreN.json` (et `voyage3.json`, `voyage5.json`, `toits5.json`, `cimes4.json`) sont FABRIQUÉS par `cinq/textes_chN.py` (`textes_voyage3.py`, `textes_voyage5.py`, `textes_toits.py`, `textes_cimes.py`). Modifie le script Python, puis relance-le (`python3 cinq/textes_chN.py`). Ne modifie jamais le JSON à la main. Attention : un guillemet droit `"` dans une réplique du script casse la syntaxe : utilise « » ou l'apostrophe.
- Le style : `cinq/style_chN.css` (et autres), recollés dans `essai5/style.css` par `bash cinq/style_voyage.sh`. Ne modifie pas `essai5/style.css` à la main.
- Vérificateurs de calculs : `python3 cinq/verifier_chN.py` (ch. 1 : `verifier.py` ; voyages : `verifier_voyage3.py`, `verifier_voyage5.py`, `verifier_toits.py`, `verifier_cimes.py`). Ils doivent afficher 0 erreur après ton passage.
- Après chaque modification d'un module : `node --check essai5/moteur/<module>.js` (ne voit pas les erreurs d'import : il faut aussi jouer l'épreuve).
- Robots (Playwright, déjà installé, ne rien installer) : `cd $S/cinq && V=<ton_dossier> COUPE=100 timeout 110 node t5.mjs <pc|tel> <nom>` lance `cinq/e5_<nom>.mjs` contre le serveur d'essai `http://localhost:8765` (déjà lancé : ne le lance pas, ne l'arrête pas) et range les captures dans `$S/rendu/<ton_dossier>/`. Chaque chapitre a ses robots (`e5_ch3`, `e5_ep3`, `e5_ch4`, `e5_ep4`, `e5_ch5`, `e5_ep5`, `e5_ch6`, `e5_ch7`, `e5_vue7`, `e5_fil`, `e5_tirages`, `e5_tir2`, `e5_vy`, `e5_roues`, `e5_train`, `e5_gare`, `e5_toits`, `e5_cimes`, `e5_cimes_ep`…) : lis celui qui t'intéresse avant de t'en servir (variables d'environnement `ETAPE`, `JUSQU`, `SAUTER`, `RATER`, `LISTE`…). Dans une épreuve, `window.jeu.epreuve()` rend souvent `{genre, donner(juste)}` : c'est ainsi que les robots répondent faux puis juste. Tu peux écrire tes propres petits robots `cinq/e5_<nom>.mjs` (forme : `export default async({p,photo,dodo,err})=>{…}`).
- Un robot doit tourner au premier plan (un programme lancé avec `&` est tué à la fin de la commande). Commandes courtes : moins de 2 minutes chacune ; découpe (par étape) si c'est plus long. La machine a 4 cœurs et d'autres agents travaillent en même temps : un seul robot à la fois.
- Regarde les captures avec l'outil Read (images JPG). Pour en voir plusieurs d'un coup : `cd $S/cinq && ../b3d/bin/python -W ignore planche.py ../rendu/<sortie>.jpg 3 <fichiers…>`.
- Sorties courtes : n'affiche jamais un JSON entier ni `images.js` ; pas de `ls` d'un gros dossier sans filtre ; coupe les lignes (`| cut -c1-300`). Un `rm` avec joker est refusé : n'essaie pas de contourner, écris dans un nouveau dossier.
- Ne modifie QUE les fichiers de ta partie. Modules partagés par plusieurs chapitres (`interface.js`, `jeu.js`, `sons.js`, `ecran.js`, `vie.js`, `voyage.js`, et tout module que ta consigne ne te donne pas) : n'y touche pas ; si une correction y est nécessaire, décris-la dans ton rapport. Ne touche pas à `chapitre8.js`, `symetrie.js`, `textes_ch8.py`, `style_ch8.css`.
- N'arrête que les programmes que tu as lancés toi-même.

## Ton rapport final (c'est tout ce que je lirai : sois précis et bref)

1. Un tableau, une ligne par épreuve de ta partie : épreuve (module) | notion | erreurs classiques déjà expliquées | erreurs classiques ajoutées (avec la phrase exacte) | rien à ajouter (pourquoi).
2. Cohérence des scènes : ce que tu as corrigé, et ce que tu signales sans l'avoir corrigé (avec le nom de la capture).
3. Fichiers modifiés (liste complète).
4. Vérifications faites et leur résultat exact (vérificateurs, `node --check`, robots : commande et dernière ligne) ; ce que tu n'as PAS pu vérifier.
5. Tout ce qui t'a paru faux ou douteux ailleurs (erreur de maths, faute de français, bug), même hors de ta consigne.
