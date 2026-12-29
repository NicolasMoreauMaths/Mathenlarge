/* motifs.js : les 40 motifs 5 × 5 des cartes-réponses, sans rien d'autre (carte n = MOTIFS[n - 1]).
   Bit i allumé = case noire, ligne i / 5, colonne i % 5, lettre A en haut.
   Deux cartes différentes diffèrent d'au moins 8 cases sur 25 dans tous les sens, et une carte tournée
   d'un quart ou d'un demi-tour d'au moins 10 cases d'elle-même : une réponse ne se confond pas avec une autre.
   NE JAMAIS CHANGER CETTE LISTE : les cartes déjà imprimées ne seraient plus reconnues. */
(function (g) { g.MOTIFS_CARTES = [20371360,1230967,11916183,6136028,26975676,29117813,17439035,14998580,2193050,32761898,1040890,18023110,23745219,15675700,32662488,3889741,30773889,18906406,27807342,5717176,14951131,10318339,9859231,17975181,20485623,13441883,13698946,3401574,19171619,30493020,31520908,25731503,3232193,13764069,2314035,4580995,4776211,10970765,4853138,1534210]; })(typeof self !== 'undefined' ? self : globalThis);
