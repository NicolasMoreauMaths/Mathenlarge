/* Le moteur, sans navigateur, sur ce qu'apporte le DM n°1 : calcul littéral, cases « petit calcul »,
   programmes Scratch (lecture, exécution, comparaison des dessins) et vérification sur mesure de l'exercice 8. */
const { charger, devoir } = require('./outils');
const DM = charger(devoir('dm1_3eme_2027'), true);
let ko = 0;
const ok = (c, m) => { console.log((c ? 'ok    ' : 'ECHEC ') + m); if (!c) ko++; };
const Q = DM.Q_PAR_ID, V = (id, s) => DM.verifier(Q[id], s);

// ── Calcul littéral ──
const egal = (a, b) => DM.pEq(DM.poly(a), DM.poly(b));
ok(egal('4x²+7x−x²−3x+5', '3x²+4x+5') && egal('5(2x−3)', '10x−15') && egal('−3(4x+7)', '−12x−21') && egal('3x(3x−2)', '9x²−6x') && egal('(5x+12)×2+2x', '12x+24'),
  'égalités littérales reconnues (réduction, développement, produit par x)');
ok(!egal('3x²+4x+5', '3x²+4x−5') && !egal('2x', 'x²') && !egal('5(2x−3)', '10x−3'), 'expressions différentes : non égales');
ok(DM.poly('3x+') === null && DM.poly('(x+1') === null && DM.poly('3÷x') === null, 'écritures incomplètes ou impossibles : illisibles, pas « fausses »');
ok(DM.valeur('3×5²−2×5+4').n === 69 && DM.valeur('3x') === null, 'le calcul numérique marche toujours ; une lettre n\'a pas de valeur');
ok(DM.formeLit('3x²+4x+5') === 'red' && DM.formeLit('4x²−x²+7x−3x+5') === 'autre' && DM.formeLit('4(2x+5)') === 'fact' && DM.formeLit('2(4x+10)') === 'factpart' && DM.formeLit('x(9x−6)') === 'factpart',
  'forme d\'une expression : réduite, factorisée, factorisée « pas jusqu\'au bout »');
ok(V('q1a', '4x²−x²+7x−3x+5\n3x²+4x+5').note === 'ok' && V('q1a', '3x²+4x+5').note === 'ok', 'exercice 1 : réponse réduite juste');
ok(V('q1a', '4x²−x²+7x−3x+5').note === 'part', 'exercice 1 : expression juste mais pas réduite → partiel');
ok(V('q1a', '3x²+10x+5').note === 'ko' && V('q1a', '3x²+4x+5\n12x').note !== 'ok', 'exercice 1 : erreur de calcul → faux');
ok(V('q2a', '10x−15').note === 'ok' && V('q2a', '5×2x−5×3').note === 'part' && V('q2a', '10x−3').note === 'ko', 'exercice 2 : développer');
ok(V('q2d', '4(2x+5)').note === 'ok' && V('q2d', '(2x+5)×4').note === 'ok' && V('q2d', '2(4x+10)').note === 'part' && V('q2d', '4×2x+4×5').note === 'part' && V('q2d', '4(2x+4)').note === 'ko',
  'exercice 2 : factoriser (ordre des facteurs libre, factorisation incomplète = partiel)');
ok(V('q2e', '3x(3x−2)').note === 'ok' && V('q2e', '3(3x²−2x)').note === 'part' && V('q2e', 'x(9x−6)').note === 'part', 'exercice 2 : le facteur commun doit être 3x');
ok(V('q3b', '(−3)²+4×(−3)\n9−12\n−3').note === 'ok' && V('q3b', '−3²+4×(−3)\n−9−12\n−21').note === 'ko', 'exercice 3 : le carré d\'un nombre négatif');

// ── Cases « petit calcul » ──
ok(JSON.stringify(V('q41', '1×5=5|5+12=17|17×2=34|34+2×1=36').det) === '[true,true,true,true]' && JSON.stringify(V('q41', '5|17|34|36').det) === '[true,true,true,true]',
  'programme de calcul : on accepte le résultat seul ou le calcul détaillé');
ok(JSON.stringify(V('q41', '1×5=6|5+12=17|17×2=34|36').det) === '[false,true,true,true]', 'une égalité fausse dans une case est repérée');
ok(JSON.stringify(V('q42', 'x×5=5x|5x+12|(5x+12)×2=10x+24|10x+24+2x=12x+24').det) === '[true,true,true,true]', 'même chose avec x');
ok(JSON.stringify(V('q43', '8+4x|5x+10|3x+6|4x+8+5x+10+3x+6').det) === '[true,true,true,false]' && V('q43', '4x+8|5x+10|3x+6|12x+24').note === 'ok', 'périmètre : la somme doit être réduite');

// ── Scratch : lecture et écriture d'un programme ──
const lu = DM.lireBlocs(Q.q61, 'drapeau,effacer,repeter[avancer,tourner],stylo|avancer:50,repeter:3');
ok(lu.script.length === 4 && lu.script[2].dans.length === 2 && lu.vals.avancer === '50' && DM.ecrireBlocs(Q.q61, lu) === 'drapeau,effacer,repeter[avancer,tourner],stylo|avancer:50,repeter:3', 'un programme se lit et se réécrit à l\'identique');
const tordu = DM.lireBlocs(Q.q61, 'drapeau,drapeau,inconnu,avancer[stylo],repeter[repeter[tourner|x:1,repeter:abc');
ok(DM.blocsPoses(tordu.script).join() === 'drapeau,avancer,stylo,repeter,tourner' && tordu.vals.x === undefined, 'réponse abîmée : pas de bloc en double ni inconnu, jamais d\'erreur (' + DM.blocsPoses(tordu.script).join() + ')');
ok(DM.ecrireBlocs(Q.q61, DM.lireBlocs(Q.q61, '')) === '' && DM.etat(Q.q61, '') === 'vide' && DM.etat(Q.q61, 'drapeau|') === 'partiel', 'programme vide : réponse vide');

// ── Scratch : on juge le dessin, pas l'ordre des blocs ──
const bon = (id, s) => V(id, s).note;
const T = 'avancer:50,repeter:3,tourner:120';
ok(['drapeau,effacer,stylo,repeter[avancer,tourner]|' + T, 'drapeau,stylo,effacer,repeter[avancer,tourner]|' + T, 'drapeau,effacer,stylo,repeter[tourner,avancer]|' + T,
    'drapeau,effacer,repeter[stylo,avancer,tourner]|' + T, 'drapeau,effacer,stylo,repeter[avancer,tourner]|avancer:50,repeter:3,tourner:240'].every(s => bon('q61', s) === 'ok'),
  'triangle : cinq programmes différents qui tracent le bon triangle sont tous justes (dont « tourner de 240° »)');
ok(V('q61', 'drapeau,effacer,stylo,repeter[avancer,tourner]|avancer:50,repeter:6,tourner:120').det.repasse && bon('q61', 'drapeau,effacer,stylo,repeter[avancer,tourner]|avancer:50,repeter:6,tourner:120') === 'part',
  'triangle : répéter 6 fois trace la bonne figure en repassant → partiel');
ok(V('q61', 'drapeau,effacer,stylo,repeter[avancer,tourner]|avancer:50,repeter:3,tourner:60').det.structure && bon('q61', 'drapeau,effacer,stylo,repeter[avancer,tourner]|avancer:50,repeter:3,tourner:60') === 'part',
  'triangle : bon assemblage, angle de 60° → partiel, « ce sont les valeurs »');
ok(V('q61', 'drapeau,stylo,repeter[avancer,tourner],effacer|' + T).det.valeurs && !V('q61', 'drapeau,stylo,repeter[avancer,tourner],effacer|' + T).det.dessin, 'triangle : « effacer tout » à la fin → rien à l\'écran, « c\'est l\'assemblage »');
ok(!V('q61', 'effacer,stylo,repeter[avancer,tourner],drapeau|' + T).det.demarre, 'triangle : sans le drapeau en premier, le programme ne démarre pas');
ok(bon('q61', 'drapeau,stylo,repeter[avancer,tourner]|' + T) === 'part' && !V('q61', 'drapeau,stylo,repeter[avancer,tourner]|' + T).det.tous, 'triangle : bonne figure mais un bloc oublié → partiel');
ok(bon('q61', 'drapeau,effacer,stylo,repeter[avancer],tourner|avancer:10,repeter:9,tourner:5') === 'ko', 'triangle : mauvais assemblage et mauvaises valeurs → faux');
ok(bon('q71', 'drapeau,stylo,repeter[triangle,tourner]|repeter:12,tourner:30') === 'ok' && bon('q71', 'drapeau,stylo,repeter[tourner,triangle]|repeter:12,tourner:330') === 'ok', 'rosace : 30° ou 330°, triangle avant ou après « tourner »');
ok(bon('q71', 'drapeau,stylo,repeter[triangle,tourner]|repeter:6,tourner:60') === 'part' && bon('q71', 'drapeau,stylo,repeter[triangle],tourner|repeter:12,tourner:30') === 'part', 'rosace : 6 triangles, ou « tourner » hors de la boucle → partiel');
const long = DM.executer(Q.q71, DM.lireBlocs(Q.q71, 'drapeau,stylo,repeter[triangle,tourner]|repeter:9999,tourner:7'));
ok(long.trop === true, 'programme interminable : arrêté sans bloquer la page');
const ex = DM.executer(Q.q61, DM.blocsAttendus(Q.q61));
ok(ex.segs.length === 3 && Math.abs(ex.x) < 1e-6 && Math.abs(ex.y) < 1e-6 && /<line class="sc-trait"/.test(DM.sceneHTML(ex)), 'exécution du corrigé : 3 traits, le lutin revient au départ');
ok(/Le programme trace bien/.test(DM.bilanBlocs(V('q61', DM.reponsesJustes().q61))) && /rd-scene/.test(DM.rendu(Q.q61, DM.reponsesJustes().q61, V('q61', DM.reponsesJustes().q61))) && /répéter \[3\] fois \{/.test(DM.resumeTexte(Q.q61, DM.reponsesJustes().q61)),
  'rendu pour le professeur : script, dessin, bilan en une phrase, résumé en texte');

// ── Exercice 8 : deux rotations de centre B ──
const M = 'des aiguilles d\'une montre', I = 'inverse des aiguilles d\'une montre';
const det = (s) => JSON.stringify(V('q81', s).det);
ok(det('B|120|' + I + '|B|120|' + M) === '[true,true,true,true,true,true]' && det('B|120|' + M + '|B|120|' + I) === '[true,true,true,true,true,true]', 'exercice 8 : les deux rotations dans un ordre ou dans l\'autre');
ok(det('B|240|' + M + '|B|240|' + I) === '[true,true,true,true,true,true]' && det('B|120|' + I + '|B|240|' + I) === '[true,true,true,true,true,true]', 'exercice 8 : 240° dans l\'autre sens est accepté');
ok(det('B|120|' + M + '|B|240|' + I) === '[true,true,true,true,false,false]', 'exercice 8 : deux fois la même rotation → la seconde est refusée');
ok(V('q81', 'A|72|' + M + '|B|144|' + M).note !== 'ok', 'exercice 8 : l\'ancien corrigé (72° et 144°) n\'est plus accepté');

console.log(ko ? 'ECHECS : ' + ko : 'TOUT EST BON');
process.exit(ko ? 1 : 0);
