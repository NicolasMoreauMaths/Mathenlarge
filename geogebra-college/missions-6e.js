/* ══════════════════════════════════════════════════════════════════
   GeoGebra en 6e — les missions des trois activités.
   La carte mesure 16 sur 12 (1 unité = 1 km, origine en bas à gauche).

   Une mission :
     titre, texte   la consigne (elle dit le but, pas la réponse)
     outils         numéros des outils GeoGebra affichés, | sépare les boutons
     nouveau        l'outil découvert dans cette mission
     mots           petites définitions, à ouvrir si on veut
     indice         aide derrière un bouton
     depart         commandes GeoGebra exécutées au début
     pions          dessins accrochés à un point : ils bougent avec lui
     decor          dessins posés sur la carte : [nom, x, y, largeur]
     secousses      positions où l'on déplace les points de départ pour
                    vérifier que la figure tient (voir jeu.js)
     test(G)        rend true si la figure est bonne (à chaque secousse)
     pourquoi(G)    explique l'erreur quand la figure de départ est fausse
     question       question posée une fois la figure réussie
   ══════════════════════════════════════════════════════════════════ */
(function () {
'use strict';

const { MER, OEIL, d, mil, croise, deuxCercles, centrale, glisse } = GEO;
/* Les points placés par l'élève sur la perpendiculaire à (AB) qui passe par A */
const surPerp = (G, n) => { const A = G.p(n), v = G.v('A', 'B'), l = Math.hypot(...v); return G.libres().filter(P => d(P, A) > 0.3 && Math.abs((P[0] - A[0]) * v[0] + (P[1] - A[1]) * v[1]) / l < 0.02); };
window.NIVEAU = { classe: '6e', cle: 'mathenlarge_geogebra6', images: 'ile', chapitre: '6eme:Programmation', page: n => `6eme_ch20_exerciseur${n}.html`, credit: 'Dessins : Kenney.' };

window.ACTIVITES = {
/* ─────────────────────────── 1 ─────────────────────────── */
1: {
  titre: 'La carte au trésor', sous: 'Points, segments et droites',
  bilan: ['Déplacer une figure', 'Placer un point', 'Tracer un segment et une droite', 'Placer une intersection et un milieu'],
  missions: [
  { titre: 'Le bateau rentre au port',
    texte: 'Amène le bateau <b>B</b> jusqu\'au port <b>P</b>.',
    outils: '0', nouveau: 0,
    decor: [['palmLarge', 12.4, 9.4, 1.6], ['palm', 14.2, 7.6, 1.2], ['rocksMountain', 9.3, 9.8, 2.2], ['textureWater', 5, 6.2, 1.9], ['textureWater', 7.6, 2.2, 1.9], ['textureWater', 2, 9, 1.9]],
    pions: { B: ['ship', 2.2], P: ['dock', 2.2] },
    depart: ['B=(3,3.5)', 'P=(12,5)'], fixes: ['P'],
    test: G => d(G.p('B'), G.p('P')) < 0.9,
    pourquoi: () => 'Le bateau n\'est pas encore au port. Attrape le point B et garde appuyé pour le faire glisser.',
    bravo: 'Le bateau est au port. Dans GeoGebra, un point bleu peut toujours se déplacer.' },

  { titre: 'Deux repères sur la carte',
    texte: 'Place un point dans le <b>lac</b> et un autre sur le <b>volcan</b>.',
    outils: '0 | 1 | 6', nouveau: 1,
    decor: [...MER, ['lakeRound', 4.5, 7.8, 5], ['vulcano', 11.5, 5, 3.2], ['treePines', 8, 9.6, 2], ['treePinesSmall', 7.3, 3, 2], ['palm', 13.6, 7.6, 1.3]],
    depart: [],
    test: G => G.libres().some(P => Math.hypot((P[0] - 4.5) / 2.4, (P[1] - 7.8) / 1.25) < 1) && G.libres().some(P => Math.abs(P[0] - 11.5) < 1.5 && Math.abs(P[1] - 4.9) < 1.6),
    pourquoi: G => G.libres().length < 2 ? 'Il faut deux points : un dans le lac, un sur le volcan.' : 'Un de tes points est à côté. Tu peux le faire glisser avec l\'outil Déplacer.',
    bravo: 'Tes deux repères sont en place. GeoGebra leur a donné un nom tout seul : A, puis B.' },

  { titre: 'Le sentier',
    texte: 'Un sentier tout droit relie la maison <b>A</b> au moulin <b>B</b>. Trace le segment <b>[AB]</b>.',
    outils: '0 | 1 | 15 | 6', nouveau: 15, mots: ['segment'],
    decor: [...MER, ['treePines', 4, 9.4, 2], ['rocks', 12.6, 3.2, 2], ['well', 8.6, 9.6, 1.3]],
    pions: { A: ['house', 2], B: ['mill', 2.2] },
    depart: ['A=(4,4)', 'B=(11.5,7.5)'],
    secousses: [{ A: [3.4, 6.5] }, { A: [6, 2.8], B: [12.4, 6] }],
    test: G => G.segment('A', 'B'),
    pourquoi: G => G.segments().length ? 'Ton segment ne relie pas A et B. Clique exactement sur les deux points.' : 'Je ne vois pas encore de segment.',
    question: { q: 'Regarde quand la maison A se déplace. Que fait le segment [AB] ?', r: ['Il suit le point A', 'Il reste à sa place', 'Il disparaît'], bon: 0,
      non: 'Prends l\'outil Déplacer, fais bouger A et regarde bien le segment.', oui: 'Oui : le segment est accroché aux points A et B. C\'est tout l\'intérêt de GeoGebra.' } },

  { titre: 'Deux lignes secrètes',
    texte: 'Au dos de la carte : « Le trésor est aligné avec <b>A</b> et <b>B</b>. Il est aussi aligné avec <b>C</b> et <b>D</b>. » Trace les droites <b>(AB)</b> et <b>(CD)</b>.',
    etapes: [['Trace la droite qui passe par A et B.', G => G.droite('A', 'B')], ['Trace la droite qui passe par C et D.', G => G.droite('C', 'D')]],
    outils: '0 | 1 | 15 2 | 6', nouveau: 2, mots: ['droite', 'segment'],
    decor: [...MER, ['treePinesSmall', 12.5, 8.4, 2], ['rocks', 9.3, 2.6, 2]],
    pions: { A: ['house', 1.8], B: ['palm', 1.6], C: ['tower', 1.6], D: ['tent', 1.8] },
    depart: ['A=(2.5,3.5)', 'B=(6,5.3)', 'C=(3,10)', 'D=(6.6,8.6)'],
    secousses: [{ A: [3, 2.4], C: [2.6, 9] }, { B: [6.4, 4.4], D: [6.2, 9.2] }],
    test: G => G.droite('A', 'B') && G.droite('C', 'D'),
    pourquoi: G => G.segments().length ? 'Un segment s\'arrête aux deux points. Le trésor est plus loin : il faut une ligne qui continue.' : 'Il faut deux droites : une par A et B, une par C et D.',
    bravo: 'Les deux droites se coupent plus loin, hors des points marqués. Le trésor ne peut être que là.' },

  { titre: 'Creuser au bon endroit',
    texte: 'Le trésor est à la fois sur la droite <b>(AB)</b> et sur la droite <b>(CD)</b>. Place un point exactement à cet endroit.',
    outils: '0 | 1 5 | 15 2 | 6', nouveau: 5, mots: ['intersection'],
    decor: [...MER, ['rocks', 5, 9.9, 2], ['treePines', 12.8, 3.4, 2]],
    pions: { A: ['house', 1.8], B: ['palm', 1.6], C: ['tower', 1.6], D: ['tent', 1.8] },
    depart: ['A=(2.5,3)', 'B=(5.6,4.6)', 'C=(2.6,8.7)', 'D=(5.8,7.8)', 'd_1=Line(A,B)', 'd_2=Line(C,D)'],
    secousses: [{ A: [2.5, 4] }, { B: [5.9, 5], C: [2.6, 9.5] }],
    test: G => G.point(croise(G.p('A'), G.p('B'), G.p('C'), G.p('D'))),
    pourquoi: G => G.presque(croise(G.p('A'), G.p('B'), G.p('C'), G.p('D'))) ? OEIL : 'Il faut un point là où les deux droites se coupent.',
    tresor: G => croise(G.p('A'), G.p('B'), G.p('C'), G.p('D')),
    bravo: 'Trésor trouvé ! Ce point gris est calculé par GeoGebra : il reste au croisement même quand les droites bougent.' },

  { titre: 'Le coffre du milieu',
    texte: 'Un deuxième coffre est caché à mi-chemin entre le phare <b>E</b> et le rocher <b>F</b>. Place ce point.',
    outils: '0 | 1 5 19 | 15 2 | 6', nouveau: 19, mots: ['milieu'],
    decor: [...MER, ['treePines', 4, 4, 2], ['lake', 11.4, 8.8, 3]],
    pions: { E: ['lighthouse', 2], F: ['rocksTall', 2] },
    depart: ['E=(3,8.5)', 'F=(12.3,4)'],
    secousses: [{ E: [4.5, 9.6] }, { E: [2.6, 6.6], F: [11, 3] }],
    test: G => G.point(mil(G.p('E'), G.p('F'))),
    pourquoi: G => G.presque(mil(G.p('E'), G.p('F'))) ? OEIL : 'Il faut un point à la même distance de E et de F, et aligné avec eux.',
    tresor: G => mil(G.p('E'), G.p('F')),
    bravo: 'Deuxième coffre trouvé. Le milieu reste au milieu, même quand on déplace E ou F.' },

  { titre: 'Défi : le dernier coffre', defi: true,
    texte: 'Le dernier coffre est sur la droite <b>(EF)</b>. Il est aussi aligné avec le milieu de <b>[AB]</b> et le milieu de <b>[CD]</b>. Trouve-le.',
    plan: ['Place le milieu de [AB], puis le milieu de [CD].', 'Trace la droite qui passe par ces deux milieux.', 'Trace la droite (EF).', 'Place le point où ces deux droites se coupent.'],
    outils: '0 | 1 5 19 | 15 2 | 6', mots: ['milieu', 'droite', 'intersection'],
    indice: 'Commence par placer les deux milieux. Quelle ligne passe par ces deux points ?',
    decor: [['textureWater', 1.3, 1.1, 1.9], ['compass', 14.7, 10.7, 1.9], ['treePinesSmall', 11.6, 9.5, 2]],
    pions: { A: ['house', 1.6], B: ['palm', 1.5], C: ['tower', 1.5], D: ['tent', 1.6], E: ['lighthouse', 1.7], F: ['rocksTall', 1.7] },
    depart: ['A=(2,8)', 'B=(4.6,10)', 'C=(5,3.6)', 'D=(8.6,6.4)', 'E=(7,1.4)', 'F=(13.6,5.2)'],
    secousses: [{ A: [2, 7.2] }, { D: [8.2, 6.9], E: [7.4, 1.2] }],
    test: G => G.point(croise(mil(G.p('A'), G.p('B')), mil(G.p('C'), G.p('D')), G.p('E'), G.p('F'))),
    pourquoi: G => {
      if (G.presque(croise(mil(G.p('A'), G.p('B')), mil(G.p('C'), G.p('D')), G.p('E'), G.p('F')))) return OEIL;
      const m = G.point(mil(G.p('A'), G.p('B'))) + G.point(mil(G.p('C'), G.p('D')));
      return m === 2 ? 'Tes deux milieux sont justes. Il reste à tracer les bonnes droites et à trouver où elles se coupent.' : m === 1 ? 'Un des deux milieux est juste. Il manque l\'autre.' : 'Je ne vois pas encore les milieux de [AB] et de [CD].';
    },
    tresor: G => croise(mil(G.p('A'), G.p('B')), mil(G.p('C'), G.p('D')), G.p('E'), G.p('F')),
    bravo: 'Tu as enchaîné trois outils sans aide. La carte n\'a plus de secret.' }
  ] },

/* ─────────────────────────── 2 ─────────────────────────── */
2: {
  titre: 'Les phares de l\'île', sous: 'Distances et cercles',
  bilan: ['Comprendre ce qu\'est un cercle', 'Tracer un cercle avec son rayon', 'Tracer un cercle qui passe par un point', 'Construire un triangle équilatéral'],
  missions: [
  { titre: 'À 4 km du phare',
    texte: 'Le bateau <b>B</b> doit jeter l\'ancre à exactement <b>4 km</b> du phare <b>O</b>. Trouve <b>6 endroits</b> différents.',
    outils: '0',
    decor: [['textureWater', 2, 2, 1.9], ['textureWater', 13.8, 9.6, 1.9], ['textureWater', 2.3, 9.8, 1.9], ['textureWater', 13.6, 2.4, 1.9]],
    pions: { O: ['lighthouse', 2], B: ['ship', 1.7] },
    depart: ['O=(8,6)', 'B=(2.6,5)'], fixes: ['O'],
    mesure: ['O', 'B'], ancres: { centre: 'O', bateau: 'B', rayon: 4, nombre: 6 },
    test: G => G.ancres() >= 6,
    pourquoi: G => 'Tu as trouvé ' + G.ancres() + ' endroit' + (G.ancres() > 1 ? 's' : '') + ' sur 6. Fais glisser le bateau, puis lâche-le quand la distance affichée est 4,0 km.',
    question: { q: 'Sur quelle figure se trouvent tous les endroits situés à 4 km du phare O ?', r: ['Une droite qui passe par O', 'Un carré autour de O', 'Le cercle de centre O et de rayon 4 km'], bon: 2,
      non: 'Regarde les ancres : quelle forme dessinent-elles autour du phare ?', oui: 'Oui. Un cercle, c\'est l\'ensemble des points situés à la même distance du centre.' } },

  { titre: 'La lumière du phare',
    texte: 'La lumière du phare <b>L</b> porte à <b>3 km</b>. Trace la limite de la zone éclairée : le cercle de centre <b>L</b> et de rayon 3.',
    outils: '0 | 1 | 34 | 6', nouveau: 34, mots: ['cercle'],
    decor: [...MER, ['treePines', 3, 8.8, 2], ['house', 12.6, 5, 1.8]],
    pions: { L: ['lighthouse', 2] },
    depart: ['L=(8,6)'],
    secousses: [{ L: [6.4, 7.2] }, { L: [9.4, 5] }],
    test: G => G.cercle('L', 3),
    pourquoi: G => G.cercles().length ? (G.cercles().some(c => d(c.c, G.p('L')) < 0.05) ? 'Le centre est bon, mais le rayon n\'est pas de 3.' : 'Ton cercle n\'a pas le point L pour centre.') : 'Je ne vois pas encore de cercle.',
    bravo: 'Tous les bateaux situés sur ce cercle sont à 3 km du phare.' },

  { titre: 'Jusqu\'au puits',
    texte: 'Le moulin <b>M</b> arrose tout autour de lui. L\'eau arrive juste jusqu\'au puits <b>P</b>. Trace le cercle de centre <b>M</b> qui passe par <b>P</b>.',
    outils: '0 | 1 | 10 34 | 6', nouveau: 10, mots: ['cercle'],
    decor: [...MER, ['treePines', 2.8, 8.8, 2], ['rocks', 13.2, 7.4, 1.8]],
    pions: { M: ['mill', 2], P: ['well', 1.5] },
    depart: ['M=(7.3,6)', 'P=(10.4,7.6)'],
    secousses: [{ P: [9.4, 8.9] }, { P: [10.2, 4], M: [7, 6.6] }],
    test: G => G.cercle('M', d(G.p('M'), G.p('P'))),
    pourquoi: G => G.cercles().length ? 'Ton cercle n\'a pas M pour centre, ou ne passe pas exactement par P.' : 'Je ne vois pas encore de cercle.',
    rate: 'Quand le puits se déplace, ton cercle ne passe plus par P. Il faut accrocher le cercle au point P.',
    bravo: 'Le cercle grandit et rétrécit avec le puits : il passe toujours par P.' },

  { titre: 'Un lac bien rond',
    texte: 'Ce lac rond a pour centre <b>O</b>. Un pont part du port <b>A</b>, passe par <b>O</b> et arrive sur l\'autre rive. Trace ce pont : c\'est un <b>diamètre</b> du cercle.',
    etapes: [['Trace une droite qui part de A et passe par O.', G => G.droite('A', 'O') || G.point(centrale(G.p('A'), G.p('O')))], ['Place le point où elle touche l\'autre rive.', G => G.point(centrale(G.p('A'), G.p('O')))], ['Trace le segment qui va de A à ce point.', G => G.segmentXY(G.p('A'), centrale(G.p('A'), G.p('O')))]],
    outils: '0 | 1 5 19 | 15 2 | 10 34 | 6', mots: ['diametre', 'intersection'],
    indice: 'Un segment s\'arrête trop tôt. Quel outil continue tout droit après O ? Il restera ensuite à placer l\'arrivée du pont.',
    decor: [...MER, ['treePines', 2.4, 8.6, 2], ['palm', 13.6, 7, 1.4], ['textureWater', 8.6, 7.6, 1.7]],
    pions: { A: ['dock', 1.7] },
    depart: ['O=(8,6)', 'A=(4.6,4.4)', 'c_1=Circle(O,A)'],
    secousses: [{ A: [5, 8.4] }, { A: [6.6, 3], O: [8.6, 6.2] }],
    test: G => { const O = G.p('O'), A = G.p('A'); return G.segmentXY(A, [2 * O[0] - A[0], 2 * O[1] - A[1]]); },
    pourquoi: G => {
      const O = G.p('O'), A = G.p('A'), F = [2 * O[0] - A[0], 2 * O[1] - A[1]];
      if (G.point(F)) return 'L\'arrivée du pont est bien placée. Il reste à tracer le segment qui va de A jusqu\'à elle.';
      if (G.presque(F)) return OEIL;
      return G.segments().length ? 'Ton segment ne traverse pas tout le lac en passant par O.' : 'Cherche d\'abord où le pont touche l\'autre rive.';
    },
    bravo: 'Le pont mesure deux fois le rayon. C\'est le plus long segment que l\'on peut tracer dans ce lac.' },

  { titre: 'Le trésor des deux distances',
    texte: '« Le trésor est à <b>5 km</b> du phare <b>L</b> et à <b>4 km</b> du moulin <b>M</b>. » Place <b>tous</b> les endroits possibles.',
    etapes: [['Trace le cercle des points situés à 5 km de L.', G => G.cercle('L', 5)], ['Trace le cercle des points situés à 4 km de M.', G => G.cercle('M', 4)], ['Place les endroits qui sont sur les deux cercles.', G => deuxCercles(G.p('L'), 5, G.p('M'), 4).every(P => G.point(P))]],
    outils: '0 | 1 5 | 15 2 | 10 34 | 6', mots: ['cercle', 'intersection'],
    indice: 'Où sont tous les points situés à 5 km de L ? Et tous ceux situés à 4 km de M ?',
    decor: [['textureWater', 1.3, 1.1, 1.9], ['compass', 14.9, 10.9, 1.7], ['treePinesSmall', 2.2, 9.8, 2]],
    pions: { L: ['lighthouse', 1.9], M: ['mill', 1.9] },
    depart: ['L=(5.4,6)', 'M=(11.4,6.2)'],
    secousses: [{ L: [6, 5.4] }, { M: [10.8, 6.9] }],
    test: G => deuxCercles(G.p('L'), 5, G.p('M'), 4).every(P => G.point(P)),
    pourquoi: G => {
      const T = deuxCercles(G.p('L'), 5, G.p('M'), 4), n = T.filter(P => G.point(P)).length;
      if (n === 1) return 'Cet endroit est juste. Mais est-ce vraiment le seul ?';
      if (T.some(P => G.presque(P))) return OEIL;
      const a = G.cercle('L', 5), b = G.cercle('M', 4);
      return a && b ? 'Tes deux cercles sont justes. Où sont les points qui respectent les deux distances ?' : a || b ? 'Un de tes cercles est juste. Il manque l\'autre distance.' : 'Je ne vois pas encore les points situés à 5 km de L, ni ceux à 4 km de M.';
    },
    tresor: G => deuxCercles(G.p('L'), 5, G.p('M'), 4)[0],
    bravo: 'Il y avait deux endroits possibles. Le trésor était sous le premier, et le pirate avait oublié de le dire !' },

  { titre: 'Défi : trois camps à égalité', defi: true,
    texte: 'Les camps <b>A</b> et <b>B</b> sont installés. Le troisième doit être aussi loin de A que de B, et cette distance doit être égale à AB. Construis ce <b>triangle équilatéral</b>.',
    plan: ['Trace le cercle de centre A qui passe par B.', 'Trace le cercle de centre B qui passe par A.', 'Place un point où les deux cercles se coupent : c\'est le troisième camp.', 'Relie les trois camps avec l\'outil Polygone.'],
    outils: '0 | 1 5 | 15 2 16 | 10 | 6', nouveau: 16, mots: ['equi', 'poly'],
    indice: 'Le troisième camp est à la distance AB du point A. Sur quel cercle se trouve-t-il ? Fais pareil pour B.',
    decor: [...MER, ['treePines', 2.6, 9, 2], ['rocks', 13.4, 7.8, 1.8]],
    pions: { A: ['tent', 1.8], B: ['tent', 1.8] },
    depart: ['A=(5.8,4)', 'B=(10.2,4.2)'],
    secousses: [{ B: [9.4, 5.2] }, { A: [6.2, 5], B: [9.6, 4] }],
    test: G => { const A = G.p('A'), B = G.p('B'), r = d(A, B); return deuxCercles(A, r, B, r).some(C => G.segmentXY(A, B) && G.segmentXY(B, C) && G.segmentXY(A, C)); },
    pourquoi: G => {
      const A = G.p('A'), B = G.p('B'), r = d(A, B), T = deuxCercles(A, r, B, r);
      if (T.some(C => G.point(C))) return 'Le troisième camp est bien placé. Il reste à tracer les trois côtés du triangle.';
      return T.some(C => G.presque(C)) ? OEIL : G.segments().length ? 'Les trois côtés n\'ont pas la même longueur.' : 'Je ne vois pas encore où est le troisième camp.';
    },
    bravo: 'Ton triangle reste équilatéral quoi qu\'il arrive. C\'est exactement la construction au compas, sur papier.' }
  ] },

/* ─────────────────────────── 3 ─────────────────────────── */
3: {
  titre: 'Le fort du capitaine', sous: 'Perpendiculaires, parallèles, rectangle et carré',
  bilan: ['Trouver le plus court chemin', 'Tracer une perpendiculaire', 'Tracer une parallèle', 'Construire un rectangle et un carré qui ne se déforment pas'],
  missions: [
  { titre: 'Le plus court chemin',
    texte: 'Depuis la maison <b>C</b>, on veut rejoindre la route <b>(d)</b> en marchant le moins possible. Fais glisser <b>M</b> sur la route pour trouver le chemin le plus court.',
    outils: '0',
    decor: [...MER, ['treePines', 2.8, 9.4, 2], ['rocks', 12.8, 8.8, 1.9]],
    pions: { C: ['house', 1.9] },
    depart: ['U=(1,2.6)', 'V=(15,5.4)', 'd_1=Line(U,V)', 'C=(7.4,9)', 'M=Point(d_1)', 'SetCoords(M,3,3)', 's_1=Segment(C,M)'],
    caches: ['U', 'V'], fixes: ['C', 'd_1'], noms: { d_1: '(d)' }, mesure: ['C', 'M'],
    test: G => { const U = G.p('U'), V = G.p('V'), C = G.p('C'), L = d(U, V), h = Math.abs((V[0] - U[0]) * (C[1] - U[1]) - (V[1] - U[1]) * (C[0] - U[0])) / L; return d(C, G.p('M')) < h + 0.03; },
    pourquoi: () => 'On peut encore raccourcir. Fais glisser M doucement et surveille la distance affichée.',
    question: { q: 'Quand le chemin [CM] est le plus court possible, comment est-il placé par rapport à la route (d) ?', r: ['Il est parallèle à la route', 'Il est perpendiculaire à la route', 'On ne peut pas savoir'], bon: 1,
      non: 'Regarde l\'angle entre le chemin et la route, à l\'endroit où ils se touchent.', oui: 'Oui. Le plus court chemin d\'un point à une droite est perpendiculaire à cette droite.' } },

  { titre: 'Le chemin exact',
    texte: 'Cette fois, on veut le chemin exact. Trace la droite qui passe par <b>C</b> et qui est <b>perpendiculaire</b> à la route <b>(d)</b>.',
    outils: '0 | 1 5 | 15 2 | 4 | 6', nouveau: 4, mots: ['perp'],
    decor: [...MER, ['treePines', 2.6, 9.4, 2], ['rocks', 13, 8.4, 1.9]],
    pions: { C: ['house', 1.9], A: ['tower', 1.5], B: ['tower', 1.5] },
    depart: ['A=(3,3)', 'B=(13,5)', 'd_1=Line(A,B)', 'C=(7,8.6)'], noms: { d_1: '(d)' },
    secousses: [{ B: [13, 3] }, { A: [3, 4.6], C: [9, 9] }],
    test: G => G.droiteVers('C', G.v('A', 'B'), true),
    pourquoi: G => G.nouvelles().length ? 'Ta droite ne forme pas un angle droit avec (d), ou ne passe pas par C.' : 'Je ne vois pas encore de nouvelle droite.',
    bravo: 'L\'angle droit tient, même quand la route tourne.' },

  { titre: 'Le mur du fort',
    texte: 'Le capitaine veut un mur qui passe par la tour <b>C</b> et qui est <b>parallèle</b> à la route <b>(d)</b>. Trace cette droite.',
    outils: '0 | 1 5 | 15 2 | 4 3 | 6', nouveau: 3, mots: ['para'],
    decor: [...MER, ['treePines', 2.6, 9.6, 2], ['well', 12.8, 8.8, 1.3]],
    pions: { C: ['tower', 1.8] },
    depart: ['A=(3,3.4)', 'B=(13,4.8)', 'd_1=Line(A,B)', 'C=(7,8)'], noms: { d_1: '(d)' },
    secousses: [{ B: [13, 2.8] }, { A: [3, 4.8], C: [8.6, 8.8] }],
    test: G => G.droiteVers('C', G.v('A', 'B'), false),
    pourquoi: G => G.droiteVers('C', G.v('A', 'B'), true) ? 'Cette droite est perpendiculaire à (d). On veut une droite qui ne coupe jamais la route.' : G.nouvelles().length ? 'Ta droite n\'est pas parallèle à (d), ou ne passe pas par C.' : 'Je ne vois pas encore de nouvelle droite.',
    bravo: 'Le mur et la route ne se couperont jamais.' },

  { titre: 'Le fort bâclé',
    texte: 'Un pirate a dessiné ce fort <b>ABCD</b>. Il jure que c\'est un rectangle. Déplace la tour <b>A</b> et observe ce qui se passe.',
    outils: '0', mots: ['rect'],
    decor: [...MER, ['treePines', 2.2, 9.4, 2], ['flag', 8, 6.2, 1.6]],
    depart: ['A=(4.6,3.4)', 'B=(11.4,3.4)', 'C=(11.4,8.6)', 'D=(4.6,8.6)', 'f_1=Polygon(A,B,C,D)'],
    test: G => d(G.p('A'), [4.6, 3.4]) > 0.8,
    pourquoi: () => 'Déplace la tour A assez loin pour bien voir ce qui arrive au fort.',
    question: { q: 'Pourquoi ABCD ne reste-t-il pas un rectangle ?', r: ['Parce que le fort est trop grand', 'Parce que les points ont été posés à l\'œil', 'Parce que GeoGebra s\'est trompé'], bon: 1,
      non: 'Le pirate a posé quatre points, puis les a reliés. A-t-il utilisé des perpendiculaires ou des parallèles ?', oui: 'Oui. Il ressemblait à un rectangle, mais aucun outil ne garantissait les angles droits. À toi de faire mieux.' } },

  { titre: 'Un vrai rectangle',
    texte: 'Le mur <b>[AB]</b> est déjà là. Construis un fort <b>rectangulaire</b> dont [AB] est un côté. Il doit rester un rectangle quand on déplace A ou B. Termine avec l\'outil Polygone.',
    etapes: [['Par A, trace la perpendiculaire au mur [AB].', G => G.droiteVers('A', G.v('A', 'B'), true)], ['Par B, trace une autre perpendiculaire au mur [AB].', G => G.droiteVers('B', G.v('A', 'B'), true)], ['Place un point sur la droite qui passe par A : c\'est le troisième coin.', G => surPerp(G, 'A').length > 0], ['Par ce troisième coin, trace la parallèle au mur [AB].', G => surPerp(G, 'A').some(P => G.nouvelles().some(c => G.passe(c, P) && Math.abs(c[0] * G.v('A', 'B')[0] + c[1] * G.v('A', 'B')[1]) < 0.02))], ['Place le quatrième coin, là où deux droites se coupent.', G => surPerp(G, 'A').some(P => G.point(glisse(P, G.p('A'), G.p('B'))))], ['Relie les quatre coins avec l\'outil Polygone.', G => G.quadri('A', 'B', false)]],
    outils: '0 | 1 5 | 15 2 | 4 3 | 16 | 6', nouveau: 16, mots: ['rect', 'perp', 'para', 'poly'],
    decor: [...MER, ['treePines', 2, 9.4, 2], ['rocks', 13.8, 8, 1.8]],
    depart: ['A=(4.6,3.4)', 'B=(11,4.2)', 's_1=Segment(A,B)'],
    secousses: [{ B: [10.8, 3.2] }, { A: [5, 4.2], B: [10.6, 3.8] }],
    test: G => G.quadri('A', 'B', false),
    pourquoi: G => G.polys().length ? (G.polys().some(p => p.length === 4) ? 'Ton polygone n\'est pas un rectangle construit sur [AB].' : 'Ton polygone n\'a pas quatre sommets. Pour le fermer, reclique sur le premier point.') : (!G.droiteVers('A', G.v('A', 'B'), true) ? 'Commence par l\'étape 1 : le côté qui part de A doit former un angle droit avec le mur.' : !G.droiteVers('B', G.v('A', 'B'), true) ? 'L\'angle droit en A est là. Il en faut un aussi en B.' : !surPerp(G, 'A').length ? 'Les deux angles droits sont là. Place maintenant le troisième coin, sur la droite qui passe par A.' : 'C\'est bien parti. Regarde la liste des étapes : elle montre celle qui reste à faire.'),
    rate: 'Ton fort se déforme quand je déplace A ou B. Un coin au moins a été posé à l\'œil, comme celui du pirate.',
    bravo: 'Ce fort-là tient debout. Les angles droits sont construits, pas dessinés.' },

  { titre: 'Défi : le fort carré', defi: true,
    texte: 'Le capitaine veut maintenant un fort <b>carré</b> dont <b>[AB]</b> est un côté. Il doit rester carré quand on déplace A ou B.',
    plan: ['Par A, trace la perpendiculaire au mur [AB]. Fais pareil par B.', 'Trace le cercle de centre A qui passe par B.', 'Place le point où ce cercle coupe la perpendiculaire qui passe par A : c\'est le troisième coin.', 'Par ce coin, trace la parallèle au mur [AB].', 'Place le quatrième coin, où cette parallèle coupe la perpendiculaire qui passe par B.', 'Relie les quatre coins avec l\'outil Polygone.'],
    outils: '0 | 1 5 | 15 2 | 4 3 | 10 | 16 | 6', mots: ['carre', 'cercle', 'poly'],
    indice: 'Commence comme pour le rectangle. Pour que le côté suivant ait la même longueur que [AB], quel outil garde une distance ?',
    decor: [...MER, ['treePines', 2, 9.4, 2], ['castle', 14, 5.6, 2]],
    depart: ['A=(6,3.2)', 'B=(10.4,3.6)', 's_1=Segment(A,B)'],
    secousses: [{ B: [9.8, 3] }, { A: [6.4, 3.8], B: [10.2, 3.4] }],
    test: G => G.quadri('A', 'B', true),
    pourquoi: G => G.quadri('A', 'B', false) ? 'C\'est un rectangle, mais ses quatre côtés n\'ont pas la même longueur.' : G.polys().length ? 'Ton polygone n\'est pas un carré construit sur [AB].' : (!G.droiteVers('A', G.v('A', 'B'), true) && !G.droiteVers('B', G.v('A', 'B'), true) ? 'Un carré a des angles droits. Commence par en construire un au bout du mur.' : !G.cercles().length ? 'Le côté suivant part dans la bonne direction. Comment lui donner exactement la même longueur que [AB] ?' : 'Tu as de quoi trouver les coins qui manquent. Quand les quatre sont placés, relie-les avec l\'outil Polygone.'),
    rate: 'Ton fort ressemblait à un carré, mais il se déforme quand je déplace A ou B. Il manque une longueur reportée exactement.',
    bravo: 'Un carré construit dans les règles. Le capitaine n\'a plus rien à t\'apprendre.' }
  ] }
};
})();
