/* ══════════════════════════════════════════════════════════════════
   LES TUTOS — un par outil, joué la première fois que l'outil apparaît.
   Une bulle et une flèche disent quoi toucher ; l'élève le fait vraiment,
   sur une petite figure d'essai, puis il recommence seul dans la mission.

   TUTOS[numéro de l'outil] = {
     depart   commandes GeoGebra de la figure d'essai
     noms     noms affichés à la place de ceux de GeoGebra
     pas      [{ sur: objet à toucher | null, xy: [x, y] (ou ecran: [x, y] en pixels), dit }] dans l'ordre
     ok(G)    la construction est-elle faite ?
     montre   commandes ajoutées à la fin pour faire voir le résultat
     fin      ce qu'il faut avoir compris }
   Le premier pas (choisir l'outil) est ajouté tout seul par le meneur.
   ══════════════════════════════════════════════════════════════════ */
(function () {
'use strict';
const { d, mil, croise, axiale, centrale, glisse, tourne, homo } = GEO;
const AB = ['A=(4.5,4.5)', 'B=(11.5,7)'], TRI = ['A=(3,5)', 'B=(6.4,5.8)', 'C=(4,8.6)', 'f_1=Polygon(A,B,C)'], DD = ['U=(1,2.6)', 'V=(15,4.4)', 'd_1=Line(U,V)'];
const im = (G, f) => ['A', 'B', 'C'].every(n => G.point(f(G.p(n))));
const clicA = dit => ({ sur: 'A', xy: [4.5, 4.5], dit }), clicB = dit => ({ sur: 'B', xy: [11.5, 7], dit }), figure = { sur: 'f_1', xy: [4.5, 6.5], dit: 'Touche l\'intérieur de la figure.' };

window.TUTOS = {
  0: { depart: ['A=(4,4)'], cible: [11.5, 7.5],
    pas: [{ sur: null, xy: [4, 4], dit: 'Attrape le point A. Sans lâcher, fais-le glisser jusqu\'à la cible.' }],
    ok: G => d(G.p('A'), [11.5, 7.5]) < 0.8, fin: 'Voilà : un point bleu se déplace quand tu le fais glisser.' },
  1: { depart: [], cible: [8, 6.5],
    pas: [{ sur: null, xy: [8, 6.5], dit: 'Touche la cible : un point va apparaître.' }],
    ok: G => G.libres().some(P => d(P, [8, 6.5]) < 1), loin: 'Ce point est trop loin de la cible. On recommence.', fin: 'Ton point est posé. GeoGebra lui donne une lettre tout seul.' },
  15: { depart: AB, pas: [clicA('Touche le point A : le segment commence ici.'), clicB('Touche le point B : le segment s\'arrête ici.')],
    ok: G => G.segment('A', 'B'), fin: 'C\'est le segment [AB]. Il s\'arrête aux points A et B.' },
  2: { depart: AB, pas: [clicA('Touche le point A : la droite passera par lui.'), clicB('Touche le point B : la droite passera aussi par lui.')],
    ok: G => G.droite('A', 'B'), fin: 'C\'est la droite (AB). Elle continue des deux côtés, bien après A et B.' },
  5: { depart: ['U=(1,3)', 'V=(15,8)', 'd_1=Line(U,V)', 'W=(2,10.5)', 'X=(14,2.5)', 'd_2=Line(W,X)'], caches: ['U', 'V', 'W', 'X'], noms: { d_1: '(d)', d_2: '(e)' },
    pas: [{ sur: 'd_1', xy: [3.8, 4], dit: 'Touche la première droite, n\'importe où.' }, { sur: 'd_2', xy: [4.4, 8.9], dit: 'Touche la deuxième droite.' }],
    ok: G => G.point(croise(G.p('U'), G.p('V'), G.p('W'), G.p('X'))), fin: 'Le point est exactement là où les deux droites se coupent. À l\'œil, ce ne serait pas aussi précis.' },
  19: { depart: AB, pas: [clicA('Touche le point A.'), clicB('Touche le point B.')],
    ok: G => G.point(mil(G.p('A'), G.p('B'))), fin: 'Ce point est le milieu : il est à la même distance de A et de B.' },
  10: { depart: ['A=(7,6)', 'B=(10,7.6)'], noms: { A: 'centre' },
    pas: [{ sur: 'A', xy: [7, 6], dit: 'Touche d\'abord le centre du cercle.' }, { sur: 'B', xy: [10, 7.6], dit: 'Touche le point B : le cercle passera par lui.' }],
    ok: G => G.cercle('A', d(G.p('A'), G.p('B'))), fin: 'On touche toujours le centre en premier. Ensuite, le point par lequel le cercle passe.' },
  34: { depart: ['A=(8,6)'], noms: { A: 'centre' },
    pas: [{ sur: 'A', xy: [8, 6], dit: 'Touche le centre du cercle.' }, { boite: true, dit: 'Écris le rayon : tape <b>3</b>, puis appuie sur <b>OK</b>.' }],
    ok: G => G.cercle('A', 3), loin: 'Le rayon n\'est pas 3. On recommence.', fin: 'Tous les points de ce cercle sont à 3 du centre.' },
  4: { depart: [...DD, 'A=(6,8.6)'], caches: ['U', 'V'], noms: { d_1: '(d)' },
    pas: [{ sur: 'A', xy: [6, 8.6], dit: 'Touche le point A : la nouvelle droite passera par lui.' }, { sur: 'd_1', xy: [12, 4.02], dit: 'Touche la droite (d) : la nouvelle droite fera un angle droit avec elle.' }],
    ok: G => G.droiteVers('A', G.v('U', 'V'), true), montre: G => { const H = GEO.projete(G.p('A'), G.p('U'), G.p('V')); return [`H_0=(${H})`, 'SetVisibleInView(H_0,1,false)', 'r_0=Angle(V,H_0,A)', 'ShowLabel(r_0,false)', 'SetColor(r_0,0.75,0.1,0.1)', 'SetLineThickness(r_0,7)']; },
    fin: 'Regarde le petit carré : c\'est un angle droit. Les deux droites sont perpendiculaires.' },
  3: { depart: [...DD, 'A=(6,8)'], caches: ['U', 'V'], noms: { d_1: '(d)' },
    pas: [{ sur: 'A', xy: [6, 8], dit: 'Touche le point A : la nouvelle droite passera par lui.' }, { sur: 'd_1', xy: [12, 4.02], dit: 'Touche la droite (d) : la nouvelle droite aura la même direction.' }],
    ok: G => G.droiteVers('A', G.v('U', 'V'), false), fin: 'Les deux droites sont parallèles : elles ne se couperont jamais.' },
  16: { depart: ['A=(4,4)', 'B=(12,5)', 'C=(7,9.4)'],
    pas: [{ sur: 'A', xy: [4, 4], dit: 'Touche le point A.' }, { sur: 'B', xy: [12, 5], dit: 'Touche le point B.' }, { sur: 'C', xy: [7, 9.4], dit: 'Touche le point C.' }, { sur: '', xy: [4, 4], dit: 'Touche encore le point A pour fermer la figure.' }],
    ok: G => G.poly(['A', 'B', 'C'].map(G.p)), fin: 'Le polygone est fermé. Il faut toujours revenir au premier point pour finir.' },
  8: { depart: AB, pas: [clicA('Touche le point A.'), clicB('Touche le point B.')],
    ok: G => { const v = G.v('A', 'B'), m = mil(G.p('A'), G.p('B')); return G.nouvelles().some(c => G.passe(c, m) && Math.abs(c[0] * v[1] - c[1] * v[0]) / Math.hypot(...v) < 0.002); },
    fin: 'C\'est la médiatrice de [AB] : tous ses points sont à égale distance de A et de B.' },
  30: { depart: [...TRI, 'U=(8,0.5)', 'V=(9,11.5)', 'd_1=Line(U,V)'], caches: ['U', 'V'], noms: { d_1: '(d)' },
    pas: [figure, { sur: 'd_1', xy: [8.3, 3.8], dit: 'Touche la droite (d) : c\'est l\'axe, là où l\'on plie.' }],
    ok: G => im(G, P => axiale(P, G.p('U'), G.p('V'))), fin: 'Si tu pliais le long de (d), les deux figures se superposeraient.' },
  29: { depart: [...TRI, 'O=(8.5,6)'], pas: [figure, { sur: 'O', xy: [8.5, 6], dit: 'Touche le point O : c\'est le centre.' }],
    ok: G => im(G, P => centrale(P, G.p('O'))), fin: 'La figure a fait un demi-tour autour du point O.' },
  7: { depart: AB, pas: [clicA('Touche le point A : la flèche part d\'ici.'), clicB('Touche le point B : la flèche arrive ici.')],
    ok: G => G.vecteurs().some(w => d(w, G.v('A', 'B')) < 0.02), fin: 'Cette flèche est un vecteur. Elle montre un glissement de A vers B.' },
  31: { depart: [...TRI, 'U=(5,2)', 'V=(12,3.4)', 'v_1=Vector(U,V)'], caches: ['U', 'V'],
    pas: [figure, { sur: 'v_1', xy: [8.5, 2.7], dit: 'Touche la flèche : elle dit où et de combien glisser.' }],
    ok: G => im(G, P => glisse(P, G.p('U'), G.p('V'))), fin: 'La figure a glissé comme l\'indique la flèche, sans tourner.' },
  32: { depart: [...TRI, 'O=(8.5,4)'],
    pas: [figure, { sur: 'O', xy: [8.5, 4], dit: 'Touche le point O : la figure tournera autour de lui.' }, { boite: true, dit: 'Écris l\'angle : tape <b>90</b>. Choisis <b>Sens horaire</b>, puis appuie sur <b>OK</b>.' }],
    ok: G => im(G, P => tourne(P, G.p('O'), -90)), loin: 'Ce n\'est pas 90° dans le sens horaire. On recommence.', fin: 'La figure a fait un quart de tour autour de O, dans le sens des aiguilles d\'une montre.' },
  33: { depart: ['A=(4,4)', 'B=(6.6,4.4)', 'C=(5,6.4)', 'f_1=Polygon(A,B,C)', 'O=(2,2.4)'],
    pas: [{ sur: 'f_1', xy: [5.2, 4.9], dit: 'Touche l\'intérieur de la figure.' }, { sur: 'O', xy: [2, 2.4], dit: 'Touche le point O : c\'est le centre.' }, { boite: true, dit: 'Écris le rapport : tape <b>1,5</b>, puis appuie sur <b>OK</b>.' }],
    ok: G => im(G, P => homo(P, G.p('O'), 1.5)), loin: 'Le rapport n\'est pas 1,5. On recommence.', fin: 'La figure est agrandie : toutes ses longueurs sont multipliées par 1,5.' },
  36: { depart: ['A=(3,4)', 'B=(12.4,4.6)', 'C=(6.4,10)', 'f_1=Polygon(A,B,C)'], pas: [{ sur: 'f_1', xy: [7.2, 6.4], dit: 'Touche l\'intérieur de la figure.' }],
    ok: G => G.angles().length >= 3, fin: 'Les trois angles du triangle sont mesurés d\'un seul coup.' },
  38: { depart: AB, pas: [clicA('Touche le point A.'), clicB('Touche le point B.')],
    ok: G => G.mesures().length > 0, fin: 'GeoGebra affiche la distance entre les deux points.' },
  25: { titre: 'Curseur', outil: 0, depart: ['k=Slider(0,4,1,1,150)', 'SetCoords(k,20,40)', 'SetValue(k,1)', 'c_1=Circle((8,5),k)'],
    pas: [{ sur: null, ecran: [57, 40], dit: 'Attrape le gros point du curseur et fais-le glisser vers la droite.' }],
    ok: G => G.valeur('k') > 1.5, fin: 'Un curseur change un nombre. Ici, il change le rayon du cercle.' }
};
})();