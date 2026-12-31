/* niveaux5.js — Guide le robot : les niveaux de 5e.
   Calés sur les fiches Scratch de 5e : répéter un motif (carré, rectangle), boîte « taille » qui grandit
   (spirale), tableau d'évolution, programmes de calcul ; et sur la leçon Repérage (abscisse, ordonnée).
   Pas de condition en 5e : elles commencent en 4e. Format des niveaux : voir niveaux.js. En plus :
   mode  coordonnees   où s'arrête-t-il ? réponse (abscisse ; ordonnée)
         tableau       le contenu de la boîte, ligne par ligne
   calcul   le programme de calcul affiché sous la consigne */
import { A, G, D, R, MET, AJ, DIRE, V, SOL, TROU, op, ri, un, tour, inv, manche, choix, plateau } from './niveaux.js';
import { lireTerrain, neuf, executer, jouer } from './moteur.js';

export const N = n => ({ t: 'avn', n });
const T = V('taille'), X = V('x');
const par = k => op('*', X, k);

/* ── Repère : un plateau plein, sans drapeau visible ── */
const grille = (w, h, r, c, sens, but) => {
  const g = Array.from({ length: h }, () => Array(w).fill('.')); g[r][c] = sens; if (but) g[but[0]][but[1]] = 'G';
  return g.map(l => l.join(''));
};
const reperage = (fabrique, w, h, or, oc) => () => {
  for (;;) {
    const prog = fabrique(), t = plateau(prog, { w, h }); if (!t) continue;
    t.repere = [or, oc]; const s = jouer(prog, t), x = s.c - oc, y = or - s.r; if (x === y) continue; // sinon l'inversion ne se verrait pas
    return { terrain: t, prog, champs: [x, y] };
  }
};
/* ── Tableau : la boîte « taille » à chaque tour ── */
const tours = fabrique => () => {
  for (;;) {
    const prog = fabrique(), t = plateau(prog, { w: 8, h: 7 }); if (!t) continue;
    const m = lireTerrain(t), s = neuf(m), val = []; let b = null;
    for (const e of executer(prog, m, s)) { if (e.b.t === 'avn' && b !== 'avn') val.push(s.boites.taille); b = e.b.t; }
    return { terrain: t, prog, champs: val, lignes: val.map((_, i) => `Trait ${i + 1}`), v: 'taille' };
  }
};
/* ── Programmes de calcul : le nombre choisi est écrit au sol ── */
const seul = (n, dit) => ({ g: ['v'], n: [[0, 0, n]], dit });
const memoire = () => {
  const n = ri(2, 9), k = ri(2, 5), a = ri(1, 9), [prog, calcul] = un([
    [[MET('x', SOL), MET('x', par(k)), AJ('x', a)], [`Multiplier par ${k}`, `Ajouter ${a}`]],
    [[MET('x', SOL), AJ('x', a), MET('x', par(k))], [`Ajouter ${a}`, `Multiplier par ${k}`]],
  ]), m = lireTerrain(seul(n)), s = neuf(m), champs = [];
  for (const e of executer(prog, m, s)) if (e.k === 'boite') champs.push(e.x);
  return { terrain: seul(n), prog, champs, lignes: prog, v: 'x', calcul: ['Choisir un nombre', ...calcul] };
};
const traduire = () => {
  const k = ri(2, 5); let a = ri(2, 9); if (a === k) a++;
  const fois = MET('x', par(k)), plus = AJ('x', a), dire = DIRE(X), debut = MET('x', SOL), dabord = Math.random() < .5;
  const bon = dabord ? [debut, fois, plus, dire] : [debut, plus, fois, dire];
  const progs = [bon, dabord ? [debut, plus, fois, dire] : [debut, fois, plus, dire], [debut, MET('x', par(a)), AJ('x', k), dire], dabord ? [debut, fois, MET('x', a), dire] : [debut, MET('x', a), fois, dire]];
  for (let i = 3; i > 0; i--) { const j = ri(0, i); [progs[i], progs[j]] = [progs[j], progs[i]]; }
  return { terrain: seul(ri(2, 9)), prog: bon, progs, bon: progs.indexOf(bon), calcul: ['Choisir un nombre', ...(dabord ? [`Multiplier par ${k}`, `Ajouter ${a}`] : [`Ajouter ${a}`, `Multiplier par ${k}`]), 'Donner le résultat'] };
};

const ESCALIER = { g: ['>.##', '#..#', '##..', '###G'] };
export const N5 = [
  { titre: 'Avancer et tourner', monde: 'herbe', niveaux: [
    { id: '5a1', titre: 'Premiers pas', mode: 'ecrire', blocs: ['av'], court: 3, terrains: [{ g: ['>..G'] }],
      texte: 'Amène le robot jusqu\'au drapeau.', indice: 'Compte les pas du robot, pas les cases : il est déjà sur la première.', neuf: 'depart5' },
    { id: '5a2', titre: 'Où s\'arrête-t-il ?', mode: 'prevoir', bonnes: 3, texte: 'Lis le programme. Touche la case où le robot va s\'arrêter.', indice: 'Suis avec ton doigt, un bloc après l\'autre. Quand il tourne, le robot reste sur sa case.', neuf: 'tourne',
      manche: manche(() => { const t = tour(); return un([[A, A, t, A], [A, t, A, A], [A, A, t, A, A], [t, A, A, A]]); }, { w: 6, h: 5, sens: '^' }) },
    { id: '5a3', titre: 'Sa gauche, pas la tienne', mode: 'ecrire', blocs: ['av', 'ga', 'dr'], court: 5, terrains: [{ g: ['v##', '.##', '..G'] }],
      texte: 'Le robot te regarde. Amène-le au drapeau.', indice: 'Imagine que tu es à sa place, tourné comme lui. De quel côté est le drapeau après les deux premiers pas ?' },
    { id: '5a4', titre: 'Quel programme ?', mode: 'choix', bonnes: 2, texte: 'Regarde le trajet du robot. Quel programme a-t-il suivi ?', indice: 'Compte les pas avant le virage. Puis demande-toi de quel côté tourne le robot, pour LUI.',
      manche: choix(() => { const t = tour(), L = un([[1, 2], [2, 1], [2, 3], [3, 2]]), p = (a, x, b) => [...Array(a).fill(A), x, ...Array(b).fill(A)]; return [p(L[0], t, L[1]), p(L[0], inv(t), L[1]), p(L[1], t, L[0]), p(L[0] + 1, t, L[1]), p(L[1], inv(t), L[0])]; }, { w: 6, h: 5 }) },
    { id: '5a5', titre: 'Les virages manquants', mode: 'completer', blocs: ['ga', 'dr'], depart: [A, A, TROU, A, A, TROU, A, TROU, A], terrains: [{ g: ['>..#', '##.#', '##..', '###G'] }],
      texte: 'Il manque les trois virages. Complète le programme.', indice: 'À chaque virage, regarde d\'abord dans quel sens le robot est tourné, puis où il doit aller.' },
    { id: '5a6', titre: 'La pièce ratée', mode: 'corriger', gestes: 1, blocs: ['av', 'ga', 'dr'], depart: [A, A, D, A, A, D, A, A, A], terrains: [{ g: ['>..*', '###.', 'G...'] }],
      texte: 'Le robot tombe à l\'eau. Répare son programme en un seul geste.', indice: 'Lance le programme en pas à pas. À quel moment le robot tourne-t-il trop tôt ?', neuf: 'corriger' },
    { id: '5a7', titre: 'Le détour', mode: 'ecrire', blocs: ['av', 'ga', 'dr'], court: 8, terrains: [{ g: ['..*', '.#.', '^#G'] }],
      texte: 'Prends la pièce, puis va au drapeau.', indice: 'Fais une ligne droite à la fois, et essaie ton programme après chacune.' },
  ] },
  { titre: 'Répéter', monde: 'neige', niveaux: [
    { id: '5b1', titre: 'Le très long couloir', mode: 'ecrire', blocs: ['av'], offre: ['rep'], offreFiche: 'repeter', max: 3, court: 2, terrains: [{ g: ['>.........G'] }],
      texte: 'Le drapeau est loin, et tu n\'as droit qu\'à 3 blocs. Essaie quand même !', indice: 'Le robot fait toujours le même pas. Quel bloc évite de le réécrire ?' },
    { id: '5b2', titre: 'Combien de fois ?', mode: 'completer', blocs: [], depart: [R(null, A), D, R(null, A)], terrains: [{ g: ['>....', '####.', '####.', '####G'] }],
      texte: 'Il ne manque que les deux nombres.', indice: 'Pose ton doigt sur le robot et compte ses pas jusqu\'au virage. Recommence à partir du virage.' },
    { id: '5b3', titre: 'Où s\'arrête-t-il ?', mode: 'prevoir', bonnes: 3, texte: 'Lis le programme. Touche la case où le robot va s\'arrêter.', indice: 'Seuls les blocs rangés dans « répéter » sont répétés. Les autres ne se font qu\'une fois.',
      manche: manche(() => { const t = tour(), n = ri(2, 4); return un([[R(n, A), t, A], [A, t, R(n, A)], [R(n, A), t, A, A]]); }, { w: 6, h: 6 }) },
    { id: '5b4', titre: 'Dedans ou dehors ?', mode: 'choix', bonnes: 2, texte: 'Regarde le trajet du robot. Quel programme a-t-il suivi ?', indice: 'Le robot tourne-t-il à chaque tour, ou une seule fois à la fin ?',
      manche: choix(() => { const t = tour(), n = ri(2, 3), dedans = [R(n, A, t), A], dehors = [R(n, A), t, A]; return [...(Math.random() < .5 ? [dedans, dehors] : [dehors, dedans]), [R(n + 1, A), t, A], [R(n, A), inv(t), A], [R(n, A, inv(t)), A], [t, R(n, A), A]]; }, { w: 6, h: 6 }) },
    { id: '5b5', titre: 'Un pas de trop', mode: 'corriger', gestes: 2, blocs: [], depart: [R(5, A), G, R(4, A)], terrains: [{ g: ['####G', '####.', '####.', '>....'] }],
      texte: 'Celui qui a écrit ce programme a compté les cases au lieu des pas. Répare-le.', indice: 'Un couloir de 3 cases se traverse en combien de pas, si le robot est déjà sur la première ?' },
    { id: '5b6', titre: 'Trois lignes droites', mode: 'ecrire', blocs: ['av', 'ga', 'dr', 'rep'], max: 8, court: 8, terrains: [{ g: ['>.....', '#####.', '#####.', '#####.', '##G...'] }],
      texte: 'Amène le robot au drapeau avec 8 blocs au plus.', indice: 'Chaque ligne droite a sa longueur. Que se passe-t-il entre deux lignes droites ?' },
    { id: '5b7', titre: 'Les traces de pas', mode: 'tracer', bonnes: 2, texte: 'Touche toutes les cases où le robot va passer.', indice: 'La case de départ est déjà comptée. Avance un tour à la fois.',
      manche: manche(() => { const t = tour(), u = tour(); return [R(ri(2, 3), A), t, R(ri(2, 3), A), u, A]; }, { w: 6, h: 6, veut: s => new Set(s.chemin.map(String)).size === s.chemin.length }) },
  ] },
  { titre: 'Repérer un motif', monde: 'herbe', niveaux: [
    { id: '5c1', titre: 'Le même motif', mode: 'prevoir', bonnes: 3, texte: 'Le robot répète un motif. Touche la case où il va s\'arrêter.', indice: 'Fais un tour complet du motif avec ton doigt. Repars de là pour le tour suivant.', neuf: 'motif',
      manche: manche(() => { const t = tour(); return un([[R(3, A, t, A, inv(t))], [R(2, A, A, t, A, inv(t))], [R(2, A, t, A, A, inv(t))]]); }, { w: 7, h: 6 }) },
    { id: '5c2', titre: 'Le carré', mode: 'ecrire', blocs: ['av', 'ga', 'dr', 'rep'], max: 4, court: 4, terrains: [{ g: ['*.*', '.#.', '^.*'], retour: true }],
      texte: 'Fais le tour du carré, prends les pièces et reviens au départ. 4 blocs au plus.', indice: 'Un carré a quatre côtés identiques. Que fait le robot sur un seul côté, virage compris ?', neuf: 'carre' },
    { id: '5c3', titre: 'Un virage oublié', mode: 'corriger', gestes: 1, blocs: ['av', 'ga', 'dr'], depart: [R(3, A, D, A)], terrains: [ESCALIER],
      texte: 'Le robot descend la première marche, puis se perd. Un seul geste suffit.', indice: 'Au début d\'un tour, le robot doit regarder dans le même sens qu\'au tour d\'avant. Est-ce le cas ?' },
    { id: '5c4', titre: 'Le rectangle', mode: 'ecrire', blocs: ['av', 'ga', 'dr', 'rep'], max: 8, court: 8, terrains: [{ g: ['*..*', '.##.', '^..*'], retour: true }],
      texte: 'Fais le tour du rectangle et reviens au départ. 8 blocs au plus.', indice: 'Un rectangle n\'a pas quatre côtés pareils. Quel motif, avec un petit et un grand côté, se refait deux fois ?' },
    { id: '5c5', titre: 'Quel motif ?', mode: 'choix', bonnes: 2, texte: 'Regarde le trajet du robot. Quel programme a-t-il suivi ?', indice: 'Trouve l\'endroit où le trajet recommence à l\'identique. Le motif est ce qu\'il y a avant.',
      manche: choix(() => { const t = tour(), u = inv(t); return [[R(3, A, t, A, u)], [R(3, A, t, A, t)], [R(3, A, u, A, t)], [R(2, A, A, t, A, u)], [R(2, A, t, A, A, u)], [R(3, t, A, u, A)], [R(2, A, t, A, u)]]; }, { w: 7, h: 6 }) },
    { id: '5c6', titre: 'La montée', mode: 'ecrire', blocs: ['av', 'ga', 'dr', 'rep'], max: 8, court: 8, terrains: [{ g: ['######..G', '####...##', '##...####', '>..######'] }],
      texte: 'Trois marches, puis un bout de couloir. 8 blocs au plus.', indice: 'Programme une seule marche et vérifie dans quel sens finit le robot. Tout le trajet est-il dans le motif ?' },
  ] },
  { titre: 'Dans le repère', monde: 'herbe', niveaux: [
    { id: '5d1', titre: 'Donne sa position', mode: 'coordonnees', bonnes: 3, signe: false, texte: 'Où le robot va-t-il s\'arrêter ? Donne les coordonnées de ce point.', indice: 'Trouve d\'abord la case d\'arrivée. Lis ensuite l\'abscisse sur l\'axe horizontal, puis l\'ordonnée sur l\'axe vertical.', neuf: 'repere',
      manche: reperage(() => [R(ri(2, 4), A), tour(), ...Array(ri(1, 2)).fill(A)], 7, 6, 5, 0) },
    { id: '5d2', titre: 'Le drapeau caché', mode: 'ecrire', blocs: ['av', 'ga', 'dr', 'rep'], court: 5, terrains: [{ g: grille(7, 6, 5, 0, '>', [2, 5]), repere: [5, 0], cache: true }],
      texte: 'Le drapeau est caché au point (5 ; 3). Amène le robot dessus.', indice: 'Le premier nombre se lit sur l\'axe horizontal, le second sur l\'axe vertical. Où est ce point ?', neuf: 'cache' },
    { id: '5d3', titre: 'À l\'envers', mode: 'corriger', gestes: 2, blocs: [], depart: [R(5, A), D, R(2, A)], terrains: [{ g: grille(7, 6, 5, 0, '^', [3, 5]), repere: [5, 0], cache: true }],
      texte: 'Le drapeau est caché au point (5 ; 2). Ce programme conduit ailleurs : répare-le.', indice: 'Lance-le et lis où il s\'arrête. Compare avec le point demandé.' },
    { id: '5d4', titre: 'Avec des négatifs', mode: 'coordonnees', bonnes: 3, texte: 'L\'origine est maintenant au milieu. Donne les coordonnées du point d\'arrivée.', indice: 'À gauche de l\'origine, l\'abscisse est négative. En dessous de l\'origine, l\'ordonnée est négative.',
      manche: reperage(() => [R(ri(2, 4), A), tour(), R(ri(2, 3), A)], 7, 7, 3, 3) },
    { id: '5d5', titre: 'Le trésor du repère', mode: 'ecrire', blocs: ['av', 'ga', 'dr', 'rep'], court: 6, terrains: [{ g: grille(7, 7, 1, 1, '^', [5, 5]), repere: [3, 3], cache: true }],
      texte: 'Le drapeau est caché au point (2 ; −2). Où est le robot, et par où passer ?', indice: 'Note les coordonnées du robot. De combien doit changer son abscisse ? Et son ordonnée ?' },
  ] },
  { titre: 'La boîte « taille »', monde: 'neige', niveaux: [
    { id: '5e1', titre: 'Un nombre dans la boîte', mode: 'boite', boites: ['taille'], bonnes: 3, signe: false, texte: 'Quel nombre y a-t-il dans la boîte à la fin du programme ?', indice: '« mettre » range un nombre dans la boîte. « ajouter » augmente le nombre qui s\'y trouve déjà.', neuf: 'boite5',
      manche: () => { const a = ri(2, 9), b = ri(2, 9), k = ri(2, 9); return { terrain: { g: ['v'] }, v: 'taille', prog: un([[MET('taille', a), AJ('taille', b)], [MET('taille', a), MET('taille', b)], [MET('taille', a), AJ('taille', b), AJ('taille', k)]]) }; } },
    { id: '5e2', titre: 'Avancer de « taille »', mode: 'prevoir', boites: ['taille'], bonnes: 3, texte: 'Le robot avance d\'autant de cases que le dit la boîte. Touche la case où il va s\'arrêter.', indice: 'Remplace le mot « taille » par le nombre rangé dans la boîte.', neuf: 'avn',
      manche: manche(() => un([[MET('taille', ri(2, 4)), N(T), tour(), N(T)], [MET('taille', ri(2, 4)), N(T), tour(), A], [MET('taille', ri(1, 2)), N(T), tour(), MET('taille', ri(3, 4)), N(T)]]), { w: 7, h: 6 }) },
    { id: '5e3', titre: 'Un nombre pour quatre côtés', mode: 'completer', boites: ['taille'], blocs: ['taille', 'ga', 'dr'], depart: [MET('taille', null), R(4, N(null), TROU)], terrains: [{ g: ['*..*', '.##.', '.##.', '^..*'], retour: true }],
      texte: 'Le robot fait le tour du carré et revient au départ. Complète son programme.', indice: 'La boîte doit contenir la longueur d\'un côté. Où faut-il ensuite la réutiliser ?' },
    { id: '5e4', titre: 'La boîte grandit', mode: 'tableau', boites: ['taille'], bonnes: 2, signe: false, texte: 'Quelle est la longueur de chaque trait ? Remplis le tableau.', indice: 'Lis dans l\'ordre : le robot avance d\'abord, la boîte augmente ensuite. Fais-le tour par tour.',
      manche: tours(() => [MET('taille', ri(1, 2)), R(un([3, 3, 4]), N(T), tour(), AJ('taille', 1))]) },
    { id: '5e5', titre: 'La spirale', mode: 'completer', boites: ['taille'], blocs: ['taille'], depart: [MET('taille', null), R(null, N(T), D, AJ('taille', null))], terrains: [{ g: ['##....', '##.##.', '##^##.', '#####.', 'G.....'] }],
      texte: 'Chaque trait est plus long que le précédent. Complète les trois nombres.', indice: 'Mesure les traits en partant du robot. Quel est le premier ? De combien augmentent-ils ? Combien y en a-t-il ?' },
    { id: '5e6', titre: 'Trop tôt', mode: 'corriger', gestes: 1, boites: ['taille'], blocs: [], depart: [MET('taille', 2), R(3, AJ('taille', 1), N(T), G)], terrains: [{ g: ['G....', '####.', '####.', '##>..'] }],
      texte: 'Le premier trait doit mesurer 2 cases, mais le robot va trop loin. Un seul geste suffit.', indice: 'Dans la boucle, les blocs se font de haut en bas. Que contient la boîte quand le robot avance pour la première fois ?' },
    { id: '5e7', titre: 'À toi la spirale', mode: 'ecrire', boites: ['taille'], blocs: ['avn', 'ga', 'dr', 'rep', 'met', 'aj', 'taille'], max: 5, court: 5, terrains: [{ g: ['G######', '.######', '.######', '.######', '.###>..', '.#####.', '.#####.', '.#####.', '.......'] }],
      texte: 'Suis toute la spirale avec 5 blocs au plus.', indice: 'Un tour de boucle fait un trait. Qu\'est-ce qui doit changer d\'un trait au suivant ?' },
  ] },
  { titre: 'Programmes de calcul', monde: 'herbe', niveaux: [
    { id: '5f1', titre: 'Le bon programme', mode: 'choix', boites: ['x'], bonnes: 3, texte: 'Quel programme fait la même chose que ce programme de calcul ?', indice: 'Prends les lignes dans l\'ordre. À chaque ligne du programme de calcul correspond un bloc.', neuf: 'calcul', manche: traduire },
    { id: '5f2', titre: 'La mémoire de x', mode: 'tableau', boites: ['x'], bonnes: 2, signe: false, texte: 'Que contient la boîte x après chaque bloc ?', indice: 'Relis le nombre écrit sur la ligne du dessus, fais un seul calcul, puis range le résultat.', manche: memoire },
    { id: '5f3', titre: 'Complète la traduction', mode: 'completer', boites: ['x'], blocs: ['x', 'sol', '+', '*'], depart: [MET('x', SOL), MET('x', null), AJ('x', null), DIRE(null)], calcul: ['Choisir un nombre', 'Multiplier par 3', 'Ajouter 5', 'Donner le résultat'],
      terrains: [seul(4, 17), seul(7, 26), seul(10, 35)], texte: 'Complète le programme pour qu\'il fasse ce programme de calcul, quel que soit le nombre choisi.', indice: 'Pour multiplier, on relit x, on calcule, et on remet le résultat dans x. Quel bloc vert faut-il ?' },
    { id: '5f4', titre: 'Dans le bon ordre', mode: 'corriger', gestes: 1, boites: ['x'], blocs: [], depart: [MET('x', SOL), MET('x', par(2)), AJ('x', 5), DIRE(X)], calcul: ['Choisir un nombre', 'Ajouter 5', 'Multiplier par 2', 'Donner le résultat'],
      terrains: [seul(3, 16), seul(8, 26)], texte: 'Ce programme ne suit pas le programme de calcul. Un seul geste suffit.', indice: 'Fais le programme de calcul à la main avec le nombre écrit au sol, puis compare avec la boîte, bloc par bloc.' },
    { id: '5f5', titre: 'Écris la traduction', mode: 'ecrire', boites: ['x'], blocs: ['met', 'aj', 'dire', 'x', 'sol', '+', '*'], calcul: ['Choisir un nombre', 'Ajouter 6', 'Multiplier par 4', 'Donner le résultat'], court: 4,
      terrains: [seul(2, 32), seul(5, 44), seul(9, 60)], texte: 'Écris le programme qui correspond à ce programme de calcul.', indice: 'Commence par ranger le nombre au sol dans x. Ensuite, une ligne du programme de calcul, un bloc.' },
  ] },
];
