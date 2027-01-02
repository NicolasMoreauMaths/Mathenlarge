/* niveaux.js — Suivez la flèche ! : les 30 niveaux, 5 mondes de 6.
   Le plan se dessine avec des lettres :
     .  sol      (espace) eau      A arbre   R rocher   * étoile
     ^ > v <     tuyau, dans ce sens ; ses animaux sont dans « files », dans l'ordre de lecture
     M maison pour tous    P poussin   C cochon   E éléphant   K chenille   Q perroquet   T tigre
     b bouton    1 à 9  barrière qui s'ouvre après ce nombre d'appuis
     u r d l     flèche fixe (haut, droite, bas, gauche)      s trampoline fixe
   mode   poser    : poser les panneaux, puis lâcher les animaux
          reparer  : les panneaux sont là, un seul est à changer
          deviner  : toucher la maison d'arrivée, trois bonnes réponses de suite
          direct   : les animaux marchent déjà, on pose pendant ce temps
   court  nombre de panneaux du plus court chemin, étoile du terrain comprise (vérifié par tests/verifier.mjs)
   « x » dans une file : l'animal choisi par l'élève. */
import { lire, jouer, neuf, battre, bilan, cle } from './moteur.js';

const MAISONS = { M: null, P: 'chick', C: 'pig', E: 'elephant', K: 'caterpillar', Q: 'parrot', T: 'tiger' }, SENS = { '^': 0, '>': 1, v: 2, '<': 3 }, FIXE = { u: 0, r: 1, d: 2, l: 3 };
export function plan(o) {
  const n = { tuyaux: [], maisons: [], etoiles: [], boutons: [], barrieres: [], fixes: { ...(o.fixes || {}) }, ...o }; n.fixes = { ...(o.fixes || {}) };
  n.g = o.plan.map((l, r) => [...l].map((k, c) => {
    if (k in SENS) n.tuyaux.push({ r, c, d: SENS[k], ...(Array.isArray(o.files[n.tuyaux.length]) ? { file: o.files[n.tuyaux.length] } : o.files[n.tuyaux.length]) });
    else if (k in MAISONS) n.maisons.push({ r, c, e: MAISONS[k], n: o.lits && o.lits[n.maisons.length] });
    else if (k === '*') n.etoiles.push({ r, c }); else if (k === 'b') n.boutons.push({ r, c });
    else if (/[1-9]/.test(k)) n.barrieres.push({ r, c, n: +k });
    else if (k in FIXE) n.fixes[cle(r, c)] = { t: 'fleche', d: FIXE[k] }; else if (k === 's') n.fixes[cle(r, c)] = { t: 'saut' };
    else return k;
    return '.';
  }).join(''));
  return n;
}
const F = d => ({ t: 'fleche', d }), B = d => ({ t: 'bascule', d }), J = (e, d) => ({ t: 'couleur', e, d });
const fl = n => ({ t: 'fleche', n }), sa = n => ({ t: 'saut', n }), ba = n => ({ t: 'bascule', n }), co = (e, n = 1) => ({ t: 'couleur', e, n });
const fois = (n, e) => Array(n).fill(e), ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1)), un = t => t[ri(0, t.length - 1)];

/* Devinettes : un terrain au hasard où l'animal suivi lit assez de panneaux avant de rentrer. */
function devinette({ w = 5, h = 5, flèches = 6, sauts = 0, couleurs = 0, bascules = 0, file, lus = 3, suivi = 0, especes, chocs = true }) {
  for (;;) {
    const g = Array.from({ length: h }, () => Array(w).fill('.')), cases = []; for (let r = 0; r < h; r++) for (let c = 0; c < w; c++) cases.push([r, c]);
    const tire = f => { for (let i = 0; i < 60; i++) { const k = un(cases); if (g[k[0]][k[1]] === '.' && (!f || f(k))) return k; } return null; };
    const t = tire(([r, c]) => r === h - 1 || c === 0); g[t[0]][t[1]] = t[0] === h - 1 ? '^' : '>'; const sortie = t[0] === h - 1 ? [t[0] - 1, t[1]] : [t[0], t[1] + 1];
    for (let i = 0; i < 4; i++) { const k = tire(([r, c]) => (r === 0 || c === w - 1 || r === h - 1 || c === 0) && Math.abs(r - t[0]) + Math.abs(c - t[1]) > 1 && ![-1, 1].some(q => (g[r + q] || [])[c] === 'M')); if (k) g[k[0]][k[1]] = 'M'; }
    for (let i = 0; i < 2; i++) { const k = tire(); g[k[0]][k[1]] = un(['A', 'R']); }
    if (g[sortie[0]][sortie[1]] !== '.') continue; // on doit voir sortir les animaux
    const visible = ([r, c]) => !'MA^>'.includes((g[r + 1] || [])[c] || '-'); // aucun panneau caché derrière une maison, un arbre ou l'étiquette du tuyau
    const fixes = {}, met = (n, f) => { for (let i = 0; i < n; i++) { const k = tire(visible); if (k) { g[k[0]][k[1]] = ','; fixes[cle(...k)] = f(); } } };
    met(flèches, () => F(ri(0, 3))); met(sauts, () => ({ t: 'saut' })); met(couleurs, () => J(un(especes), ri(0, 3))); met(bascules, () => B(ri(0, 3)));
    const n = plan({ plan: g.map(l => l.join('').replace(/,/g, '.')), files: [file], fixes }), m = lire(n), genres = {};
    let compte = 0; const s = jouer(n, {}, m).s, b = s.betes[suivi]; if (!s.betes.every(x => x.etat === 'rentre')) continue;
    // on recompte les panneaux lus par l'animal suivi
    const vu = suivre(n, m, suivi); compte = vu.lus; if (!chocs && vu.chocs) continue; if (compte < lus || vu.pas > 15 || vu.pas < 6) continue;
    if (sauts && !vu.genres.saut) continue; if (bascules && !vu.genres.bascule) continue;
    if (couleurs) { if (!(vu.genres.ignore && vu.genres.couleur)) continue; if (new Set(s.betes.map(x => x.r + ',' + x.c)).size < 2) continue; }
    if (bascules && s.betes.every(x => x.r === b.r && x.c === b.c)) continue;
    return { ...n, suivi, reponse: cle(b.r, b.c) };
  }
}
function suivre(n, m, i) {
  const s = neuf(m), v = { lus: 0, pas: 0, chocs: 0, genres: {} }; let fin = null;
  while (!fin) {
    const b = s.betes[i], p = b.etat === 'eau' || b.etat === 'rentre' || b.lu ? null : s.panneaux[cle(b.r, b.c)];
    if (p && s.t + 1 > b.sort) { v.lus++; v.genres[p.t === 'couleur' && p.e !== b.e ? 'ignore' : p.t] = true; }
    if (b.etat === 'marche') v.pas++; if (battre(m, s).some(f => f.k === 'cogne' && f.b === b)) v.chocs++; fin = bilan(n, m, s);
  }
  return v;
}

const P = 'chick', C = 'pig', E = 'elephant', K = 'caterpillar', Q = 'parrot', T = 'tiger';
export const MONDES = [
  { nom: 'La ferme', sol: 'herbe', niveaux: [
    { id: 'a1', titre: 'Premiers pas', mode: 'poser', stock: [fl(1)], court: 1, plan: ['>..A', ' A. ', '  M '], files: [['x']], texte: 'Montre-lui le chemin de la maison. Une flèche posée se tourne quand tu la touches.', main: [0, 2, 2] },
    { id: 'a2', titre: 'À la queue leu leu', mode: 'poser', stock: [fl(3)], court: 3, plan: ['..*..', '.AAA.', '.A...', '^A.M.'], files: [fois(5, 'x')], texte: 'Fais rentrer toute la bande. Pour enlever une flèche, touche-la, puis touche la corbeille.', aide: 'Avance flèche par flèche : pose la première, lâche-les, et regarde où ils tombent.', neuf: 'file' },
    { id: 'a3', titre: 'Mais où vont-ils ?', mode: 'deviner', texte: 'Suis les flèches avec ton doigt. Touche la maison où il va rentrer.', neuf: 'deviner', manche: () => devinette({ file: ['x'], lus: 3, chocs: false }) },
    { id: 'a4', titre: 'Une flèche pour deux', mode: 'poser', stock: [fl(2)], court: 2, plan: ['  ...M', ' ... .', 'A.. A.', '..*. .', '>...<A'], files: [fois(3, 'x'), fois(3, 'x')], texte: 'Deux bandes sortent en même temps, et tu n\'as que deux flèches. Ramène tout le monde.', aide: 'Lâche-les sans rien poser. Y a-t-il une case où les deux bandes passent ?' },
    { id: 'a5', titre: 'La flèche à l\'envers', mode: 'reparer', plan: ['.MA..<', '. A . ', '. ...A', '. ....', '.....A'], files: [fois(4, 'x')], depart: { '0,4': F(1), '4,4': F(1), '4,0': F(0), '0,0': F(1) }, texte: 'Un farceur a tourné une flèche. Trouve laquelle, et remets-la dans le bon sens.', aide: 'Lâche-les et suis le premier. À quelle flèche quitte-t-il le chemin ?', neuf: 'reparer' },
    { id: 'a6', titre: 'La maison a la bougeotte', mode: 'direct', plan: ['......', '......', '>.....', '......', '......', '......'], files: [[]], direct: { espece: ['x'], but: 10, vies: 3, ecart: 5, rythme: .68, max: 3, maison: [[0, 4], [5, 3], [1, 1], [4, 5], [0, 2]], tous: 4 }, texte: 'Ils marchent déjà ! Pose tes flèches devant eux, et suis la maison quand elle déménage.', neuf: 'direct' },
  ] },
  { nom: 'La rivière', sol: 'riviere', niveaux: [
    { id: 'b1', titre: 'Boing !', mode: 'poser', stock: [sa(2)], court: 2, plan: ['>.. .R.M'], files: [fois(3, 'x')], texte: 'Il y a un trou, puis un rocher. Aucune flèche ne peut les aider.', aide: 'Un trampoline fait passer par-dessus une seule case. D\'où faut-il décoller ?', neuf: 'saut' },
    { id: 'b4', titre: 'Saute qui peut', mode: 'deviner', texte: 'Attention aux trampolines. Touche la maison où il va rentrer.', manche: () => devinette({ file: ['x'], flèches: 5, sauts: 3, lus: 3, chocs: false }) },
    { id: 'b3', titre: 'Boum, demi-tour !', mode: 'poser', stock: [fl(2)], court: 2, plan: ['.. .. ', '...M..', ' ...A ', 'A*.s.<', '  A. .'], files: [fois(3, 'x')], texte: 'Ce trampoline est vissé au sol. Trouve où poser tes deux flèches.', aide: 'Lâche-les sans rien poser. Sur quelles cases marchent-ils vraiment, à l\'aller puis au retour ?', neuf: 'cogne' },
    { id: 'b2', titre: 'La baignade', mode: 'poser', stock: [fl(3)], court: 3, plan: ['.  .v ', '. A.. ', '. >...', '....A.', '.M.*..'], files: [fois(3, E), fois(3, P)], baignade: [E], texte: 'Emmène les éléphants à l\'eau, et les poussins à la maison.', aide: 'Une flèche suffit pour les éléphants. Garde les deux autres pour les poussins.', neuf: 'baignade' },
    { id: 'b5', titre: 'Le poussin d\'abord', mode: 'poser', stock: [fl(3)], court: 3, plan: ['.v...A', 'A. .. ', '..    ', 'A.v...', '...*.M', ' .....'], files: [[P], [C]], ordre: [P, C], texte: 'Le poussin doit rentrer avant le cochon. Mais le cochon part bien plus près de la maison !', aide: 'Un chemin plus long fait arriver plus tard. Compte les cases de chacun.' },
    { id: 'b6', titre: 'D\'île en île', mode: 'poser', stock: [fl(2), sa(3)], court: 5, plan: ['. . .<.', ' ..A...', '  .. M.', '  .    ', '  *  ..', '  AA  .'], files: [fois(5, 'x')], texte: 'Le grand voyage : des sauts, des virages, et de l\'eau partout.', aide: 'Avance île par île : règle le premier saut, lâche-les, puis occupe-toi du suivant.' },
  ] },
  { nom: 'La plage', sol: 'sable', niveaux: [
    { id: 'c1', titre: 'Le tri à la main', mode: 'direct', plan: ['    C', '    .', '>....', '    .', '    P'], files: [[]], direct: { espece: [P, C], but: 14, vies: 3, ecart: 4, accelere: true, aiguille: { k: '2,4', sens: [0, 2] } }, texte: 'Les cochons en haut, les poussins en bas. Touche la flèche pour la retourner.', neuf: 'tri' },
    { id: 'c2', titre: 'Chacun sa flèche', mode: 'poser', stock: [co(P), co(C)], court: 2, plan: ['.P. A ', '..C...', '.... .', 'A.*  A', '....<.'], files: [[P, C, C, P, C, P]], texte: 'Cette fois, tu ne seras pas là pour trier. Prépare tout avant le départ.', aide: 'Occupe-toi d\'une seule famille à la fois. D\'où peut-on monter tout droit jusqu\'à sa maison ?', neuf: 'couleur' },
    { id: 'c3', titre: 'Qui va où ?', mode: 'deviner', texte: 'Chaque flèche de couleur ne parle qu\'à un animal. Où va rentrer celui qui est montré ?', manche: () => { const s = ri(0, 1); return devinette({ w: 6, h: 5, file: [P, C], flèches: 3, couleurs: 6, especes: [P, C], suivi: s, lus: 4 }); } },
    { id: 'c4', titre: 'Trois familles', mode: 'poser', stock: [co(P), co(C), co(E)], court: 3, plan: [' ..C.A', ' ...A ', '>....A', ' A..* ', ' .P.E '], files: [[P, E, C, C, P, E]], texte: 'Trois familles mélangées, trois maisons. Chacun chez soi !', aide: 'Occupe-toi d\'une seule famille à la fois. Les autres flèches ne la concernent pas.' },
    { id: 'c5', titre: 'Un tigre dans la file', mode: 'poser', stock: [co(T), fl(2)], court: 3, plan: ['>..*..', ' ... .', 'A.T A.', '. M...', '.. A..'], files: [['x', 'x', T, 'x', 'x']], interdit: { e: T }, texte: 'Le tigre dans sa tanière, les autres à la maison.', aide: 'Les flèches ordinaires parlent aussi au tigre. Où peux-tu le faire sortir de la file avant elles ?', neuf: 'tigre' },
    { id: 'c6', titre: 'Embrouille à la plage', mode: 'reparer', plan: ['...P .', ' .A.A.', '..< ..', '...C..', '  A.. '], files: [[P, C, P, C]], depart: { '2,1': J(P, 0), '0,1': J(P, 1), '2,0': J(C, 2), '3,0': J(C, 2) }, texte: 'Une famille se perd en route. Trouve la flèche qui la trompe.', aide: 'Suis une seule famille, du tuyau jusqu\'à sa maison. Puis l\'autre.' },
  ] },
  { nom: 'La montagne', sol: 'neige', niveaux: [
    { id: 'd1', titre: 'Deux petites cabanes', mode: 'poser', stock: [ba(1)], court: 1, plan: ['M . A ', '*.A ..', '.....<', '....  ', 'M .. A'], files: [fois(4, 'x')], lits: [2, 2], texte: 'Ils sont quatre, et il n\'y a que deux lits par cabane. Partage la bande.', aide: 'Cherche une case d\'où l\'on peut partir vers les deux cabanes.', neuf: 'bascule' },
    { id: 'd2', titre: 'Le dernier de la file', mode: 'deviner', texte: 'Ils sont trois, et les flèches bleues se retournent à chaque passage. Où va rentrer le dernier ?', manche: () => devinette({ w: 6, h: 5, file: ['x', 'x', 'x'], flèches: 4, bascules: 2, suivi: 2, lus: 2 }) },
    { id: 'd3', titre: 'Un lit chacun', mode: 'poser', stock: [ba(3)], court: 3, plan: [' ......', '.M...M.', '.A ... ', '. >. ..', '...*...', 'AM..M .'], files: [{ file: fois(4, 'x'), ecart: 2 }], lits: [1, 1, 1, 1], texte: 'Quatre animaux, quatre cabanes d\'un seul lit.', aide: 'Pour faire quatre chemins, on coupe la file en deux, puis chaque moitié encore en deux.' },
    { id: 'd4', titre: 'Le détour', mode: 'poser', stock: [ba(1), sa(1), fl(1)], court: 3, plan: ['M ....', '.A.A .', '.....<', '.A. ..', '     .', '.*..M.'], files: [fois(4, 'x')], lits: [2, 2], texte: 'Une cabane tout près, l\'autre de l\'autre côté de l\'eau. Deux lits dans chacune.', aide: 'Coupe d\'abord la bande en deux. Ensuite, occupe-toi de chaque moitié.' },
    { id: 'd5', titre: 'Le farceur à la neige', mode: 'reparer', plan: ['.A..A.', 'A . >.', '......', ' . ..A', 'M....M', '  . . '], files: [fois(4, 'x')], lits: [2, 2], depart: { '1,5': F(2), '2,5': F(3), '2,1': F(1), '4,1': B(1) }, texte: 'Il est revenu ! Un seul panneau est mal tourné. Deux lits par cabane.', aide: 'Suis seulement le premier animal. À quel panneau se trompe-t-il ?' },
    { id: 'd6', titre: 'Double bougeotte', mode: 'direct', plan: ['.......', 'v......', '.......', '.......', '......^', '.......'], files: [[], []], direct: { espece: ['x'], but: 12, vies: 3, ecart: 5, rythme: .62, max: 4, maison: [[3, 3], [1, 4], [5, 2], [2, 5], [0, 2], [4, 3]], tous: 3 }, texte: 'Deux tuyaux, une maison qui déménage, quatre flèches. Accroche-toi !' },
  ] },
  { nom: 'La nuit', sol: 'nuit', niveaux: [
    { id: 'e1', titre: 'Trois petits tours', mode: 'poser', stock: [fl(2)], court: 2, plan: ['.*.A .', '. . ..', '..b..A', '..3.. ', '^ MA. '], files: [['x']], texte: 'Il est tout seul, et la barrière demande trois appuis. Fais-le repasser sur le bouton.', aide: 'Il doit aller et venir sur la ligne du bouton. Qu\'est-ce qui peut le renvoyer ?', neuf: 'bouton' },
    { id: 'e2', titre: 'Tous au bouton', mode: 'poser', stock: [fl(3)], court: 3, plan: ['A.*...', '.b .^.', ' .  . ', '.7. A.', '....MA'], files: [fois(5, 'x')], texte: 'Sept appuis, et cinq animaux pour les faire. La barrière bloque le seul passage.', aide: 'Un même animal peut appuyer plusieurs fois, s\'il va et vient devant la barrière.' },
    { id: 'e3', titre: 'Un tour, puis la sortie', mode: 'poser', stock: [ba(1), fl(2)], court: 3, plan: ['  . .A', '.2.*.M', '.<... ', 'b ..A ', '...A..', '. .. .'], files: [['x']], texte: 'D\'abord le bouton, ensuite la maison. Une flèche qui bascule peut dire deux choses différentes.', aide: 'Au premier passage, la flèche bleue l\'envoie d\'un côté. Où doit-il revenir pour qu\'elle l\'envoie de l\'autre ?' },
    { id: 'e4', titre: 'Panne de nuit', mode: 'reparer', plan: ['.. . .', '.b.5MA', '.. A. ', '. ..A.', '...^..', ' .....'], files: [fois(2, 'x')], depart: { '3,3': F(1), '3,2': { t: 'saut' }, '3,0': F(0), '1,0': F(2) }, texte: 'Le farceur adore la nuit. Un seul panneau à tourner, et la barrière s\'ouvrira.', aide: 'Il faut cinq appuis, et ils ne sont que deux. Par où doivent-ils repasser ?' },
    { id: 'e5', titre: 'Le tigre et les poussins', mode: 'poser', stock: [fl(3)], court: 3, plan: ['v ..A.A', '. A. ..', '2 .M  .', 'T >..b.', '.  .*..'], files: [[T], fois(4, P)], interdit: { e: T }, texte: 'La maison des poussins est tout près. Mais qui ouvrira la barrière au tigre ?', aide: 'Le tigre ne peut pas appuyer lui-même. Par où les poussins doivent-ils passer avant de rentrer ?' },
    { id: 'e6', titre: 'La grande parade', mode: 'poser', stock: [fl(3), sa(1)], court: 4, plan: ['.  .. .', ' .b.<..', ' *. ...', '.9 .MA ', '... .  ', '.A. .. ', 'A... A '], files: [['chick', 'pig', 'cow', 'dog', 'cat', 'bunny', 'monkey', 'elephant', 'giraffe', 'parrot', 'hog', 'caterpillar', 'fish', 'lion', 'tiger']], texte: 'Ils sont tous venus. Quinze animaux, neuf appuis, une seule maison !', aide: 'Amène-les d\'abord devant la barrière : elle s\'ouvrira au neuvième appui. Il restera de l\'eau à franchir.' },
  ] },
];
export { F, B, J, P, C, E, K, Q, T, fois };
