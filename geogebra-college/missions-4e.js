/* ══════════════════════════════════════════════════════════════════
   GeoGebra en 4e — les missions (même format que missions-6e.js).
   Fond : Paris la nuit, photographié depuis la Station spatiale.
   1 : la prise en main, reprise de zéro. 2 : symétries et translations.
   3 : autour de Pythagore.
   ══════════════════════════════════════════════════════════════════ */
(function () {
'use strict';
const { OEIL, DEFAIT, d, mil, croise, deuxCercles, centrale, axiale, glisse, centreCercle, image } = GEO;
window.NIVEAU = { passer: true, classe: '4e', cle: 'mathenlarge_geogebra4', images: 'paris', svg: true, sombre: true, encre: [255, 120, 200], chapitre: '4eme:Programmation', page: n => `4eme_ch22_exerciseur${n + 2}.html`, bonus: 'dmgeo_4eme',
  credit: 'Photo de Paris la nuit : NASA, équipage de la Station spatiale internationale, 7 avril 2013. Icônes : Phosphor Icons.' };
const perp = (G, a, b) => { const v = G.v(a, b); return [-v[1], v[0]]; };
const plus = (P, v) => [P[0] + v[0], P[1] + v[1]];
/* Les sommets C tels que ABC soit rectangle en A, avec AC = r */
const rectEnA = (G, r) => { const A = G.p('A'), n = perp(G, 'A', 'B'), l = Math.hypot(...n); return [1, -1].map(s => [A[0] + s * r * n[0] / l, A[1] + s * r * n[1] / l]); };
const fr = (x, n = 1) => x.toFixed(n).replace('.', ',');

window.ACTIVITES = {
/* ─────────────────────────── 1 ─────────────────────────── */
1: {
  titre: 'Paris, 400 km plus bas', sous: 'Prendre GeoGebra en main',
  bilan: ['Déplacer un point', 'Tracer des droites et placer leur intersection', 'Placer un milieu et tracer un cercle', 'Tracer une perpendiculaire, une parallèle et une médiatrice'],
  missions: [
  { titre: 'Garder le contact',
    texte: 'Cette photo de Paris a été prise depuis la Station spatiale. Chaque antenne capte jusqu\'à 4 km. Place le drone <b>D</b> là où les <b>deux</b> antennes le captent.',
    outils: '0', nouveau: 0,
    decor: [], pions: { D: ['drone', 1.5], A: ['cell-tower', 1.2], B: ['cell-tower', 1.2] },
    depart: ['A=(5.4,5.4)', 'B=(10.8,7)', 'c_1=Circle(A,4)', 'c_2=Circle(B,4)', 'D=(13.6,2)'], fixes: ['A', 'B'],
    test: G => d(G.p('D'), G.p('A')) < 4 && d(G.p('D'), G.p('B')) < 4,
    pourquoi: G => d(G.p('D'), G.p('A')) < 4 ? 'Seule l\'antenne A capte le drone.' : d(G.p('D'), G.p('B')) < 4 ? 'Seule l\'antenne B capte le drone.' : 'Aucune antenne ne capte le drone. Attrape le point D et fais-le glisser.',
    bravo: 'Contact établi. Dans GeoGebra, un point bleu se déplace, et tu peux essayer autant de fois que tu veux.' },

  { titre: 'Le drone perdu',
    texte: 'Un drone est tombé. Depuis <b>A</b>, on l\'a vu dans la direction de la tour <b>C</b>. Depuis <b>B</b>, on l\'a vu dans la direction de la tour <b>D</b>. Trouve le point de chute exact.',
    etapes: [['Trace la droite (AC), puis la droite (BD).', G => G.droite('A', 'C') && G.droite('B', 'D')], ['Place le point de chute.', G => G.point(croise(G.p('A'), G.p('C'), G.p('B'), G.p('D')))]],
    outils: '0 | 1 5 | 15 2 | 6', nouveau: [2, 5], mots: ['droite', 'segment', 'intersection'],
    decor: [], pions: { A: ['house-line', 1.2], C: ['building-apartment', 1.3], B: ['house-line', 1.2], D: ['building-apartment', 1.3] },
    depart: ['A=(2,3)', 'C=(5.2,4.6)', 'B=(3,10.2)', 'D=(6.2,8.8)'],
    secousses: [{ A: [2, 2] }, { C: [5.6, 4], D: [6, 9.3] }],
    test: G => G.point(croise(G.p('A'), G.p('C'), G.p('B'), G.p('D'))),
    pourquoi: G => G.presque(croise(G.p('A'), G.p('C'), G.p('B'), G.p('D'))) ? OEIL : G.segments().length ? 'Un segment s\'arrête à la tour. Le drone est plus loin : il faut une ligne qui continue.' : G.nouvelles().length > 1 ? 'Les deux directions sont tracées. Où est le drone ?' : 'Trace d\'abord les deux directions données par les témoins.',
    bravo: 'C\'est ainsi qu\'on retrouve un téléphone ou un avion : deux directions suffisent. On parle de triangulation.' },

  { titre: 'Le relais',
    texte: 'Un relais est installé à mi-chemin entre les hôpitaux <b>A</b> et <b>B</b>. Son signal arrive juste jusqu\'à eux. Place le relais, puis trace la limite de la zone couverte.',
    etapes: [['Place le relais.', G => G.point(mil(G.p('A'), G.p('B')))], ['Trace le cercle qui a le relais pour centre et qui passe par A.', G => G.cercles().some(c => d(c.c, mil(G.p('A'), G.p('B'))) < 0.02)]],
    outils: '0 | 1 5 19 | 15 2 | 10 34 | 6', nouveau: [19, 10], mots: ['milieu', 'cercle'],
    decor: [], pions: { A: ['hospital', 1.3], B: ['hospital', 1.3] },
    depart: ['A=(5,7.8)', 'B=(10.6,4.8)'],
    secousses: [{ A: [5.6, 5] }, { A: [6, 8.6], B: [10, 6] }],
    test: G => { const A = G.p('A'), M = mil(A, G.p('B')); return G.cercles().some(c => d(c.c, M) < 0.02 && Math.abs(c.r - d(A, M)) < 0.02); },
    pourquoi: G => { const M = mil(G.p('A'), G.p('B')); return G.point(M) ? (G.cercles().length ? 'Ton cercle n\'a pas le relais pour centre, ou ne passe pas exactement par A.' : 'Le relais est bien placé. Il reste à tracer la limite de la zone.') : G.presque(M) ? OEIL : 'Commence par placer le relais.'; },
    bravo: 'La zone s\'adapte toute seule quand un hôpital se déplace : elle est accrochée aux bons points.' },

  { titre: 'Plan de vol',
    texte: 'Le drone part de <b>A</b> et vole <b>parallèlement</b> à l\'avenue <b>(d)</b>. Il tourne à angle droit et rejoint <b>B</b>. Place le point exact où il tourne.',
    plan: ['Par A, trace la parallèle à (d).', 'Par B, trace la perpendiculaire à (d).', 'Place le point où ces deux droites se coupent.'],
    outils: '0 | 1 5 | 15 2 | 4 3 | 6', nouveau: [4, 3], mots: ['para', 'perp'],
    indice: 'Son vol suit deux droites : l\'une passe par A, l\'autre par B. Comment sont-elles placées par rapport à (d) ?',
    decor: [], pions: { A: ['drone', 1.5], B: ['package', 1.2] },
    depart: ['U=(1,2)', 'V=(15,4.4)', 'd_1=Line(U,V)', 'A=(3,5)', 'B=(11,9.6)'], caches: ['U', 'V'], noms: { d_1: '(d)' },
    secousses: [{ A: [3.4, 6.4] }, { B: [12, 8.6], A: [2.6, 4.4] }],
    test: G => { const A = G.p('A'), B = G.p('B'), v = G.v('U', 'V'); return G.point(croise(A, plus(A, v), B, plus(B, [-v[1], v[0]]))); },
    pourquoi: G => { const A = G.p('A'), B = G.p('B'), v = G.v('U', 'V'), a = G.droiteVers('A', v, false), b = G.droiteVers('B', v, true); return G.presque(croise(A, plus(A, v), B, plus(B, [-v[1], v[0]]))) ? OEIL : a && b ? 'Les deux trajets sont tracés. Où le drone tourne-t-il ?' : a ? 'Le premier trajet est juste. Il manque celui qui arrive en B.' : b ? 'Le deuxième trajet est juste. Il manque celui qui part de A.' : 'Trace d\'abord le trajet qui part de A.'; },
    bravo: 'Le virage est exact, et il le reste quand le colis change de place.' },

  { titre: 'Localiser un téléphone',
    texte: 'Un téléphone est à <b>5 km</b> de l\'antenne <b>A</b> et à <b>4 km</b> de l\'antenne <b>B</b>. L\'antenne <b>C</b> le capte aussi : il est du côté de C. Place un seul point, là où est le téléphone.',
    plan: ['Trace le cercle de centre A et de rayon 5.', 'Trace le cercle de centre B et de rayon 4.', 'Avec l\'outil Intersection, clique sur le croisement des deux cercles qui est du côté de C.'],
    outils: '0 | 1 | 15 2 | 10 34 | 5 | 6', nouveau: 34, mots: ['cercle', 'intersection'],
    decor: [], pions: { A: ['cell-tower', 1.2], B: ['cell-tower', 1.2], C: ['cell-tower', 1.2] },
    depart: ['A=(5,5.6)', 'B=(11,6)', 'C=(9.4,10.6)'],
    secousses: [{ A: [5.6, 5] }, { B: [10.4, 6.8], A: [5.2, 6.2] }],
    test: G => { const T = deuxCercles(G.p('A'), 5, G.p('B'), 4).sort((P, Q) => d(P, G.p('C')) - d(Q, G.p('C'))); return G.point(T[0]) && !G.point(T[1]); },
    pourquoi: G => { const T = deuxCercles(G.p('A'), 5, G.p('B'), 4).sort((P, Q) => d(P, G.p('C')) - d(Q, G.p('C'))); return G.point(T[1]) ? (G.point(T[0]) ? 'Un de ces deux points est de trop. Lequel est du côté de C ? Efface l\'autre.' : 'Les deux distances sont bonnes, mais ce point est du mauvais côté.') : T.some(P => G.presque(P)) ? OEIL : G.cercle('A', 5) || G.cercle('B', 4) ? 'Un cercle est juste. Il manque l\'autre distance, puis le téléphone.' : 'Où sont tous les points situés à 5 km de A ?'; },
    bravo: 'Le GPS de ton téléphone fait la même chose, avec les distances à plusieurs satellites.' },

  { titre: 'Défi : trois hôpitaux, une base', defi: true,
    texte: 'La base des secours doit être à la <b>même distance</b> des trois hôpitaux <b>A</b>, <b>B</b> et <b>C</b>. Place-la exactement.',
    plan: ['Trace la médiatrice de [AB].', 'Trace la médiatrice de [AC].', 'Place le point où ces deux médiatrices se coupent.'],
    outils: '0 | 1 5 19 | 15 2 | 4 3 8 | 10 | 6', nouveau: 8, mots: ['mediatrice', 'intersection'],
    indice: 'Commence avec deux hôpitaux seulement : où sont tous les points à égale distance de A et de B ?',
    decor: [], pions: { A: ['hospital', 1.3], B: ['hospital', 1.3], C: ['hospital', 1.3] },
    depart: ['A=(4,4.4)', 'B=(12,5.4)', 'C=(7.4,10.2)'],
    secousses: [{ C: [8.6, 9.6] }, { A: [4.8, 3.4], B: [11.4, 6.4] }],
    test: G => G.point(centreCercle(G.p('A'), G.p('B'), G.p('C'))),
    pourquoi: G => G.presque(centreCercle(G.p('A'), G.p('B'), G.p('C'))) ? OEIL : G.nouvelles().length ? 'Un point de cette droite peut convenir pour deux hôpitaux. Comment tenir compte du troisième ?' : 'Je ne vois pas encore la base.',
    bravo: 'Un cercle centré sur cette base passe par les trois hôpitaux.' }
  ] },

/* ─────────────────────────── 2 ─────────────────────────── */
2: {
  titre: 'Le ballet des drones', sous: 'Symétries et translations',
  bilan: ['Construire une image par symétrie axiale ou centrale', 'Construire une image par translation', 'Retrouver un centre ou un vecteur', 'Trouver un plus court chemin grâce à une symétrie'],
  missions: [
  { titre: 'Les ailes du papillon',
    texte: 'Des drones dessinent un papillon dans le ciel. Il est symétrique par rapport à la droite <b>(d)</b>. Construis la deuxième aile.',
    outils: '0 | 1 | 30 29 | 6', nouveau: 30, mots: ['symaxe'],
    decor: [], depart: ['U=(7.4,0.6)', 'V=(8.6,11.6)', 'd_1=Line(U,V)', 'A=(7.4,8)', 'B=(3.4,10.4)', 'C=(2.6,7)', 'D=(6.2,5.6)', 'E=(4,2.8)', 'F=(6.8,3.6)', 'f_1=Polygon(A,B,C,D,E,F)'], caches: ['U', 'V'], noms: { d_1: '(d)' },
    secousses: [{ B: [4.4, 11] }, { C: [3.4, 6.4], E: [4.6, 2.2] }],
    test: G => image(G, 'ABCDEF'.split(''), P => axiale(P, G.p('U'), G.p('V'))),
    pourquoi: G => G.polys().length ? 'Cette figure n\'est pas la deuxième aile. Pense au pliage le long de (d).' : 'Je ne vois pas encore la deuxième aile. Clique à l\'intérieur de la figure, puis sur la droite.',
    rate: DEFAIT, bravo: 'Déplace un drone : son symétrique bouge en même temps.' },

  { titre: 'Le pivot',
    texte: 'Ces deux formations sont symétriques par rapport à un point, mais ce point n\'est plus sur le plan. Retrouve-le.',
    plan: ['Choisis un point et son symétrique, par exemple A et A\'.', 'Place le milieu de ces deux points : c\'est le pivot.'],
    outils: '0 | 1 5 19 | 15 2 | 6', mots: ['symcentre'],
    decor: [], depart: ['A=(3,8.6)', 'B=(6.4,9.8)', 'C=(5.8,6.4)', 'D=(3.8,6)', 'O=(8.3,5.8)', 'f_1=Polygon(A,B,C,D)', 'f_2=Reflect(f_1,O)'], caches: ['O'],
    secousses: [{ A: [3.4, 7.4] }, { O: [8.7, 5.4], B: [5.6, 10.4], C: [6.4, 6.8] }],
    test: G => G.point(G.p('O')),
    pourquoi: G => G.presque(G.p('O')) ? OEIL : 'Une formation a fait un demi-tour pour devenir l\'autre. Autour de quel point ?',
    bravo: 'Le centre est le milieu de chaque segment qui relie un point à son symétrique.' },

  { titre: 'Glisser sans tourner',
    texte: 'Le vent pousse la formation comme l\'indique la flèche. Construis la position d\'arrivée.',
    outils: '0 | 1 | 30 29 31 | 6', nouveau: 31, mots: ['translation', 'vecteur'],
    decor: [], depart: ['D=(3,2)', 'E=(9.6,3.6)', 'v=Vector(D,E)', 'A=(2.6,6)', 'B=(5.6,6.8)', 'C=(3.8,9.8)', 'f_1=Polygon(A,B,C)'],
    secousses: [{ E: [8.8, 2] }, { A: [3.4, 5.4], E: [10, 4] }],
    test: G => image(G, ['A', 'B', 'C'], P => glisse(P, G.p('D'), G.p('E'))),
    pourquoi: G => G.polys().length ? 'Cette figure n\'est pas l\'image par la translation. La figure doit glisser sans tourner ni se retourner.' : 'Je ne vois pas encore l\'image. Clique à l\'intérieur de la figure, puis sur la flèche.',
    rate: DEFAIT, question: { q: 'Que peut-on dire des segments [AA\'], [BB\'] et [CC\'] ?', r: ['Ils se coupent au même point', 'Ils sont parallèles et de même longueur', 'Ils sont perpendiculaires'], bon: 1,
      non: 'Chaque point a suivi la même flèche : même direction, même sens, même longueur.', oui: 'Oui. Tous les points glissent de la même façon.' } },

  { titre: 'D\'où vient le vent ?',
    texte: 'La formation verte a glissé jusqu\'à la formation rose. Trace une flèche qui montre ce glissement.',
    outils: '0 | 1 | 7 | 6', nouveau: 7, mots: ['vecteur'],
    decor: [], depart: ['A=(3,8)', 'B=(6.4,9.6)', 'C=(5,5.6)', 'P=(2,2)', 'Q=(8.4,0.4)', 'v=Vector(P,Q)', 'f_1=Polygon(A,B,C)', 'f_2=Translate(f_1,v)'], caches: ['P', 'Q', 'v'],
    couleurs: { 'f_1': [90, 230, 150], 'f_2': [255, 120, 200] },
    secousses: [{ A: [3.4, 7] }, { Q: [8, 1.6], B: [5.8, 10] }],
    test: G => G.vecteurs().some(w => d(w, G.v('P', 'Q')) < 0.02),
    pourquoi: G => G.vecteurs().some(w => d(w, G.v('Q', 'P')) < 0.02) ? 'La direction et la longueur sont bonnes, mais la flèche est dans le mauvais sens.' : G.vecteurs().length ? 'Cette flèche ne relie pas un point à son image. Quel sommet rose correspond à quel sommet vert ?' : 'Je ne vois pas encore de flèche.',
    rate: 'Ta flèche ne suit pas quand je déplace la figure. Accroche-la à deux sommets.',
    bravo: 'Il y avait trois bonnes réponses : un même glissement se dessine depuis n\'importe quel sommet.' },

  { titre: 'Deux miroirs',
    texte: 'Les droites <b>(d)</b> et <b>(e)</b> sont parallèles. Construis le symétrique de la formation par rapport à <b>(d)</b>, puis le symétrique de cette image par rapport à <b>(e)</b>.',
    plan: ['Avec l\'outil Symétrie axiale, choisis la formation de départ, puis la droite (d).', 'Avec le même outil, choisis l\'image obtenue, puis la droite (e).'],
    outils: '0 | 1 | 30 29 31 | 6', mots: ['symaxe', 'translation'],
    decor: [], depart: ['U=(5.2,0.6)', 'V=(5.8,11.6)', 'd_1=Line(U,V)', 'W=(9.4,0.6)', 'e_1=Line(W,d_1)', 'A=(1.6,4)', 'B=(4.4,4.8)', 'C=(2.4,8.4)', 'f_1=Polygon(A,B,C)'], caches: ['U', 'V', 'W'], noms: { d_1: '(d)', e_1: '(e)' },
    secousses: [{ A: [2.2, 3] }, { C: [3.4, 9], B: [4.6, 5.6] }],
    test: G => { const U = G.p('U'), V = G.p('V'), W = G.p('W'), X = plus(W, G.v('U', 'V')); return ['A', 'B', 'C'].every(n => { const P = axiale(G.p(n), U, V); return G.point(P) && G.point(axiale(P, W, X)); }) && G.polys().length > 1; },
    pourquoi: G => { const P = axiale(G.p('A'), G.p('U'), G.p('V')); return G.point(P) ? 'La première image est juste. Construis maintenant le symétrique de cette image par rapport à (e).' : 'Commence par le symétrique de la formation par rapport à (d).'; },
    rate: DEFAIT, question: { q: 'Par quelle transformation passe-t-on directement de la première formation à la dernière ?', r: ['Une symétrie axiale', 'Une symétrie centrale', 'Une translation'], bon: 2,
      non: 'Compare la première et la dernière : la figure est-elle retournée ? A-t-elle tourné ?', oui: 'Oui : deux symétries d\'axes parallèles font un simple glissement.' } },

  { titre: 'Défi : recharger en route', defi: true,
    texte: 'Le drone part de <b>A</b>, touche la ligne de recharge <b>(d)</b>, puis va en <b>B</b>. Place sur <b>(d)</b> le point qui rend ce trajet le plus court possible.',
    plan: ['Construis le symétrique de B par rapport à (d).', 'Trace la droite qui passe par A et par ce symétrique.', 'Place le point où elle coupe (d).'],
    outils: '0 | 1 5 19 | 15 2 | 4 3 8 | 30 29 | 6', mots: ['symaxe', 'intersection'],
    indice: 'Si B était de l\'autre côté de (d), le plus court serait la ligne droite. Comment envoyer B de l\'autre côté sans changer les distances à (d) ?',
    decor: [], pions: { A: ['drone', 1.5], B: ['package', 1.2] },
    depart: ['U=(1,3.4)', 'V=(15,4.6)', 'd_1=Line(U,V)', 'A=(3.4,8.4)', 'B=(12.4,6.6)'], caches: ['U', 'V'], noms: { d_1: '(d)' },
    secousses: [{ A: [4.4, 7] }, { B: [12, 8.4], A: [3, 9] }],
    test: G => { const U = G.p('U'), V = G.p('V'); return G.point(croise(G.p('A'), axiale(G.p('B'), U, V), U, V)); },
    pourquoi: G => { const U = G.p('U'), V = G.p('V'), A = G.p('A'), B = G.p('B'), T = croise(A, axiale(B, U, V), U, V); return G.presque(T) ? OEIL : G.point(axiale(B, U, V)) || G.point(axiale(A, U, V)) ? 'Bonne idée, ce symétrique ! Quel est le plus court chemin pour l\'atteindre ?' : 'Ce n\'est pas encore le point le plus avantageux.'; },
    bravo: 'La lumière fait pareil quand elle se reflète dans un miroir : elle prend le chemin le plus court.' }
  ] },

/* ─────────────────────────── 3 ─────────────────────────── */
3: {
  titre: 'Les angles droits de la ville', sous: 'Autour du théorème de Pythagore',
  bilan: ['Comparer les aires des carrés construits sur les côtés d\'un triangle', 'Construire un triangle rectangle qui ne se déforme pas', 'Vérifier un calcul avec l\'outil Distance', 'Construire un carré deux fois plus grand qu\'un autre'],
  missions: [
  { titre: 'Trois places carrées',
    texte: 'Un architecte a dessiné trois places carrées sur les côtés du triangle <b>ABC</b>. Déplace <b>C</b> jusqu\'à ce que les deux petites places aient ensemble la même aire que la grande.',
    outils: '0', mots: ['aire', 'hypo'],
    decor: [], depart: ['A=(5.6,4.4)', 'B=(10.4,4.4)', 'C=(7.6,8.4)', 'f_1=Polygon(A,B,C)', 'f_2=Polygon(B,A,4)', 'f_3=Polygon(C,B,4)', 'f_4=Polygon(A,C,4)'], fixes: ['A', 'B'], sansNom: true,
    mesure: G => { const a = d(G.p('A'), G.p('C')) ** 2, b = d(G.p('B'), G.p('C')) ** 2; return `AC² + BC² = ${fr(a)} + ${fr(b)} = ${fr(a + b)}<br>AB² = ${fr(d(G.p('A'), G.p('B')) ** 2)}`; },
    test: G => { const C = G.p('C'), a = d(G.p('A'), C), b = d(G.p('B'), C); return Math.abs(a * a + b * b - d(G.p('A'), G.p('B')) ** 2) < 0.6 && a > 1 && b > 1; },
    pourquoi: G => { const C = G.p('C'), a = d(G.p('A'), C), b = d(G.p('B'), C); return a <= 1 || b <= 1 ? 'Éloigne C de A et de B : une des places est presque vide.' : a * a + b * b > d(G.p('A'), G.p('B')) ** 2 ? 'Les deux petites places sont encore trop grandes ensemble.' : 'Les deux petites places sont trop petites ensemble.'; },
    question: { q: 'Quelle forme a le triangle ABC quand AC² + BC² = AB² ?', r: ['Il est rectangle en C', 'Il est équilatéral', 'Il est aplati'], bon: 0,
      non: 'Regarde bien l\'angle du triangle au point C.', oui: 'Oui. C\'est l\'égalité de Pythagore : elle apparaît quand l\'angle en C est droit, et seulement dans ce cas.' } },

  { titre: 'L\'équerre du géomètre',
    texte: 'Construis un triangle <b>ABC</b> rectangle en <b>A</b>, avec <b>AC = 5 km</b>. Termine avec l\'outil Polygone.',
    plan: ['Par A, trace la perpendiculaire à (AB).', 'Trace le cercle de centre A et de rayon 5.', 'Place un point où le cercle et la perpendiculaire se coupent : c\'est le point C.', 'Relie A, B et C avec l\'outil Polygone.'],
    outils: '0 | 1 5 | 15 2 16 | 4 3 | 10 34 | 6', nouveau: 16, mots: ['perp', 'cercle', 'poly'],
    decor: [], depart: ['A=(5,3.4)', 'B=(11.4,4.4)', 's_1=Segment(A,B)'],
    secousses: [{ B: [11, 2.8] }, { A: [5.6, 4.6], B: [11.6, 5.4] }],
    test: G => rectEnA(G, 5).some(C => G.poly([G.p('A'), G.p('B'), C])),
    pourquoi: G => { const T = rectEnA(G, 5); return T.some(C => G.point(C)) ? 'Le point C est bien placé. Il reste à tracer le triangle avec l\'outil Polygone.' : T.some(C => G.presque(C)) ? OEIL : G.droiteVers('A', G.v('A', 'B'), true) ? 'L\'angle droit est là. Comment obtenir exactement 5 km à partir de A ?' : G.cercle('A', 5) ? 'La distance de 5 km est là. Comment obtenir un angle droit en A ?' : 'Il faut un angle droit en A et une distance de 5 km.'; },
    bravo: 'L\'angle droit et la longueur tiennent, quoi qu\'on déplace.' },

  { titre: 'Calculer, puis vérifier',
    texte: 'Le triangle <b>ABC</b> est rectangle en <b>A</b>. Mesure seulement <b>AB</b> et <b>AC</b> avec l\'outil Distance. Tu calculeras ensuite <b>BC</b>.',
    outils: '0 | 38 | 6', nouveau: 38, mots: ['hypo'],
    decor: [], depart: ['A=(4,2.4)', 'B=(12,2.4)', 'C=(4,8.4)', 'f_1=Polygon(A,B,C)'], fixes: ['A', 'B', 'C'],
    test: G => G.mesures().some(x => Math.abs(x - 8) < 0.01) && G.mesures().some(x => Math.abs(x - 6) < 0.01),
    pourquoi: G => G.mesures().length ? 'Il manque une mesure. Clique sur A et B, puis sur A et C.' : 'Je ne vois pas encore de mesure. Clique sur deux points pour afficher leur distance.',
    question: { q: 'Quelle est la longueur BC ?', r: ['14 km', '10 km', '100 km'], bon: 1,
      non: 'BC² = AB² + AC². Calcule les deux carrés, ajoute-les, puis prends la racine carrée.', oui: 'Oui : BC² = 8² + 6² = 64 + 36 = 100, donc BC = 10 km. Clique sur B et C avec l\'outil Distance : GeoGebra est d\'accord.' } },

  { titre: 'L\'hypoténuse imposée',
    texte: 'Un câble de <b>8 km</b> part de <b>B</b> et arrive en <b>C</b>. Construis le triangle <b>ABC</b> rectangle en <b>A</b> avec <b>BC = 8 km</b>.',
    plan: ['Par A, trace la perpendiculaire à (AB).', 'Trace le cercle de centre B et de rayon 8.', 'Place un point où le cercle et la perpendiculaire se coupent : c\'est le point C.', 'Relie A, B et C avec l\'outil Polygone.'],
    outils: '0 | 1 5 | 15 2 16 | 4 3 | 10 34 | 6', mots: ['hypo', 'cercle'],
    indice: 'Le point C est sur deux lignes : une droite pour l\'angle droit, et une ligne pour la distance de 8 km.',
    decor: [], depart: ['A=(4.6,3.6)', 'B=(10.6,4.4)', 's_1=Segment(A,B)'],
    secousses: [{ B: [10, 3] }, { A: [5.4, 4.4], B: [10.8, 3.8] }],
    test: G => rectEnA(G, Math.sqrt(Math.max(0, 64 - d(G.p('A'), G.p('B')) ** 2))).some(C => G.poly([G.p('A'), G.p('B'), C])),
    pourquoi: G => { const T = rectEnA(G, Math.sqrt(Math.max(0, 64 - d(G.p('A'), G.p('B')) ** 2))); return T.some(C => G.point(C)) ? 'Le point C est bien placé. Il reste à tracer le triangle.' : T.some(C => G.presque(C)) ? OEIL : G.cercle('A', 8) ? 'Le câble part de B, pas de A.' : G.cercle('B', 8) ? 'La longueur du câble est bonne. Il manque l\'angle droit en A.' : 'Il faut un angle droit en A et une distance de 8 km à partir de B.'; },
    bravo: 'Quand B s\'éloigne de A, le côté [AC] raccourcit : c\'est Pythagore qui l\'oblige.' },

  { titre: 'Défi : la place doublée', defi: true,
    texte: 'La ville veut une place carrée dont l\'aire est exactement le <b>double</b> de celle de la place <b>ABCD</b>. Construis-la, avec <b>A</b> pour sommet.',
    plan: ['Trace la diagonale qui relie A au sommet opposé, C. Ce sera un côté de la nouvelle place.', 'Par A, puis par C, trace la perpendiculaire à cette diagonale.', 'Trace le cercle de centre A qui passe par C, puis le cercle de centre C qui passe par A.', 'Place les deux nouveaux sommets, du même côté de la diagonale, où chaque cercle coupe la perpendiculaire qui passe par son centre.', 'Relie les quatre sommets avec l\'outil Polygone.'],
    outils: '0 | 1 5 19 | 15 2 16 | 4 3 | 10 | 6', mots: ['aire', 'diagonale', 'carre'],
    indice: 'Doubler le côté donne une place quatre fois plus grande. Dans ABCD, quel segment est plus long qu\'un côté, mais plus court que deux ?',
    decor: [], depart: ['A=(6,3)', 'B=(9.2,3.6)', 'f_1=Polygon(A,B,4)'],
    secousses: [{ B: [9, 2.6] }, { A: [6.6, 3.4], B: [9.4, 4.2] }],
    test: G => { const A = G.p('A'), c = 2 * d(A, G.p('B')) ** 2; return G.carres().some(p => p.some(P => d(P, A) < 0.02) && Math.abs(d(p[0], p[1]) ** 2 - c) < 0.05); },
    pourquoi: G => { const A = G.p('A'), a = d(A, G.p('B')) ** 2, k = G.carres().filter(p => p.some(P => d(P, A) < 0.02)).map(p => d(p[0], p[1]) ** 2 / a); return k.length ? `L'aire de ta place est ${fr(k[0], 2)} fois celle de ABCD. Il faut exactement 2 fois.` : G.polys().length ? 'Ton polygone n\'est pas un carré de sommet A.' : (G.nouvelles().length || G.segments().length || G.cercles().length ? 'Continue : il faut quatre côtés égaux et des angles droits. Relie les quatre sommets à la fin.' : 'Cherche d\'abord quel segment de la place ABCD peut servir de côté à la grande place.'); },
    rate: 'Ta place ne reste pas un carré d\'aire double quand je déplace A ou B. Un sommet a été posé à l\'œil.',
    bravo: 'Le côté de la grande place est la diagonale de la petite. Socrate posait déjà ce problème il y a 2 400 ans.' }
  ] }
};
})();
