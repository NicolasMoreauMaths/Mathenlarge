/* niveaux.js — Guide le robot : les niveaux de 4e et de 3e.

   mode  ecrire     le programme part de zéro
         completer  tout est écrit, sauf les cases vides (null) et les emplacements { t:'trou' }
         corriger   un programme faux, à réparer en « gestes » changements au plus
         choix      quel programme fait ce trajet ?          (manches tirées au sort)
         prevoir    où le robot s'arrête-t-il ?              (manches tirées au sort)
         tracer     sur quelles cases passe-t-il ?           (manches tirées au sort)
         boite      quel nombre y a-t-il dans la boîte ?     (manches tirées au sort)
   blocs   ce que propose la palette        max   nombre de blocs autorisés
   court   nombre de blocs du plus court programme connu (médaille)
   offre   bloc donné seulement après un premier échec, quand l'élève en a besoin
   neuf    fiche montrée à la première ouverture (voir FICHES dans jeu.js)
   Les solutions sont dans tests/solutions.mjs ; « node tests/verifier.mjs » contrôle tout. */
import { lireTerrain, jouer, labyrinthe } from './moteur.js';

/* ── Raccourcis pour écrire un programme ── */
export const A = { t: 'av' }, G = { t: 'ga' }, D = { t: 'dr' }, S = { t: 'saut' }, TROU = { t: 'trou' };
export const R = (n, ...body) => ({ t: 'rep', n, body });
export const U = (c, ...body) => ({ t: 'jusqu', c, body });
export const SI = (c, ...body) => ({ t: 'si', c, body });
export const SIN = (c, body, sinon) => ({ t: 'sinon', c, body, sinon });
export const MET = (v, x) => ({ t: 'met', v, x });
export const AJ = (v, x) => ({ t: 'aj', v, x });
export const DIRE = x => ({ t: 'dire', x });
export const V = v => ({ t: 'var', v });
export const SOL = { t: 'sol' };
export const op = (t, a, b) => ({ t, a, b });
export const c = t => ({ t });
const arr = c('arrivee'), neige = c('neige'), devant = c('devant');

/* ── Tirages ── */
export const ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
export const un = L => L[ri(0, L.length - 1)];
const melange = L => { for (let i = L.length - 1; i > 0; i--) { const j = ri(0, i); [L[i], L[j]] = [L[j], L[i]]; } return L; };

/* Un plateau plein où le programme se déroule sans sortir. */
export function plateau(prog, { w = 7, h = 6, neige: nb = 0, sens = '^>v<', veut = () => true } = {}) {
  for (let essai = 0; essai < 900; essai++) {
    const g = Array.from({ length: h }, () => Array(w).fill('.'));
    for (let i = 0; i < nb; i++) g[ri(0, h - 1)][ri(0, w - 1)] = 'n';
    g[ri(0, h - 1)][ri(0, w - 1)] = un([...sens]);
    const t = { g: g.map(l => l.join('')) }, m = lireTerrain(t);
    if (!m.depart) continue;
    const s = jouer(prog, m);
    if (s.issue === 'fin' && veut(s, m)) return t;
  }
  return null;
}
export const tour = () => un([G, D]);
/* tire un programme jusqu'à trouver un plateau qui lui convient */
export const manche = (fabrique, options) => () => { for (;;) { const p = fabrique(), t = plateau(p, options); if (t) return { terrain: t, prog: p }; } };
/* « Quel programme ? » : le bon et trois autres, qui donnent tous un trajet différent */
export const choix = (fabrique, options) => () => {
  for (;;) {
    const [bon, ...autres] = fabrique(), t = plateau(bon, options); if (!t) continue;
    // un trajet faux doit se voir : autres cases ou autre direction à la fin, et sans tomber du plateau
    const m = lireTerrain(t), trajet = p => { const x = jouer(p, m); return x.issue === 'fin' ? x.chemin.join(' ') + x.d : null; };
    const vus = new Set([null, trajet(bon)]), faux = [];
    for (const p of melange(autres)) { const k = trajet(p); if (!vus.has(k)) { vus.add(k); faux.push(p); } if (faux.length === 3) break; }
    if (faux.length < 3) continue;
    const progs = melange([bon, ...faux]);
    return { terrain: t, prog: bon, progs, bon: progs.indexOf(bon) };
  }
};
export const inv = t => (t === G ? D : G);
const plat = { g: ['v'] };
const boite = f => () => { const x = f(); return Object.assign({ terrain: plat }, x); };

const MYSTERE = [{ g: ['>..', '##.', '##.', '##G'] }, { g: ['>....', '####.', '####G'] }, { g: ['##v', '##.', 'G..'] }];
const GD = [{ g: ['>.##', '#..#', '##.G'] }, { g: ['##.G', '##.#', '...#', '^###'] }, { g: ['#...#', '#.#.#', '>.#.G'] }];
const IMPASSES = [{ g: ['>...#', '#.#.#', '#.#..', '#.###', '#...G'] }, { g: ['v#...', '.#.#.', '...#.', '.###.', '.#..G'] }, { g: ['>.#..', '#...#', '#.#.#', '..#..', '#.#.G'] }];
const MAIN = [U(arr, SIN(c('droite'), [D, A], [SIN(devant, [A], [G])]))];

/* ═════════════════════════════ 4e ═════════════════════════════ */
const N4 = [
  { titre: 'Répéter', monde: 'herbe', niveaux: [
    { id: '4a1', titre: 'Échauffement', mode: 'ecrire', blocs: ['av', 'ga', 'dr'], court: 7, terrains: [{ g: ['#..G', '#.##', '>.##'] }],
      texte: 'Écris le programme qui amène le robot jusqu\'au drapeau.', indice: 'Le robot tourne sur place : après un virage, il faut encore le faire avancer.', neuf: 'depart' },
    { id: '4a2', titre: 'Quel programme ?', mode: 'choix', bonnes: 2, texte: 'Regarde le trajet du robot. Quel programme a-t-il suivi ?', indice: 'Compte les cases du premier trajet, puis regarde de quel côté le robot tourne : c\'est SA gauche ou SA droite.',
      manche: choix(() => { const a = ri(2, 5), b = ri(2, 4), t = tour(), p = (x, y, z) => [R(x, A), z, R(y, A)]; return [p(a, b, t), p(a, b, inv(t)), p(b, a, t), p(a + 1, b, t), p(a, b + 1, t), p(a - 1, b, inv(t))]; }) },
    { id: '4a3', titre: 'Où s\'arrête-t-il ?', mode: 'prevoir', bonnes: 3, texte: 'Lis le programme sans le lancer. Touche la case où le robot va s\'arrêter.', indice: 'Suis le trajet avec ton doigt, une ligne du programme à la fois.',
      manche: manche(() => [R(ri(2, 4), A), tour(), R(ri(2, 4), A), tour(), R(ri(1, 3), A)]) },
    { id: '4a4', titre: 'Deux couloirs', mode: 'ecrire', blocs: ['av', 'ga', 'dr', 'rep'], max: 5, court: 5, terrains: [{ g: ['>......', '######.', '######.', '######.', '######.', '######G'] }],
      texte: 'Amène le robot au drapeau avec 5 blocs au plus.', indice: 'Combien de lignes droites y a-t-il ? Que se passe-t-il entre les deux ?' },
    { id: '4a5', titre: 'L\'escalier', mode: 'completer', blocs: ['ga', 'dr'], depart: [R(null, A, A, TROU, A, TROU)], terrains: [{ g: ['>..####', '##...##', '####...', '######G'] }],
      texte: 'Ce programme descend l\'escalier, mais il a des trous. Complète-les.', indice: 'Descends une seule marche avec ton doigt. Ensuite, compte les marches.' },
    { id: '4a6', titre: 'La ronde', mode: 'corriger', gestes: 2, blocs: ['av', 'ga', 'dr'], depart: [R(4, A, A, D)], terrains: [{ g: ['>..*', '###.', '###.', 'G..*'] }],
      texte: 'Le robot doit prendre les deux pièces, puis finir au drapeau. Ce programme est faux : répare-le.', indice: 'Lance-le d\'abord en pas à pas. À quelle case tourne-t-il ? À quelle case devrait-il tourner ?', neuf: 'corriger' },
    { id: '4a7', titre: 'Les créneaux', mode: 'ecrire', blocs: ['av', 'ga', 'dr', 'rep'], max: 10, court: 10, terrains: [{ g: ['#*.#*.#*.', '>........G'] }],
      texte: 'Prends les trois pièces, puis va au drapeau. 10 blocs au plus.', indice: 'Écris le programme d\'un seul créneau. À la fin, le robot doit regarder dans le même sens qu\'au début.' },
  ] },
  { titre: 'Répéter jusqu\'à ce que', monde: 'neige', niveaux: [
    { id: '4b1', titre: 'Trois couloirs', mode: 'ecrire', blocs: ['av', 'rep'], offre: ['jusqu', 'arrivee'], max: 2, court: 2, terrains: [{ g: ['>..G'] }, { g: ['>.......G'] }, { g: ['>.....G'] }],
      texte: 'Un seul programme, trois terrains : il doit réussir sur les trois. Essaie !', indice: 'Aucun nombre ne convient aux trois couloirs. Quel bloc s\'arrête sans qu\'on lui donne un nombre ?', neuf: 'terrains' },
    { id: '4b2', titre: 'La case enneigée', mode: 'prevoir', bonnes: 3, texte: 'Le robot sent la neige sous ses pieds. Touche la case où il va s\'arrêter.', indice: 'La boucle s\'arrête dès que le robot est sur une case enneigée. Repère d\'abord cette case.', neuf: 'neige',
      manche: manche(() => [U(neige, A), tour(), R(ri(2, 3), A)], { neige: 6, veut: s => s.chemin.length > 4 }) },
    { id: '4b3', titre: 'Jusqu\'à quoi ?', mode: 'completer', blocs: ['ga', 'dr', 'neige', 'arrivee'], depart: [U(null, A), TROU, U(null, A)], terrains: [{ g: ['>..n', '###.', '###G'] }, { g: ['>....n', '#####.', '#####.', '#####.', '#####G'] }, { g: ['##v', '##.', 'G.n'] }],
      texte: 'Complète le programme : il doit marcher sur les trois terrains.', indice: 'Où le robot doit-il tourner sur chaque terrain ? Qu\'ont ces trois cases en commun ?' },
    { id: '4b4', titre: 'Quel programme ? (2)', mode: 'choix', bonnes: 2, texte: 'Regarde le trajet du robot. Quel programme a-t-il suivi ?', indice: 'Sur quelle case tourne-t-il : après un nombre de cases précis, ou sur la neige ?',
      manche: choix(() => { const t = tour(), n = ri(1, 3), k = ri(2, 3); return [[U(neige, A), t, R(k, A)], [U(neige, A), inv(t), R(k, A)], [R(n, A), t, R(k, A)], [U(neige, A), t, R(k + 1, A)], [U(neige, A), R(k, A), t], [R(n + 1, A), t, U(neige, A)]]; }, { neige: 6, veut: s => s.chemin.length > 4 }) },
    { id: '4b5', titre: 'Les caisses', mode: 'ecrire', blocs: ['av', 'saut', 'jusqu', 'arrivee'], max: 3, court: 3, terrains: [{ g: ['>.xG'] }, { g: ['>.x..x..xG'] }, { g: ['>.x..xG'] }],
      texte: 'Des caisses barrent la route, mais elles sont rangées régulièrement. 3 blocs au plus.', indice: 'Décris à voix haute ce que fait le robot du départ jusqu\'après la première caisse. Et ensuite ?', neuf: 'saut' },
    { id: '4b6', titre: 'Un pas de trop', mode: 'corriger', gestes: 2, blocs: [], depart: [U(neige, A, A), D, U(arr, A, A)], terrains: [{ g: ['>..n', '###.', '###.', '###G'] }, { g: ['>....n', '#####.', '#####.', '#####.', '#####.', '#####G'] }],
      texte: 'Ce programme rate la neige une fois sur deux. Répare-le en 2 gestes au plus.', indice: 'La question « enneigée ? » est posée une fois par tour de boucle. Combien de cases le robot parcourt-il entre deux questions ?' },
  ] },
  { titre: 'Si… alors', monde: 'herbe', niveaux: [
    { id: '4c1', titre: 'Un virage sur la neige', mode: 'prevoir', bonnes: 3, texte: 'À chaque pas, le robot se pose une question. Touche la case où il va s\'arrêter.', indice: 'Écris sur ton brouillon : tour 1, tour 2, tour 3… et à chaque tour, neige ou pas neige.', neuf: 'si',
      manche: manche(() => [R(ri(4, 6), A, SI(neige, tour()))], { neige: 9, veut: (s, m) => s.chemin.slice(1, -1).some(([r, q]) => m.cases[r][q].neige) }) },
    { id: '4c2', titre: 'Si quoi ?', mode: 'completer', blocs: ['ga', 'dr', 'neige', 'arrivee'], depart: [U(null, A, SI(null, TROU))], terrains: [{ g: ['###G', '###.', '>..n'] }, { g: ['G.n', '##.', '##.', '>.n'] }, { g: ['v###', '.###', 'n..G'] }],
      texte: 'Complète le programme : il doit marcher sur les trois terrains.', indice: 'Mets-toi à la place du robot : sur la neige, tourne-t-il à SA gauche ou à SA droite ?' },
    { id: '4c3', titre: 'Caisses surprises', mode: 'ecrire', blocs: ['av', 'saut', 'jusqu', 'sinon', 'caisse', 'arrivee'], max: 4, court: 4, terrains: [{ g: ['>.x..G'] }, { g: ['>..x.x.G'] }, { g: ['>x...x.G'] }],
      texte: 'Cette fois, les caisses sont posées n\'importe où. 4 blocs au plus.', indice: 'Que fait le robot s\'il y a une caisse devant lui ? Et s\'il n\'y en a pas ?', neuf: 'sinon' },
    { id: '4c4', titre: 'Les traces de pas', mode: 'tracer', bonnes: 2, texte: 'Touche toutes les cases où le robot va passer, dans l\'ordre que tu veux.', indice: 'La case de départ est déjà marquée. Avance d\'un tour de boucle à la fois.',
      manche: manche(() => { const t = tour(); return [R(ri(4, 6), SIN(neige, [t, A], [A]))]; }, { neige: 9, veut: (s, m) => new Set(s.chemin.map(String)).size > 4 && s.chemin.slice(1, -1).some(([r, q]) => m.cases[r][q].neige) }) },
    { id: '4c5', titre: 'Le virage mystère', mode: 'ecrire', blocs: ['av', 'ga', 'dr', 'jusqu', 'sinon', 'devant', 'arrivee'], max: 4, court: 4, terrains: MYSTERE,
      texte: 'Plus de neige pour prévenir du virage. Le même programme doit réussir sur les trois terrains.', indice: 'Avant chaque pas, le robot peut regarder s\'il y a une case devant lui.' },
    { id: '4c6', titre: 'Le monde à l\'envers', mode: 'corriger', gestes: 2, blocs: [], depart: [U(arr, SIN(devant, [D], [A]))], terrains: [{ g: ['>......', '######.', '.....#.', '.###.#.', '.#G..#.', '.#####.', '.......'] }],
      texte: 'Ce robot tourne en rond au lieu de suivre la spirale. Répare le programme en 2 gestes au plus.', indice: 'Lis la phrase entière, à voix haute : « si… alors… sinon… ». Est-ce raisonnable ?' },
    { id: '4c7', titre: 'Gauche ou droite ?', mode: 'ecrire', blocs: ['av', 'ga', 'dr', 'jusqu', 'sinon', 'devant', 'gauche', 'droite', 'arrivee'], max: 7, court: 6, terrains: GD,
      texte: 'Le chemin tourne parfois à gauche, parfois à droite. 7 blocs au plus.', indice: 'Quand la case devant est vide, il reste une deuxième question à poser. Un « si » peut se ranger dans un autre.' },
  ] },
  { titre: 'La boîte', monde: 'neige', niveaux: [
    { id: '4d1', titre: 'Dans la boîte', mode: 'boite', boites: ['score'], bonnes: 3, texte: 'Quel nombre y a-t-il dans la boîte à la fin du programme ?', indice: '« mettre » remplace le nombre. « ajouter » part du nombre qui est déjà dans la boîte.', neuf: 'boite',
      manche: boite(() => { const a = ri(2, 9), b = ri(2, 9), k = ri(1, 6); return { v: 'score', prog: un([[MET('score', a), AJ('score', b), AJ('score', k)], [MET('score', a), AJ('score', b), MET('score', k)], [MET('score', a), AJ('score', b), AJ('score', -k)]]) }; }) },
    { id: '4d2', titre: 'La boîte fait marcher', mode: 'prevoir', boites: ['pas'], bonnes: 3, texte: 'Le nombre de tours est dans la boîte. Touche la case où le robot va s\'arrêter.', indice: 'Remplace le nom de la boîte par le nombre qu\'elle contient à ce moment-là.',
      manche: manche(() => un([[MET('pas', ri(2, 3)), R(V('pas'), A), tour(), R(V('pas'), A)], [MET('pas', ri(1, 2)), R(V('pas'), A), tour(), AJ('pas', ri(1, 2)), R(V('pas'), A)]])) },
    { id: '4d3', titre: 'Le nombre au sol', mode: 'completer', boites: ['pas'], blocs: ['pas', 'sol', 'ga', 'dr'], depart: [MET('pas', null), R(null, A), TROU, R(null, A)], terrains: [{ g: ['>..', '##.', '##G'], n: [[0, 0, 2]] }, { g: ['>....', '####.', '####.', '####.', '####G'], n: [[0, 0, 4]] }, { g: ['>...', '###.', '###.', '###G'], n: [[0, 0, 3]] }],
      texte: 'Le nombre écrit au départ change d\'un terrain à l\'autre. Le programme doit s\'en souvenir.', indice: 'Dès que le robot avance, il n\'est plus sur le nombre. Il faut donc le ranger avant de partir.', neuf: 'sol' },
    { id: '4d4', titre: 'Trois côtés', mode: 'ecrire', boites: ['pas'], blocs: ['av', 'ga', 'dr', 'rep', 'met', 'pas', 'sol'], court: 5, terrains: [{ g: ['G..', '##.', '>..'], n: [[2, 0, 2]] }, { g: ['G....', '####.', '####.', '####.', '>....'], n: [[4, 0, 4]] }, { g: ['G...', '###.', '###.', '>...'], n: [[3, 0, 3]] }],
      texte: 'Les trois côtés ont la même longueur, écrite au départ. Un seul programme pour les trois terrains.', indice: 'Range le nombre avant de bouger. Ensuite, que fait le robot sur chaque côté ?' },
    { id: '4d5', titre: 'La boîte qui grandit', mode: 'boite', boites: ['points'], bonnes: 3, texte: 'Quel nombre y a-t-il dans la boîte à la fin du programme ?', indice: 'Fais un tableau : tour 1, tour 2, tour 3… et note le contenu de la boîte après chaque tour.',
      manche: boite(() => ({ v: 'points', prog: [MET('points', ri(0, 5)), R(ri(3, 5), AJ('points', ri(2, 5)))] })) },
    { id: '4d6', titre: 'Le compteur', mode: 'ecrire', boites: ['pièces'], blocs: ['av', 'jusqu', 'si', 'met', 'aj', 'dire', 'arrivee', 'piece', 'pièces'], court: 5, terrains: [{ g: ['>*.**G'], dit: 3 }, { g: ['>**.***.*G'], dit: 6 }, { g: ['>..*...G'], dit: 1 }],
      texte: 'Arrivé au drapeau, le robot doit dire combien de pièces il a trouvées.', indice: 'La boîte doit augmenter de 1 à chaque pièce, et seulement à ce moment-là.', neuf: 'dire' },
    { id: '4d7', titre: 'Le compteur cassé', mode: 'corriger', gestes: 1, boites: ['pièces'], blocs: [], depart: [U(arr, MET('pièces', 0), A, SI(c('piece'), AJ('pièces', 1))), DIRE(V('pièces'))], terrains: [{ g: ['>*.**G'], dit: 3 }, { g: ['>**..*.G'], dit: 3 }],
      texte: 'Ce robot annonce toujours un nombre trop petit. Un seul geste suffit pour le réparer.', indice: 'Regarde la boîte en pas à pas. À quel moment perd-elle ce qu\'elle contenait ?' },
    { id: '4d8', titre: 'L\'addition en marchant', mode: 'ecrire', boites: ['total'], blocs: ['av', 'jusqu', 'met', 'aj', 'dire', 'arrivee', 'total', 'sol'], court: 4, terrains: [{ g: ['>....G'], n: [[0, 1, 4], [0, 2, 7], [0, 4, 5]], dit: 16 }, { g: ['>.......G'], n: [[0, 2, 12], [0, 3, 8], [0, 5, 6], [0, 7, 3]], dit: 29 }, { g: ['>...G'], n: [[0, 1, 15], [0, 3, 9]], dit: 24 }],
      texte: 'Au drapeau, le robot doit dire la somme de tous les nombres écrits sur son chemin.', indice: 'Une case sans nombre compte pour 0. Que faut-il faire du nombre, à chaque pas ?' },
    { id: '4d9', titre: 'Le grand parcours', mode: 'ecrire', boites: ['pièces'], blocs: ['av', 'saut', 'ga', 'dr', 'jusqu', 'si', 'sinon', 'met', 'aj', 'dire', 'arrivee', 'devant', 'caisse', 'piece', 'pièces'], court: 9, terrains: [{ g: ['>.x.*.', '#####.', '#####*', '#####x', '#####G'], dit: 2 }, { g: ['>*.*..', '#####.', '#####x', '#####.', 'G.*...'], dit: 3 }, { g: ['###v', '###*', '###x', 'Gx..'], dit: 1 }],
      texte: 'Caisses, virages vers la droite et pièces à compter : tout à la fois !', indice: 'Avance par étapes : fais d\'abord un programme qui arrive au drapeau. Ajoute le compteur ensuite.' },
  ] },
];

/* ═════════════════════════════ 3e ═════════════════════════════ */
const N3 = [
  { titre: 'Décider', monde: 'herbe', niveaux: [
    { id: '3a1', titre: 'La neige prévient', mode: 'ecrire', blocs: ['av', 'ga', 'dr', 'jusqu', 'si', 'neige', 'arrivee'], court: 4, terrains: [{ g: ['###G', '###.', '>..n'] }, { g: ['G.n', '##.', '##.', '>.n'] }, { g: ['v###', '.###', 'n..G'] }],
      texte: 'Un seul programme pour les trois terrains. La neige annonce chaque virage.', indice: 'À chaque pas, une question. Que fait le robot si la réponse est oui ?', neuf: 'depart3' },
    { id: '3a2', titre: 'Où s\'arrête-t-il ?', mode: 'prevoir', bonnes: 3, texte: 'Lis le programme sans le lancer. Touche la case où le robot va s\'arrêter.', indice: 'La question porte sur la case où se trouve le robot à ce moment-là, avant d\'avancer.', neuf: 'neige',
      manche: manche(() => { const t = tour(); return [R(ri(5, 7), SIN(neige, [t, A], [A]))]; }, { neige: 11, veut: (s, m) => s.chemin.slice(0, -1).filter(([r, q]) => m.cases[r][q].neige).length > 1 }) },
    { id: '3a3', titre: 'Caisses et virages', mode: 'ecrire', blocs: ['av', 'saut', 'ga', 'dr', 'jusqu', 'sinon', 'caisse', 'devant', 'arrivee'], court: 6, terrains: [{ g: ['>.x.', '###.', '###x', '###G'] }, { g: ['>..x.', '####.', '####.', 'G.x..'] }, { g: ['##v', '##x', 'G..'] }],
      texte: 'Saute les caisses et prends les virages, toujours vers la droite.', indice: 'Trois situations possibles, donc deux questions. Laquelle faut-il poser en premier ?', neuf: 'saut' },
    { id: '3a4', titre: 'Le robot têtu', mode: 'corriger', gestes: 2, blocs: [], depart: [U(arr, SIN(devant, [A], [SIN(c('gauche'), [D], [G])]))], terrains: GD,
      texte: 'Ce programme se trompe de côté à chaque virage. Répare-le en 2 gestes au plus.', indice: 'Suis le robot jusqu\'au premier virage. Quelle question se pose-t-il ? Que fait-il de la réponse ?', neuf: 'corriger' },
  ] },
  { titre: 'Une boucle dans une boucle', monde: 'neige', niveaux: [
    { id: '3b1', titre: 'Tours et détours', mode: 'prevoir', bonnes: 3, texte: 'Une boucle en contient une autre. Touche la case où le robot va s\'arrêter.', indice: 'À chaque tour de la grande boucle, le robot refait TOUTE la petite boucle.', neuf: 'imbrique',
      manche: manche(() => un([[R(3, R(ri(2, 3), A), tour())], [R(2, R(ri(2, 3), A), G, A, D)], [R(2, R(ri(2, 3), A), D, A, G)]])) },
    { id: '3b2', titre: 'Quel programme ?', mode: 'choix', bonnes: 2, texte: 'Regarde le trajet du robot. Quel programme a-t-il suivi ?', indice: 'Le virage est-il dans la petite boucle, ou seulement dans la grande ?',
      manche: choix(() => { const b = ri(2, 3), t = tour(); return [[R(3, R(b, A), t)], [R(3, R(b, A), inv(t))], [R(3, R(b, A, t))], [R(b, R(3, A), t)], [R(3, R(b + 1, A), t)], [R(2, R(b, A), t)], [R(3, R(b, A)), t]]; }) },
    { id: '3b3', titre: 'Le grand carré', mode: 'ecrire', blocs: ['av', 'ga', 'dr', 'rep'], max: 4, court: 4, terrains: [{ g: ['>...*', '####.', '####.', '####.', 'G...*'] }],
      texte: 'Prends les deux pièces et finis au drapeau, en 4 blocs seulement.', indice: 'Écris le programme d\'un seul côté. Combien de fois le robot le refait-il ?' },
    { id: '3b4', titre: 'Les grandes marches', mode: 'completer', blocs: [], depart: [R(null, R(null, A), D, R(null, A), G)], terrains: [{ g: ['>...######', '###.######', '###....###', '######.###', '######....', '#########.', '#########G'] }],
      texte: 'Il ne manque que les nombres. Complète-les.', indice: 'La grande boucle compte les marches. Et les deux petites ?' },
    { id: '3b5', titre: 'Les remparts', mode: 'corriger', gestes: 2, blocs: ['av', 'ga', 'dr'], depart: [R(2, A, G, R(1, A), D, R(2, A), D, R(2, A), A)], terrains: [{ g: ['#.*.#.*.#', '#.#.#.#.#', '>.#...#.G'] }],
      texte: 'Ce programme devait suivre les remparts. Répare-le en 2 gestes au plus.', indice: 'Pas à pas, note l\'endroit de la première erreur. Une fois réparée, relance : il en reste peut-être une autre.' },
    { id: '3b6', titre: 'Le moulin', mode: 'ecrire', blocs: ['av', 'ga', 'dr', 'rep'], max: 10, court: 10, terrains: [{ g: ['###*###', '###.###', '###.###', 'G..^..*', '###.###', '###.###', '###*###'] }],
      texte: 'Prends la pièce au bout de chaque aile, puis finis au drapeau. 10 blocs au plus.', indice: 'Programme une seule aile : aller, revenir au centre, se placer face à l\'aile suivante.' },
  ] },
  { titre: 'La boîte dans la boucle', monde: 'herbe', niveaux: [
    { id: '3c1', titre: 'Tour après tour', mode: 'boite', boites: ['pas'], bonnes: 3, texte: 'Quel nombre y a-t-il dans la boîte à la fin du programme ?', indice: 'Fais un tableau : tour 1, tour 2, tour 3… et note le contenu de la boîte après chaque tour.', neuf: 'boite',
      manche: boite(() => ({ v: 'pas', prog: un([[MET('pas', ri(1, 6)), R(ri(3, 6), AJ('pas', ri(2, 4)))], [MET('pas', ri(9, 15)), R(ri(3, 5), AJ('pas', -ri(1, 4)))], [MET('pas', ri(1, 3)), R(ri(2, 4), MET('pas', op('*', V('pas'), 2)))]]) })) },
    { id: '3c2', titre: 'De plus en plus loin', mode: 'prevoir', boites: ['pas'], bonnes: 3, texte: 'La boîte change à chaque tour. Touche la case où le robot va s\'arrêter.', indice: 'Note d\'abord la longueur de chaque ligne droite, tour après tour.',
      manche: manche(() => un([[MET('pas', 1), R(3, R(V('pas'), A), tour(), AJ('pas', 1))], [MET('pas', 4), R(3, R(V('pas'), A), tour(), AJ('pas', -1))], [MET('pas', 1), R(2, R(V('pas'), A), tour(), AJ('pas', 2))]])) },
    { id: '3c3', titre: 'La spirale', mode: 'completer', boites: ['pas'], blocs: ['pas'], depart: [MET('pas', null), R(5, R(null, A), D, AJ('pas', null))], terrains: [{ g: ['G#######', '.#######', '.#######', '.#######', '.###....', '.###^##.', '.######.', '.######.', '.######.', '........'] }],
      texte: 'Le robot part du milieu et chaque ligne droite est plus longue que la précédente. Complète le programme.', indice: 'Mesure les trois premières lignes droites. De combien augmentent-elles à chaque fois ?' },
    { id: '3c4', titre: 'L\'escargot', mode: 'ecrire', boites: ['pas'], blocs: ['av', 'ga', 'dr', 'rep', 'met', 'aj', 'pas'], max: 7, court: 6, terrains: [{ g: ['>......', '######.', '##..G#.', '##.###.', '##.###.', '##.....'] }],
      texte: 'Entre dans la coquille avec 7 blocs au plus.', indice: 'On peut ajouter un nombre négatif à une boîte. Que contient-elle au départ ?' },
    { id: '3c5', titre: 'Une boîte mal rangée', mode: 'corriger', gestes: 1, boites: ['pas'], blocs: [], depart: [MET('pas', 1), R(4, R(V('pas'), A, AJ('pas', 1)), D)], terrains: [{ g: ['##...', '##^#.', '####.', 'G....'] }],
      texte: 'Les lignes droites doivent mesurer 1, 2, 3 puis 4 cases. Un seul geste suffit.', indice: 'Combien de fois la boîte doit-elle augmenter à chaque ligne droite ? Combien de fois augmente-t-elle ici ?' },
    { id: '3c6', titre: 'Gains et pertes', mode: 'ecrire', boites: ['points'], blocs: ['av', 'jusqu', 'si', 'met', 'aj', 'dire', 'arrivee', 'piece', 'neige', 'points'], court: 7, terrains: [{ g: ['>*n*.G'], dit: 4 }, { g: ['>nn*.n*G'], dit: 0 }, { g: ['>**.n**.nG'], dit: 8 }],
      texte: 'Une pièce rapporte 3 points, une case enneigée en fait perdre 2. Le robot annonce son score au drapeau.', indice: 'Deux questions à chaque pas, l\'une après l\'autre. Ajouter un nombre négatif, c\'est enlever.', neuf: 'dire' },
    { id: '3c7', titre: 'Deux boîtes', mode: 'boite', boites: ['a', 'b'], bonnes: 3, texte: 'Que contient la boîte a à la fin du programme ?', indice: 'Fais un tableau avec une colonne par boîte.',
      manche: boite(() => { const x = ri(1, 5), y = ri(2, 6); return { v: 'a', prog: un([[MET('a', 0), MET('b', y), R(ri(3, 5), AJ('a', V('b')))], [MET('a', x), MET('b', 1), R(3, AJ('a', V('b')), AJ('b', 1))], [MET('a', x), MET('b', y), AJ('b', V('a')), MET('a', op('*', 2, V('b')))]]) }; }) },
    { id: '3c8', titre: 'Le plus grand', mode: 'ecrire', boites: ['record'], blocs: ['av', 'jusqu', 'si', 'met', 'aj', 'dire', 'arrivee', '>', 'record', 'sol'], court: 5, terrains: [{ g: ['>....G'], n: [[0, 1, 4], [0, 2, 9], [0, 4, 6]], dit: 9 }, { g: ['>......G'], n: [[0, 1, 12], [0, 2, 7], [0, 4, 31], [0, 6, 18]], dit: 31 }, { g: ['>...G'], n: [[0, 1, 25], [0, 3, 8]], dit: 25 }],
      texte: 'Au drapeau, le robot doit dire le plus grand des nombres rencontrés.', indice: 'La boîte garde le plus grand nombre vu jusqu\'ici. À quel moment faut-il le remplacer ?', neuf: 'compare' },
  ] },
  { titre: 'Calculer avec le nombre', monde: 'neige', niveaux: [
    { id: '3d1', titre: 'Programme de calcul', mode: 'boite', boites: ['x'], bonnes: 3, texte: 'Le robot lit le nombre sous ses pieds, puis calcule. Que contient la boîte à la fin ?', indice: 'Fais les calculs dans l\'ordre du programme, une ligne après l\'autre.', neuf: 'sol',
      manche: boite(() => { const n = ri(2, 9), k = ri(2, 4), a = ri(1, 9); return { v: 'x', terrain: { g: ['v'], n: [[0, 0, n]] }, prog: un([[MET('x', SOL), MET('x', op('*', V('x'), k)), AJ('x', a)], [MET('x', SOL), AJ('x', a), MET('x', op('*', V('x'), k))], [MET('x', SOL), MET('x', op('*', V('x'), V('x'))), AJ('x', -a)]]) }; }) },
    { id: '3d2', titre: 'Quel calcul ?', mode: 'completer', blocs: ['sol'], depart: [R(op('*', null, null), A)], terrains: [{ g: ['>.G'], n: [[0, 0, 1]] }, { g: ['>.....G'], n: [[0, 0, 3]] }, { g: ['>...G'], n: [[0, 0, 2]] }],
      texte: 'Le nombre de cases à parcourir se calcule à partir du nombre écrit au départ.', indice: 'Pour chaque terrain, note le nombre écrit et le nombre de cases à parcourir. Quel lien vois-tu ?' },
    { id: '3d3', titre: 'La formule cachée', mode: 'ecrire', blocs: ['av', 'rep', 'sol', '+', '-', '*'], max: 2, court: 2, terrains: [{ g: ['>..G'], n: [[0, 0, 1]] }, { g: ['>....G'], n: [[0, 0, 2]] }, { g: ['>........G'], n: [[0, 0, 4]] }],
      texte: 'Même principe, avec une autre formule. 2 blocs au plus.', indice: 'Quand le nombre écrit augmente de 1, de combien augmente la distance ? Que manque-t-il encore ?' },
    { id: '3d4', titre: 'Toujours huit', mode: 'ecrire', boites: ['pas'], blocs: ['av', 'ga', 'dr', 'rep', 'met', 'pas', 'sol', '+', '-', '*'], court: 6, terrains: [{ g: ['>..', '##.', '##.', '##.', '##.', '##.', '##G'], n: [[0, 0, 2]] }, { g: ['>.....', '#####.', '#####.', '#####G'], n: [[0, 0, 5]] }, { g: ['>......', '######.', '######G'], n: [[0, 0, 6]] }],
      texte: 'Le nombre écrit donne la première longueur. Le chemin entier mesure toujours 8 cases.', indice: 'Si la première partie mesure 2 cases, combien en reste-t-il ? Et si elle en mesure 5 ?' },
    { id: '3d5', titre: 'La distance s\'emballe', mode: 'ecrire', blocs: ['av', 'rep', 'sol', '+', '-', '*'], max: 2, court: 2, terrains: [{ g: ['>G'], n: [[0, 0, 1]] }, { g: ['>...G'], n: [[0, 0, 2]] }, { g: ['>........G'], n: [[0, 0, 3]] }],
      texte: 'Trouve comment la distance dépend du nombre écrit. 2 blocs au plus.', indice: 'Ajouter toujours le même nombre ne marche pas, multiplier toujours par le même nombre non plus. Avec quoi d\'autre peut-on multiplier ?' },
    { id: '3d6', titre: 'Les aiguillages', mode: 'ecrire', blocs: ['av', 'ga', 'dr', 'jusqu', 'si', 'sinon', 'arrivee', '>', '<', '=', 'sol'], court: 6, terrains: [{ g: ['>..##', '##.##', '##...', '####G'], n: [[0, 2, 8], [2, 2, 3], [2, 4, 6]] }, { g: ['....#', '.##.#', '^##.G'], n: [[0, 0, 7], [0, 3, 9], [2, 3, 1]] }, { g: ['##G', '##.', '>..'], n: [[2, 2, 5]] }],
      texte: 'Plus grand que 5 : tourner à droite. De 1 à 5 : tourner à gauche. Sans nombre : tout droit.', indice: 'Une case sans nombre vaut 0. Commence par la règle du 5, puis occupe-toi des autres cas.', neuf: 'compare' },
  ] },
  { titre: 'Le labyrinthe', monde: 'herbe', niveaux: [
    { id: '3e1', titre: 'Gauche ou droite ?', mode: 'ecrire', blocs: ['av', 'ga', 'dr', 'jusqu', 'sinon', 'devant', 'gauche', 'droite', 'arrivee'], max: 7, court: 6, terrains: GD,
      texte: 'Le chemin tourne parfois à gauche, parfois à droite. 7 blocs au plus.', indice: 'Quand la case devant est vide, il reste une deuxième question à poser.' },
    { id: '3e2', titre: 'La main droite', mode: 'tracer', bonnes: 2, texte: 'Ce programme garde toujours la main droite contre le bord. Touche toutes les cases où le robot va passer.', indice: 'À chaque case, réponds aux questions dans l\'ordre : à droite d\'abord, puis devant.', neuf: 'main',
      manche: () => { for (;;) { const t = labyrinthe(3), s = jouer(MAIN, t), cases = t.g.join('').replace(/#/g, '').length, v = new Set(s.chemin.map(String)).size; if (v < cases - 1 && v > 6) return { terrain: t, prog: MAIN }; } } },
    { id: '3e3', titre: 'Dans quel ordre ?', mode: 'completer', blocs: ['devant', 'gauche', 'droite', 'arrivee'], depart: [U(arr, SIN(null, [D, A], [SIN(null, [A], [G])]))], terrains: IMPASSES,
      texte: 'Il y a maintenant des impasses. Complète les deux questions.', indice: 'La main droite touche le bord : quel côté faut-il regarder en premier ?' },
    { id: '3e4', titre: 'Labyrinthes surprises', mode: 'ecrire', blocs: ['av', 'ga', 'dr', 'jusqu', 'sinon', 'devant', 'gauche', 'droite', 'arrivee'], max: 10, court: 7, hasard: { taille: 4, nombre: 3 },
      texte: 'Trois labyrinthes tirés au sort. À toi d\'écrire le programme qui sort de n\'importe lequel.', indice: 'La règle de la main droite tient en trois cas : c\'est libre à droite, c\'est libre devant, ou bien rien de tout cela.' },
    { id: '3e5', titre: 'Le grand labyrinthe', mode: 'ecrire', blocs: ['av', 'ga', 'dr', 'rep', 'jusqu', 'si', 'sinon', 'devant', 'gauche', 'droite', 'arrivee'], court: 7, hasard: { taille: 6, nombre: 2 },
      texte: 'Deux très grands labyrinthes. Un bon programme n\'a pas peur de la taille !', indice: 'Ton programme précédent utilise-t-il quelque chose de propre aux petits labyrinthes ?' },
  ] },
];
export const NIVEAUX = { '4e': N4, '3e': N3 };
