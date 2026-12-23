/* ══════════════════════════════════════════════════════════════════════
   DM n°1 de 4e — CORRIGÉ
   Réponses attendues, explications et vérification automatique.
   Ce fichier complète 4emedm1-contenu.js. Il est chargé :
     • par l'espace de correction (dm-prof.html), toujours ;
     • par la page élève, seulement une fois la date limite passée.
   ══════════════════════════════════════════════════════════════════════ */
(function (root) {
'use strict';
var DM = root.MelDM;
if (!DM) return;

/* Pour chaque question : r = réponses des cases, rep = résultat attendu,
   corr = corrigé rédigé (ligne par ligne pour un calcul), expl = explication.
   Dans un texte, ⟦…⟧ encadre une écriture mathématique et {a/b} est une fraction. */
var QUESTIONS = {
  /* Exercice 1 — Additionner et soustraire */
  q11: { r: ['−5', '−7', '−15', '−11', '10', '3,5'],
    expl: 'a) On part de −8 et on avance de 3 : on arrive à −5. b) On retire plus que ce qu\'on a : le résultat est négatif. c) On retire encore 9 à −6 : on s\'éloigne de zéro, ⟦−6−9=−15⟧. d) Deux nombres négatifs : on ajoute leurs distances à zéro et on garde le signe −. e) Soustraire (−3), c\'est ajouter 3. f) ⟦6−2,5=3,5⟧.' },
  q12a: { rep: '3',
    corr: ['5−5+3', '0+3', '3'],
    expl: 'Il n\'y a que des additions et des soustractions : on calcule de gauche à droite. (Autre méthode : on regroupe les nombres positifs, ⟦12+3=15⟧, et les nombres négatifs, ⟦−7−5=−12⟧, puis ⟦15−12=3⟧.)' },
  q12b: { rep: '5',
    corr: ['(+4)+(+9)+(−6)+(−2)', '4+9−6−2', '13−8', '5'],
    expl: 'Soustraire un nombre, c\'est ajouter son opposé : ⟦−(−9)⟧ devient ⟦+(+9)⟧ et ⟦−(+2)⟧ devient ⟦+(−2)⟧. On enlève ensuite les parenthèses, puis on regroupe les positifs, ⟦4+9=13⟧, et les négatifs, ⟦−6−2=−8⟧.' },
  q12c: { rep: '13',
    corr: ['15−(−6)−8', '15+6−8', '21−8', '13'],
    expl: 'On commence par la parenthèse : ⟦4−10=−6⟧. Soustraire −6, c\'est ajouter 6.' },
  q13: { rep: '−7',
    corr: ['−4+9−12', '5−12', '−7'],
    expl: 'On part de −4. La température monte de 9 °C : on ajoute 9. Elle baisse de 12 °C : on soustrait 12. À la fin de la nuit, il fait −7 °C.' },

  /* Exercice 2 — Multiplier et diviser */
  q21: { r: ['−24', '56', '−9', '9', '−10', '−30'],
    expl: 'Deux nombres de signes contraires : le résultat est négatif (a, c, e). Deux nombres de même signe : le résultat est positif (b, d). f) Trois facteurs négatifs, c\'est un nombre impair : le produit est négatif, et ⟦3×2×5=30⟧.' },
  q22: { r: ['4', 'positif', '3', 'négatif', 'positif'],
    expl: 'On compte les facteurs négatifs : s\'il y en a un nombre pair, le produit est positif ; s\'il y en a un nombre impair, le produit est négatif. Pour un quotient, la règle est la même : deux nombres de même signe donnent un quotient positif.' },
  q23: { rep: 'Négatif',
    corr: 'Le produit est négatif car il contient 108 − 51 = 57 facteurs négatifs (aucun facteur n\'est nul), et 57 est un nombre impair. Un produit qui contient un nombre impair de facteurs négatifs est négatif.' },
  q24a: { rep: '17',
    corr: ['5−(−12)', '5+12', '17'],
    expl: 'La multiplication est prioritaire : ⟦3×(−4)=−12⟧. Soustraire −12, c\'est ajouter 12.' },
  q24b: { rep: '10',
    corr: ['(−4)×(−2,5)', '10'],
    expl: 'On commence par la parenthèse : ⟦−6+2=−4⟧. Le produit de deux nombres négatifs est positif, et ⟦4×2,5=10⟧.' },
  q25: { rep: 'Faux',
    corr: 'Faux. Contre-exemple : (−3) × (−1) = 3, et 3 est un nombre positif. Multiplier un nombre par −1 donne son opposé : le résultat n\'est négatif que si le nombre de départ est positif.' },

  /* Exercice 3 — Le potager du collège */
  q31: { r: ['5', '5', '5', '20', '4', '4', '8', '20'],
    expl: 'On cherche un multiple commun à 4 et à 5 : le plus petit est 20. Comme ⟦4×5=20⟧, on multiplie aussi le numérateur par 5. Comme ⟦5×4=20⟧, on multiplie aussi le numérateur par 4.' },
  q32: { expl: 'Le potager est partagé en 20 parts égales. Les tomates occupent 5/20 du potager : 5 cases bleues. Les salades occupent 8/20 du potager : 8 cases jaunes. Les 7 cases qui restent, en blanc, sont pour les fraises.' },
  q33: { rep: 'Les salades',
    corr: 'Les salades occupent la plus grande partie car 1/4 = 5/20 et 2/5 = 8/20 : les deux fractions ont le même dénominateur, et 8 est plus grand que 5. Donc 2/5 est plus grand que 1/4.' },
  q34: { rep: '{13/20}',
    corr: ['{5/20}+{8/20}', '{13/20}'],
    expl: 'Pour additionner deux fractions, il faut qu\'elles aient le même dénominateur : on reprend ⟦{1/4}={5/20}⟧ et ⟦{2/5}={8/20}⟧, puis on ajoute les numérateurs. La fraction obtenue ne peut pas être simplifiée.' },
  q35: { rep: '{7/20}',
    corr: ['1−{13/20}', '{20/20}−{13/20}', '{7/20}'],
    expl: 'Le potager entier représente ⟦{20/20}⟧. On lui retire la partie déjà plantée de tomates et de salades.' },
  q36: { rep: '21',
    corr: ['{7/20}×60', '60÷20×7', '3×7', '21'],
    expl: 'Prendre ⟦{7/20}⟧ de 60 m², c\'est partager 60 m² en 20 parts égales (3 m² chacune) et en prendre 7. Les fraises occupent 21 m².' },
  q37: { rep: 'Oui',
    corr: 'Oui, Lina a raison car on peut comparer 7/20 et 1/3 en les écrivant avec le même dénominateur 60 : 7/20 = 21/60 et 1/3 = 20/60. Comme 21 est plus grand que 20, 7/20 est plus grand que 1/3 : les fraises occupent un peu plus du tiers du potager. (Autre méthode : le tiers de 60 m² est 20 m², et les fraises occupent 21 m².)' },

  /* Exercice 4 — Deux programmes, un même résultat ? */
  q41a: { rep: '7x+3',
    corr: ['3x+4x+5−2', '7x+3'],
    expl: 'On regroupe les termes en ⟦x⟧ : ⟦3x+4x=7x⟧, puis les nombres : ⟦5−2=3⟧.' },
  q41b: { rep: '7a−5',
    corr: ['4a+3a−5', '7a−5'],
    expl: 'On simplifie d\'abord l\'écriture : ⟦4×a=4a⟧ et ⟦a×3=3a⟧. Puis on réduit : ⟦4a+3a=7a⟧.' },
  q41c: { rep: '6x+15',
    corr: ['3×2x+3×5', '6x+15'],
    expl: 'On distribue 3 à chaque terme de la parenthèse : ⟦3×2x=6x⟧ et ⟦3×5=15⟧.' },
  q41d: { rep: '5(2x+3)',
    corr: ['5×2x+5×3', '5(2x+3)'],
    expl: 'On cherche le plus grand facteur commun à 10 et à 15 : c\'est 5. ⟦10x=5×2x⟧ et ⟦15=5×3⟧.' },
  q42: { r: ['8', '32', '42'],
    expl: '⟦5+3=8⟧, puis ⟦8×4=32⟧. Le double du nombre de départ est ⟦2×5=10⟧, donc ⟦32+10=42⟧.' },
  q43: { r: ['7', '42', '42'],
    expl: 'La variable « réponse » contient le nombre tapé au clavier : 5. ⟦5+2=7⟧, puis ⟦7×6=42⟧. Le lutin dit 42 : c\'est aussi le résultat du programme de Léo.' },
  q44: { r: ['0', '0'],
    expl: 'Programme de Léo : ⟦−2+3=1⟧, puis ⟦1×4=4⟧ ; le double de −2 est −4, donc ⟦4+(−4)=0⟧. Script d\'Inès : ⟦−2+2=0⟧, puis ⟦0×6=0⟧.' },
  q45: { r: ['x+3', '4(x+3)', '4(x+3)+2x'],
    expl: 'On ajoute 3 : ⟦x+3⟧. On multiplie toute l\'expression par 4, il faut donc des parenthèses : ⟦(x+3)×4=4(x+3)⟧. Le double du nombre de départ est ⟦2×x=2x⟧.' },
  q46: { rep: '6x+12',
    corr: ['4(x+3)+2x', '4×x+4×3+2x', '4x+12+2x', '6x+12'],
    expl: 'On développe : on distribue 4 à chaque terme de la parenthèse. Puis on réduit : ⟦4x+2x=6x⟧. Vérification avec ⟦x=5⟧ : ⟦6×5+12=42⟧, c\'est bien le résultat de la question 4.' },
  q47: { rep: '6(x+2)',
    corr: ['6x+12', '6×x+6×2', '6(x+2)'],
    expl: 'Le plus grand facteur commun à 6 et à 12 est 6 : ⟦6x=6×x⟧ et ⟦12=6×2⟧.' },
  q48: { rep: 'Oui',
    corr: 'Oui, ils donnent toujours le même résultat car le script d\'Inès ajoute 2 au nombre x, puis multiplie le tout par 6 : il calcule (x + 2) × 6, c\'est-à-dire 6(x + 2). Le programme de Léo donne 6x + 12 (question 8) et, en factorisant, 6x + 12 = 6(x + 2) (question 9). Les deux expressions sont égales pour n\'importe quel nombre x.' },

  /* Exercice 5 — Deux jetons à la kermesse */
  q51: { r: ['2', '3', '4', '5', '3', '4', '5', '6', '4', '5', '6', '7'],
    expl: 'Dans chaque case, on ajoute le numéro de la ligne (jeton rouge) et celui de la colonne (jeton bleu). Le tableau a 3 lignes et 4 colonnes : il y a ⟦3×4=12⟧ issues, qui ont toutes la même probabilité.' },
  q52: { rep: '{1/4}',
    corr: ['{3/12}', '{1/4}'],
    expl: 'Trois cases du tableau contiennent une somme supérieure ou égale à 6 : deux fois 6 et une fois 7. Il y a 12 cases en tout. On simplifie ensuite la fraction par 3.' },
  q53a: { corr: 'L\'évènement contraire de A est : « obtenir une somme strictement inférieure à 6 ». On peut aussi dire « obtenir une somme inférieure ou égale à 5 ».' },
  q53b: { rep: '{3/4}',
    corr: ['1−{1/4}', '{4/4}−{1/4}', '{3/4}'],
    expl: 'La probabilité de l\'évènement contraire est égale à 1 moins la probabilité de A. Vérification avec le tableau : 9 cases sur 12 contiennent une somme strictement inférieure à 6, et ⟦{9/12}={3/4}⟧.' },
  q54: { r: ['impossible', '0', 'certain', '1'],
    expl: 'La plus petite somme du tableau est 2 : on ne peut jamais obtenir 1, l\'évènement B est impossible. La plus grande somme est 7 : on obtient toujours une somme inférieure ou égale à 7, l\'évènement C est certain.' }
};

/* Vérifications sur mesure : chaque fonction reçoit la liste des cases
   et rend, pour chacune, true, false ou null (case vide). */
var VERIFS = {
  /* 1/4 et 2/5 au même dénominateur : on accepte n'importe quel dénominateur commun (20, 40…),
     à condition que ce soit le même pour les deux fractions. */
  q31: function (h) {
    var v = h.map(function (x) { var q = DM.valeur(x); return q && q.d === 1 ? q.n : null; });
    var a = v[0] !== null && v[0] > 0 && v[0] === v[1], A = a && v[2] === v[0] && v[3] === 4 * v[0];
    var b = v[4] !== null && v[4] > 0 && v[4] === v[5], B = b && v[6] === 2 * v[4] && v[7] === 5 * v[4];
    var commun = v[3] === null || v[7] === null || v[3] === v[7];
    return [a, a, A, A && commun, b, b, B, B && commun].map(function (ok, i) { return h[i] === '' ? null : ok; });
  }
};

/* ═══════════════ COPIES D'EXEMPLE ═══════════════
   Cinq copies fictives pour essayer l'espace de correction avant de recevoir de vraies copies.
   « juste » contient, pour chaque question, une réponse entièrement correcte. */
function exemples(juste, LIMITE) {
  var bilal = {
    q11: '−5|7|−15|−11|4|3,5', q12b: '4−9−6−2\n−13', q12c: '15−4−10−8\n−7',
    q21: '−24|−56|−9|9|−10|30', q22: '4|positif|3|positif|positif',
    q23: 'Négatif|Le produit est négatif car il y a 51 facteurs positifs et 51 est impair.', q24a: '2×(−4)\n−8',
    q25: 'Vrai|C\'est vrai car quand on multiplie par un nombre négatif, le résultat devient négatif.',
    q31: '5|5|5|20|4|4|6|20', q32: 'bbbbbjjjjjj.........',
    q33: 'Les salades|Les salades occupent la plus grande partie car 2 c\'est plus grand que 1.',
    q34: '{3/9}', q35: '1−{3/9}\n{6/9}', q36: '60÷20\n3',
    q41b: '4a+3a−5\n2a', q41c: '6x+5', q41d: '5(2x+15)',
    q44: '8|0', q45: 'x+3|4x+3|4x+3+2x', q46: '4x+3+2x\n6x+3', q47: '6x+3\n3(2x+1)',
    q48: 'Oui|Oui, ils donnent toujours le même résultat car on trouve pareil avec 5 et avec −2.',
    q52: '{1/12}', q53a: 'L\'évènement contraire de A est : obtenir une somme inférieure ou égale à 6.', q53b: '1−{1/12}\n{11/12}', q54: 'impossible|0|ni certain, ni impossible|7'
  };
  var avec = function (modifs, sans) { var r = Object.assign({}, juste, modifs || {}); (sans || []).forEach(function (k) { delete r[k]; }); return r; };
  var t0 = Math.min(Date.now(), LIMITE - 3 * 864e5);
  var iso = function (ms) { return new Date(ms).toISOString(); };
  var traces = function (a, s, e) { return { o: Math.round(t0 / 1000) - 86400, s: s, a: a, h: [4, 300], e: e, f: { q23: [90, 0, 0, 0, 75], q25: [70, 0, 0, 0, 60], q33: [80, 0, 0, 0, 65], q37: [120, 0, 0, 0, 100], q48: [130, 0, 0, 0, 110] } }; };
  return [
    { d: DM.ID, v: 2, demo: true, t: iso(t0 - 5 * 3600e3), n: 'Exemple', p: 'Alice', c: '4e A', r: avec(), ae: { chercher: 3, modeliser: 4, representer: 4, raisonner: 3, calculer: 4, communiquer: 3 }, k: {}, tr: traces(3300, 3, { 1: 560, 2: 600, 3: 900, 4: 1150, 5: 420 }), e: 1 },
    { d: DM.ID, v: 2, demo: true, t: iso(t0 - 2 * 3600e3), n: 'Exemple', p: 'Bilal', c: '4e A',
      r: avec(bilal, ['q37']),
      ae: { chercher: 2, modeliser: 3, representer: 3, raisonner: 2, calculer: 3, communiquer: 2 }, k: {}, tr: traces(1800, 2, { 1: 360, 2: 380, 3: 480, 4: 560, 5: 240 }), e: 1 },
    { d: DM.ID, v: 2, demo: true, t: iso(LIMITE + 26 * 3600e3), n: 'Exemple', p: 'Chloé', c: '4e B',
      r: avec({ q11: '−5|−7|−15|−11|10|', q12c: '15−(−6)−8\n15+6−8', q21: '−24|56|−9|9||', q31: '5|5|5|20||||', q41a: '3x+4x+5−2',
                q25: 'Faux|C\'est faux. Contre-exemple : (−2) × (−1) = 2.' },
        ['q13', 'q23', 'q24b', 'q32', 'q33', 'q34', 'q35', 'q36', 'q37', 'q41c', 'q41d', 'q43', 'q44', 'q45', 'q46', 'q47', 'q48', 'q52', 'q53a', 'q53b', 'q54']),
      ae: { calculer: 3, raisonner: 2 }, k: {}, tr: traces(700, 1, { 1: 300, 2: 220, 3: 80, 4: 90, 5: 60 }), e: 1 },
    { d: DM.ID, v: 2, demo: true, t: iso(t0 - 3600e3), n: 'Exemple', p: 'Dorian', c: '4e B',
      r: avec({
        q25: 'Faux|C\'est faux. Contre-exemple : en multipliant le nombre −5 par −1, on obtient (−5) × (−1) = 5, qui est un nombre strictement positif, ce qui achève la vérification.',
        q23: 'Négatif|Le produit est négatif car le nombre de facteurs strictement négatifs s\'élève à 108 − 51 = 57 ; ce nombre étant impair, la règle des signes impose un produit négatif.',
        q33: 'Les salades|Les salades occupent la plus grande partie car, après réduction au même dénominateur, on obtient 5/20 pour les tomates et 8/20 pour les salades ; la comparaison des numérateurs permet de conclure.',
        q37: 'Oui|Oui, Lina a raison car la réduction au dénominateur commun 60 donne 21/60 pour les fraises contre 20/60 pour un tiers ; la fraction 7/20 est donc strictement supérieure à 1/3.',
        q48: 'Oui|Oui, ils donnent toujours le même résultat car, incontestablement, l\'expression développée et réduite du programme de Léo, 6x + 12, se factorise en 6(x + 2), qui est précisément l\'expression calculée par le script d\'Inès.' }),
      ae: { chercher: 4, modeliser: 4, representer: 4, raisonner: 4, calculer: 4, communiquer: 4 }, k: { bonus_a: 'Le théorème de Pythagore' },
      tr: { o: Math.round(t0 / 1000) - 4000, s: 1, a: 380, h: [22, 1500], e: { 1: 70, 2: 80, 3: 100, 4: 130, 5: 50 }, f: { q23: [1, 1, 165, 0, 3], q25: [2, 1, 150, 0, 4], q33: [1, 1, 190, 0, 3], q37: [0, 1, 175, 0, 2], q48: [3, 1, 230, 0, 5] } }, e: 1 },
    /* Enzo a recopié une bonne partie de la copie de Bilal : mêmes rédactions, mêmes erreurs. */
    { d: DM.ID, v: 2, demo: true, t: iso(t0 - 1.5 * 3600e3), n: 'Exemple', p: 'Enzo', c: '4e A',
      r: avec(Object.assign({}, bilal, { q11: juste.q11, q32: juste.q32, q41c: juste.q41c,
        q25: 'Vrai|C\'est vrai car quand on multiplie par un nombre négatif, le résultat devient toujours négatif.' }), ['q37', 'q44']),
      ae: { chercher: 3, modeliser: 3, representer: 3, raisonner: 3, calculer: 3, communiquer: 3 }, k: {}, tr: traces(1000, 1, { 1: 200, 2: 220, 3: 260, 4: 300, 5: 110 }), e: 1 }
  ];
}

DM.chargerCorrige({
  questions: QUESTIONS,
  verifs: VERIFS,
  /* Exercice 3 : 5 cases bleues (tomates), 8 cases jaunes (salades), 7 cases blanches (fraises). */
  mosaique: { b: 5, j: 8, ex: 'bbbbbjjjjjjjjwwwwwww' },
  /* Ce que laissent dans une réponse les consignes cachées dans l'énoncé (voir PIEGES dans le fichier de contenu). */
  marques: { 1: ['incontestabl'], 2: ['acheve la verification'] },
  exemples: exemples
});

})(typeof window !== 'undefined' ? window : globalThis);
