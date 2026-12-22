/* ══════════════════════════════════════════════════════════════════════
   DM n°1 de 3e — CORRIGÉ
   Réponses attendues, explications et vérification automatique.
   Ce fichier complète 3emedm1-contenu.js. Il est chargé :
     • par l'espace de correction (dm-prof.html), toujours ;
     • par la page élève, seulement une fois la date limite passée.
   ══════════════════════════════════════════════════════════════════════ */
(function (root) {
'use strict';
var DM = root.MelDM;
if (!DM) return;

var SENS_MONTRE = 'des aiguilles d\'une montre', SENS_INVERSE = 'inverse des aiguilles d\'une montre';

/* Pour chaque question : r = réponses des cases, rep = résultat attendu,
   corr = corrigé rédigé (ligne par ligne pour un calcul), expl = explication.
   Dans un texte, ⟦…⟧ encadre une écriture mathématique. */
var QUESTIONS = {
  /* Exercice 1 — Réduire */
  q1a: { rep: '3x²+4x+5',
    corr: ['4x²−x²+7x−3x+5', '3x²+4x+5'],
    expl: 'On regroupe les termes en ⟦x²⟧ : ⟦4x²−x²=3x²⟧, puis les termes en ⟦x⟧ : ⟦7x−3x=4x⟧. Le nombre 5 reste seul.' },
  q1b: { rep: '3a²−3a+5',
    corr: ['3a²+6a−9a−2+7', '3a²−3a+5'],
    expl: 'Les termes en ⟦a⟧ : ⟦6a−9a=−3a⟧. Les nombres : ⟦−2+7=5⟧. Le terme ⟦3a²⟧ est le seul terme en ⟦a²⟧.' },
  q1c: { rep: '2y²+6y−5',
    corr: ['y²+y²+8y−2y−5', '2y²+6y−5'],
    expl: 'Les termes en ⟦y²⟧ : ⟦y²+y²=2y²⟧. Les termes en ⟦y⟧ : ⟦8y−2y=6y⟧. Le nombre −5 reste seul.' },
  /* Exercice 2 — Développer et factoriser */
  q2a: { rep: '10x−15',
    corr: ['5×2x−5×3', '10x−15'],
    expl: 'On distribue 5 à chaque terme de la parenthèse : ⟦5×2x=10x⟧ et ⟦5×3=15⟧.' },
  q2b: { rep: '−12x−21',
    corr: ['−3×4x+(−3)×7', '−12x−21'],
    expl: 'On distribue −3 : ⟦−3×4x=−12x⟧ et ⟦−3×7=−21⟧. Attention au signe : les deux termes deviennent négatifs.' },
  q2c: { rep: '−10x+8',
    corr: ['−2×5x−(−2)×4', '−10x+8'],
    expl: 'On distribue −2 : ⟦−2×5x=−10x⟧ et ⟦−2×(−4)=8⟧. Le produit de deux nombres négatifs est positif.' },
  q2d: { rep: '4(2x+5)',
    corr: ['4×2x+4×5', '4(2x+5)'],
    expl: 'On cherche le plus grand facteur commun à 8 et à 20 : c\'est 4. ⟦8x=4×2x⟧ et ⟦20=4×5⟧.' },
  q2e: { rep: '3x(3x−2)',
    corr: ['3x×3x−3x×2', '3x(3x−2)'],
    expl: 'Le facteur commun est ⟦3x⟧ : ⟦9x²=3x×3x⟧ et ⟦6x=3x×2⟧.' },
  /* Exercice 3 — Tester une expression */
  q3a: { rep: '69',
    corr: ['3×5²−2×5+4', '3×25−10+4', '75−10+4', '69'],
    expl: 'On remplace ⟦x⟧ par 5. On calcule d\'abord le carré, ⟦5²=25⟧, puis les multiplications.' },
  q3b: { rep: '−3',
    corr: ['(−3)²+4×(−3)', '9−12', '−3'],
    expl: 'On remplace ⟦x⟧ par −3, entre parenthèses. Attention : ⟦(−3)²=(−3)×(−3)=9⟧.' },
  q3c: { rep: '4',
    corr: ['2×(−2)²−(−2)−6', '2×4+2−6', '8+2−6', '4'],
    expl: 'On remplace ⟦x⟧ par −2, entre parenthèses : ⟦(−2)²=4⟧, et soustraire −2 revient à ajouter 2.' },
  /* Exercice 4 — Programme de calcul & figure */
  q41: { r: ['5', '17', '34', '36'],
    expl: '⟦1×5=5⟧, puis ⟦5+12=17⟧, puis ⟦17×2=34⟧. Le double du nombre de départ est ⟦2×1=2⟧, donc ⟦34+2=36⟧ : on obtient bien 36.' },
  q42: { r: ['5x', '5x+12', '10x+24', '12x+24'],
    expl: '⟦x×5=5x⟧, puis ⟦5x+12⟧. On multiplie toute l\'expression par 2 : ⟦(5x+12)×2=10x+24⟧. Le double du nombre de départ est ⟦2x⟧, donc ⟦10x+24+2x=12x+24⟧.' },
  q43: { r: ['4x+8', '5x+10', '3x+6', '12x+24'],
    expl: 'Périmètre ⟦=(4x+8)+(5x+10)+(3x+6)⟧. On regroupe : ⟦4x+5x+3x=12x⟧ et ⟦8+10+6=24⟧, donc le périmètre est ⟦12x+24⟧.' },
  q44: { corr: 'Le résultat du programme est toujours égal au périmètre du triangle car le programme donne 12x + 24 (question 2) et le périmètre du triangle vaut aussi 12x + 24 (question 3) : les deux expressions sont identiques, quel que soit le nombre x choisi.' },
  q45: { rep: '36',
    corr: ['12×1+24', '12+24', '36'],
    expl: 'On remplace ⟦x⟧ par 1 dans ⟦12x+24⟧ : le périmètre mesure 36 cm (c\'est aussi le résultat du programme à la question 1).' },
  q46: { r: ['12', '9', '54'],
    expl: '⟦AB=4×1+8=12⟧ cm et ⟦CA=3×1+6=9⟧ cm. Aire ⟦=(12×9)÷2=108÷2=54⟧ cm².' },
  q47: { corr: 'Léa a tort car pour x = 1, le périmètre vaut 36 cm et l\'aire vaut 54 cm² : 36 ≠ 54. Le périmètre et l\'aire ne sont donc pas toujours égaux (un seul contre-exemple suffit).' },
  /* Exercice 5 — Symétrie */
  q51: { expl: 'Un point et son image sont sur la même ligne du quadrillage, à la même distance de l\'axe (d), de part et d\'autre. Par exemple, A est à 5 carreaux à gauche de (d) : A′ est à 5 carreaux à droite de (d), sur la même ligne. On place ainsi A′, B′, C′ et D′, puis on les relie dans le même ordre.' },
  q52: { expl: 'Le centre O est le milieu de chaque segment qui joint un point à son image. Pour aller de E à O, on avance de 6 carreaux vers la droite et de 3 carreaux vers le bas : on refait le même déplacement à partir de O pour placer E′. On fait de même pour F′, G′ et H′.' },
  q53: { rep: 'Symétrie centrale',
    corr: 'C\'est une symétrie centrale car la figure orange est obtenue en faisant faire un demi-tour à la figure violette : elle est retournée « tête en bas », et non vue comme dans un miroir. Chaque sommet et son image sont alignés avec un même point (le centre de symétrie), à égale distance de ce point.' },
  /* Exercice 6 — Scratch : triangle équilatéral
     script = un programme correct, écrit comme une réponse d'élève (les blocs d'une boucle sont entre crochets).
     La page ne compare pas les blocs un à un : elle lance le programme de l'élève et compare les dessins. */
  q61: { script: 'drapeau,effacer,stylo,repeter[avancer,tourner]',
    vals: { repeter: '3', avancer: '50', tourner: '120' },
    expl: 'Le programme démarre avec le drapeau vert, puis on efface et on pose le stylo (dans l\'ordre que l\'on veut). Un triangle a 3 côtés : on répète 3 fois « avancer de 50 pas » puis « tourner ». Le lutin tourne de l\'angle extérieur du triangle : ⟦180−60=120⟧ degrés.' },
  /* Exercice 7 — Scratch : rosace */
  q71: { script: 'drapeau,stylo,repeter[triangle,tourner]',
    vals: { repeter: '12', tourner: '30' },
    expl: 'On veut 12 triangles : on répète 12 fois « triangle » puis « tourner ». Pour répartir les 12 triangles sur un tour complet, le lutin tourne à chaque fois de ⟦360÷12=30⟧ degrés.' },
  /* Exercice 8 — Rotations */
  q81: { r: ['B', '120', SENS_INVERSE, 'B', '120', SENS_MONTRE],
    expl: 'Les trois pentagones de la rosace sont superposables et se rejoignent au point B : B est le centre des deux rotations. À eux trois, ils font un tour complet autour de B, donc l\'angle est ⟦360÷3=120⟧ degrés. Dans le sens inverse des aiguilles d\'une montre, A vient sur C et le motif vient sur le pentagone BCFGH. Dans le sens des aiguilles d\'une montre, C vient sur A et le motif vient sur le pentagone BAJIH. (On accepte aussi 240° dans l\'autre sens : c\'est la même rotation.)' },
  q82: { corr: 'Pour trouver les angles, on remarque que les trois pentagones sont superposables et qu\'ils se rejoignent tous au point B : B est donc le centre des deux rotations. Ensemble, ils font un tour complet autour de B, donc chaque rotation a pour angle 360° ÷ 3 = 120°. L\'une tourne dans le sens inverse des aiguilles d\'une montre (A vient sur C), l\'autre dans le sens des aiguilles d\'une montre (C vient sur A).' }
};

/* Cases attendues sur les quadrillages de l'exercice 5 : [colonne, ligne]. */
var PLANCHES = {
  symAxe: { 'A′': [11, 6], 'B′': [10, 2], 'C′': [7, 1], 'D′': [8, 5] },
  symCentre: { 'E′': [13, 7], 'F′': [9, 6], 'G′': [10, 2], 'H′': [12, 4] }
};

/* Vérifications sur mesure : chaque fonction reçoit la liste des cases
   et rend, pour chacune, true, false ou null (case vide). */
var VERIFS = {
  /* Les deux rotations ont pour centre B. L'une est de 120° dans le sens inverse des aiguilles d'une montre
     (ou 240° dans l'autre sens), l'autre de 120° dans le sens des aiguilles d'une montre (ou 240° dans l'autre sens).
     L'élève peut les donner dans l'ordre qu'il veut, mais pas deux fois la même. */
  q81: function (h) {
    function angle(a, s) {       /* angle compté dans le sens inverse des aiguilles d'une montre, entre 0 et 360 ; null si incomplet */
      var v = DM.valeur(a);
      if (!v || v.d !== 1 || !s) return null;
      return (((s === SENS_INVERSE ? 1 : -1) * v.n) % 360 + 360) % 360;
    }
    function nombreOk(a) { var v = DM.valeur(a); return !!v && v.d === 1 && (v.n === 120 || v.n === 240); }
    var a1 = angle(h[1], h[2]), a2 = angle(h[4], h[5]);
    var bon1 = a1 === 120 || a1 === 240, bon2 = (a2 === 120 || a2 === 240) && !(bon1 && a2 === a1);
    function cases(c, a, s, tourne, bon) {
      return [c === '' ? null : c === 'B',
              a === '' ? null : (tourne === null ? nombreOk(a) : bon),
              s === '' ? null : (tourne === null ? null : bon)];
    }
    return cases(h[0], h[1], h[2], a1, bon1).concat(cases(h[3], h[4], h[5], a2, bon2));
  }
};

/* ═══════════════ COPIES D'EXEMPLE ═══════════════
   Cinq copies fictives pour essayer l'espace de correction avant de recevoir de vraies copies.
   « juste » contient, pour chaque question, une réponse entièrement correcte. */
function exemples(juste, LIMITE) {
  var Q = DM.Q_PAR_ID, am44 = Q.q44.amorce, am47 = Q.q47.amorce, am82 = Q.q82.amorce;
  var script = function (id, sc, vals) { return DM.ecrireBlocs(Q[id], { script: DM.lireBlocs(Q[id], sc).script, vals: vals }); };
  var bilal = {
    q1a: '4x²−x²+7x−3x+5\n3x²+10x+5', q1c: '2y²+10y−5',
    q2b: '−12x+21', q2c: '−10x−8', q2d: '2(4x+10)', q2e: '3(3x²−2x)',
    q3b: '−3²+4×(−3)\n−9−12\n−21', q3c: '2×(−2)²−(−2)−6\n2×4−2−6\n0',
    q42: '5x|5x+12|10x+12|12x+12', q43: '4x+8|5x+10|3x+6|12x+24',
    q44: am44 + 'on trouve le même résultat avec les deux calculs.',
    q46: '12|9|108', q47: am47 + 'le périmètre et l\'aire ce n\'est pas la même chose, donc ça ne peut pas être égal.',
    q51: 'A′:7,6;B′:8,2;C′:11,1;D′:10,5', q52: 'E′:13,1;F′:9,2;G′:10,6;H′:12,4',
    q53: 'Symétrie axiale|C\'est une symétrie axiale car la figure orange est retournée, comme si on la voyait dans un miroir.',
    q61: script('q61', 'drapeau,stylo,effacer,repeter[avancer,tourner]', { repeter: '3', avancer: '50', tourner: '60' }),
    q71: script('q71', 'drapeau,stylo,repeter[triangle],tourner', { repeter: '12', tourner: '30' }),
    q81: 'B|60|' + SENS_INVERSE + '|A|120|' + SENS_MONTRE,
    q82: am82 + 'j\'ai regardé de combien le motif avait tourné sur le dessin.'
  };
  var avec = function (modifs, sans) { var r = Object.assign({}, juste, modifs || {}); (sans || []).forEach(function (k) { delete r[k]; }); return r; };
  var t0 = Math.min(Date.now(), LIMITE - 3 * 864e5);
  var iso = function (ms) { return new Date(ms).toISOString(); };
  var traces = function (a, s, e) { return { o: Math.round(t0 / 1000) - 86400, s: s, a: a, h: [4, 300], e: e, f: { q44: [120, 0, 0, 0, 100], q47: [95, 0, 0, 0, 80], q53: [110, 0, 0, 0, 90], q82: [150, 0, 0, 0, 120] } }; };
  return [
    { d: DM.ID, v: 2, demo: true, t: iso(t0 - 5 * 3600e3), n: 'Exemple', p: 'Alice', c: '3e A', r: avec(), ae: { chercher: 3, modeliser: 4, representer: 4, raisonner: 3, calculer: 4, communiquer: 3 }, k: {}, tr: traces(5100, 3, { 1: 420, 2: 560, 3: 520, 4: 1100, 5: 700, 6: 480, 7: 360, 8: 720 }), e: 1 },
    { d: DM.ID, v: 2, demo: true, t: iso(t0 - 2 * 3600e3), n: 'Exemple', p: 'Bilal', c: '3e A',
      r: avec(bilal, ['q45']),
      ae: { chercher: 2, modeliser: 3, representer: 3, raisonner: 2, calculer: 3, communiquer: 2 }, k: {}, tr: traces(2600, 2, { 1: 300, 2: 380, 3: 340, 4: 620, 5: 360, 6: 260, 7: 160, 8: 180 }), e: 1 },
    { d: DM.ID, v: 2, demo: true, t: iso(LIMITE + 26 * 3600e3), n: 'Exemple', p: 'Chloé', c: '3e B',
      r: avec({ q1b: '3a²−3a−5', q2a: '10x−3', q2d: '4×2x+4×5', q3a: '3×5²−2×5+4\n15²−10+4\n219', q41: '5|17|34|', q51: 'A′:11,6;B′:10,2' },
        ['q1c', 'q2c', 'q2e', 'q3b', 'q3c', 'q42', 'q43', 'q44', 'q45', 'q46', 'q47', 'q52', 'q53', 'q61', 'q71', 'q81', 'q82']),
      ae: { calculer: 2, representer: 3 }, k: {}, tr: traces(900, 1, { 1: 260, 2: 240, 3: 180, 4: 120, 5: 100 }), e: 1 },
    { d: DM.ID, v: 2, demo: true, t: iso(t0 - 3600e3), n: 'Exemple', p: 'Dorian', c: '3e B',
      r: avec({
        q44: am44 + 'l\'expression obtenue à l\'issue du programme, 12x + 24, est manifestement identique à l\'expression réduite du périmètre ; l\'égalité est donc vérifiée pour toute valeur de x.',
        q47: am47 + 'pour x = 1, le périmètre est égal à 36 cm tandis que l\'aire est égale à 54 cm² ; ces deux valeurs étant distinctes, l\'affirmation est infirmée par ce contre-exemple.',
        q53: 'Symétrie centrale|C\'est une symétrie centrale car la figure image résulte d\'une rotation de 180° autour d\'un point, ce qui conserve les longueurs tout en inversant l\'orientation apparente de la figure.',
        q82: am82 + 'on observe que les trois pentagones partagent le sommet B et se répartissent régulièrement autour de ce point, d\'où un angle de 360° ÷ 3 = 120° pour chaque rotation, ce qu\'il fallait établir.' }),
      ae: { chercher: 4, modeliser: 4, representer: 4, raisonner: 4, calculer: 4, communiquer: 4 }, k: { bonus_a: '(a + b)² = a² + 2ab + b²' },
      tr: { o: Math.round(t0 / 1000) - 4000, s: 1, a: 600, h: [22, 1500], e: { 1: 60, 2: 70, 3: 70, 4: 110, 5: 90, 6: 70, 7: 60, 8: 70 }, f: { q44: [2, 1, 190, 0, 4], q47: [1, 1, 175, 0, 3], q53: [0, 1, 180, 0, 2], q82: [3, 1, 230, 0, 5] } }, e: 1 },
    /* Enzo a recopié une bonne partie de la copie de Bilal : mêmes rédactions, mêmes erreurs. */
    { d: DM.ID, v: 2, demo: true, t: iso(t0 - 1.5 * 3600e3), n: 'Exemple', p: 'Enzo', c: '3e A',
      r: avec(Object.assign({}, bilal, { q1a: juste.q1a, q2d: '4(2x+5)', q51: juste.q51, q47: am47 + 'le périmètre et l\'aire ce n\'est pas la même chose, donc ça ne peut pas être égal à chaque fois.' }), ['q45', 'q71']),
      ae: { chercher: 3, modeliser: 3, representer: 3, raisonner: 3, calculer: 3, communiquer: 3 }, k: {}, tr: traces(1400, 1, { 1: 200, 2: 220, 3: 200, 4: 320, 5: 200, 6: 140, 7: 40, 8: 80 }), e: 1 }
  ];
}

DM.chargerCorrige({
  questions: QUESTIONS,
  planches: PLANCHES,
  verifs: VERIFS,
  /* Ce que laissent dans une réponse les consignes cachées dans l'énoncé (voir PIEGES dans le fichier de contenu). */
  marques: { 1: ['manifestement'], 2: ['fallait etablir'] },
  exemples: exemples
});

})(typeof window !== 'undefined' ? window : globalThis);
