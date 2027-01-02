/* ══════════════════════════════════════════════════════════════════
   GeoGebra au collège — ce que les missions de tous les niveaux partagent :
   le vocabulaire expliqué (MOTS) et les petits calculs (GEO).
   ══════════════════════════════════════════════════════════════════ */
(function () {
'use strict';

const MER = [['textureWater', 1.3, 1.1, 1.9], ['textureWater', 14.9, 1, 1.9], ['compass', 14.7, 10.7, 1.9]];
const MOTS = {
  segment: ['Segment [AB]', 'Une portion de droite limitée par deux points, A et B. Il a un début et une fin.'],
  droite: ['Droite (AB)', 'Une ligne droite qui passe par A et B et qui continue à l\'infini des deux côtés.'],
  intersection: ['Point d\'intersection', 'Le point où deux lignes se coupent.'],
  milieu: ['Milieu', 'Le point qui partage un segment en deux segments de même longueur.'],
  cercle: ['Cercle de centre O', 'Tous les points situés à la même distance du point O. Cette distance est le rayon.'],
  diametre: ['Diamètre', 'Un segment qui relie deux points du cercle en passant par le centre.'],
  perp: ['Droites perpendiculaires', 'Deux droites qui se coupent en formant un angle droit.'],
  para: ['Droites parallèles', 'Deux droites qui ne se coupent jamais, même si on les prolonge.'],
  equi: ['Triangle équilatéral', 'Un triangle dont les trois côtés ont la même longueur.'],
  rect: ['Rectangle', 'Un quadrilatère (une figure à quatre côtés) qui a quatre angles droits.'],
  carre: ['Carré', 'Un quadrilatère qui a quatre angles droits et quatre côtés de même longueur.'],
  poly: ['Polygone', 'Une figure fermée, faite de segments : un triangle, un rectangle…'],
  mediatrice: ['Médiatrice de [AB]', 'La droite perpendiculaire à [AB] qui passe par son milieu. Ses points sont à égale distance de A et de B.'],
  symaxe: ['Symétrie axiale', 'Deux figures sont symétriques par rapport à une droite si elles se superposent quand on plie le long de cette droite. La droite est l\'axe de symétrie.'],
  symcentre: ['Symétrie centrale', 'Deux figures sont symétriques par rapport à un point O si elles se superposent quand on fait un demi-tour autour de O. Le point O est le centre de symétrie.'],
  parallelo: ['Parallélogramme', 'Un quadrilatère dont les côtés opposés sont parallèles. Ses diagonales se coupent en leur milieu.'],
  losange: ['Losange', 'Un quadrilatère qui a quatre côtés de même longueur. Ses diagonales sont perpendiculaires et se coupent en leur milieu.'],
  diagonale: ['Diagonale', 'Un segment qui relie deux sommets opposés d\'un quadrilatère.'],
  translation: ['Translation', 'Faire glisser une figure sans la tourner. Une flèche, appelée vecteur, donne la direction, le sens et la longueur du glissement.'],
  vecteur: ['Vecteur', 'Une flèche qui montre un glissement : sa direction, son sens et sa longueur.'],
  hypo: ['Hypoténuse', 'Dans un triangle rectangle, le côté en face de l\'angle droit. C\'est le plus long.'],
  aire: ['Aire d\'un carré', 'La place occupée par le carré : côté × côté. Un carré de 3 km de côté a une aire de 9 km².'],
  rotation: ['Rotation', 'Faire tourner une figure autour d\'un point, le centre. Il faut aussi un angle et un sens.'],
  sens: ['Sens horaire', 'Le sens des aiguilles d\'une montre. Le sens antihoraire est l\'autre sens.'],
  homothetie: ['Homothétie', 'Agrandir ou réduire une figure à partir d\'un centre. Le rapport dit par combien on multiplie les longueurs. S\'il est négatif, l\'image passe de l\'autre côté du centre.'],
  hexa: ['Hexagone régulier', 'Un polygone à six côtés de même longueur, dont les six sommets sont sur un cercle.'],
  curseur: ['Curseur', 'Un bouton qui glisse sur une barre et qui change la valeur d\'un nombre.'],
  affine: ['Fonction affine', 'Une fonction de la forme f(x) = ax + b. Sa représentation graphique est une droite. a est le coefficient directeur, b est l\'ordonnée à l\'origine.'],
  antecedent: ['Antécédents de 6', 'Les nombres x pour lesquels f(x) = 6. Sur le graphique, on part de 6 sur l\'axe vertical et on cherche les points de la courbe à cette hauteur.'],
  quotient: ['Quotient', 'Le résultat d\'une division.']
};
const OEIL = 'Je vois un point presque au bon endroit, mais posé à l\'œil. Cherche l\'outil qui le place exactement.';

/* Petits calculs */
const d = (P, Q) => Math.hypot(P[0] - Q[0], P[1] - Q[1]);
const mil = (P, Q) => [(P[0] + Q[0]) / 2, (P[1] + Q[1]) / 2];
function croise(A, B, C, D) {
  const r = [B[0] - A[0], B[1] - A[1]], s = [D[0] - C[0], D[1] - C[1]], k = r[0] * s[1] - r[1] * s[0];
  const t = ((C[0] - A[0]) * s[1] - (C[1] - A[1]) * s[0]) / k;
  return [A[0] + t * r[0], A[1] + t * r[1]];
}
/* Les deux points à la distance r1 de A et r2 de B */
function deuxCercles(A, r1, B, r2) {
  const L = d(A, B), a = (r1 * r1 - r2 * r2 + L * L) / (2 * L), h = Math.sqrt(Math.max(0, r1 * r1 - a * a));
  const u = [(B[0] - A[0]) / L, (B[1] - A[1]) / L], M = [A[0] + a * u[0], A[1] + a * u[1]];
  return [[M[0] - h * u[1], M[1] + h * u[0]], [M[0] + h * u[1], M[1] - h * u[0]]];
}
/* Images d'un point : symétries, rotation, homothétie, glissement */
const centrale = (P, O) => [2 * O[0] - P[0], 2 * O[1] - P[1]];
const projete = (P, A, B) => { const u = [B[0] - A[0], B[1] - A[1]], t = ((P[0] - A[0]) * u[0] + (P[1] - A[1]) * u[1]) / (u[0] * u[0] + u[1] * u[1]); return [A[0] + t * u[0], A[1] + t * u[1]]; };
const axiale = (P, A, B) => centrale(P, projete(P, A, B));
const glisse = (P, A, B) => [P[0] + B[0] - A[0], P[1] + B[1] - A[1]];
const tourne = (P, O, deg) => { const a = deg * Math.PI / 180, x = P[0] - O[0], y = P[1] - O[1]; return [O[0] + x * Math.cos(a) - y * Math.sin(a), O[1] + x * Math.sin(a) + y * Math.cos(a)]; };
const homo = (P, O, k) => [O[0] + k * (P[0] - O[0]), O[1] + k * (P[1] - O[1])];
/* Centre du cercle qui passe par trois points */
const centreCercle = (A, B, C) => { const m = mil(A, B), n = mil(A, C); return croise(m, [m[0] - (B[1] - A[1]), m[1] + B[0] - A[0]], n, [n[0] - (C[1] - A[1]), n[1] + C[0] - A[0]]); };
/* L'élève a-t-il l'image de toute la figure ? (les points du polygone image, et un polygone de plus) */
const image = (G, noms, f) => noms.every(n => G.point(f(G.p(n)))) && G.polys().length > 0;
const DEFAIT = 'Ton image ne suit pas quand je déplace la figure. Elle a été posée à l\'œil : utilise l\'outil de transformation.';

window.MOTS = MOTS;
window.GEO = { MER, OEIL, DEFAIT, d, mil, croise, deuxCercles, centrale, projete, axiale, glisse, tourne, homo, centreCercle, image };
})();
