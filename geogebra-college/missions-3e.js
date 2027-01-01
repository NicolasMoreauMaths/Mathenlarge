/* ══════════════════════════════════════════════════════════════════
   GeoGebra en 3e — les missions (même format que missions-6e.js).
   Fond : le sol de la Lune, photographié par la sonde LRO.
   1 : la prise en main, reprise de zéro. 2 : rotations et homothéties.
   3 : Thalès et fonctions.
   ══════════════════════════════════════════════════════════════════ */
(function () {
'use strict';
const { OEIL, DEFAIT, d, mil, croise, deuxCercles, tourne, homo, image } = GEO;
window.NIVEAU = { passer: true, classe: '3e', cle: 'mathenlarge_geogebra3', images: 'lune', svg: true, sombre: true, encre: [255, 176, 64], chapitre: '3eme:Programmation', page: n => `3eme_ch19_exerciseur${n + 2}.html`, bonus: 'dmgeo_3eme',
  credit: 'Photo de la Lune : NASA, GSFC, Arizona State University (l\'échelle est adaptée à l\'activité). Icônes : Phosphor Icons.' };
const plus = (P, v, k = 1) => [P[0] + k * v[0], P[1] + k * v[1]];
const fr = (x, n = 2) => x.toFixed(n).replace('.', ',');
const VERT = [90, 220, 130], ROUGE = [255, 110, 100];
/* Le centre de la rotation qui envoie A sur A' et B sur B' */
const centreRot = (A, A2, B, B2) => { const m = mil(A, A2), n = mil(B, B2); return croise(m, [m[0] - A2[1] + A[1], m[1] + A2[0] - A[0]], n, [n[0] - B2[1] + B[1], n[1] + B2[0] - B[0]]); };

window.ACTIVITES = {
/* ─────────────────────────── 1 ─────────────────────────── */
1: {
  titre: 'Base lunaire', sous: 'Prendre GeoGebra en main',
  bilan: ['Déplacer un point en surveillant une mesure', 'Placer une intersection et un milieu', 'Tracer une perpendiculaire, une parallèle, un cercle', 'Construire un hexagone régulier'],
  missions: [
  { titre: 'À égale distance',
    texte: 'Le robot <b>R</b> doit pouvoir rejoindre aussi vite le module <b>A</b> que le module <b>B</b>. Place-le à un endroit où <b>RA = RB</b>.',
    outils: '0', nouveau: 0,
    decor: [], pions: { A: ['house-line', 1.3], B: ['flask', 1.2], R: ['robot', 1.4] },
    depart: ['A=(4,4.6)', 'B=(11,7)', 'R=(3,9.6)'], fixes: ['A', 'B'],
    mesure: G => `RA = ${fr(d(G.p('R'), G.p('A')), 1)} km<br>RB = ${fr(d(G.p('R'), G.p('B')), 1)} km`,
    test: G => Math.abs(d(G.p('R'), G.p('A')) - d(G.p('R'), G.p('B'))) < 0.12,
    pourquoi: G => d(G.p('R'), G.p('A')) < d(G.p('R'), G.p('B')) ? 'Le robot est trop près de A. Attrape le point R et fais-le glisser.' : 'Le robot est trop près de B. Attrape le point R et fais-le glisser.',
    question: { q: 'Il y a d\'autres endroits possibles. Où sont-ils tous ?', r: ['Sur la médiatrice de [AB]', 'Sur le segment [AB]', 'Sur un cercle de centre A'], bon: 0,
      non: 'Déplace le robot pour trouver deux ou trois autres endroits. Comment sont-ils placés ?', oui: 'Oui : la médiatrice de [AB] contient tous les points situés à égale distance de A et de B.' } },

  { titre: 'Signal de détresse',
    texte: 'Un robot est en panne. L\'antenne <b>A</b> reçoit son signal dans la direction du drapeau <b>C</b>. L\'antenne <b>B</b> le reçoit dans la direction du drapeau <b>D</b>. Place le robot exactement.',
    etapes: [['Trace la droite (AC), puis la droite (BD).', G => G.droite('A', 'C') && G.droite('B', 'D')], ['Place le robot.', G => G.point(croise(G.p('A'), G.p('C'), G.p('B'), G.p('D')))]],
    outils: '0 | 1 5 | 15 2 | 6', nouveau: [2, 5], mots: ['droite', 'segment', 'intersection'],
    decor: [], pions: { A: ['cell-tower', 1.3], C: ['flag-pennant', 1.2], B: ['cell-tower', 1.3], D: ['flag-pennant', 1.2] },
    depart: ['A=(13.8,2.4)', 'C=(11,4.4)', 'B=(13.4,10.4)', 'D=(10.4,8.8)'],
    secousses: [{ A: [13.8, 3.2] }, { C: [10.6, 4], B: [13.8, 9.6] }],
    test: G => G.point(croise(G.p('A'), G.p('C'), G.p('B'), G.p('D'))),
    pourquoi: G => G.presque(croise(G.p('A'), G.p('C'), G.p('B'), G.p('D'))) ? OEIL : G.segments().length ? 'Un segment s\'arrête au drapeau. Le robot est plus loin : il faut une ligne qui continue.' : G.nouvelles().length > 1 ? 'Les deux directions sont tracées. Où est le robot ?' : 'Trace d\'abord les deux directions.',
    bravo: 'Deux directions suffisent pour trouver une position. Ce point reste juste même quand une antenne bouge.' },

  { titre: 'La piste d\'atterrissage',
    texte: 'La navette se pose à mi-chemin entre les balises <b>A</b> et <b>B</b>. La piste passe par ce point et elle est <b>perpendiculaire</b> à (AB). Construis la piste.',
    plan: ['Place le milieu de [AB].', 'Par ce milieu, trace la perpendiculaire à [AB].'],
    outils: '0 | 1 5 19 | 15 2 | 4 3 | 6', nouveau: [19, 4], mots: ['milieu', 'perp'],
    decor: [], pions: { A: ['broadcast', 1.2], B: ['broadcast', 1.2] },
    depart: ['A=(4,4)', 'B=(11.4,7)', 's_1=Segment(A,B)'],
    secousses: [{ A: [4.4, 6.4] }, { A: [5, 3], B: [12, 5.6] }],
    test: G => { const m = mil(G.p('A'), G.p('B')), v = G.v('A', 'B'), l = Math.hypot(...v); return G.nouvelles().some(c => G.passe(c, m) && Math.abs(c[0] * v[1] - c[1] * v[0]) / l < 0.002); },
    pourquoi: G => { const m = mil(G.p('A'), G.p('B')); return G.nouvelles().length ? 'Cette droite ne passe pas par le milieu de [AB], ou n\'est pas perpendiculaire à (AB).' : G.point(m) ? 'Le point d\'atterrissage est bon. Il reste à tracer la piste.' : G.presque(m) ? OEIL : 'Commence par le point où se pose la navette.'; },
    bravo: 'Cette piste, c\'est la médiatrice de [AB]. Tu l\'as construite à la main.' },

  { titre: 'Le hangar',
    texte: 'Le sol du hangar est le parallélogramme <b>ABCD</b>. Trois coins sont posés. Construis-le, puis termine avec l\'outil Polygone.',
    plan: ['Par D, trace la parallèle à [AB].', 'Par B, trace la parallèle à [AD].', 'Place C, où ces deux droites se coupent.', 'Relie A, B, C et D dans cet ordre avec l\'outil Polygone.'],
    outils: '0 | 1 5 19 | 15 2 16 | 4 3 | 6', nouveau: [3, 16], mots: ['parallelo', 'para', 'poly'],
    decor: [['warehouse', 13.6, 9.6, 1.6]], depart: ['A=(3.6,3.4)', 'B=(9.6,4.6)', 'D=(5.4,8.4)', 's_1=Segment(A,B)', 's_2=Segment(A,D)'],
    secousses: [{ B: [9, 3.2] }, { D: [4.2, 8.8], A: [4.4, 3.8] }],
    test: G => { const A = G.p('A'), B = G.p('B'), D = G.p('D'); return G.poly([A, B, plus(B, G.v('A', 'D')), D]); },
    pourquoi: G => { const C = plus(G.p('B'), G.v('A', 'D')); return G.point(C) ? 'Le coin C est bien placé. Il reste à tracer ABCD avec l\'outil Polygone, dans cet ordre.' : G.presque(C) ? OEIL : 'Les côtés opposés d\'un parallélogramme sont parallèles. Où est donc C ?'; },
    bravo: 'Le hangar reste un parallélogramme : ses côtés sont construits parallèles, pas dessinés à l\'œil.' },

  { titre: 'Le gisement de glace',
    texte: 'De la glace a été détectée à <b>5 km</b> de la foreuse <b>L</b> et à <b>4 km</b> de la foreuse <b>M</b>. Place <b>tous</b> les endroits possibles.',
    plan: ['Trace le cercle de centre L et de rayon 5.', 'Trace le cercle de centre M et de rayon 4.', 'Place les deux points où les cercles se coupent.'],
    outils: '0 | 1 5 | 15 2 | 10 34 | 6', nouveau: 34, mots: ['cercle', 'intersection'],
    decor: [], pions: { L: ['drop', 1.2], M: ['drop', 1.2] },
    depart: ['L=(5.4,6.4)', 'M=(11.2,5.4)'],
    secousses: [{ L: [6, 5.6] }, { M: [10.8, 6.4] }],
    test: G => deuxCercles(G.p('L'), 5, G.p('M'), 4).every(P => G.point(P)),
    pourquoi: G => { const T = deuxCercles(G.p('L'), 5, G.p('M'), 4), n = T.filter(P => G.point(P)).length; return n === 1 ? 'Cet endroit est juste. Mais est-ce vraiment le seul ?' : T.some(P => G.presque(P)) ? OEIL : G.cercle('L', 5) || G.cercle('M', 4) ? 'Un cercle est juste. Et l\'autre distance ?' : 'Où sont tous les points situés à 5 km de L ?'; },
    bravo: 'Deux endroits possibles. Une troisième foreuse permettrait de savoir lequel est le bon.' },

  { titre: 'Défi : le dôme hexagonal', defi: true,
    texte: 'Le dôme de la base est un <b>hexagone régulier</b> de centre <b>O</b>. Un seul sommet est posé : <b>A</b>. Construis les autres et trace l\'hexagone.',
    plan: ['Trace le cercle de centre O qui passe par A.', 'Trace le cercle de centre A qui passe par O, puis place les deux points où il coupe le premier cercle : ce sont deux sommets.', 'Prends un nouveau sommet comme centre et trace le cercle qui passe par O. Continue ainsi jusqu\'à avoir les six sommets.', 'Relie les six sommets dans l\'ordre avec l\'outil Polygone.'],
    outils: '0 | 1 5 19 | 15 2 16 | 4 3 8 | 10 | 6', nouveau: 10, mots: ['hexa', 'cercle'],
    indice: 'Dans un hexagone régulier, chaque côté a la même longueur que le rayon du cercle. Quel outil reporte une longueur ?',
    decor: [], depart: ['O=(8,6)', 'A=(11.6,7)'],
    secousses: [{ A: [11, 4.4] }, { O: [7.6, 6.4], A: [10, 8.6] }],
    test: G => G.poly([0, 1, 2, 3, 4, 5].map(k => tourne(G.p('A'), G.p('O'), 60 * k))),
    pourquoi: G => { const n = [1, 2, 3, 4, 5].filter(k => G.point(tourne(G.p('A'), G.p('O'), 60 * k))).length; return n === 5 ? 'Les six sommets sont bons. Il reste à tracer l\'hexagone avec l\'outil Polygone.' : n ? `${n} nouveau${n > 1 ? 'x sommets sont justes' : ' sommet est juste'}. Continue de la même façon.` : G.cercles().length ? 'Un cercle aide, mais je ne vois pas encore de nouveau sommet exact.' : 'Je ne vois pas encore de nouveau sommet.'; },
    bravo: 'C\'est la rosace que l\'on fait au compas. Les abeilles et les ingénieurs adorent cette forme.' }
  ] },

/* ─────────────────────────── 2 ─────────────────────────── */
2: {
  titre: 'Tourner, agrandir', sous: 'Rotations et homothéties',
  bilan: ['Construire une image par rotation', 'Comprendre le rapport d\'une homothétie, même négatif', 'Construire une image par homothétie', 'Retrouver le centre d\'une homothétie ou d\'une rotation'],
  missions: [
  { titre: 'Orienter le panneau',
    texte: 'Le panneau solaire doit tourner de <b>70°</b> autour de <b>O</b>, dans le sens <b>antihoraire</b>. Construis sa nouvelle position.',
    outils: '0 | 1 | 32 | 6', nouveau: 32, mots: ['rotation', 'sens'],
    decor: [['solar-panel', 13.8, 10, 1.6]], depart: ['O=(6.6,4)', 'A=(9,3.4)', 'B=(13,4.2)', 'C=(12.4,6.6)', 'D=(9,5.6)', 'f_1=Polygon(A,B,C,D)'],
    secousses: [{ B: [12.4, 3] }, { O: [6, 4.4], D: [9.4, 6.2] }],
    test: G => image(G, ['A', 'B', 'C', 'D'], P => tourne(P, G.p('O'), 70)),
    pourquoi: G => G.point(tourne(G.p('A'), G.p('O'), -70)) ? 'L\'angle est bon, mais le panneau a tourné dans le sens des aiguilles d\'une montre.' : G.polys().length ? 'Cette image ne correspond pas à un angle de 70° autour de O.' : 'Je ne vois pas encore l\'image. Clique à l\'intérieur du panneau, puis sur le centre.',
    rate: DEFAIT, bravo: 'Le panneau a tourné sans se déformer : une rotation conserve les longueurs, les angles et les aires.' },

  { titre: 'Les trois pales',
    texte: 'L\'hélice du robot a trois pales identiques, régulièrement réparties autour de <b>O</b>. Une seule est dessinée. Construis les deux autres.',
    plan: ['Divise un tour complet par trois : tu as l\'angle entre deux pales.', 'Avec l\'outil Rotation, choisis la pale, puis le centre O. Écris cet angle et valide.', 'Recommence avec la même pale et l\'autre sens.'],
    outils: '0 | 1 | 32 | 6', mots: ['rotation'],
    indice: 'Un tour complet fait 360°. Partage-le entre les trois pales.',
    decor: [], depart: ['O=(8,5.6)', 'A=(7.4,6.4)', 'B=(7,10)', 'C=(8.4,11)', 'D=(8.8,6.2)', 'f_1=Polygon(A,B,C,D)'],
    secousses: [{ B: [6.4, 9.4] }, { C: [9, 10], A: [7, 6.6] }],
    test: G => [120, 240].every(a => image(G, ['A', 'B', 'C', 'D'], P => tourne(P, G.p('O'), a))) && G.polys().length > 1,
    pourquoi: G => { const n = [120, 240].filter(a => G.point(tourne(G.p('B'), G.p('O'), a))).length; return n === 1 ? 'Une pale est bien placée. Il manque la dernière.' : G.polys().length ? 'L\'angle entre deux pales n\'est pas le bon.' : 'Je ne vois pas encore de nouvelle pale.'; },
    rate: DEFAIT, bravo: 'Trois pales, trois fois 120° : le tour est complet.' },

  { titre: 'Le projecteur',
    texte: 'Le projecteur <b>O</b> affiche une image du logo <b>vert</b>. Le curseur <b>k</b> règle sa taille. Fais en sorte que l\'image rouge recouvre exactement la cible blanche.',
    outils: '0', nouveau: 25, mots: ['homothetie', 'curseur'],
    decor: [], depart: ['O=(7,6.4)', 'A=(8.4,7.2)', 'B=(10,7.4)', 'C=(9,9)', 'f_1=Polygon(A,B,C)', 'k=Slider(-3,3,0.5,1,150)', 'SetCoords(k,20,30)', 'SetValue(k,1.5)', 'f_2=Dilate(f_1,k,O)', 'f_3=Dilate(f_1,-2,O)'], fixes: ['O', 'A', 'B', 'C'], sansNom: true, garde: ['O'],
    couleurs: { f_1: VERT, f_2: ROUGE, f_3: [240, 244, 255] },
    test: G => Math.abs(G.valeur('k') + 2) < 0.01,
    pourquoi: G => G.valeur('k') > 0 ? 'L\'image est du mauvais côté du projecteur. Que se passe-t-il si k devient négatif ?' : G.valeur('k') === 0 ? 'Avec k = 0, tout est écrasé sur le centre.' : 'L\'image est du bon côté, mais pas à la bonne taille.',
    question: { q: 'Avec k = −2, comment est l\'image ?', r: ['Deux fois plus petite, du même côté de O', 'Deux fois plus grande, de l\'autre côté de O', 'De même taille, de l\'autre côté de O'], bon: 1,
      non: 'Compare les longueurs des deux triangles, puis regarde où est le centre O.', oui: 'Oui. Les longueurs sont multipliées par 2, et le signe moins fait passer l\'image de l\'autre côté du centre.' } },

  { titre: 'Agrandir la base',
    texte: 'On agrandit la serre à partir de la porte <b>O</b>, avec une homothétie de rapport <b>2</b>. Construis la nouvelle serre.',
    outils: '0 | 1 | 32 33 | 6', nouveau: 33, mots: ['homothetie'],
    decor: [['plant', 13.8, 10, 1.5]], depart: ['O=(2.4,2.6)', 'A=(4.6,3)', 'B=(7.6,3.8)', 'C=(6.4,6.2)', 'D=(4,5.6)', 'f_1=Polygon(A,B,C,D)'],
    secousses: [{ C: [7, 5.4] }, { O: [3, 2], D: [4.6, 6] }],
    test: G => image(G, ['A', 'B', 'C', 'D'], P => homo(P, G.p('O'), 2)),
    pourquoi: G => G.polys().length ? 'Cette image ne correspond pas à un rapport de 2 à partir de O.' : 'Je ne vois pas encore l\'image. Clique à l\'intérieur de la serre, puis sur le centre.',
    rate: DEFAIT, question: { q: 'Les longueurs sont multipliées par 2. Et l\'aire de la serre ?', r: ['Elle est multipliée par 2', 'Elle est multipliée par 4', 'Elle ne change pas'], bon: 1,
      non: 'Imagine un carré de côté 1. Si son côté devient 2, combien de petits carrés contient-il ?', oui: 'Oui : 2 × 2 = 4. Il faudra quatre fois plus de plantes.' } },

  { titre: 'D\'où vient l\'ombre ?',
    texte: 'Une lampe a projeté l\'ombre <b>rouge</b> du panneau <b>vert</b>. C\'est une homothétie, et la lampe est son centre. Retrouve la place exacte de la lampe.',
    plan: ['Trace la droite qui passe par A et A\'.', 'Trace la droite qui passe par B et B\'.', 'Place le point où ces deux droites se coupent.'],
    outils: '0 | 1 5 19 | 15 2 | 6', mots: ['homothetie', 'intersection'],
    indice: 'Le centre, un point et son image sont toujours alignés.',
    decor: [], depart: ['O=(2,4.6)', 'A=(5,4.2)', 'B=(6.6,5.4)', 'C=(5.2,7)', 'f_1=Polygon(A,B,C)', 'f_2=Dilate(f_1,2.2,O)'], caches: ['O'],
    couleurs: { f_1: VERT, f_2: ROUGE },
    secousses: [{ A: [5.6, 3.6] }, { O: [2.4, 4.2], B: [6.4, 6], C: [4.6, 7] }],
    test: G => G.point(G.p('O')),
    pourquoi: G => G.presque(G.p('O')) ? OEIL : G.nouvelles().length > 1 ? 'Les droites aident. Où peut se trouver la lampe ?' : 'Relie des points à leurs images : que remarques-tu ?',
    bravo: 'Deux droites suffisaient. La troisième passe aussi par la lampe.' },

  { titre: 'Défi : l\'axe du bras', defi: true,
    texte: 'Le bras du robot est passé de la position <b>verte</b> à la position <b>rouge</b> en tournant autour d\'un axe. Retrouve le centre de cette rotation.',
    plan: ['Trace la médiatrice de [AA\'].', 'Trace la médiatrice de [BB\'].', 'Place le point où ces deux médiatrices se coupent.'],
    outils: '0 | 1 5 19 | 15 2 | 4 3 8 | 10 | 6', nouveau: 8, mots: ['rotation', 'mediatrice'],
    indice: 'Un point et son image sont à la même distance du centre. Où sont tous les points à égale distance de A et de A\' ?',
    decor: [], depart: ['O=(8.6,3.4)', 'A=(12,4)', 'B=(14.2,6.6)', 'C=(11.6,6.8)', 'f_1=Polygon(A,B,C)', 'f_2=Rotate(f_1,100°,O)'], caches: ['O'],
    couleurs: { f_1: VERT, f_2: ROUGE },
    secousses: [{ A: [12.4, 3] }, { O: [8.2, 3.8], B: [13.6, 7.4], C: [11, 7] }],
    test: G => G.point(centreRot(G.p('A'), G.p("A'"), G.p('B'), G.p("B'"))),
    pourquoi: G => G.presque(G.p('O')) ? OEIL : G.nouvelles().length ? 'Une seule droite ne suffit pas. Recommence avec un autre point et son image.' : 'Je ne vois pas encore le centre.',
    bravo: 'Les médiatrices de [AA\'] et de [BB\'] se coupent sur l\'axe du bras. Beau raisonnement.' }
  ] },

/* ─────────────────────────── 3 ─────────────────────────── */
3: {
  titre: 'Mesurer la Lune', sous: 'Théorème de Thalès et fonctions',
  bilan: ['Comparer les quotients de Thalès sur une figure', 'Construire une configuration de Thalès', 'Régler une fonction affine avec des curseurs', 'Lire des antécédents sur une courbe', 'Partager un segment en trois parts égales'],
  missions: [
  { titre: 'Les deux câbles',
    texte: 'Le grand triangle <b>ABC</b> est rouge, le petit <b>AMN</b> est vert. Fais glisser <b>N</b> sur [AC] jusqu\'à ce que les deux quotients affichés soient égaux.',
    outils: '0', mots: ['quotient'],
    decor: [], depart: ['A=(3,2.6)', 'B=(13.4,3.6)', 'C=(7,11)', 'f_1=Polygon(A,B,C)', 'M=(8.2,3.1)', 't=Segment(A,C)', 'N=Point(t)', 'SetCoords(N,6.2,9.3)', 'f_2=Polygon(A,M,N)'], fixes: ['A', 'B', 'C', 'M'],
    couleurs: { f_1: ROUGE, f_2: VERT }, caches: ['t'],
    mesure: G => `AB ÷ AM = ${fr(d(G.p('A'), G.p('B')) / d(G.p('A'), G.p('M')))}<br>AC ÷ AN = ${fr(d(G.p('A'), G.p('C')) / d(G.p('A'), G.p('N')))}`,
    test: G => Math.abs(d(G.p('A'), G.p('B')) / d(G.p('A'), G.p('M')) - d(G.p('A'), G.p('C')) / d(G.p('A'), G.p('N'))) < 0.06,
    pourquoi: G => d(G.p('A'), G.p('C')) / d(G.p('A'), G.p('N')) < 2 ? 'AC ÷ AN est trop petit : N est trop loin de A.' : 'AC ÷ AN est trop grand : N est trop près de A.',
    question: { q: 'Quand les deux quotients sont égaux, comment sont les droites (MN) et (BC) ?', r: ['Perpendiculaires', 'Parallèles', 'On ne peut rien dire'], bon: 1,
      non: 'Éloigne N, puis reviens à l\'égalité, et regarde les deux droites.', oui: 'Oui. C\'est la réciproque du théorème de Thalès : les points sont alignés dans le même ordre et les quotients sont égaux, donc les droites sont parallèles.' } },

  { titre: 'La passerelle',
    texte: 'Une passerelle part de <b>M</b>, sur le mât [AB]. Elle doit être <b>parallèle</b> à (BC) et s\'arrêter sur [AC]. Place son arrivée <b>exacte</b>, puis trace-la avec l\'outil Segment.',
    plan: ['Par M, trace la parallèle à (BC).', 'Place le point où elle coupe [AC].', 'Relie M à ce point avec l\'outil Segment.'],
    outils: '0 | 1 5 | 15 2 | 4 3 | 6', mots: ['para', 'intersection'],
    decor: [], depart: ['A=(3,3)', 'B=(13.4,4.4)', 'C=(6,10.6)', 'f_1=Polygon(A,B,C)', 's=Segment(A,B)', 'M=Point(s)', 'SetCoords(M,7.4,3.6)'], caches: ['s'],
    couleurs: { f_1: ROUGE },
    secousses: [{ C: [7.6, 10.2] }, { M: [10, 3.9] }, { B: [12.6, 3], C: [5, 9.8] }],
    test: G => { const A = G.p('A'), M = G.p('M'); return G.segmentXY(M, croise(A, G.p('C'), M, plus(M, G.v('B', 'C')))); },
    pourquoi: G => { const A = G.p('A'), M = G.p('M'), N = croise(A, G.p('C'), M, plus(M, G.v('B', 'C'))); return G.point(N) ? 'L\'arrivée est juste. Il reste à tracer le segment à partir de M.' : G.presque(N) ? OEIL : G.droiteVers('M', G.v('B', 'C'), false) ? 'La direction est bonne. Où la passerelle touche-t-elle [AC] ?' : 'Commence par une droite parallèle à (BC) qui passe par M.'; },
    question: { q: 'On appelle N l\'arrivée. D\'après le théorème de Thalès, à quoi est égal le quotient AB/AM ?', r: ['À AC/AN et à BC/MN', 'À AN/AC et à MN/BC', 'À AC/BC'], bon: 0,
      non: 'AB est un côté du grand triangle, AM est le côté correspondant du petit. On garde le même ordre : grand sur petit.', oui: 'Oui : AB/AM = AC/AN = BC/MN, toujours le grand triangle sur le petit.' } },

  { titre: 'Régler la rampe',
    texte: 'La rampe de lancement suit la droite de la fonction <b>f(x) = ax + b</b>. Règle les curseurs <b>a</b> et <b>b</b> pour qu\'elle passe par les balises <b>P</b> et <b>Q</b>.',
    plan: ['Regarde de combien la rampe doit monter entre P et Q, et de combien elle avance.', 'Divise la montée par l\'avancée : tu obtiens a.', 'Règle a, puis change b jusqu\'à ce que la rampe passe par P.'],
    outils: '0', mots: ['affine', 'curseur'], origine: [2, 2],
    decor: [], depart: ['P=(2,4)', 'Q=(8,7)', 'a=Slider(-2,2,0.5,1,140)', 'SetCoords(a,20,30)', 'SetValue(a,-1)', 'b=Slider(0,8,1,1,140)', 'SetCoords(b,20,70)', 'SetValue(b,7)', 'f(x)=a*x+b'], fixes: ['P', 'Q'],
    test: G => Math.abs(G.valeur('a') - 0.5) < 0.01 && Math.abs(G.valeur('b') - 3) < 0.01,
    pourquoi: G => { const a = G.valeur('a'), b = G.valeur('b'), p = Math.abs(2 * a + b - 4) < 0.01, q = Math.abs(8 * a + b - 7) < 0.01; return p ? 'La rampe passe par P, mais pas par Q. Change la pente avec a, puis corrige avec b.' : q ? 'La rampe passe par Q, mais pas par P.' : a <= 0 ? 'De P à Q, la rampe doit monter.' : 'Observe ce que change chaque curseur, l\'un après l\'autre.'; },
    question: { q: 'Que règle le curseur b ?', r: ['La pente de la droite', 'L\'endroit où la droite coupe l\'axe vertical', 'La longueur de la droite'], bon: 1,
      non: 'Déplace seulement b : la droite tourne-t-elle, ou monte-t-elle ?', oui: 'Oui : b est l\'ordonnée à l\'origine, c\'est-à-dire f(0). Et a, le coefficient directeur, règle la pente.' } },

  { titre: 'Le saut du robot',
    texte: 'La courbe donne la hauteur <b>f(x)</b> du robot, en mètres, selon la distance <b>x</b>. Place sur la courbe <b>tous</b> les points où il est à <b>6 m</b> de hauteur. Tu pourras partir du point <b>H</b>.',
    plan: ['Par H, trace la perpendiculaire à l\'axe vertical : tous ses points sont à 6 m de hauteur.', 'Place les deux points où cette droite coupe la courbe.'],
    outils: '0 | 1 5 | 15 2 | 4 3 | 6', mots: ['antecedent', 'intersection'], origine: [2, 2],
    indice: 'Tous les points situés à 6 m de hauteur sont sur une même droite. Comment est-elle placée par rapport à l\'axe horizontal ?',
    decor: [], depart: ['f(x)=Function(-0.25*x^2+3*x,0,12)', 'H=(0,6)'], fixes: ['H'],
    test: G => { const r = Math.sqrt(12); return [6 - r, 6 + r].every(x => G.point([x, 6])); },
    pourquoi: G => { const r = Math.sqrt(12), T = [[6 - r, 6], [6 + r, 6]], n = T.filter(P => G.point(P)).length; return n === 1 ? 'Ce point est juste. Le robot passe-t-il une seule fois à 6 m ?' : T.some(P => G.presque(P)) ? OEIL : G.nouvelles().length ? 'Regarde où ta droite coupe la courbe.' : 'Le point H est à 6 m de hauteur. Comment rejoindre la courbe en restant à cette hauteur ?'; },
    question: { q: 'Combien le nombre 6 a-t-il d\'antécédents par f ?', r: ['Un seul', 'Deux', 'Aucun'], bon: 1,
      non: 'Un antécédent de 6 est un nombre x pour lequel f(x) = 6. Combien en as-tu trouvé ?', oui: 'Oui, deux : une fois pendant la montée, une fois pendant la descente.' } },

  { titre: 'Défi : couper en trois', defi: true,
    texte: 'Le câble <b>[AB]</b> doit être coupé en <b>trois parts égales</b>. GeoGebra a un outil Milieu, mais pas d\'outil « tiers ». Place les deux points de coupe exactement.',
    plan: ['Place un point en dehors de (AB), assez près de A : ce sera le point n° 1. Trace la droite qui passe par A et par ce point.', 'Trace le cercle de centre n° 1 qui passe par A. Il recoupe cette droite plus loin : place là le point n° 2.', 'Trace le cercle de centre n° 2 qui passe par le n° 1. Il recoupe la droite plus loin : place là le point n° 3.', 'Trace la droite qui passe par le n° 3 et par B.', 'Par le n° 1, puis par le n° 2, trace la parallèle à cette dernière droite.', 'Place les points où ces deux parallèles coupent [AB].'],
    outils: '0 | 1 5 19 | 15 2 | 4 3 | 10 34 | 6', mots: ['para', 'cercle'],
    indice: 'Trace une autre droite qui part de A et reportes-y trois fois la même longueur avec des cercles. Relie le dernier point à B, puis pense à Thalès.',
    decor: [], depart: ['A=(3,4)', 'B=(13,5.6)', 's_1=Segment(A,B)'],
    secousses: [{ B: [12.4, 3.8] }, { A: [3.6, 5], B: [13, 6.4] }],
    test: G => [1 / 3, 2 / 3].every(k => G.point(plus(G.p('A'), G.v('A', 'B'), k))),
    pourquoi: G => { const T = [1 / 3, 2 / 3].map(k => plus(G.p('A'), G.v('A', 'B'), k)), n = T.filter(P => G.point(P)).length; return n === 1 ? 'Un point de coupe est exact. Il manque l\'autre.' : T.some(P => G.presque(P)) ? OEIL : 'Je ne vois pas encore de point de coupe exact sur [AB].'; },
    bravo: 'Exact, sans aucun calcul. Cette méthode marche aussi pour couper en 5, en 7 ou en 11 parts.' }
  ] }
};
})();
