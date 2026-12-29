/* fiches.js — Guide le robot : la petite fiche montrée quand un niveau apporte une nouveauté. */
import { A, G, D, S, R, U, SI, SIN, MET, AJ, DIRE, V, SOL, op, c } from './niveaux.js';

export const FICHES = {
  depart: { titre: 'Programmer le robot', prog: [A, D], lignes: ['Glisse les blocs sous « quand drapeau est cliqué », ou touche-les : ils s\'ajoutent au programme.', 'La gauche et la droite sont celles du robot. Le programme doit finir pile sur le drapeau.'] },
  depart3: { titre: 'Programmer le robot', prog: [U(c('arrivee'), A)], lignes: ['Glisse les blocs dans le programme, ou touche-les. Une condition se range dans la case à six côtés.', 'Le programme doit finir pile sur le drapeau. S\'il y a plusieurs terrains, il doit réussir sur tous.'] },
  corriger: { titre: 'Réparer un programme', lignes: ['Le nombre de gestes est compté : déplacer, ajouter, enlever un bloc ou changer un nombre.', 'Lance d\'abord le programme tel quel, en pas à pas, pour trouver l\'erreur. Annuler rend un geste.'] },
  terrains: { titre: 'Un programme, plusieurs terrains', lignes: ['Les numéros en haut du plateau montrent les autres terrains : touche-les pour les regarder.', 'Le même programme est essayé sur chacun, à la suite.'] },
  jusqu: { titre: 'Un nouveau bloc', prog: [U(null, A)], lignes: ['Aucun nombre ne convient à tous les couloirs. Voici une boucle qui n\'a pas besoin de nombre.', 'Avant chaque tour, le robot vérifie la condition. Dès qu\'elle est vraie, la boucle s\'arrête.'] },
  neige: { titre: 'Sur la neige ?', prog: [U(c('neige'), A)], lignes: ['Le robot regarde la case où il se trouve : est-elle blanche ?', 'Ici, il avance jusqu\'à la première case enneigée, puis passe à la suite.'] },
  saut: { titre: 'Sauter la caisse', prog: [S], lignes: ['Le robot saute par-dessus la caisse placée juste devant lui et retombe sur la case d\'après.', 'Sans caisse devant lui, il ne saute pas : le programme s\'arrête.'] },
  si: { titre: 'Si… alors', prog: [SI(c('neige'), G)], lignes: ['Si la réponse est oui, le robot fait ce qu\'il y a dans le bloc.', 'Si la réponse est non, il passe directement à la suite.'] },
  sinon: { titre: 'Si… alors… sinon', prog: [SIN(c('caisse'), [S], [A])], lignes: ['Oui : le robot fait la première partie. Non : il fait la deuxième.', 'Il fait toujours l\'une des deux, jamais les deux.'] },
  boite: { titre: 'La boîte', prog: [MET('pas', 3), AJ('pas', 2)], lignes: ['Une boîte garde un nombre en mémoire. En maths et dans Scratch, on dit « une variable ».', '« mettre » remplace le nombre. « ajouter » l\'augmente. Ici, la boîte contient 3, puis 5.'] },
  sol: { titre: 'Le nombre au sol', prog: [MET('pas', SOL)], lignes: ['« nombre au sol » donne le nombre écrit sous les pieds du robot, et 0 s\'il n\'y a rien. Le compteur bleu, en haut du plateau, l\'affiche.', 'Il change quand le robot bouge. Pour s\'en souvenir, il faut le ranger dans une boîte.'] },
  dire: { titre: 'Faire parler le robot', prog: [DIRE(V('pièces'))], lignes: ['Le bloc « dire » annonce le nombre que tu y ranges.', '« pièce ramassée ? » est vrai quand le robot vient de prendre une pièce en arrivant sur la case.'] },
  imbrique: { titre: 'Une boucle dans une boucle', prog: [R(3, R(2, A), D)], lignes: ['À chaque tour de la grande boucle, le robot refait toute la petite.', 'Ici : avancer 2 fois puis tourner, et tout cela 3 fois.'] },
  compare: { titre: 'Comparer deux nombres', prog: [SI(op('>', SOL, 10), D)], lignes: ['Un bloc vert à six côtés compare deux nombres. Il se range à la place d\'une condition.', 'Ici, le robot tourne seulement si le nombre au sol dépasse 10.'] },
  main: { titre: 'La règle de la main droite', lignes: ['Dans un labyrinthe, on garde la main droite contre le bord et on ne la lâche jamais.', 'On finit toujours par passer par la sortie, au prix de quelques détours.'] },
};
