// Coups de pouce de 2nde : jamais affichés d'office, jamais la réponse ni le calcul posé (règles : notes/regles_indices.md).
import { identifiants } from "./variantes-outils.ts";
const A: [string, string][] = [
  // Fractions et priorités
  ["Les parts sont-elles de la même taille ? Alors tu peux compter les parts.", "1.1 3.7"], ["Avant d'ajouter, il faut des parts de la même taille : cherche un dénominateur commun.", "1.2 16.10 17.10 23.10 26.10"],
  ["Avant de soustraire, cherche un dénominateur qui convient aux deux fractions.", "6.7 7.10 19.10"], ["Écris d'abord le nombre un comme une fraction, avec le même dénominateur.", "8.9 12.8"],
  ["Regarde d'abord les deux premières fractions : elles s'ajoutent très bien.", "32.1"], ["Multiplie les hauts entre eux, les bas entre eux. Tu peux simplifier avant de multiplier.", "1.3 3.10 4.9"],
  ["Diviser par une fraction, c'est multiplier par la fraction retournée. Laquelle retourne-t-on ?", "1.4 9.10"], ["Par quel nombre peux-tu diviser à la fois le haut et le bas ? Tu peux le faire en plusieurs fois.", "2.10 12.10"],
  ["Une des deux opérations passe avant l'autre. Laquelle ?", "1.5"], ["Calcule tout le haut de la fraction avant de diviser.", "1.6"],
  // Puissances
  ["L'exposant dit combien de fois on écrit le nombre dans la multiplication.", "1.7"], ["Tout le nombre est entre parenthèses, avec son signe. Combien de signes moins multiplies-tu ?", "1.8"],
  ["Il n'y a pas de parenthèses : le carré porte-t-il aussi sur le signe moins ?", "1.9"], ["Compte les signes moins : leur nombre est-il pair ou impair ?", "3.8 5.7 7.7 13.10 17.9 22.10 26.9"],
  ["Même nombre en bas, et une multiplication : que fait-on des exposants ?", "1.10 4.6"], ["Même nombre en haut et en bas de la fraction : que fait-on des exposants quand on divise ?", "2.1 15.9 30.10"],
  ["Écris cette puissance plusieurs fois à la suite : combien de facteurs as-tu en tout ?", "2.2 12.9 19.9"], ["Un exposant négatif ne rend pas le nombre négatif : il donne son inverse.", "2.3 8.10 10.9"],
  ["Occupe-toi d'abord du haut de la fraction, puis divise.", "6.8 24.9"],
  ["Il faut un seul chiffre avant la virgule, et pas zéro. De combien de rangs décales-tu la virgule, et dans quel sens ?", "2.4 2.5 7.9 15.10 20.10"],
  ["L'exposant dit de combien de rangs la virgule se décale. Le résultat est-il plus grand ou plus petit ?", "4.8 10.10"],
  // Racines carrées, facteurs premiers
  ["Quel nombre positif, multiplié par lui-même, donne ce résultat ?", "2.6"], ["Cherche le plus grand carré parfait qui divise ce nombre : quatre, neuf, seize, vingt-cinq…", "2.7 4.7 5.8 7.8 16.9 24.10 30.1"],
  ["La racine carrée d'un nombre, multipliée par elle-même, redonne quoi ?", "2.8 13.9 28.10"], ["Mettre au carré et prendre la racine carrée : l'un défait l'autre.", "11.10 18.10"],
  ["Rassemble les deux nombres sous une seule racine, puis multiplie-les.", "3.9 9.9 22.9"], ["Divise par deux tant que tu peux, puis essaie trois, cinq, sept.", "2.9 4.10"],
  // Ensembles et intervalles
  ["Simplifie d'abord ce nombre si tu peux. Est-ce un entier, un nombre à virgule qui s'arrête, une fraction ?", "3.2 5.10 31.1 3.1"],
  ["Peut-on écrire cette racine comme un entier ou comme une fraction ?", "3.6 11.9"], ["Un irrationnel ne s'écrit jamais comme une fraction d'entiers. Simplifie ceux qui peuvent l'être.", "3.3"],
  ["Les décimales de ce nombre s'arrêtent-elles, ou se répètent-elles un jour ?", "3.4"], ["Calcule d'abord ce nombre, puis demande-toi s'il est entier.", "3.5 6.10"],
  ["Pour chaque borne : est-elle comprise ? Si oui, le crochet la serre ; sinon, il lui tourne le dos.", "4.1 21.10"], ["Un crochet qui serre la borne la garde. Un crochet qui lui tourne le dos la laisse dehors.", "4.2 6.9"],
  ["L'intersection garde seulement les nombres qui sont dans les deux intervalles à la fois. Fais un dessin.", "4.3 5.9 18.9"], ["La réunion garde tous les nombres qui sont dans l'un ou dans l'autre. Fais un dessin.", "4.4"],
  ["Zéro convient-il ? Et de quel côté de zéro sont ces nombres ?", "4.5"], ["Les nombres qui conviennent sont-ils à gauche ou à droite ? Et la borne, est-elle comprise ?", "8.8 14.10"],
  ["Dessine les deux intervalles l'un sous l'autre : où se rencontrent-ils ?", "11.8"],
  // Développer et factoriser
  ["Le nombre devant multiplie chaque terme de la parenthèse. Attention aux signes.", "5.1 5.2"], ["Chaque terme de la première parenthèse multiplie chaque terme de la seconde : quatre produits, puis on réduit.", "5.3 9.8"],
  ["Une somme au carré donne trois termes : deux carrés, et le double produit.", "5.4 10.8 14.8 16.8"], ["Une différence au carré donne trois termes. Lequel porte le signe moins ?", "5.5 8.5 12.7 20.8 27.10"],
  ["Mêmes nombres, une fois avec plus, une fois avec moins : les termes du milieu disparaissent.", "6.5 7.5 11.7 15.8 18.8 23.8 25.10 30.2"], ["Rassemble les termes de la même famille : les carrés ensemble, les x ensemble, les nombres ensemble.", "5.6"],
  ["Remplace chaque x par le nombre, en le mettant entre parenthèses. Son carré est-il positif ou négatif ?", "6.6"], ["Quel nombre divise les deux termes ? Mets-le devant une parenthèse.", "6.1"],
  ["Cherche tout ce qui est commun aux deux termes : un nombre, mais aussi une lettre.", "6.2"], ["Quelle lettre retrouves-tu dans les deux termes ?", "24.8"],
  ["Une différence de deux carrés : quels sont les deux nombres que l'on a mis au carré ?", "6.3 7.6 9.7 11.6 12.6 14.9 19.8 23.9"], ["Trois termes, dont deux carrés : pense à une parenthèse au carré. Le terme du milieu te donne le signe.", "6.4 8.6 8.7 10.7 13.8 18.7 20.9 21.9 26.8 32.2"],
  // Équations et inéquations
  ["Fais la même opération des deux côtés, pour laisser les x tout seuls.", "7.1"], ["Rassemble les x d'un côté et les nombres de l'autre, en faisant la même opération des deux côtés.", "7.2 10.5"],
  ["Développe d'abord la parenthèse, puis rassemble les x d'un côté.", "15.6"], ["Quand un produit est nul, que peux-tu dire d'un de ses facteurs ? Cela fait deux petites équations.", "7.3 9.5 13.7 15.7 19.7 27.9 30.3"],
  ["Une fraction est nulle quand son numérateur est nul, à condition que le dénominateur ne le soit pas.", "7.4 10.6 32.10"], ["Quels nombres ont ce carré ? Pense aussi aux nombres négatifs.", "8.3 12.4 21.8 22.3 25.4 30.7 32.7"],
  ["Quels nombres ont ce carré ? Un nombre multiplié par lui-même peut-il donner un résultat négatif ?", "8.4"], ["Résous-la comme une équation. La borne est-elle comprise, et de quel côté vont les solutions ?", "8.1 12.5 17.8 25.9"],
  ["Tu vas diviser par un nombre négatif : que devient le sens de l'inégalité ?", "8.2 9.6 22.8 31.2"],
  // Repère et vecteurs
  ["De combien avance-t-on, de combien monte-t-on ? Ces deux écarts forment un angle droit : pense à Pythagore.", "9.1 9.2 11.5 14.7 20.7 31.3"], ["Le milieu, c'est la moyenne : une fois pour les abscisses, une fois pour les ordonnées.", "9.3 9.4 28.9"],
  ["Prends les coordonnées du point d'arrivée et retire celles du point de départ.", "15.1 15.2 17.4 25.7 30.5"], ["Ajoute les premières coordonnées entre elles, puis les secondes entre elles.", "15.3"], ["Les deux coordonnées sont multipliées par le même nombre.", "15.4"],
  ["Pars du point A et suis le déplacement que donne le vecteur.", "18.5"], ["Suis le chemin avec ton doigt : d'où pars-tu, et où arrives-tu ?", "16.1 16.2 18.4 21.7"],
  ["Multiplie en croix : la première coordonnée de l'un avec la seconde de l'autre. Puis soustrais les deux produits.", "16.3 17.5 19.6 23.6 27.8 32.5"], ["La norme, c'est la longueur du vecteur : ses deux coordonnées sont les côtés d'un angle droit.", "16.4"],
  // Fonctions
  ["Remplace chaque x par ce nombre. S'il est négatif, mets-le entre parenthèses.", "10.1 10.2 11.4 12.1 13.5 14.6 16.7 19.5 20.5 25.8 28.8 30.4 32.3"], ["Cette fonction prend l'inverse d'un nombre. Que devient une fraction quand on l'inverse ?", "23.2"],
  ["Tu connais le résultat, tu cherches le nombre de départ : écris l'équation et résous-la.", "10.3 12.3 14.5 17.7 23.7"], ["On ne peut pas diviser par zéro : quand le bas de la fraction devient-il nul ?", "10.4 12.2 13.6 20.6"],
  ["Trouve le nombre sur l'axe horizontal, monte ou descends jusqu'à la courbe, puis lis à gauche.", "11.1"], ["Trouve le nombre sur l'axe vertical, puis va à l'horizontale : où croises-tu la courbe ?", "11.2 11.3"],
  ["Où la droite coupe-t-elle l'axe vertical ? Et quand tu avances d'un carreau, de combien montes-tu ou descends-tu ?", "18.2 20.1"], ["Suis la courbe de gauche à droite : où monte-t-elle, où descend-elle ? Note les abscisses où elle change de sens.", "21.3 31.6"],
  ["Lis la ligne du bas pour la valeur, et la ligne du haut pour savoir où elle est atteinte.", "22.5 23.4 25.6"], ["Écris que cette expression vaut zéro, puis résous l'équation.", "21.1 21.2 22.4 24.4 28.6"],
  // Droites
  ["Compare de combien on monte avec de combien on avance, quand on va du premier point au second.", "17.1 17.2 19.4 21.6 23.5 29.10"], ["L'un des deux nombres multiplie x, l'autre est tout seul. Qui est qui ? Garde bien les signes.", "17.3 22.6"],
  ["L'image de zéro te donne tout de suite un des deux nombres. Regarde ensuite de combien la fonction monte.", "18.1 26.6"], ["Une droite qui passe par l'origine : il ne manque que son coefficient directeur.", "18.3 30.6"],
  ["Le point donné est sur l'axe vertical : il te donne l'ordonnée à l'origine.", "19.1 21.4 24.6 26.4 27.7 29.9"], ["Trouve d'abord le coefficient directeur, puis utilise un des deux points pour finir.", "19.2"],
  ["Imagine plusieurs points de cette droite : quelle coordonnée ne change jamais ?", "19.3"], ["Deux droites parallèles montent pareil : qu'ont-elles en commun ?", "20.2 21.5 26.5 32.6"], ["Au point commun, les deux ordonnées sont égales : cela te donne une équation.", "20.3"],
  // Fonctions de référence
  ["Pense à la forme de sa courbe : que fait-elle avant zéro, puis après zéro ?", "22.1"], ["Calcule chaque carré avant de ranger. Le signe disparaît-il ?", "22.2 28.5"],
  ["Quel est le seul nombre par lequel on ne peut pas diviser ? Faut-il le garder ou le laisser dehors ?", "23.1"], ["Un gâteau partagé en plus de parts donne des parts plus grandes ou plus petites ?", "23.3 25.5 29.8 31.7"],
  ["De quels nombres peut-on prendre la racine carrée ? Zéro en fait-il partie ?", "24.1"], ["Plus un nombre positif est grand, plus sa racine carrée est grande.", "24.2 24.5"],
  ["Une courbe grimpe de plus en plus vite, une autre s'essouffle, la troisième descend.", "24.3"], ["Quel nombre a cette racine carrée ? Fais l'opération qui défait la racine.", "27.6"],
  // Évolutions
  ["Ce pourcentage est une fraction simple : la moitié, le quart, le cinquième ou le dixième ?", "13.1"], ["On garde tout le prix, soit un, et on ajoute le pourcentage écrit en nombre à virgule.", "13.2 17.6 26.7"],
  ["On part de tout le prix, soit un, et on enlève le pourcentage écrit en nombre à virgule.", "13.3 15.5 28.7"], ["Combien vaut dix pour cent de ce prix ? Le prix monte-t-il ou descend-il ?", "13.4"],
  ["De combien le prix a-t-il changé ? Compare ce changement avec le prix de départ.", "14.1 22.7"], ["Trouve le coefficient de chaque évolution. Pour les enchaîner, les ajoute-t-on ou les multiplie-t-on ?", "14.2 14.3 20.4 24.7 31.4"],
  ["Compare ce coefficient à un : est-ce une hausse ou une baisse ? De combien ?", "14.4 32.4"], ["Pour revenir au départ, on fait l'opération inverse : il faut l'inverse du coefficient.", "16.5 18.6"], ["Par quoi le prix a-t-il été multiplié ? Quelle opération le ramène au départ ?", "16.6"],
  // Statistiques
  ["Ajoute toutes les valeurs, puis partage en autant de parts qu'il y a de valeurs.", "25.1"], ["Une valeur compte autant de fois que son coefficient. N'oublie pas d'ajouter les coefficients.", "25.2 28.4 31.8"],
  ["La médiane coupe la série rangée en deux : autant de valeurs avant qu'après.", "25.3 29.7"], ["Le nombre de valeurs est pair : il y a deux valeurs au milieu. Que fait-on ?", "27.5 31.10"], ["Compare la plus grande valeur et la plus petite.", "26.1"],
  ["Compte les valeurs. Le quart de ce nombre te dit quelle place regarder, les trois quarts aussi.", "26.2 32.8"], ["La boîte va du premier au troisième quartile. Que montrent les deux bouts et le trait du milieu ?", "26.3"], ["L'écart-type mesure si les notes sont serrées ou éparpillées autour de la moyenne.", "31.9"],
  // Probabilités
  ["L'univers, c'est la liste de toutes les issues possibles. Que peut-on lire sur ce dé ?", "27.1"], ["Passe les six faces en revue, une par une : laquelle convient ?", "27.2"], ["Combien d'issues conviennent, et combien y en a-t-il en tout ?", "27.3 28.1 30.8"],
  ["L'évènement contraire, c'est tout le reste. Que vaut la probabilité de tout ?", "27.4"], ["Compte toutes les cartes qui conviennent. Une carte n'est-elle pas comptée deux fois ?", "28.2"], ["Calcule d'abord la probabilité de tirer cette carte, puis pense à l'évènement contraire.", "28.3"],
  ["Combien de boules ne sont pas rouges ?", "29.6"], ["Cherche la case où se croisent la bonne ligne et la bonne colonne, puis regarde le total général.", "30.9 31.5"], ["Écris la liste des faces qui conviennent à l'un ou à l'autre, sans en compter une deux fois.", "32.9"],
  // Python
  ["Lis le programme ligne par ligne, et note la valeur de x après chaque ligne.", "29.1"], ["L'un donne le quotient entier de la division, l'autre donne le reste.", "29.2"], ["La condition est-elle vraie ou fausse avec cette valeur de x ?", "29.3"],
  ["Par quel nombre Python commence-t-il à compter ? Combien de tours fait la boucle ?", "29.4"], ["Quelles valeurs prend i ? Le dernier nombre écrit dans range est-il compris ?", "29.5"],
];
export const AIDES: Record<string, string> = Object.fromEntries(A.flatMap(([t, l]) => Object.entries(identifiants("2de", Object.fromEntries(l.split(" ").map((c) => [c, t]))))));
