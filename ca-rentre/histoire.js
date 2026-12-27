// Le tournoi de la Cage : quatre adversaires, une histoire. [qui, humeur, texte] ou { choix: [[réponse, suite], …] }
export const NOMP = { nadia: 'Nadia', malik: 'Malik', lya: 'Lya', noor: 'Noor', sacha: 'Sacha' };
const N = 'nadia', M = 'malik', Y = 'lya', O = 'noor', S = 'sacha';
export const MATCHS = [
  { qui: M, titre: 'La tour', sous: 'Cinq paniers empilés', modes: [0], cible: 600, duree: 75 },
  { qui: Y, titre: 'Ça bouge', sous: 'Des paniers en mouvement', modes: [1], cible: 800, duree: 75 },
  { qui: O, titre: 'La ligne', sous: 'Des paniers sur la droite graduée', modes: [2], cible: 800, duree: 75 },
  { qui: S, titre: 'La finale', sous: 'Tout à la suite', modes: [0, 1, 2], cible: 1400, duree: 105 }
];
export const AVANT = [
  [
    [N, 'joie', 'Te voilà ! Bienvenue à la Cage, le plus vieux terrain du quartier.'],
    [N, 'neutre', 'Depuis trois ans, c’est Sacha et son équipe qui font la loi ici. Pour jouer sur ce terrain, il faut d’abord les battre.'],
    { choix: [
      ['Et personne n’a réussi ?', [[N, 'vexe', 'Personne. Ils tirent bien, mais surtout, ils tirent juste. Regarde leurs ballons.']]],
      ['Donne-moi un ballon.', [[N, 'surpris', 'Doucement ! Regarde-le d’abord. Il n’est pas comme les autres.']]] ] },
    [N, 'neutre', 'Chaque ballon porte un nombre. Chaque panier est un ensemble de nombres. Si le nombre n’y est pas, le panier recrache le ballon.'],
    [M, 'vexe', 'C’est qui, ça ? Moi, c’est Malik. La tour, c’est chez moi : cinq paniers empilés, et tout le monde s’y perd.'],
    [N, 'joie', 'Bats Malik, et tu seras dans le tournoi.']
  ], [
    [Y, 'vexe', 'Malik a perdu ? Normal, ses paniers ne bougent même pas.'],
    [Y, 'joie', 'Moi, c’est Lya. Avec moi, tout bouge, et tu n’as que trois paniers à la fois !'],
    [M, 'neutre', 'Parfois, l’ensemble que tu cherches ne sera pas là. Prends alors le plus petit de ceux qui contiennent ton nombre.'],
    { choix: [
      ['Il faut viser devant le panier ?', [[N, 'neutre', 'Non. Vise le panier lui-même, ton tir le suivra. Garde ta tête pour le nombre.']]],
      ['J’adore quand ça bouge.', [[Y, 'surpris', 'Ah oui ? On va voir combien de temps.']]] ] }
  ], [
    [O, 'neutre', 'Je m’appelle Noor. Moi, je ne cours pas et je ne crie pas. Je trace une ligne.'],
    [O, 'neutre', 'Mes paniers sont des intervalles. Chacun commence à un nombre et finit à un autre. Tout se joue au bord.'],
    { choix: [
      ['Au bord ? Pourquoi ?', [[O, 'joie', 'Parce que le bord, qu’on appelle la borne, est parfois dedans et parfois dehors. C’est le crochet qui le dit.'], [N, 'neutre', 'Crochet tourné vers l’intérieur : la borne est dedans. Tourné vers l’extérieur : elle est dehors.']]],
      ['Les crochets, je connais.', [[O, 'vexe', 'Tout le monde dit ça. Regarde quand même dans quel sens ils sont tournés.']]] ] },
    [Y, 'joie', 'Vas-y, montre-lui !']
  ], [
    [S, 'neutre', 'Alors c’est toi. Malik, Lya, Noor… tu m’as pris toute mon équipe.'],
    { choix: [
      ['Pourquoi tu gardes la Cage pour toi ?', [[S, 'surpris', 'Pour moi ? Personne ne m’avait posé la question.']]],
      ['On joue ?', [[S, 'joie', 'Minute. Tu as le droit de savoir pour quoi tu joues.']]] ] },
    [S, 'neutre', 'Il y a trois ans, la mairie voulait en faire un parking. Un terrain vide, ça disparaît vite.'],
    [S, 'neutre', 'Alors j’ai lancé ce défi. Tant que des gens viennent essayer de me battre, le terrain vit.'],
    [N, 'vexe', 'Et tu ne m’as rien dit ? En trois ans ?'],
    [S, 'joie', 'Tu aurais aidé tout le monde à gagner, Nadia. Mais ce soir, je joue pour de vrai : la tour, les paniers mobiles, puis la ligne.']
  ]
];
export const GAGNE = [
  [
    [M, 'surpris', 'Attends. Tu lis le nombre avant de regarder les paniers ? Moi, je faisais l’inverse…'],
    [M, 'joie', 'Respect. Je passe dans ton équipe !'],
    [N, 'joie', 'Et d’un ! Mais la prochaine est bien plus rapide.']
  ], [
    [Y, 'surpris', 'Tu ne suivais même pas les paniers des yeux. Comment tu fais ?'],
    { choix: [
      ['Je lis d’abord le nombre.', [[Y, 'joie', 'Tout simplement ? J’aurais dû y penser.']]],
      ['Un peu de chance.', [[Y, 'vexe', 'De la chance ? Mon œil.']]] ] },
    [Y, 'joie', 'Je viens avec vous. Mais je m’occupe de la radio !']
  ], [
    [O, 'joie', 'Tu as regardé les crochets. Presque personne ne le fait.'],
    [O, 'neutre', 'Avant la finale, il faut que tu saches une chose. Sacha n’a jamais voulu garder ce terrain pour lui seul.'],
    [N, 'surpris', 'Comment ça ?'],
    [O, 'neutre', 'Demande-lui.']
  ], [
    [S, 'surpris', 'Trois ans que j’attends ça.'],
    [S, 'joie', 'La Cage est à toi. Qu’est-ce que tu en fais ?'],
    { choix: [
      ['Je l’ouvre à tout le monde.', [[S, 'joie', 'C’est exactement ce que j’espérais entendre.']]],
      ['On la garde vivante, tous ensemble.', [[S, 'joie', 'Tous ensemble ? Alors je reste.']]] ] },
    [N, 'joie', 'Regardez derrière le grillage : il y a du monde partout ! Plus personne n’osera parler de parking.'],
    [M, 'joie', 'Lya, monte le son !']
  ]
];
export const PERDU = [
  [[M, 'joie', 'Je t’avais prévenu : tout le monde s’y perd.'], [N, 'neutre', 'Rien de grave. Regarde les nombres que tu as ratés, puis demande la revanche.']],
  [[Y, 'joie', 'Trop rapide pour toi ?'], [N, 'neutre', 'Prends le temps de lire le nombre. Une seconde pour lire, une seconde pour tirer.']],
  [[O, 'neutre', 'Tu y étais presque. Tout s’est joué au bord.'], [N, 'neutre', 'Regarde le sens des crochets, et retente.']],
  [[S, 'neutre', 'Pas encore. Mais tu es la personne qui s’en est approchée le plus.'], [N, 'neutre', 'Tu connais les trois épreuves. Respire, et on y retourne.']]
];
export const FIN = 'Ce soir-là, la Cage est restée ouverte jusqu’à minuit. Et le lendemain aussi.';

// Succès : [clé, badge, nom, ce qu'il faut faire]
export const SUCCES = [
  ['premier', '1', 'Premier panier', 'Réussir un panier'],
  ['pile', '◎', 'Pile !', 'Relâcher le ballon dans le vert'],
  ['pile25', '◎25', 'Main sûre', 'Relâcher 25 fois dans le vert'],
  ['serie5', '×5', 'En feu', 'Réussir 5 paniers de suite du premier coup'],
  ['serie10', '×10', 'Inarrêtable', 'Réussir 10 paniers de suite du premier coup'],
  ['dunk', '↓', 'Dunk !', 'Smasher : tirer dans le vert quand le ballon est en feu'],
  ['propre', '0', 'Sans une rature', 'Finir un match avec au moins 8 paniers et aucune erreur'],
  ['masque', '√16', 'Démasqué', 'Retrouver 5 entiers cachés dans une racine ou une fraction'],
  ['pi', 'π', 'Ami de π', 'Mettre π dans le bon panier'],
  ['borne', '[ [', 'Au bord', 'Réussir 5 ballons posés pile sur une borne'],
  ['malik', 'ℕ', 'La tour est tombée', 'Battre Malik'],
  ['lya', '↔', 'Plus rapide que Lya', 'Battre Lya'],
  ['noor', '] [', 'La ligne est franchie', 'Battre Noor'],
  ['sacha', 'ℝ', 'La Cage est à toi', 'Battre Sacha en finale'],
  ['revanche', '2', 'La revanche', 'Gagner un match après l’avoir perdu'],
  ['etoiles', '★12', 'Légende du quartier', 'Gagner les 12 étoiles du tournoi'],
  ['dj', '♪', 'DJ de la Cage', 'Écouter les six morceaux de la radio'],
  ['cent', '100', 'Centenaire', 'Réussir 100 paniers']
];
// Vestiaire : [clé, nom, couleurs, succès demandé]
export const MAILLOTS = [
  ['rouge', 'Rouge', '#e8432e', '#22162e'], ['bleu', 'Bleu', '#2f6bff', '#0f1b45'], ['vert', 'Vert', '#22b573', '#0c3526'], ['blanc', 'Blanc', '#f4f0ff', '#d61567'],
  ['jaune', 'Jaune', '#ffb21f', '#4a2508', 'malik'], ['rose', 'Rose', '#ff4d8d', '#3c0f3a', 'lya'], ['turquoise', 'Turquoise', '#2bb8c9', '#0d2b3e', 'noor'], ['nuit', 'Nuit', '#2a2438', '#a884ff', 'sacha']
];
export const BALLONS = [['orange', 'Classique', '#e8742c', '#2a1410'], ['neon', 'Néon', '#e6297f', '#2b0a2a', 'serie5'], ['ciel', 'Glacier', '#1d9fc4', '#062b3d', 'pile'], ['or', 'Or', '#d9a31c', '#4a3000', 'etoiles']];
export const PISTES = [['Funked Up', 1], ['Midnight Cruiser', 2], ['Wednesday Night', 3], ['Freeway Fumes', 4], ['Funky Jam', 5], ['La Cage', 0]];
