/* ══════════════════════════════════════════════════════════════════════
   DM n°2 de 3e — CORRIGÉ
   Réponses attendues, explications et vérification automatique.
   Ce fichier complète 3emedm2-contenu.js. Il est chargé :
     • par l'espace de correction (dm-prof.html), toujours ;
     • par la page élève, seulement une fois la date limite passée.
   ══════════════════════════════════════════════════════════════════════ */
(function (root) {
'use strict';
var DM = root.MelDM;
if (!DM) return;
var Q = DM.Q, qEq = DM.qEq, qDiv = DM.qDiv;

/* Pour chaque question : r = réponses des trous, rep = résultat attendu,
   corr = corrigé rédigé (ligne par ligne pour un calcul), expl = explication.
   Dans un texte, ⟦…⟧ encadre une écriture mathématique et {a/b} est une fraction. */
var QUESTIONS = {
  /* Exercice 1 */
  q11: { r: ['−12', '−7', '7', '−48', '5', '25', '−25', '−8'],
    expl: 'a) On ajoute deux négatifs : on additionne les distances à zéro et on garde le signe −. c) Soustraire (−10), c\'est ajouter 10. d) Signes contraires : produit négatif. e) Même signe : quotient positif. f) et g) Attention : ⟦(−5)²=(−5)×(−5)=25⟧ alors que ⟦−5²=−(5×5)=−25⟧. h) ⟦(−2)³=(−2)×(−2)×(−2)=−8⟧.' },
  q12a: { rep: '−22',
    corr: ['−7+(−15)', '−22'],
    expl: 'La multiplication est prioritaire : ⟦3×(−5)=−15⟧.' },
  q12b: { rep: '22',
    corr: ['16−(−6)', '16+6', '22'],
    expl: 'On commence par le carré, ⟦(−4)²=16⟧, puis la multiplication, ⟦3×(−2)=−6⟧. Soustraire −6, c\'est ajouter 6.' },
  q12c: { rep: '0',
    corr: ['12−(−4)×(−3)', '12−12', '0'],
    expl: 'D\'abord la parenthèse : ⟦5−9=−4⟧. Puis le produit : ⟦(−4)×(−3)=12⟧.' },
  q12d: { rep: '12',
    corr: ['(−18)÷(−3)−2×(−3)', '6−(−6)', '6+6', '12'],
    expl: 'Parenthèse : ⟦4−7=−3⟧. Puis le quotient ⟦(−18)÷(−3)=6⟧ et le produit ⟦2×(−3)=−6⟧.' },
  /* Exercice 2 */
  q21: { r: ['5', 'impair', 'négatif', 'positif'],
    expl: 'Les facteurs négatifs sont −3, −2, −5, −1 et −4 : il y en a 5. Un produit qui compte un nombre impair de facteurs négatifs est négatif. Avec un facteur négatif de plus, il y en a 6 (nombre pair) : le produit devient positif.' },
  q22a: { rep: 'Vrai',
    corr: 'Vrai. Pour ajouter deux nombres négatifs, on additionne leurs distances à zéro et on garde le signe − : par exemple (−3) + (−4) = −7.' },
  q22b: { rep: 'Faux',
    corr: 'Faux. Contre-exemple : 5 − (−2) = 5 + 2 = 7, et 7 est plus grand que 5. Soustraire un nombre négatif revient à ajouter son opposé.' },
  q22c: { rep: 'Faux',
    corr: 'Faux. Contre-exemple : l\'opposé de −3 est 3, qui est positif. L\'opposé d\'un nombre négatif est positif.' },
  q22d: { rep: 'Vrai',
    corr: 'Vrai. Un carré est le produit d\'un nombre par lui-même : les deux facteurs ont le même signe, donc le produit est positif (ou nul si le nombre est 0).' },
  /* Exercice 3 */
  q31: { rep: '42',
    corr: ['12×5+6×(−3)', '60+(−18)', '42'],
    expl: 'Chaque bonne réponse rapporte 5 points, chaque mauvaise en retire 3, une absence de réponse ne change rien. Léo obtient 42 points.' },
  q32: { rep: '−4',
    corr: ['7×5+13×(−3)', '35+(−39)', '−4'],
    expl: 'Le score de Maya est négatif : −4 points.' },
  q33: { essai: { somme: 20, coefs: [5, -3], cible: 36, unite: 'points', ex: '12,8,36' },
    expl: 'Exemples d\'essais : 10 bonnes et 10 mauvaises donnent 50 − 30 = 20 points (pas assez) ; 14 bonnes et 6 mauvaises donnent 70 − 18 = 52 points (trop) ; 12 bonnes et 8 mauvaises donnent 60 − 24 = 36 points.' },
  q34: { r: ['12', '8'],
    expl: 'Vérification : ⟦12×5+8×(−3)=60−24=36⟧.' },
  q35: { rep: 'Non',
    corr: 'Non. Avec 7 bonnes réponses (et 13 mauvaises), le score est 35 − 39 = −4. Avec 8 bonnes réponses (et 12 mauvaises), il est 40 − 36 = 4. Chaque bonne réponse de plus fait gagner 8 points (5 de gagnés, 3 de non perdus) : le score passe de −4 à 4 sans jamais valoir 0.' },
  /* Exercice 4 */
  q4a: { r: ['3', '3', '2', '2', '9', '12', '10', '12', '−1', '12'],
    expl: 'On met les deux fractions au même dénominateur. 12 est un multiple commun à 4 et 6 : ⟦{3/4}={9/12}⟧ et ⟦{5/6}={10/12}⟧. Puis ⟦9−10=−1⟧.' },
  q4b: { rep: '−{3/2}',
    corr: ['−{2×9/3×4}', '−{18/12}', '−{3/2}'],
    expl: 'On multiplie les numérateurs entre eux et les dénominateurs entre eux, puis on simplifie par 6. Le produit d\'un négatif par un positif est négatif.' },
  q4c: { rep: '−{1/4}',
    corr: ['{5/6}×(−{3/10})', '−{5×3/6×10}', '−{15/60}', '−{1/4}'],
    expl: 'Diviser par une fraction, c\'est multiplier par son inverse : l\'inverse de ⟦−{10/3}⟧ est ⟦−{3/10}⟧. On simplifie ensuite par 15.' },
  q4d: { rep: '−{1/3}',
    corr: ['{1/2}−{15/18}', '{1/2}−{5/6}', '{3/6}−{5/6}', '−{2/6}', '−{1/3}'],
    expl: 'La multiplication est prioritaire : ⟦{3/2}×{5/9}={15/18}={5/6}⟧. Ensuite on met au même dénominateur 6.' },
  q4e: { rep: '{1/2}',
    corr: ['({8/12}−{3/12})÷{5/6}', '{5/12}÷{5/6}', '{5/12}×{6/5}', '{30/60}', '{1/2}'],
    expl: 'D\'abord la parenthèse, avec le dénominateur commun 12. Puis on multiplie par l\'inverse de ⟦{5/6}⟧.' },
  /* Exercice 5 */
  q50: { expl: 'Les 2/5 du rectangle, c\'est 2 colonnes sur 5, soit 6 cases bleues. Il reste 9 cases : un tiers de 9, c\'est 3 cases jaunes. Les 6 autres restent blanches.' },
  q51: { r: ['3', '5'],
    expl: 'La mosaïque entière représente ⟦{5/5}⟧, donc ⟦1−{2/5}={5/5}−{2/5}={3/5}⟧.' },
  q52: { rep: '{1/5}',
    corr: ['{1/3}×{3/5}', '{1×3/3×5}', '{3/15}', '{1/5}'],
    expl: 'Les carreaux jaunes sont un tiers du reste, c\'est-à-dire un tiers des ⟦{3/5}⟧ : « un tiers de » se traduit par une multiplication.' },
  q53: { rep: '{2/5}',
    corr: ['1−{2/5}−{1/5}', '{5/5}−{2/5}−{1/5}', '{2/5}'],
    expl: 'On retire de la mosaïque entière la part bleue et la part jaune. (Autre méthode : les blancs sont les deux tiers du reste, ⟦{2/3}×{3/5}={6/15}={2/5}⟧.)' },
  q54: { rep: '180',
    corr: ['{2/5}×450', '{2×450/5}', '{900/5}', '180'],
    expl: 'Prendre les ⟦{2/5}⟧ de 450, c\'est calculer ⟦{2/5}×450⟧ : il y a 180 carreaux blancs.' },
  q55: { corr: 'Jade se trompe car les carreaux jaunes ne représentent pas un tiers de toute la mosaïque, mais un tiers des carreaux restants (les 3/5 non bleus). La part jaune est donc 1/3 × 3/5 = 1/5 de la mosaïque, et non 1/3.' },
  /* Exercice 6 */
  q61: { expl: 'Pour chaque sommet, on trace la perpendiculaire à (d) et on reporte la même distance de l\'autre côté : sur ce quadrillage, on traverse l\'axe en suivant la diagonale des carreaux. Le point C est sur l\'axe : il est son propre symétrique, C′ est confondu avec C.' },
  q62: { expl: 'O doit être le milieu de [EE′], [FF′] et [GG′]. De E à O : 4 carreaux vers la droite et 3 vers le bas ; on refait le même trajet à partir de O pour obtenir E′.' },
  q63: { r: ['rectangle isocèle', 'F′', '10', 'les longueurs, les angles et les aires', 'parallèles'],
    expl: 'La symétrie centrale conserve les longueurs, les angles et les aires : l\'image d\'un triangle rectangle isocèle en F est un triangle rectangle isocèle en F′, de même aire. Elle transforme aussi une droite en une droite parallèle.' },
  q64: { r: [['milieu'], 'O', ['parallélogramme'], ['parallélogramme']],
    expl: 'Par définition de la symétrie centrale, O est le milieu de [EE′] et de [FF′]. Un quadrilatère dont les diagonales se coupent en leur milieu est un parallélogramme.' },
  q65: { expl: 'Le centre de symétrie est le milieu de chaque segment qui joint un point à son image : on trace par exemple [KK′] et [MM′], ils se coupent en O.' },
  q66: { r: [['milieu']],
    expl: 'Dans une symétrie centrale, le centre est le milieu du segment formé par un point et son image.' },
  q67: { expl: 'L\'axe passe par les milieux des segments [PP′], [QQ′] et [RR′] : ce sont les points (4 ; 2), (6 ; 4) et (7 ; 5) du quadrillage, alignés sur une diagonale des carreaux.' },
  q68: { r: [['médiatrice'], 'milieu', 'perpendiculaire'],
    expl: 'Dans une symétrie axiale, l\'axe est la médiatrice du segment formé par un point et son image.' },
  /* Exercice 7 */
  q71: { r: ['8', 'la droite', '2', 'le haut', '8', 'la droite', '2', 'le haut', '8', 'la droite', '2', 'le haut'],
    expl: 'Les trois points font exactement le même trajet : 8 carreaux vers la droite et 2 carreaux vers le haut.' },
  q72: { r: ['de la même façon', 'parallèles', 'longueur', 'ne tourne pas et ne se retourne pas'],
    expl: 'Dans un glissement, chaque point se déplace dans la même direction, dans le même sens et de la même longueur. La figure ne tourne pas et ne se retourne pas.' },
  q73: { r: ['une translation', 'une symétrie axiale', 'une symétrie centrale', 'aucune des trois'],
    expl: '① F a glissé sans tourner : translation. ② F est retournée comme dans un miroir : symétrie axiale (axe horizontal). ③ F a fait un demi-tour : symétrie centrale. ④ F a tourné d\'un quart de tour : ce n\'est aucune des trois (c\'est une rotation, étudiée plus tard dans l\'année).' },
  q74: { corr: 'La figure ② n\'est pas l\'image de F par une translation car elle est retournée (comme dans un miroir) : une translation fait seulement glisser la figure, sans la tourner ni la retourner.' },
  q75: { expl: 'De M à N : 6 carreaux vers la droite et 1 carreau vers le haut. On fait faire ce même trajet à R, S, T et U, puis on relie les images dans le même ordre.' },
  q76: { r: ['parallèles', 'égales', ['parallélogramme']],
    expl: 'R et S font le même trajet : [RR′] et [SS′] sont parallèles et de même longueur. Un quadrilatère (non croisé) qui a deux côtés opposés parallèles et de même longueur est un parallélogramme.' },
  q77: { expl: 'A et B avancent de 5 unités vers la droite et descendent de 3 unités. Pour C, on fait le trajet à l\'envers à partir de C′ : 5 unités vers la gauche et 3 vers le haut.' },
  q78: { r: ['1', '−1', '4', '−5', '−5', '−1'],
    expl: 'On ajoute 5 à l\'abscisse et on retire 3 à l\'ordonnée : ⟦−4+5=1⟧ et ⟦2−3=−1⟧, donc A′(1 ; −1). De même ⟦−1+5=4⟧ et ⟦−2−3=−5⟧, donc B′(4 ; −5). Pour C on fait l\'inverse : ⟦0−5=−5⟧ et ⟦−4+3=−1⟧, donc C(−5 ; −1).' },
  q79: { corr: 'Pour retrouver C à partir de C′, on fait le trajet en sens inverse : 5 unités vers la gauche et 3 unités vers le haut. On retire donc 5 à l\'abscisse (0 − 5 = −5) et on ajoute 3 à l\'ordonnée (−4 + 3 = −1).' }
};

/* Positions attendues sur les planches (en carreaux, origine en haut à gauche).
   Pour la planche « axe » : eq = [a, b, c] de la droite ax + by + c = 0. */
var PLANCHES = {
  axiale: { 'A′': [9, 9], 'B′': [10, 5], 'C′': [7, 4], 'D′': [5, 8] },
  centrale: { 'E′': [11, 7], 'F′': [13, 3], 'G′': [9, 1] },
  centre: { O: [6, 5] },
  axe: { eq: [1, -1, -2], seg: [[2, 0], [10, 8]], pts: [[4, 2], [7, 5]] },
  translation: { 'R′': [8, 2], 'S′': [11, 1], 'T′': [13, 4], 'U′': [9, 5] },
  repere: { 'A′': [7, 5], 'B′': [10, 9], C: [1, 5] }
};

/* Vérifications sur mesure : chaque fonction reçoit la liste des trous
   et rend, pour chacun, true, false ou null (trou vide). */
var VERIFS = {
  /* A = 3/4 − 5/6 : on accepte n'importe quel dénominateur commun (12, 24…),
     mais le résultat final doit être irréductible. */
  q4a: function (h) {
    var v = h.map(function (x) { var q = DM.valeur(x); return q && q.d === 1 ? q.n : null; });
    var l1 = v[0] !== null && v[0] === v[1] && v[2] !== null && v[2] === v[3] && v[0] !== 0 && v[2] !== 0 && 4 * v[1] === 6 * v[3];
    var f1 = v[4] !== null && v[5] ? Q(v[4], v[5]) : null, f2 = v[6] !== null && v[7] ? Q(v[6], v[7]) : null;
    var l2 = qEq(f1, Q(3, 4)) && qEq(f2, Q(5, 6)) && v[5] === v[7];
    var f3 = v[8] !== null && v[9] ? Q(v[8], v[9]) : null;
    var l3 = qEq(f3, Q(-1, 12)) && Math.abs(v[8]) === 1 && Math.abs(v[9]) === 12;
    return [l1, l1, l1, l1, l2, l2, l2, l2, l3, l3].map(function (b, i) { return h[i] === '' ? null : b; });
  },
  /* 1 − 2/5 : toute fraction égale à 3/5 est acceptée (6/10…). */
  q51: function (h) {
    var a = DM.valeur(h[0]), b = DM.valeur(h[1]);
    var bon = !!a && !!b && b.n !== 0 && qEq(qDiv(a, b), Q(3, 5));
    return [h[0] === '' ? null : bon, h[1] === '' ? null : bon];
  }
};


/* ═══════════════ COPIES D'EXEMPLE ═══════════════
   Cinq copies fictives pour essayer l'espace de correction avant de recevoir de vraies copies.
   « juste » contient, pour chaque question, une réponse entièrement correcte. */
function exemples(juste, LIMITE) {
  DM.QUESTIONS.forEach(function (q) { if (q.type === 'essais') juste[q.id] = '10,10,20;14,6,52;12,8,36'; });
  var am74 = DM.Q_PAR_ID.q74.amorce || '', am79 = DM.Q_PAR_ID.q79.amorce || '';
  var bilal = { q11: '−12|−7|−13|−48|−5|25|25|−8', q12c: '12−(−4)×(−3)\n12+12\n24', q12d: '6−2×(−3)\n4×(−3)\n−12',
    q22a: 'Vrai|C\'est vrai car quand on ajoute deux nombres négatifs on descend encore plus bas sur la droite graduée.',
    q22b: 'Vrai|C\'est vrai car quand on enlève quelque chose à un nombre, on a forcément moins qu\'au départ.',
    q22c: 'Faux|C\'est faux. Contre-exemple : l\'opposé de −4 c\'est 4 et 4 est un nombre positif.',
    q22d: 'Vrai|C\'est vrai car moins par moins ça fait plus, donc un carré est toujours positif ou nul.',
    q4b: '−{18/12}', q4d: '{1/2}−{3/2}×{5/9}\n−{2/2}×{5/9}\n−{5/9}', q4e: '{5/12}÷{5/6}\n{5/12}×{5/6}\n{25/72}', q53: '1−{2/5}−{1/3}\n{4/15}',
    q55: 'Jade se trompe car elle a oublié une étape.', q61: 'A′:9,9;B′:10,5;C′:7,4;D′:6,8', q63: 'rectangle|F′|20|seulement les longueurs|parallèles',
    q64: 'milieu|O|paralélograme|paralélograme', q67: 'I:4,2;J:8,5',
    q74: am74 + 'elle est à l\'envers, comme si on l\'avait retournée dans un miroir.', q78: '1|−1|4|−5|5|−7' };
  var avec = function (modifs, sans) { var r = Object.assign({}, juste, modifs || {}); (sans || []).forEach(function (k) { delete r[k]; }); return r; };
  var t0 = Math.min(Date.now(), LIMITE - 3 * 864e5);
  var iso = function (ms) { return new Date(ms).toISOString(); };
  var traces = function (a, s, e) { return { o: Math.round(t0 / 1000) - 86400, s: s, a: a, h: [4, 300], e: e, f: { q22a: [70, 0, 0, 0, 60], q55: [110, 0, 0, 0, 95], q79: [90, 0, 0, 0, 80] } }; };
  return [
    { d: DM.ID, v: 2, demo: true, t: iso(t0 - 5 * 3600e3), n: 'Exemple', p: 'Alice', c: '3e A', r: avec(), ae: { chercher: 3, modeliser: 4, representer: 4, raisonner: 3, calculer: 4, communiquer: 3 }, k: {}, tr: traces(5400, 3, { 1: 600, 2: 620, 3: 900, 4: 840, 5: 780, 6: 800, 7: 860 }), e: 1 },
    { d: DM.ID, v: 2, demo: true, t: iso(t0 - 2 * 3600e3), n: 'Exemple', p: 'Bilal', c: '3e A',
      r: avec(bilal, ['q35', 'q79', 'q77']),
      ae: { chercher: 2, modeliser: 3, representer: 3, raisonner: 2, calculer: 3, communiquer: 2 }, k: {}, tr: traces(2700, 2, { 1: 420, 2: 300, 3: 380, 4: 520, 5: 400, 6: 360, 7: 320 }), e: 1 },
    { d: DM.ID, v: 2, demo: true, t: iso(LIMITE + 26 * 3600e3), n: 'Exemple', p: 'Chloé', c: '3e B',
      r: avec({ q11: '−12|−7|7|48|5|25|25|', q12b: '16−6\n10', q4b: '−{2×9/3×4}\n−{18/12}', q22a: 'Vrai|C\'est vrai car −2 + (−3) = −5.', q22b: 'Faux|C\'est faux. Contre-exemple : 5 − (−1) = 6.' }, ['q12c', 'q12d', 'q22c', 'q22d', 'q32', 'q33', 'q34', 'q35', 'q4c', 'q4d', 'q4e', 'q52', 'q53', 'q54', 'q55', 'q62', 'q63', 'q64', 'q65', 'q66', 'q67', 'q68', 'q73', 'q74', 'q75', 'q76', 'q77', 'q78', 'q79']),
      ae: { chercher: 2, calculer: 3 }, k: {}, tr: traces(960, 1, { 1: 380, 2: 200, 3: 120, 4: 160, 5: 60, 6: 40 }), e: 1 },
    { d: DM.ID, v: 2, demo: true, t: iso(t0 - 3600e3), n: 'Exemple', p: 'Dorian', c: '3e B',
      r: avec({ q22a: 'Vrai|C\'est vrai car la somme de deux nombres négatifs s\'obtient en additionnant leurs distances à zéro et en conservant le signe négatif ; le résultat est donc nécessairement négatif.',
                q22b: 'Faux|C\'est faux. Contre-exemple : en soustrayant le nombre −3 à 5, on obtient 5 − (−3) = 8, qui est strictement supérieur à 5.',
                q22c: 'Faux|C\'est faux. Contre-exemple : l\'opposé du nombre −7 est 7, qui est un nombre positif ; l\'opposé d\'un nombre négatif est toujours positif.',
                q22d: 'Vrai|C\'est vrai car le carré d\'un nombre est le produit de ce nombre par lui-même : les deux facteurs ayant le même signe, le produit est positif ou nul.',
                q74: am74 + 'une translation conserve l\'orientation de la figure, alors que la figure ② est inversée, ce qui caractérise une symétrie axiale.',
                q79: am79 + 'on applique la translation réciproque, c\'est-à-dire un déplacement de 5 unités vers la gauche puis de 3 unités vers le haut.',
                q55: 'Jade se trompe car, indubitablement, le tiers ne porte pas sur la mosaïque entière mais uniquement sur la fraction restante après le retrait des carreaux bleus, soit 3/5 ; la part jaune vaut donc 1/3 × 3/5 = 1/5.',
                q35: 'Non|Non, c\'est impossible car le score vaut 8b − 60 avec b le nombre de bonnes réponses, et 60 n\'est pas un multiple de 8, ce qui clôt la recherche.' }),
      ae: { chercher: 4, modeliser: 4, representer: 4, raisonner: 4, calculer: 4, communiquer: 4 }, k: { bonus_a: 'Théorème de Thalès' },
      tr: { o: Math.round(t0 / 1000) - 4000, s: 1, a: 540, h: [22, 1500], e: { 1: 60, 2: 70, 3: 80, 4: 90, 5: 80, 6: 80, 7: 80 }, f: { q22a: [2, 1, 140, 0, 4], q55: [1, 1, 215, 0, 3], q35: [0, 1, 150, 0, 2], q79: [3, 1, 160, 0, 5] } }, e: 1 },
    /* Enzo a recopié une bonne partie de la copie de Bilal : mêmes rédactions, mêmes erreurs. */
    { d: DM.ID, v: 2, demo: true, t: iso(t0 - 1.5 * 3600e3), n: 'Exemple', p: 'Enzo', c: '3e A',
      r: avec(Object.assign({}, bilal, { q22a: 'Vrai|C\'est vrai car quand on ajoute deux nombres négatifs on descend encore plus bas sur la droite.', q4b: '−{2×9/3×4}\n−{18/12}\n−{3/2}', q61: juste.q61, q63: juste.q63, q55: 'Jade se trompe car il ne faut pas enlever un tiers.' }), ['q35', 'q79', 'q73']),
      ae: { chercher: 3, modeliser: 3, representer: 3, raisonner: 3, calculer: 3, communiquer: 3 }, k: {}, tr: traces(1500, 1, { 1: 240, 2: 180, 3: 260, 4: 300, 5: 200, 6: 180, 7: 140 }), e: 1 }
  ];
}

DM.chargerCorrige({
  questions: QUESTIONS,
  planches: PLANCHES,
  verifs: VERIFS,
  mosaique: { b: 6, j: 3, ex: 'bbjwwbbjwwbbjww' },
  /* Ce que laissent dans une réponse les consignes cachées dans l'énoncé (voir PIEGES dans le fichier de contenu). */
  marques: { 1: ['indubitabl'], 2: ['clot la recherche'] },
  exemples: exemples
});

})(typeof window !== 'undefined' ? window : globalThis);
