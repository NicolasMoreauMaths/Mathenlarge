// Les trous des trois parcours. Chaque trou fabrique ses propres mesures à partir d'un hasard rejouable (h).
// Un trou renvoie : salle, blocs, depart, trou, et ce que le joueur règle lui-même :
//   vise : 'fixe' (la direction est donnée) | 'angle' | 'image' (placer le trou fantôme) ; pas : nombre de fantômes
//   long : 'auto' (le jeu dose la force) | 'calcul'
// erreurs : longueurs ou angles faux reconnus, avec leur raison. methode : la rédaction du coup parfait.
import { simuler, longueurVers, dist, tourner, refleter } from './physique.js';

export function hasard(graine) { let s = graine >>> 0 || 1; const h = () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; h.e = (a, b) => a + Math.floor(h() * (b - a + 1)); h.p = l => l[h.e(0, l.length - 1)]; h.d = (a, b, k = 10) => h.e(Math.round(a * k), Math.round(b * k)) / k; return h; }
const ar = (x, k = 10) => Math.round(x * k + 1e-9) / k;
export const n = x => String(ar(x, 100)).replace('.', ',').replace('-', '−');
const t = x => String(ar(x, 100)).replace('.', '{,}');
const rect = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
const M = s => `$${s}$`;
const angleVers = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]);

/** Cherche des positions qui marchent : le coup idéal rentre, le tir direct non. */
function chercher(h, faire, direct = true) {
  for (let i = 0; i < 900; i++) {
    const T = faire(h, i); if (!T) continue;
    const G = T.images[T.images.length - 1], a = angleVers(T.depart, G), L = longueurVers(T, T.depart, a); if (L == null || L > 26) continue;
    const r = simuler(T, T.depart, a, L); if (r.fin !== 'trou') continue;
    if ((T.exige || []).some(x => r.pas.filter(p => p.type === x[0]).length !== x[1])) continue;
    // la balle ne doit pas frôler un coin : on vérifie aussi un peu à gauche et à droite
    if ([-.008, .008].some(e => { const q = longueurVers(T, T.depart, a + e); return q == null || Math.abs(q - L) > .5; })) continue;
    if (direct) { const d = angleVers(T.depart, T.trou); if ([.8, 1, 1.4].some(k => simuler(T, T.depart, d, dist(T.depart, T.trou) * k).fin === 'trou')) continue; }
    if ((T.fauxImages || []).some(f => simuler(T, T.depart, angleVers(T.depart, f.p), longueurVers(T, T.depart, angleVers(T.depart, f.p)) ?? L).fin === 'trou')) continue;
    T.force = L; T.angle = a; return T;
  }
  throw new Error('aucun terrain trouvé');
}
const pythagore = (B, A, C, ab, ac) => { const s = ar(ab * ab + ac * ac, 100), r = Math.sqrt(s), juste = Math.abs(r - ar(r)) < 1e-6; return [`On a : le triangle ${A}${B}${C} est rectangle en ${A}, ${M(`${A}${B} = ${t(ab)}`)} m et ${M(`${A}${C} = ${t(ac)}`)} m.`, `Or : d'après le théorème de Pythagore,`, M(`${B}${C}^2 = ${A}${B}^2 + ${A}${C}^2`), M(`${B}${C}^2 = ${t(ab)}^2 + ${t(ac)}^2`), M(`${B}${C}^2 = ${t(ab * ab)} + ${t(ac * ac)} = ${t(s)}`), M(`${B}${C} = \\sqrt{${t(s)}} ${juste ? '=' : '\\approx'} ${juste ? t(ar(r)) : ar(r).toFixed(1).replace('.', '{,}')}`), `Donc : la balle doit rouler ${juste ? '' : 'environ '}${juste ? n(ar(r)) : ar(r).toFixed(1).replace('.', ',')} m.`]; };
const errPyth = (a, b, quoi = 'les deux côtés de l\'angle droit') => [{ v: a + b, m: `${n(a)} + ${n(b)} = ${n(a + b)} : tu as ajouté ${quoi}. C'est la longueur en longeant les bords. En coupant tout droit, c'est plus court.` }, { v: a * a + b * b, m: `${n(a * a + b * b)}, c'est le carré de la longueur. Il manque la dernière étape : la racine carrée.` }];

/* ═════════ 6e ═════════ */
const p6 = [
  { nom: 'Premier coup', notion: 'Mesurer une longueur', faire(h) {
    const L = h.e(5, 9);
    return { salle: rect(0, 0, L + 3, 4), depart: [1, 2], trou: [1 + L, 2], grille: true, vise: 'fixe', long: 'calcul', force: L, texte: 'Sur le gazon, chaque carreau mesure 1 m de côté. Quelle longueur la balle doit-elle parcourir ?',
      indice: 'Compte les carreaux entre la balle et le drapeau. La balle part d\'un coin de carreau.', erreurs: [{ v: L + 1, m: 'Un carreau de trop : tu as peut-être compté les traits. Il faut compter les intervalles entre les traits.' }],
      methode: [`Entre la balle et le trou, il y a ${L} carreaux de 1 m.`, `Donc : la balle doit rouler ${L} m.`], decor: ['fanions'] }; } },
  { nom: 'Les trois couloirs', notion: 'Ajouter des nombres décimaux', faire(h) {
    const a = h.d(3.6, 5.8), b = h.d(3.4, 4.6), c = h.d(3.3, 5.4), s = ar(a + b + c);
    return { salle: [[0, 0], [a, 0], [a + 2, 2], [a + 2, b], [a + c + 2.4, b], [a + c + 2.4, b + 2], [a + 2, b + 2], [a, b], [a, 2], [0, 2]], depart: [1, 1], trou: [1 + a + c, 1 + b], vise: 'fixe', long: 'calcul', force: s,
      texte: 'La balle rebondit sur les deux murs penchés et suit le couloir. Quelle longueur doit-elle parcourir ?', indice: 'Elle roule sur trois morceaux, l\'un après l\'autre. Aligne bien les virgules si tu poses l\'addition.',
      cotes: [{ a: [1, 1], b: [1 + a, 1], t: n(a) + ' m', d: -1.75 }, { a: [1 + a, 1], b: [1 + a, 1 + b], t: n(b) + ' m', d: -1.75 }, { a: [1 + a, 1 + b], b: [1 + a + c, 1 + b], t: n(c) + ' m', d: 1.75 }],
      erreurs: [{ v: a + b, m: 'Tu as oublié le dernier morceau du couloir.' }, { v: a + c, m: 'Tu as oublié le morceau du milieu.' }, { v: b + c, m: 'Tu as oublié le premier morceau.' }],
      methode: [M(`${t(a)} + ${t(b)} + ${t(c)} = ${t(s)}`), `Donc : la balle doit rouler ${n(s)} m.`], decor: ['arches'] }; } },
  { nom: 'Une part du chemin', notion: 'Fraction d\'une quantité', faire(h) {
    const [a, b, k] = h.p([[3, 4, 3], [2, 3, 4], [3, 5, 2], [4, 5, 2], [5, 6, 2], [2, 5, 2.5], [3, 4, 4], [2, 3, 3]]), N = b * k, L = a * k;
    return { salle: rect(0, 0, N + 2, 3.4), depart: [1, 1.7], trou: [1 + L, 1.7], vise: 'fixe', long: 'calcul', force: L, bornes: [[1, 1.7], [1 + N, 1.7]],
      texte: `De la balle au piquet rouge, il y a ${n(N)} m. Le trou se trouve aux ${M(`\\dfrac{${a}}{${b}}`)} de cette distance.`, indice: `Partage d'abord la distance en ${b} parts égales. Combien de parts prends-tu ?`,
      cotes: [{ a: [1, 1.7], b: [1 + N, 1.7], t: n(N) + ' m', d: -2.5 }], erreurs: [{ v: k, m: `${n(k)} m, c'est une seule part. Il en faut ${a}.` }, { v: N - L, m: 'C\'est la distance entre le trou et le piquet rouge, pas entre la balle et le trou.' }, { v: N, m: 'La balle est allée jusqu\'au piquet rouge.' }],
      methode: [M(`${t(N)} \\div ${b} = ${t(k)}`) + ` : une part mesure ${n(k)} m.`, M(`${a} \\times ${t(k)} = ${t(L)}`), `Donc : la balle doit rouler ${n(L)} m.`], decor: ['piquet'] }; } },
  { nom: 'Le bac à sable', notion: 'Enchaîner des opérations', faire(h) {
    const a = h.e(2, 4), s = h.e(2, 4), c = h.e(2, 3), F = a + 2 * s + c, L = a + s + c;
    return { salle: rect(0, 0, L + 3, 4), sable: [[1 + a, 0, 1 + a + s, 4]], depart: [1, 2], trou: [1 + L, 2], grille: true, vise: 'fixe', long: 'calcul', force: F, unite: 'force',
      texte: 'Le sable freine la balle : 1 m dans le sable demande autant de force que 2 m sur le gazon. Combien de mètres de gazon faut-il régler sur le club ?', indice: 'Compte séparément les carreaux de gazon et les carreaux de sable. Ceux de sable comptent double.',
      erreurs: [{ v: L, m: `Il y a bien ${L} m jusqu'au trou, mais tu n'as pas compté le sable en double.` }, { v: 2 * L, m: 'Tu as doublé toute la longueur. Seul le sable compte double.' }],
      methode: [`Gazon : ${M(`${a} + ${c} = ${a + c}`)} m. Sable : ${s} m, qui comptent pour ${M(`2 \\times ${s} = ${2 * s}`)} m.`, M(`${a} + 2 \\times ${s} + ${c} = ${F}`), `Donc : on règle ${F} m sur le club.`], decor: ['plage'] }; } },
  { nom: 'Le rapporteur', notion: 'Mesurer un angle', faire(h) {
    const g = h.p([h.e(28, 68), h.e(112, 150)]), L = 6.6, S = [8, 1], T = tourner([S[0] + L, S[1]], S, g);
    return { salle: rect(0, 0, 16, 8.6), depart: S, trou: T, vise: 'angle', long: 'auto', force: L, angle: g * Math.PI / 180, rapporteur: true, rayon: true, texte: 'Le rapporteur est posé, son zéro vers la droite. Quel angle le chemin de la balle fait-il avec la ligne rouge ?', indice: 'Pars du zéro qui touche la ligne rouge et suis toujours la même graduation.',
      erreurs: [{ v: 180 - g, m: `Tu as lu l'autre graduation. L'angle est ${g < 90 ? 'aigu : il mesure moins' : 'obtus : il mesure plus'} de 90°.` }], tol: 2,
      methode: [`Le zéro est sur la ligne rouge. On suit la graduation qui part de ce zéro.`, `L'angle est ${g < 90 ? 'aigu' : 'obtus'} : il mesure ${g}°.`], decor: ['moulin-fond'] }; } },
  { nom: 'Sans rapporteur', notion: 'Calculer un angle', faire(h) {
    const L = 6.6, S = [8, 1], k = h.e(0, 2); let g, texte, arcs, methode, erreurs, indice;
    if (k === 0) { const a = h.e(28, 65); g = 180 - a; texte = `Le chemin de la balle fait un angle de ${a}° avec le bord, à gauche. Quel angle fait-il avec la ligne rouge ?`; arcs = [{ de: g, a: 180, t: a + '°' }, { de: 0, a: g, t: '?' }]; indice = 'Les deux angles forment ensemble un angle plat.'; methode = ['Les deux angles forment un angle plat, donc 180° en tout.', M(`180 - ${a} = ${g}`), `Donc : l'angle mesure ${g}°.`]; erreurs = [{ v: a, m: `${a}°, c'est l'angle de l'autre côté.` }, { v: Math.abs(90 - a), m: 'Ensemble, les deux angles forment un angle plat, pas un angle droit.' }]; }
    else if (k === 1) { const a = h.e(24, 58); g = 90 - a; texte = `Les deux cordes forment un angle droit. Quel angle le chemin de la balle fait-il avec la ligne rouge ?`; arcs = [{ de: g, a: 90, t: a + '°' }, { de: 0, a: g, t: '?' }]; indice = 'Combien mesure un angle droit ?'; methode = ['Les deux angles forment un angle droit, donc 90° en tout.', M(`90 - ${a} = ${g}`), `Donc : l'angle mesure ${g}°.`]; erreurs = [{ v: a, m: `${a}°, c'est l'angle entre le chemin et l'autre corde.` }, { v: 180 - a, m: 'Ensemble, les deux angles forment un angle droit, pas un angle plat.' }]; }
    else { const a = h.e(25, 60), b = h.e(22, 50); g = a + b; texte = 'Deux angles se suivent. Quel angle le chemin de la balle fait-il avec la ligne rouge ?'; arcs = [{ de: 0, a, t: a + '°' }, { de: a, a: g, t: b + '°' }]; indice = 'Les deux angles sont côte à côte, à partir de la ligne rouge.'; methode = [M(`${a} + ${b} = ${g}`), `Donc : l'angle mesure ${g}°.`]; erreurs = [{ v: a, m: 'C\'est seulement le premier angle.' }, { v: b, m: 'C\'est seulement le deuxième angle : il ne part pas de la ligne rouge.' }]; }
    if (Math.abs(g - 90) < 6 && k !== 2) return this.faire(h);
    return { salle: rect(0, 0, 16, 8.6), depart: S, trou: tourner([S[0] + L, S[1]], S, g), vise: 'angle', long: 'auto', force: L, angle: g * Math.PI / 180, rayon: true, arcs, texte, indice, erreurs, tol: 1.5, methode, decor: ['chateau-fond'] }; } },
  { nom: 'Contre le mur du fond', notion: 'Symétrie axiale', faire: h => chercher(h, h => {
    const H = 6, S = [h.e(1, 3), h.e(1, 3)], T = [h.e(9, 11), h.e(1, 4)], x = h.e(5, 7), G = [T[0], 2 * H - T[1]];
    return { salle: rect(0, 0, 12, H), blocs: [rect(x - .3, 0, x + .3, 4.2)], depart: S, trou: T, grille: true, vise: 'image', long: 'auto', miroirs: [{ a: [0, H], b: [12, H] }], images: [G], exige: [['mur', 1]], fauxImages: [{ p: [T[0], H + 1], m: '' }],
      texte: 'Un bloc te barre la route. Place le symétrique du trou par rapport au mur bleu, puis vise ce fantôme : la balle rebondira vers le vrai trou.', indice: 'Le fantôme est de l\'autre côté du mur bleu, à la même distance que le trou.', methode: [`Le trou est à ${H - T[1]} carreaux du mur bleu.`, `On traverse le mur perpendiculairement, et on compte encore ${H - T[1]} carreaux de l'autre côté.`, 'Le mur est l\'axe de symétrie : viser le symétrique revient à viser le trou après le rebond.'], decor: ['arbres'] }; }) },
  { nom: 'Contre le mur de côté', notion: 'Symétrie axiale', faire: h => chercher(h, h => {
    const W = 9, S = [h.e(2, 5), 1], T = [h.e(2, 5), h.e(6, 7)], G = [2 * W - T[0], T[1]];
    return { salle: rect(0, 0, W, 8), blocs: [rect(0, 3.7, 6.2, 4.3)], eau: [[0, 2.6, 4.2, 3.7]], depart: S, trou: T, grille: true, vise: 'image', long: 'auto', miroirs: [{ a: [W, 0], b: [W, 8] }], images: [G], exige: [['mur', 1]],
      texte: 'Cette fois, le mur bleu est sur le côté. Où faut-il placer le fantôme du trou ?', indice: 'Pars du trou, va droit vers le mur bleu, puis continue de la même distance.', methode: [`Le trou est à ${W - T[0]} carreaux du mur bleu.`, `Son symétrique est sur la même ligne, à ${W - T[0]} carreaux de l'autre côté.`], decor: ['moulin'] }; }) },
  { nom: 'Le mur en biais', notion: 'Symétrie axiale, axe oblique', faire: h => chercher(h, h => {
    const k = h.e(1, 2), im = p => [p[1] - k, p[0] + k], S = [h.e(1, 3), h.e(0, 0) + 1], T = [h.e(7, 10), h.e(5, 7)], G = im(T);
    const c = [[0, 0], [12, 0], [12, 9], [9 - k, 9], [0, k]]; if (Math.abs(T[0] + k - T[1]) < 2) return null;
    return { salle: c, blocs: [rect(h.e(4, 6), 0, h.e(6, 7) + .6, h.p([2.4, 3, 3.6]))], depart: S, trou: T, grille: true, vise: 'image', long: 'auto', miroirs: [{ a: [0, k], b: [9 - k, 9] }], images: [G], exige: [['mur', 1]],
      texte: 'Le mur bleu passe par les diagonales des carreaux. Place le symétrique du trou.', indice: 'Du trou, avance jusqu\'au mur bleu en suivant les diagonales des carreaux, dans l\'autre sens. Puis continue d\'autant.', methode: ['L\'axe suit les diagonales des carreaux. La perpendiculaire à l\'axe suit donc les diagonales dans l\'autre sens.', 'On compte les diagonales du trou jusqu\'à l\'axe, puis autant de l\'autre côté.'], decor: ['chateau'] }; }) }
];

/* ═════════ 4e ═════════ */
const p4 = [
  { nom: 'Droit au but', notion: 'Théorème de Pythagore', faire(h) {
    const [a, b, c] = h.p([[8, 6, 10], [6, 4.5, 7.5], [9.6, 7.2, 12], [10.4, 7.8, 13], [7.2, 5.4, 9], [6.4, 4.8, 8]]);
    return { salle: rect(0, 0, a + 2.6, b + 2.6), depart: [1.3, 1.3], trou: [1.3 + a, 1.3 + b], vise: 'fixe', rayon: true, long: 'calcul', force: c, calc: true, points: [{ p: [1.3, 1.3], t: 'B', d: [-.7, -.1] }, { p: [1.3 + a, 1.3], t: 'A', d: [.7, -.1] }, { p: [1.3 + a, 1.3 + b], t: 'C', d: [.75, .1] }], traits: [[[1.3, 1.3], [1.3 + a, 1.3]], [[1.3 + a, 1.3], [1.3 + a, 1.3 + b]]], droit: [[1.3 + a, 1.3], 90],
      cotes: [{ a: [1.3, 1.3], b: [1.3 + a, 1.3], t: n(a) + ' m', d: -2 }, { a: [1.3 + a, 1.3], b: [1.3 + a, 1.3 + b], t: n(b) + ' m', d: -2 }], texte: 'Calcule la longueur BC, puis règle ton club.', indice: 'Dans quel triangle se trouve le chemin de la balle ? Quel est son hypoténuse ?', erreurs: errPyth(a, b), methode: pythagore('B', 'A', 'C', a, b), decor: ['palmiers'] }; } },
  { nom: 'À l\'œil et au carré', notion: 'Théorème de Pythagore', faire(h) {
    let a, b, r; do { a = h.e(5, 11); b = h.e(3, 6); r = Math.sqrt(a * a + b * b); } while (Number.isInteger(r) || a === b);
    return { salle: rect(0, 0, a + 3, b + 2), depart: [1, b + 1], trou: [1 + a, 1], grille: true, vise: 'fixe', rayon: true, long: 'calcul', force: r, calc: true, texte: 'Un carreau mesure 1 m. Calcule la longueur du chemin, arrondie au dixième de mètre.', indice: 'Dessine un triangle rectangle sur ton brouillon : le chemin de la balle en est l\'hypoténuse. Lis les deux autres côtés sur les carreaux.', erreurs: errPyth(a, b),
      methode: [`Le chemin est l'hypoténuse d'un triangle rectangle ABC, rectangle en A, dont les côtés suivent les carreaux.`, ...pythagore('B', 'A', 'C', a, b)], decor: ['bateau'] }; } },
  { nom: 'La corde tendue', notion: 'Pythagore : un côté de l\'angle droit', faire(h) {
    let a, c, b; do { a = h.d(4, 5.4); c = h.d(8, 11.5); b = Math.sqrt(c * c - a * a); } while (b < 6 || b > 10.4 || Math.abs(c - a - b) < 1.4 || Math.abs(Math.sqrt(c * c + a * a) - b) < 1.6 || Math.abs(b - ar(b)) < .012); const s = ar(c * c - a * a, 100);
    return { salle: rect(0, 0, b + 2.8, a + 2.2), depart: [1.2, 1.1], trou: [1.2 + b, 1.1], vise: 'fixe', rayon: true, long: 'calcul', force: b, calc: true, points: [{ p: [1.2, 1.1], t: 'C', d: [-.7, -.1] }, { p: [1.2 + b, 1.1], t: 'D', d: [.75, -.1] }, { p: [1.2, 1.1 + a], t: 'E', d: [-.65, .2] }], traits: [[[1.2, 1.1], [1.2, 1.1 + a]]], corde: [[1.2, 1.1 + a], [1.2 + b, 1.1]], droit: [[1.2, 1.1], 0],
      cotes: [{ a: [1.2, 1.1], b: [1.2, 1.1 + a], t: n(a) + ' m', d: 1.9 }, { a: [1.2, 1.1 + a], b: [1.2 + b, 1.1], t: n(c) + ' m', d: .8 }], texte: 'Une corde est tendue du piquet E jusqu\'au trou D. Calcule CD, arrondie au dixième de mètre.', indice: 'Attention, l\'hypoténuse est déjà connue : c\'est la corde.',
      erreurs: [{ v: Math.sqrt(c * c + a * a), m: 'Tu as cherché une hypoténuse. Ici l\'hypoténuse est la corde [ED], le plus long côté : CD doit être plus court.' }, { v: c - a, m: `${n(c)} − ${n(a)} : on ne soustrait pas les longueurs, mais leurs carrés.` }, { v: s, m: `${n(s)}, c'est ${'CD²'}. Il reste à prendre la racine carrée.` }],
      methode: [`On a : le triangle CDE est rectangle en C, ${M(`CE = ${t(a)}`)} m et ${M(`ED = ${t(c)}`)} m. L'hypoténuse est ED.`, 'Or : d\'après le théorème de Pythagore,', M('ED^2 = CD^2 + CE^2'), M(`${t(c)}^2 = CD^2 + ${t(a)}^2`), M(`CD^2 = ${t(c * c)} - ${t(a * a)} = ${t(s)}`), M(`CD = \\sqrt{${t(s)}} \\approx ${t(ar(b))}`), `Donc : la balle doit rouler environ ${n(ar(b))} m.`], decor: ['tonneaux'] }; } },
  { nom: 'Le rebond', notion: 'Symétrie axiale', faire: h => chercher(h, h => {
    const H = 7, S = [h.e(1, 3), h.e(4, 5)], T = [h.e(9, 12), h.e(3, 6)], x = h.e(5, 8), G = [T[0], -T[1]];
    return { salle: rect(0, 0, 13, H), blocs: [rect(x - .3, 1.9, x + .3, H)], depart: S, trou: T, grille: true, vise: 'image', long: 'auto', miroirs: [{ a: [0, 0], b: [13, 0] }], images: [G], exige: [['mur', 1]],
      texte: 'Fais rebondir la balle sur le mur bleu. Où est le symétrique du trou par rapport à ce mur ?', indice: 'Même distance au mur, de l\'autre côté, sur la perpendiculaire.', methode: [`Le trou est à ${T[1]} m du mur bleu : son symétrique est à ${T[1]} m de l'autre côté.`, 'La balle part vers le symétrique et rebondit vers le trou.'], decor: ['palmiers', 'tonneaux'] }; }) },
  { nom: 'Rebond mesuré', notion: 'Symétrie et Pythagore', faire: h => chercher(h, h => {
    const H = 6, S = [h.e(1, 2), h.e(1, 2)], T = [h.e(8, 11), h.e(1, 4)], x = h.e(4, 7), G = [T[0], 2 * H - T[1]], a = T[0] - S[0], b = G[1] - S[1], r = Math.hypot(a, b);
    return { salle: rect(0, 0, 12, H), blocs: [rect(x - .3, 0, x + .3, 3.8)], depart: S, trou: T, grille: true, vise: 'image', long: 'calcul', calc: true, miroirs: [{ a: [0, H], b: [12, H] }], images: [G], exige: [['mur', 1]],
      texte: 'Place le symétrique du trou, puis calcule la longueur totale du chemin, arrondie au dixième de mètre.', indice: 'Le rebond ne change pas la longueur : le chemin de la balle est aussi long que le trajet droit jusqu\'au fantôme.',
      erreurs: [...errPyth(a, b), { v: dist(S, T), m: 'C\'est la distance directe entre la balle et le trou, à travers le bloc. La balle passe par le mur : son chemin est aussi long que le trajet jusqu\'au fantôme.' }],
      methode: ['La symétrie conserve les longueurs : le chemin avec rebond est aussi long que le segment qui va de la balle au fantôme.', `Ce segment est l'hypoténuse d'un triangle rectangle ABC de côtés ${a} m et ${b} m.`, ...pythagore('B', 'A', 'C', a, b)], decor: ['bateau'] }; }) },
  { nom: 'Le tunnel', notion: 'Translation', faire: h => chercher(h, h => {
    const v = [h.e(5, 7), h.e(1, 3)], y = h.e(1, 3), S = [h.e(1, 2), h.e(1, 4)], m = [[4, y], [4, y + 2]], T = [h.e(11, 13), h.e(1, 7)], G = [T[0] - v[0], T[1] - v[1]]; if (y + 2 + v[1] > 7.6) return null;
    return { salle: rect(0, 0, 14, 8), blocs: [rect(4.6, 0, 4 + v[0] - .6, 8)], murets: 1, depart: S, trou: T, grille: true, vise: 'image', long: 'auto', tunnels: [{ a: m, v }], images: [G], exige: [['tunnel', 1]], fauxImages: [{ p: [T[0] + v[0], T[1] + v[1]], m: 'Tu as suivi la flèche dans son sens. Pour ramener le trou de ton côté du tunnel, il faut la suivre à l\'envers.' }],
      texte: 'Le tunnel transporte la balle le long de la flèche, sans la tourner. Ramène le trou de ton côté : où est son fantôme ?', indice: `La flèche avance de ${v[0]} carreaux vers la droite et de ${v[1]} vers le haut. Le trou, lui, doit faire le chemin inverse.`, methode: [`La translation avance de ${v[0]} carreaux vers la droite et ${v[1]} vers le haut.`, `Pour ramener le trou, on recule de ${v[0]} vers la gauche et de ${v[1]} vers le bas.`, 'Une translation garde les directions : la balle continue tout droit vers le vrai trou.'], decor: ['palmiers'] }; }) },
  { nom: 'Tunnel mesuré', notion: 'Translation et Pythagore', faire: h => chercher(h, h => {
    const v = [h.e(5, 6), -h.e(1, 3)], y = h.e(4, 5), S = [1, h.e(2, 6)], m = [[4, y], [4, y + 2]], T = [h.e(11, 13), h.e(1, 7)], G = [T[0] - v[0], T[1] - v[1]], a = Math.abs(G[0] - S[0]), b = Math.abs(G[1] - S[1]); if (y + v[1] < .4 || b < 2) return null;
    return { salle: rect(0, 0, 14, 8), blocs: [rect(4.6, 0, 4 + v[0] - .6, 8)], murets: 1, depart: S, trou: T, grille: true, vise: 'image', long: 'calcul', calc: true, tunnels: [{ a: m, v }], images: [G], exige: [['tunnel', 1]], fauxImages: [{ p: [T[0] + v[0], T[1] + v[1]], m: 'Tu as suivi la flèche dans son sens : il faut la suivre à l\'envers pour ramener le trou.' }],
      texte: 'La balle ne dépense aucune force dans le tunnel. Place le fantôme, puis calcule la longueur qu\'elle doit rouler, arrondie au dixième de mètre.', indice: 'La longueur roulée est la distance entre la balle et le fantôme.', erreurs: [...errPyth(a, b), { v: dist(S, T), m: 'C\'est la distance jusqu\'au vrai trou. Le tunnel fait gagner du chemin : mesure jusqu\'au fantôme.' }],
      methode: ['La translation conserve les longueurs : la balle roule autant que de son départ au fantôme.', ...pythagore('B', 'A', 'C', a, b)], decor: ['tonneaux'] }; }) },
  { nom: 'Demi-tour', notion: 'Symétrie centrale et Pythagore', faire: h => chercher(h, h => {
    const O = [h.e(8, 10), h.e(3, 5)], S = [h.e(1, 3), h.e(1, 7)], T = [h.e(1, 5), h.e(1, 7)], G = [2 * O[0] - T[0], 2 * O[1] - T[1]], a = Math.abs(G[0] - S[0]), b = Math.abs(G[1] - S[1]); if (dist(S, T) < 3 || b < 2 || G[0] > 17) return null;
    const m = (S[1] + T[1]) / 2;
    return { salle: rect(0, 0, 12, 8), blocs: [rect(0, m - .3, h.e(5, 6), m + .3)], depart: S, trou: T, grille: true, vise: 'image', long: 'calcul', calc: true, plateaux: [{ c: O, r: 1.5, deg: 180 }], images: [G], exige: [['plateau', 1], ['mur', 0]],
      texte: 'Le plateau fait faire un demi-tour à la balle autour de O. Place le symétrique du trou par rapport à O, puis calcule la longueur, arrondie au dixième de mètre.', indice: 'O est le milieu du segment qui relie le trou et son fantôme.', erreurs: [...errPyth(a, b), { v: dist(S, T), m: 'C\'est la distance directe entre la balle et le trou, à travers le muret.' }],
      methode: ['O est le milieu du segment [trou, fantôme] : on va du trou à O, puis on continue d\'autant.', 'La symétrie centrale conserve les longueurs : on calcule la distance de la balle au fantôme.', ...pythagore('B', 'A', 'C', a, b)], decor: ['bateau', 'tonneaux'] }; }) },
  { nom: 'Double rebond', notion: 'Deux symétries et Pythagore', faire: h => chercher(h, h => {
    const W = 11, H = 7, S = [h.e(1, 3), h.e(1, 3)], T = [h.e(4, 7), h.e(1, 4)], G1 = [T[0], 2 * H - T[1]], G = [2 * W - T[0], 2 * H - T[1]], a = G[0] - S[0], b = G[1] - S[1];
    return { salle: rect(0, 0, W, H), blocs: [rect(h.p([3.4, 4.4]), 0, h.p([3.4, 4.4]) + .6, h.p([3, 4]))].map(b => rect(b[0][0], 0, b[0][0] + .6, b[2][1])), depart: S, trou: T, grille: true, vise: 'image', pas: 2, long: 'calcul', calc: true, miroirs: [{ a: [0, H], b: [W, H] }, { a: [W, 0], b: [W, H] }], images: [G1, G], exige: [['mur', 2]],
      texte: 'La balle touche les deux murs bleus. Place un premier fantôme par rapport au mur du fond, puis le fantôme de ce fantôme par rapport au mur de droite. Calcule enfin la longueur au dixième.', indice: 'Fais une symétrie à la fois. Les deux murs se prolongent au-delà du terrain.', erreurs: [...errPyth(a, b), { v: dist(S, T), m: 'C\'est la distance directe. Mesure jusqu\'au dernier fantôme.' }],
      methode: ['On fait les deux symétries l\'une après l\'autre.', 'Les deux conservent les longueurs : on calcule la distance de la balle au dernier fantôme.', ...pythagore('B', 'A', 'C', a, b)], decor: ['chateau-fond'] }; }) }
];

/* ═════════ 3e ═════════ */
const thales = (h, pap) => {
  const O = [0, 0]; for (;;) {
    const k = h.p([1.5, 2, 2.5, 3, 1.2, 1.8]), on = h.d(2, 4.5, 2), om = h.d(2, 4.8), oc = ar(on * k, 100), ob = ar(om * k, 100); if (ob > 11 || oc > 12 || ob - om < 2 || Math.abs(ar(ob) - ob) > 1e-9 || Math.abs(ar(oc) - oc) > 1e-9) continue;
    if (pap) { if (om + ob > 13 || om + ob < 7 || k < 1.4) continue; } else if (ob < 6) continue;
    return { k, on, om, oc, ob };
  }
};
const p3 = [
  { nom: 'Les deux haies', notion: 'Théorème de Thalès', faire(h) {
    const { on, om, oc, ob } = thales(h), g = 34, S = [1.4, 1.3], u = p => tourner([S[0] + p, S[1]], S, g), Mm = u(om), B = u(ob), N = [S[0] + on, S[1]], C = [S[0] + oc, S[1]];
    return { salle: rect(0, 0, Math.max(C[0], B[0]) + 1.7, B[1] + 1.5), depart: S, trou: B, vise: 'fixe', rayon: true, long: 'calcul', force: ob, calc: true, points: [{ p: S, t: 'A', d: [-.75, -.1] }, { p: Mm, t: 'M', d: [-.45, .7] }, { p: B, t: 'B', d: [.8, .15] }, { p: N, t: 'N', d: [0, -.7] }, { p: C, t: 'C', d: [.3, -.7] }], traits: [[S, C]], haies: [[Mm, N], [B, C]],
      donnees: [`AN = ${n(on)} m`, `AC = ${n(oc)} m`, `AM = ${n(om)} m`], texte: 'Les deux haies (MN) et (BC) sont parallèles. Calcule AB.', indice: 'A, M, B sont alignés, A, N, C aussi. Écris l\'égalité des quotients avec le grand triangle au-dessus.',
      erreurs: [{ v: ar(om + oc - on), m: `Tu as ajouté la même longueur des deux côtés. Avec le théorème de Thalès, les longueurs sont multipliées par un même nombre.` }, { v: om * on / oc, m: 'Tu as inversé un quotient : AB doit être plus grand que AM.' }, { v: ob - om, m: 'C\'est la longueur MB. La balle part de A.' }],
      methode: ['On a : A, M, B sont alignés et A, N, C sont alignés. (MN) est parallèle à (BC).', 'Or : d\'après le théorème de Thalès,', M('\\dfrac{\\textcolor{#c62828}{AB}}{\\textcolor{#1b7f3b}{AM}} = \\dfrac{\\textcolor{#c62828}{AC}}{\\textcolor{#1b7f3b}{AN}} = \\dfrac{\\textcolor{#c62828}{BC}}{\\textcolor{#1b7f3b}{MN}}'), M(`\\dfrac{AB}{${t(om)}} = \\dfrac{${t(oc)}}{${t(on)}}`), M(`AB = ${t(om)} \\times ${t(oc)} \\div ${t(on)} = ${t(ob)}`), `Donc : la balle doit rouler ${n(ob)} m.`], decor: ['lampions'] }; } },
  { nom: 'Le papillon', notion: 'Théorème de Thalès', faire(h) {
    const { k, om, ob } = thales(h, 1), L = ar(om + ob, 100), g = 22, S = [1.5, 0], w = 58, ga = g * Math.PI / 180; const yS = 1.4 + 0; S[1] = yS; const O = tourner([S[0] + om, yS], S, g), B = tourner([S[0] + L, yS], S, g), l1 = h.d(1.6, 2.4), l2 = ar(l1 * k, 100); if (Math.abs(ar(l2) - l2) > 1e-9 || l2 > 5) return this.faire(h);
    const A2 = [S[0], S[1] + l1], B2 = [B[0], B[1] - l2]; const bas = Math.min(0, B2[1] - 1.2), y = q => [q[0], q[1] - bas]; const H = Math.max(B[1], A2[1]) + 1.3;
    return { salle: rect(0, 0, B[0] + 1.6, H - bas), depart: y(S), trou: y(B), vise: 'fixe', rayon: true, long: 'calcul', force: L, calc: true, points: [{ p: y(S), t: 'A', d: [-.75, 0] }, { p: y(A2), t: 'C', d: [-.7, .2] }, { p: y(O), t: 'O', d: [0, .8] }, { p: y(B), t: 'B', d: [.8, .1] }, { p: y(B2), t: 'D', d: [.8, -.1] }], traits: [[y(A2), y(B2)]], haies: [[y(S), y(A2)], [y(B), y(B2)]],
      donnees: [`AC = ${n(l1)} m`, `BD = ${n(l2)} m`, `OA = ${n(om)} m`], texte: 'Les haies (AC) et (BD) sont parallèles. Calcule la longueur du chemin de A jusqu\'au trou B.', indice: 'Calcule d\'abord OB. La balle parcourt ensuite combien de morceaux ?',
      erreurs: [{ v: ob, m: 'C\'est OB seulement. La balle part de A : il faut ajouter AO.' }, { v: om * l1 / l2, m: 'Tu as inversé un quotient : OB est dans le grand triangle.' }, { v: om + om * l1 / l2, m: 'Tu as inversé un quotient : OB est dans le grand triangle.' }],
      methode: ['On a : A, O, B sont alignés et C, O, D sont alignés. (AC) est parallèle à (BD).', 'Or : d\'après le théorème de Thalès,', M('\\dfrac{\\textcolor{#c62828}{OB}}{\\textcolor{#1b7f3b}{OA}} = \\dfrac{\\textcolor{#c62828}{OD}}{\\textcolor{#1b7f3b}{OC}} = \\dfrac{\\textcolor{#c62828}{BD}}{\\textcolor{#1b7f3b}{AC}}'), M(`\\dfrac{OB}{${t(om)}} = \\dfrac{${t(l2)}}{${t(l1)}}`), M(`OB = ${t(om)} \\times ${t(l2)} \\div ${t(l1)} = ${t(ob)}`), M(`AB = ${t(om)} + ${t(ob)} = ${t(L)}`), `Donc : la balle doit rouler ${n(L)} m.`], decor: ['lampions'] }; } },
  { nom: 'Quart de tour', notion: 'Rotation', faire: h => chercher(h, h => plateau(h, false)) },
  { nom: 'Quart de tour mesuré', notion: 'Rotation et Pythagore', faire: h => chercher(h, h => plateau(h, true)) },
  { nom: 'La maquette', notion: 'Agrandissement et réduction', faire(h) {
    const [k, tx, frac] = h.p([[2.5, '2{,}5'], [4, '4'], [5, '5'], [6, '6'], [3.5, '3{,}5']]), m = h.d(1.4, 11 / k - .1), L = ar(m * k, 100);
    const y = 1.6;
    return { salle: rect(0, 0, L + 3, 3.2), depart: [1.2, y], trou: [1.2 + L, y], vise: 'fixe', long: 'calcul', force: L, calc: true, maquette: { k, m }, texte: `À côté, la maquette du trou. Le vrai terrain est un agrandissement de la maquette, de rapport ${M(tx)}. Sur la maquette, la balle roule ${n(m)} m.`, indice: 'Dans un agrandissement de rapport k, toutes les longueurs sont multipliées par k.',
      erreurs: [{ v: m + k, m: 'Tu as ajouté le rapport. Un agrandissement multiplie les longueurs.' }, { v: m / k, m: 'Tu as divisé : c\'est une réduction. Le vrai terrain est plus grand que la maquette.' }, { v: m * k * k, m: 'Le carré du rapport sert pour les aires. Pour une longueur, on multiplie une seule fois.' }],
      methode: [`Dans un agrandissement de rapport ${n(k)}, les longueurs sont multipliées par ${n(k)}.`, M(`${t(m)} \\times ${t(k)} = ${t(L)}`), `Donc : la balle doit rouler ${n(L)} m.`], decor: ['neons'] }; } },
  { nom: 'Les planches', notion: 'Mise en équation', faire(h) {
    for (;;) { const x = h.d(1.2, 3, 5), a = h.e(1, 2), c = a + h.e(1, 2), b = ar((c - a) * x + h.e(1, 2), 100), d = ar(b - (c - a) * x, 100), L = ar(c * x + d, 100); if (L > 11 || L < 6 || Math.abs(L - x) < 1.2) continue;
      return { salle: rect(0, 0, L + 2.6, 6), depart: [1.3, 4.5], trou: [1.3 + L, 4.5], blocs: [rect(1.3, 2.85, 1.3 + L, 3.15)], vise: 'fixe', long: 'calcul', force: L, calc: true, planches: [{ y: 4.5, de: 1.3, seg: [...Array(c).fill(x), d], t: [...Array(c).fill('x'), n(d) + ' m'] }, { y: 1.5, de: 1.3, seg: [...Array(a).fill(x), b], t: [...Array(a).fill('x'), n(b) + ' m'] }],
        texte: 'Les deux pistes ont la même longueur. Toutes les planches claires sont identiques. Quelle longueur la balle doit-elle parcourir ?', indice: 'Soit x la longueur d\'une planche claire, en mètres. Écris la longueur de chaque piste avec x, puis l\'égalité.',
        erreurs: [{ v: x, m: `${n(x)} m, c'est x, la longueur d'une planche. On cherche la longueur de toute la piste.` }, { v: c * x, m: 'Tu as oublié la planche foncée, au bout de la piste.' }],
        methode: ['Soit $x$ la longueur d\'une planche claire, en mètres.', M(`${c}x + ${t(d)} = ${a === 1 ? '' : a}x + ${t(b)}`), M(`${c - a === 1 ? '' : c - a}x + ${t(d)} = ${t(b)}`), M(`${c - a === 1 ? '' : c - a}x = ${t(ar(b - d, 100))}`), ...(c - a === 1 ? [] : [M(`x = ${t(x)}`)]), M(`${c} \\times ${t(x)} + ${t(d)} = ${t(L)}`), `Donc : la balle doit rouler ${n(L)} m.`], decor: ['neons'] }; } } },
  { nom: 'Le club à ressort', notion: 'Antécédent par une fonction affine', faire(h) {
    for (;;) { const a = h.p([2, 3, 2.5, 1.5]), b = h.e(1, 4), x = h.d(1.5, 4.5, 2), L = ar(a * x + b, 100); if (L < 6 || L > 11.5 || Math.abs(ar(L) - L) > 1e-9) continue;
      return { salle: rect(0, 0, L + 2.8, 4), depart: [1.2, 2], trou: [1.2 + L, 2], vise: 'fixe', long: 'calcul', force: x, portee: v => a * v + b, unite: 'ressort', calc: true, cotes: [{ a: [1.2, 2], b: [1.2 + L, 2], t: n(L) + ' m', d: -2.7 }],
        texte: `Ce club a un ressort. Si tu règles $x$, la balle roule $f(x) = ${t(a)}x + ${b}$ mètres. Que faut-il régler ?`, indice: 'Tu connais l\'image, qui est la distance à parcourir. Tu cherches son antécédent.',
        erreurs: [{ v: a * L + b, m: `Tu as calculé l'image de ${n(L)}. On cherche son antécédent.` }, { v: L, m: 'Tu as réglé la distance elle-même, sans tenir compte du ressort.' }, { v: ar((L + b) / a, 100), m: `Tu as ajouté ${b} au lieu de le soustraire.` }],
        methode: [`On cherche $x$ tel que $f(x) = ${t(L)}$.`, M(`${t(a)}x + ${b} = ${t(L)}`), M(`${t(a)}x = ${t(ar(L - b, 100))}`), M(`x = ${t(x)}`), `Donc : on règle ${n(x)} sur le club.`], decor: ['neons'] }; } } },
  { nom: 'Mur, puis plateau', notion: 'Rotation, puis symétrie axiale', faire: h => chercher(h, h => {
    const H = 8, O = [h.e(8, 10), h.e(3, 5)], deg = h.p([90, -90]), S = [h.e(1, 3), h.e(1, 6)], T = [h.e(6, 12), h.e(1, 7)], G1 = tourner(T, O, -deg).map(Math.round), G = [G1[0], 2 * H - G1[1]]; if (dist(T, O) < 2.6 || G1[1] > 7 || G1[1] < -3 || G1[0] < 2 || G1[0] > 15) return null; const x = h.p([4.4, 5.4]);
    return { salle: rect(0, 0, 13, H), blocs: [rect(x, 0, x + .6, h.p([5, 5.6]))], depart: S, trou: T, grille: true, vise: 'image', pas: 2, long: 'auto', miroirs: [{ a: [0, H], b: [13, H] }], plateaux: [{ c: O, r: 1.5, deg }], images: [G1, G], exige: [['mur', 1], ['plateau', 1]],
      texte: `La balle touche d'abord le mur bleu, puis le plateau. Remonte le film depuis la fin : place le trou d'avant la rotation, puis son symétrique par rapport au mur.`, indice: `Le plateau tourne d'un quart de tour ${deg > 0 ? 'dans le sens contraire des aiguilles d\'une montre' : 'dans le sens des aiguilles d\'une montre'}. Pour revenir en arrière, tourne dans l'autre sens.`,
      methode: ['On part de la fin. Avant la rotation, le trou était à un quart de tour dans l\'autre sens, à la même distance de O.', 'On prend ensuite le symétrique de ce point par rapport au mur bleu.'], decor: ['lampions'] }; }) },
  { nom: 'Le grand final', notion: 'Rotation, symétrie, Pythagore', faire: h => chercher(h, h => {
    const W = 13, O = [h.e(4, 7), h.e(4, 5)], deg = h.p([90, -90]), S = [h.e(2, 6), 1], T = [h.e(1, 8), h.e(1, 8)], G1 = tourner(T, O, -deg).map(Math.round), G = [2 * W - G1[0], G1[1]], a = Math.abs(G[0] - S[0]), b = Math.abs(G[1] - S[1]); if (dist(T, O) < 2.6 || b < 2 || G1[0] < 0 || Math.abs(G1[1]) > 11) return null;
    return { salle: rect(0, 0, W, 9), blocs: [rect(h.p([6.4, 7.4]), h.p([2.4, 3]), 11, 3.4)].map(b => rect(b[0][0], 2.8, 10.4, 3.4)), depart: S, trou: T, grille: true, vise: 'image', pas: 2, long: 'calcul', calc: true, miroirs: [{ a: [W, 0], b: [W, 9] }], plateaux: [{ c: O, r: 1.5, deg }], images: [G1, G], exige: [['mur', 1], ['plateau', 1]],
      texte: 'La balle touche le mur bleu, puis le plateau. Place les deux fantômes en partant de la fin, puis calcule la longueur, arrondie au dixième de mètre.', indice: `Le plateau tourne ${deg > 0 ? 'dans le sens contraire des aiguilles d\'une montre' : 'dans le sens des aiguilles d\'une montre'} : reviens en arrière dans l'autre sens. La longueur se mesure jusqu'au dernier fantôme.`, erreurs: [...errPyth(a, b), { v: dist(S, T), m: 'C\'est la distance directe. Mesure jusqu\'au dernier fantôme.' }],
      methode: ['On annule la rotation, puis on prend le symétrique par rapport au mur bleu.', 'La rotation et la symétrie conservent les longueurs : on calcule la distance de la balle au dernier fantôme.', ...pythagore('B', 'A', 'C', a, b)], decor: ['neons', 'lampions'] }; }) }
];
function plateau(h, mesure) {
  const O = [h.e(7, 9), h.e(3, 5)], deg = h.p([90, -90]), S = [h.e(1, 2), h.e(1, 7)], T = [h.e(5, 11), h.p([1, 2, 6, 7])], G = tourner(T, O, -deg).map(Math.round), a = Math.abs(G[0] - S[0]), b = Math.abs(G[1] - S[1]); if (dist(T, O) < 2.6 || G[0] < O[0] || mesure && b < 2) return null;
  const sens = deg > 0 ? 'dans le sens contraire des aiguilles d\'une montre' : 'dans le sens des aiguilles d\'une montre', faux = tourner(T, O, deg).map(Math.round);
  const y = T[1] > O[1] ? 5.6 : 2.0, bl = T[1] > O[1] ? rect(3.6, y, O[0] - 2, y + .5) : rect(3.6, y, O[0] - 2, y + .5);
  return { salle: rect(0, 0, 12, 8), blocs: O[0] - 2 > 4.4 ? [bl] : [], depart: S, trou: T, grille: true, vise: 'image', long: mesure ? 'calcul' : 'auto', calc: mesure, plateaux: [{ c: O, r: 1.5, deg }], images: [G], exige: [['plateau', 1], ['mur', 0]], fauxImages: [{ p: faux, m: 'Tu as tourné dans le même sens que le plateau. Pour retrouver où viser, il faut revenir en arrière.' }],
    texte: `Le plateau fait tourner la balle d'un quart de tour autour de O, ${sens}. Où était le trou avant la rotation ? Place son fantôme et vise-le${mesure ? ', puis calcule la longueur au dixième de mètre' : ''}.`, indice: 'Le fantôme est à la même distance de O que le trou. L\'angle entre les deux est droit.', erreurs: mesure ? [...errPyth(a, b), { v: dist(S, T), m: 'C\'est la distance directe jusqu\'au trou. Mesure jusqu\'au fantôme.' }] : [],
    methode: [`On annule la rotation : un quart de tour autour de O, ${deg > 0 ? 'dans le sens des aiguilles d\'une montre' : 'dans le sens contraire des aiguilles d\'une montre'}, à la même distance de O.`, ...(mesure ? ['La rotation conserve les longueurs : on calcule la distance de la balle au fantôme.', ...pythagore('B', 'A', 'C', a, b)] : ['La balle vise le fantôme ; le plateau la renvoie vers le vrai trou.'])], decor: ['lampions'] };
}
export const PARCOURS = {
  '6e': { nom: 'Le jardin', trous: p6 }, '4e': { nom: 'La plage', trous: p4 }, '3e': { nom: 'La nuit', trous: p3 }
};
export const ENVOL = 30;   // au-delà, la balle s'envole hors du terrain
export function creer(classe, i, graine) {
  const modele = PARCOURS[classe].trous[i]; let T;
  for (let k = 0; k < 80; k++) {
    T = modele.faire(hasard(graine + k * 1000003)); T.angle ??= angleVers(T.depart, T.trou); if (modele.nom === 'Les trois couloirs') T.angle = 0; T.erreurs ??= [];
    const f = T.portee || (x => x), rentre = (a, v) => v <= ENVOL && simuler(T, T.depart, a, v).fin === 'trou';
    if (T.vise === 'angle' ? T.erreurs.every(e => Math.abs(e.v - T.angle * 180 / Math.PI) >= 8 && !rentre(e.v * Math.PI / 180, T.force)) : T.long === 'auto' || T.erreurs.every(e => !rentre(T.angle, f(e.v)))) break;
  }
  return Object.assign(T, { classe, i, nom: modele.nom, notion: modele.notion, graine });
}
