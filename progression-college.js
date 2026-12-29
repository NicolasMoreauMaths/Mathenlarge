/* Progressions de 5e, 4e et 3e, 2026-2027 : recopiées des documents du professeur (séances, chapitres, notions, compétences).
   n : séances ; p : période ; t : titre ; th : N nombres et calculs, L calcul littéral, G géométrie, D données et probabilités, F fonctions ;
   e : évaluation ; site : les chapitres du menu qui correspondent (data.js). */
(function () {
  var K = { rat: 'Calculer avec des nombres rationnels, de manière exacte ou approchée, en combinant le calcul mental, posé et instrumenté.', lit: 'Calculer en utilisant le langage algébrique (lettres, symboles, etc.).', dem: 'Démontrer : utiliser un raisonnement logique et des règles établies pour parvenir à une conclusion.', fig: 'Produire et représenter des figures planes.', rep: 'Produire et utiliser plusieurs représentations des nombres.', pro: 'Reconnaître des situations de proportionnalité et résoudre les problèmes correspondants.', mod: 'Reconnaître un modèle mathématique (proportionnalité, équiprobabilité) et raisonner dans le cadre de ce modèle pour résoudre un problème.', exp: 'Expliquer à l\'oral ou à l\'écrit sa démarche, comprendre celle d\'un autre et argumenter dans l\'échange.', dec: 'Décomposer un problème en sous-problèmes.', tra: 'Traduire en langage mathématique une situation réelle.', cad: 'Choisir et mettre en relation des cadres adaptés pour traiter un problème ou pour étudier un objet mathématique.', sim: 'Comprendre et utiliser une simulation numérique ou géométrique.', sta: 'Représenter des données sous forme d\'une série statistique.', gra: 'Résoudre des problèmes impliquant des grandeurs variées : mobiliser les connaissances nécessaires, analyser et exploiter ses erreurs, mettre à l\'essai plusieurs solutions.', doc: 'Extraire d\'un document les informations utiles, les reformuler, les organiser, les confronter à ses connaissances.', nat: 'Faire le lien entre le langage naturel et le langage algébrique.', sol: 'Utiliser, produire et mettre en relation des représentations de solides et de situations spatiales.', vra: 'Contrôler la vraisemblance de ses résultats.' };
  var C = function (p, n, t, th, no, co, site) { return { p: p, n: n, t: t, th: th, no: no, co: co.split(' ').map(function (k) { return K[k]; }), site: site || [] }; };
  var E = function (p, t, n) { return { p: p, n: n || 1, t: t || 'Évaluation de période', e: 1 }; };
  window.PROGRESSION_COLLEGE = {
    '5eme': [
      C(1, 4, 'Nombres relatifs (partie 1)', 'N', ['Définir les nombres relatifs, l\'opposé et la valeur absolue', 'Nombre positif, strictement positif, négatif, strictement négatif', 'Représenter des grandeurs inférieures à zéro (température, temps, altitude)', 'Se repérer sur une droite graduée et dans le plan', 'Comparer et ranger des décimaux relatifs'], 'doc rep', ['Nombres relatifs', 'Repérage']),
      C(1, 3, 'Symétrie axiale', 'G', ['Définition du symétrique d\'un point (révision de la médiatrice)', 'Propriétés, constructions sur quadrillage et sur feuille blanche'], 'fig dem', ['Symétrie axiale']),
      C(1, 3, 'Fractions (partie 1)', 'N', ['Reconnaître et produire des quotients égaux, simplifier', 'Comparer des fractions'], 'rep', ['Fractions']), E(1),
      C(2, 3, 'Angles et parallélisme', 'G', ['Angles plein, plat, nul, droit, aigus, obtus, adjacents, supplémentaires, opposés par le sommet', 'Angles correspondants et alternes-internes', 'Calculer des angles dans une figure'], 'exp dem', ['Angles']),
      C(2, 5, 'Calcul littéral (partie 1)', 'L', ['Simplifier une écriture, carré et cube', 'Calculer la valeur d\'une expression', 'Tester une égalité', 'Réduire une expression', 'Produire des formules'], 'tra cad lit', ['Calcul littéral']),
      C(2, 2, 'Nombres relatifs (partie 2)', 'N', ['Additionner deux nombres décimaux relatifs', 'Additionner plusieurs nombres décimaux relatifs'], 'rat', ['Nombres relatifs']), E(2),
      C(3, 4, 'Triangles (partie 1)', 'G', ['Somme des angles d\'un triangle, et sa démonstration', 'Construire des triangles à partir de données partielles', 'Médiatrices et cercle circonscrit'], 'fig dem', ['Géométrie d\'un triangle']),
      C(3, 4, 'Proportionnalité (partie 1)', 'D', ['Reconnaître une situation de proportionnalité, la représenter par un tableau ou un graphique', 'Résoudre des problèmes : retour à l\'unité, coefficient, linéarité'], 'mod', ['Proportionnalité']),
      C(3, 2, 'Symétrie centrale', 'G', ['Définir le demi-tour, ou symétrie centrale', 'Connaître ses propriétés'], 'fig dem', ['Symétrie centrale']),
      C(3, 3, 'Nombres relatifs (partie 3)', 'N', ['Soustraire deux nombres décimaux relatifs', 'Parenthèses indispensables, écriture simplifiée d\'une somme', 'Enchaîner additions et soustractions'], 'rat', ['Nombres relatifs']),
      C(4, 4, 'Calcul littéral (partie 2)', 'L', ['Reconnaître une somme ou un produit', 'Développer', 'Factoriser', 'Formuler des conjectures avec un algorithme ou un tableur'], 'lit gra nat', ['Calcul littéral']),
      C(4, 4, 'Proportionnalité (partie 2)', 'D', ['Échelle', 'Vitesse', 'Proportions et pourcentages'], 'mod', ['Pourcentages, durées et échelles']),
      C(4, 3, 'Triangles (partie 2)', 'G', ['Hauteurs d\'un triangle, elles sont concourantes', 'Aire d\'un triangle', 'Médianes : une médiane partage le triangle en deux triangles de même aire'], 'fig dem exp', ['Géométrie d\'un triangle', 'Périmètres, aires et volumes']),
      E(4, 'Semaine des maths, TICE, rattrapages, évaluation', 2),
      C(5, 4, 'Fractions (partie 2)', 'N', ['Additionner et soustraire des fractions de dénominateurs quelconques'], 'rat', ['Fractions']),
      C(5, 3, 'Statistiques', 'D', ['Lire et représenter : tableaux, diagrammes en barres et circulaire, graphiques', 'Effectifs et fréquences', 'Moyenne simple'], 'doc sta', ['Statistiques']),
      C(5, 3, 'Parallélogrammes', 'G', ['Définir et construire un parallélogramme', 'Propriétés des côtés opposés et des diagonales', 'Rectangle, losange, carré', 'Aire d\'un parallélogramme et de figures complexes'], 'fig dem', ['Parallélogramme']), E(5, 'Évaluation de toute l\'année'),
      C(5, 3, 'Probabilités', 'D', ['Expérience aléatoire, issue, évènement certain ou impossible', 'Probabilités dans des cas simples (équiprobabilité)', 'Tableau d\'effectifs et de fréquences'], 'mod gra nat', ['Probabilités']),
      C(5, 3, 'Volumes et solides', 'G', ['Patrons et perspectives : pavé droit, cube, cylindre, prisme droit', 'Volumes du cube, du pavé droit, du prisme droit et du cylindre', 'Conversions (volume et capacité)'], 'sol vra', ['Périmètres, aires et volumes', 'Conversions'])
    ],
    '4eme': [
      C(1, 4, 'Fractions (partie 1)', 'N', ['Simplifier une fraction', 'Mettre des fractions au même dénominateur', 'Comparer des fractions', 'Additionner et soustraire des fractions'], 'rat dec', ['Fractions partie 1']),
      C(1, 4, 'Calcul littéral (partie 1)', 'L', ['Simplifier une expression littérale', 'Réduire une expression littérale', 'Développer une expression littérale', 'Factoriser une expression littérale'], 'lit', ['Rappels calcul littéral']),
      C(1, 2, 'Périmètres, aires et volumes', 'G', ['Revoir les formules d\'aires et de volumes', 'Calculer des périmètres, des aires et des volumes (figures simples et composées)'], 'rat', ['Périmètres, aires et volumes']), E(1),
      C(2, 5, 'Nombres relatifs', 'N', ['Effectuer les quatre opérations sur les nombres relatifs'], 'rat', ['Nombres relatifs']),
      C(2, 5, 'Théorème de Pythagore (partie 1)', 'G', ['Lien entre cercle circonscrit et triangle rectangle', 'Notion de racine carrée', 'Carrés de 0 à 12 (rappels)', 'Utiliser le théorème de Pythagore'], 'dem rat', ['Théorème de Pythagore']), E(2),
      C(3, 5, 'Proportionnalité (partie 1)', 'D', ['Reconnaître une situation de proportionnalité (aussi avec un graphique)', 'Trouver une quatrième proportionnelle', 'Résoudre des problèmes de proportionnalité'], 'pro exp dec', ['Proportionnalité']),
      C(3, 2, 'Théorème de Pythagore (partie 2)', 'G', ['Utiliser la réciproque ou la contraposée du théorème de Pythagore'], 'dem rat', ['Réciproque et contraposée du théorème de Pythagore']),
      C(3, 2, 'Calcul littéral (partie 2)', 'L', ['Calculer l\'opposé d\'une expression', 'Produire une expression littérale (problèmes ou Scratch)'], 'lit', ['Calcul littéral nouveautés']), E(3),
      C(4, 5, 'Proportionnalité (partie 2) : pourcentages et vitesse', 'D', ['Utiliser la notion de pourcentage', 'Utiliser la notion de vitesse'], 'pro exp dec', ['Pourcentages et vitesse']),
      C(4, 5, 'Équations', 'L', ['Résoudre des équations', 'Modéliser un problème par une équation'], 'lit tra', ['Equations']),
      C(4, 1, 'Transformations (partie 1)', 'G', ['Reconnaître ou produire une symétrie axiale ou centrale (rappel)'], 'sim fig', ['Symétrie axiale et centrale']), E(4),
      C(5, 3, 'Probabilités', 'D', ['Calculer des probabilités simples', 'Utiliser le vocabulaire des probabilités', 'Calculer des probabilités à l\'aide d\'un tableau à double entrée'], 'nat rat', ['Probabilités']),
      C(5, 3, 'Fractions (partie 2)', 'N', ['Multiplier des fractions', 'Diviser par une fraction'], 'rat', ['Fractions partie 2']),
      C(5, 2, 'Transformations (partie 2)', 'G', ['Comprendre, reconnaître et construire une translation (avec un DM)'], 'sim fig', ['Translations']),
      C(5, 3, 'Statistiques', 'D', ['Moyenne, moyenne pondérée, médiane et étendue', 'Lire et construire des diagrammes (circulaire, en bâtons, en barres)'], 'sta', ['Statistiques']), E(5),
      C(5, 3, 'Puissances', 'N', ['Puissances positives d\'un nombre', 'Puissances de 10 positives', 'Multiplier des puissances'], 'rat', ['Puissances']),
      C(5, 2, 'Solides', 'G', ['Reconnaître des solides, des patrons et des perspectives cavalières', 'Reconstruire des figures simples'], 'sol', ['Périmètres, aires et volumes'])
    ],
    '3eme': [
      C(1, 3, 'Fractions', 'N', ['Revoir les quatre opérations et les méthodes de calcul', 'Simplifier avec les nombres premiers (avec un rappel)'], 'rep rat', ['Fractions']),
      C(1, 3, 'Notion de fonction (partie 1)', 'F', ['Savoir ce qu\'est une fonction', 'Vocabulaire : image, antécédent', 'Lecture graphique', 'Construire, remplir et lire un tableau de valeurs'], 'sim', ['Notion de fonction partie 1']),
      C(1, 4, 'Théorème de Thalès (partie 1)', 'G', ['Connaître le théorème de Thalès et l\'appliquer pour résoudre des problèmes'], 'dem', ['Théorème de Thalès']), E(1),
      C(2, 2, 'Calcul littéral (partie 1)', 'L', ['Réduire et simplifier une expression', 'Développer (simple distributivité)', 'Factoriser (avec un facteur commun)', 'Opposé d\'une expression'], 'lit', ['Rappels calcul littéral']),
      C(2, 4, 'Proportionnalité', 'D', ['Reconnaître une situation de proportionnalité, aussi sur un graphique', 'Vitesses', 'Échelles', 'Résoudre des problèmes de proportionnalité'], 'pro', ['Proportionnalité']),
      C(2, 3, 'Calcul littéral (partie 2)', 'L', ['Résoudre des équations du premier degré', 'Résoudre des inéquations du premier degré'], 'tra lit', ['Equations et Inequations']),
      C(2, 3, 'Statistiques', 'D', ['Effectifs cumulés croissants', 'Moyenne, moyenne pondérée, médiane, quartiles, étendue', 'Calculer des fréquences et les interpréter', 'Lire, exploiter et interpréter des données'], 'sta', ['Statistiques']), E(2, 'Brevet blanc n°1'),
      C(3, 4, 'Notion de fonction (partie 2)', 'F', ['Calculer des images et des antécédents', 'Lire, interpréter et réaliser des représentations graphiques', 'Étudier et représenter la fonction carrée'], 'sim cad tra gra', ['Notion de fonction partie 2']),
      C(3, 3, 'Théorème de Thalès (partie 2)', 'G', ['Différence entre réciproque et contraposée', 'Les appliquer pour résoudre des problèmes'], 'dem', ['Réciproque et contraposée du théorème de Thalès']), E(3), E(3, 'Stage', 2),
      C(4, 3, 'Pourcentages', 'D', ['Calculer un pourcentage', 'Coefficients multiplicateurs d\'augmentation et de réduction', 'Passer d\'un prix initial à un prix final, et inversement', 'Résoudre des problèmes'], 'rat pro', ['Proportionnalité']),
      C(4, 3, 'Calcul littéral (partie 3)', 'L', ['Double distributivité', 'Les trois identités remarquables'], 'lit', ['Calcul littéral']), E(4, 'Brevet blanc n°2'),
      C(5, 5, 'Trigonométrie', 'G', ['Cosinus, sinus, tangente : écrire les quotients', 'Calculer la longueur d\'un côté', 'Calculer la mesure d\'un angle', 'Résoudre des problèmes de géométrie'], 'cad', ['Trigonométrie']),
      C(5, 4, 'Probabilités', 'D', ['Dénombrements, expériences à deux épreuves (tableaux à double entrée)', 'Stabilisation des fréquences, loi des grands nombres', 'P(A∪B) + P(A∩B) = P(A) + P(B)', 'Simuler des expériences aléatoires indépendantes'], 'sim', ['Probabilités']),
      C(5, 2, 'Calcul littéral (partie 4)', 'L', ['Équation produit nul', 'Équations du type x² = a'], 'lit', ['Calcul littéral']),
      C(5, 3, 'Notion de fonction (partie 3)', 'F', ['Fonction linéaire et proportionnalité', 'Représenter une fonction affine ou linéaire', 'Interpréter les paramètres d\'une fonction affine', 'Calculer le coefficient directeur et l\'ordonnée à l\'origine'], 'sim cad gra', ['Fonctions affines et linéaires']),
      C(5, 3, 'Arithmétique', 'N', ['Reconnaître un nombre premier', 'Multiples et diviseurs, critères de divisibilité', 'PGCD', 'Décomposer en produit de facteurs premiers', 'Rendre une fraction irréductible'], 'gra', ['Multiples, diviseurs et nombres premiers']),
      C(5, 4, 'Boule, sphère et sections', 'G', ['Boule, sphère, grands cercles, latitude, longitude', 'Sections du pavé, du cylindre et de la boule', 'Volume de la boule'], 'sol', ['Périmètre, aire, volume et angle'])
    ]
  };
})();
