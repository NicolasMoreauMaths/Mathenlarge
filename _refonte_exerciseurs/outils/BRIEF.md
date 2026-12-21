# Brief commun — refonte des exerciseurs Mathenlarge

Site statique de maths (repo /home/user/Mathenlarge), élèves de la 6e à la 1re, tout en français. Le professeur (Nicolas) trouve les anciens exerciseurs moches, tous semblables (même menu en grille de cartes avec emoji, même bandeau dégradé bleu-violet, fond quadrillé gris), pas assez thématiques et pédagogiquement trop limités (« on ne manipule pas assez »). Il veut un effet « waouh » pour les élèves, ludique ET pédagogique.

## Consigne du professeur, à respecter en priorité
> « Fais vraiment attention à ne pas dénaturer l'objectif de chaque exerciseur. Reste sur quelque chose de plutôt simple : l'objectif, c'est que les élèves comprennent une notion correctement. Va pas trop loin, l'idée c'est pas que l'élève passe 3 heures sur un exerciseur. »

Concrètement :
- **Garde l'objectif et les compétences de l'ancien fichier** (lis-le EN ENTIER d'abord). Tu peux réorganiser, clarifier, corriger, rendre manipulable ; tu n'ajoutes pas de nouvelles notions hors du chapitre. En cas de doute sur le contenu du chapitre, lis la leçon voisine (même préfixe `niveau_chN_lecon*.html`).
- **RÈGLE N°1 — NE JAMAIS CHANGER LES MÉTHODES PÉDAGOGIQUES DU PROFESSEUR.** Avant d'écrire une ligne, lis la leçon (`niveau_chN_lecon*.html`) et les fiches d'exercices (`niveau_chN_exercice*.html`) du chapitre, repérées via data.js, et note précisément ses méthodes : technique de calcul, ordre des étapes, disposition (tableaux, potences, schémas), rédaction type, vocabulaire, notations. L'exerciseur doit appliquer EXACTEMENT ces méthodes, même si une autre te semble plus simple ou plus « ludique ». Si l'ancien exerciseur contredit la leçon, suis la leçon et signale-le. Dans ton compte rendu, liste pour chaque fichier « Méthodes du prof appliquées : … (source : fichier) ».
- **Erreurs** : toute erreur mathématique ou de correction trouvée dans l'ancien exerciseur doit être corrigée dans le nouveau. Si tu en trouves une dans une leçon ou une fiche du prof, NE la modifie pas toi-même (d'autres agents travaillent en parallèle) : signale-la précisément (fichier, ligne, erreur, correction proposée) dans ton compte rendu ; elle sera corrigée ensuite.
- **Garde les MÉTHODES du professeur** telles que l'ancien fichier (ou la leçon) les présente : même technique de calcul, même disposition, même vocabulaire (ex. décomposition en facteurs premiers = tableau des divisions successives avec trait vertical, pas un arbre). Tu changes l'habillage, pas la méthode.
- **Garde la règle de notation de l'ancien fichier** (ex. une question est réussie si le résultat / l'égalité finale est juste ; les erreurs intermédiaires sont signalées et corrigées mais ne font pas perdre le point). Ne la rends ni plus sévère ni plus souple : même nombre d'essais, même condition pour gagner le point (consigne du prof : « tu laisses ce qui a été mis de base »). Seule exception : un bug évident de l'ancien (point donné à une réponse fausse) est corrigé et signalé. Toute fonction ajoutée qui n'existait pas (bouton « voir la correction », indice…) doit être signalée dans le compte rendu.
- Priorités opératoires : on effectue toujours les parenthèses en premier, avec la même logique partout.
- Simplification de fractions / facteurs communs : on les **entoure** (en rouge), on ne les barre jamais.
- Sommes de nombres relatifs (et réductions de termes) : méthode du professeur = **regrouper les positifs ensemble et les négatifs ensemble**, puis conclure. Ne pas enseigner le calcul « de gauche à droite » pour ces sommes.
- **Peu de modes** : en général 2 à 5 (le nombre de l'ancien fichier, ou moins s'il était confus), une série courte (≈ 8 à 10 questions), un mode « mélange » si l'ancien en avait un. Une séance tient en 10-15 minutes.
- Exemples des pilotes déjà faits : `6eme_ch2_exerciseur1.html` (Pâtisserie des fractions) = **le bon dosage, le modèle à suivre**. `5eme_ch15_exerciseur1.html` (Atelier des mesures) = OK, fidèle à l'idée de base. `3eme_ch5_exerciseur1.html` (Chantier de Pythagore, 9 modes, immeuble) = **trop loin, trop chargé : ne pas reproduire ce niveau de complexité.**
- Référence technique : `5eme_ch9_exerciseur1.html` (tapis de jetons des relatifs). Lis-la pour les conventions, ne copie pas son look.

## Ce qui fait l'effet « waouh » (sans alourdir)
- **Un univers propre** à l'exerciseur (celui qui t'est attribué dans ta mission) : palette, polices Google Fonts, décor, vocabulaire des boutons/feedback (« commande », « fiche », « mission »…). Le menu d'accueil doit lui aussi être dans l'univers et **ne pas être une grille de cartes identiques**. Il doit rester simple et lisible.
- **Interdit de réutiliser** les univers/looks déjà pris : papier quadrillé « plan d'architecte / blueprint », pâtisserie, tapis de jeu vert à jetons, ni le vieux style dégradé bleu-violet + fond quadrillé gris. Les autres exerciseurs de ton lot ont des univers différents : ne les fais pas se ressembler entre eux.
- **Manipulation** quand elle aide à comprendre : glisser-déposer, cliquer sur une figure SVG, découper, colorier, curseurs… (Pointer Events : souris ET doigt). Ne force pas la manipulation là où taper une réponse est naturel (calcul).
- Feedback soigné : en cas d'erreur, explication ciblée de l'erreur probable + correction rédigée courte ; petit « rappel de cours » accessible ; bilan final (score, étoiles, liste des erreurs). Micro-animations sobres, `prefers-reduced-motion` respecté.

## Conventions techniques obligatoires
- Un seul fichier HTML autonome, **sans framework ni CDN JS** (pas de KaTeX/MathJax/React/three.js : écris les fractions et formules en HTML/CSS/SVG). Seules les Google Fonts sont autorisées. Exception : si l'ancien fichier dépend vraiment d'une bibliothèque impossible à remplacer simplement (ex. moteur Python Skulpt/Pyodide, moteur d'échecs), garde-la et signale-le.
- Garde **VERBATIM** la balise `<title>` et le bloc `<!-- seo-auto:start --> … <!-- seo-auto:end -->` du fichier d'origine.
- Script de thème en tête de `<head>` (clé localStorage `mathenlarge-theme`, valeurs 'light'/'dark', comme la référence), bouton de bascule clair/sombre, mode sombre complet et lisible.
- Pilule « 🏠 Menu » vers `index.html` en haut à gauche (une seule ; pas de deuxième bouton Menu redondant).
- Responsive (390 px de large minimum, pas de débordement horizontal), tactile OK, contrastes lisibles.
- Écriture décimale française (virgule), accepter « 0,5 » et « 0.5 » ; éviter les erreurs de flottants (travailler en entiers/fractions exactes).
- Questions générées aléatoirement mais **mathématiquement vérifiées** ; niveau conforme au programme français de la classe.
- Pas de `console.error`, pas d'erreur JS.
- Si tu stockes des records : clé localStorage préfixée `mel-ex-<nomdufichier>`.
- **Ne touche QUE les fichiers de ta mission.** Ne modifie pas data.js, sw.js, index.html, ni les copies/doublons (ils seront recopiés ensuite). Pas de commit git.

## Vérification obligatoire (Playwright)
`require('playwright')` fonctionne, `chromium.launch()` sans option, ne rien installer. Les CDN externes sont bloqués dans ce bac à sable (normal, c'est une raison de plus pour ne pas en dépendre).
- Charge chaque page en `file://`, parcours CHAQUE mode avec réponses justes et fausses, vérifie l'absence d'erreur JS (`page.on('pageerror')`, `console` type error hors échecs de chargement de polices), que les corrections et scores sont justes.
- Captures 1200×850 et 390×844, clair et sombre, dans `/tmp/claude-0/s/097664853170/scratchpad/shots/<nomfichier>_*.png`. **Regarde-les** et corrige ce qui est laid, coupé, illisible ou qui déborde.
- Écris tes scripts de test dans `/tmp/claude-0/s/097664853170/scratchpad/tests/`.

## Compte rendu (en français, court)
Pour chaque fichier : univers choisi, modes (et correspondance avec l'ancien), ce que l'élève manipule, vérifications faites, 2 chemins de captures représentatives (accueil + une question), doutes éventuels (contenu de l'ancien fichier faux, notion ambiguë, etc.).
