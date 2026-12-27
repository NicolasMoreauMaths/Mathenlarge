// Le tournoi de la Cage : quatre adversaires, une histoire. [qui, humeur, texte] ou { choix: [[réponse, suite], …] }
export const NOMP = { nadia: 'Nadia', malik: 'Malik', lya: 'Lya', noor: 'Noor', sacha: 'Sacha' };
const N = 'nadia', M = 'malik', Y = 'lya', O = 'noor', S = 'sacha';
// tours : nombre de ballons d'un match sans chrono ; phases : [épreuve, ballons] de la finale
export const MATCHS = [
  { qui: M, titre: 'La tour', sous: 'Prends-lui ses cinq paniers', modes: [6], cible: 0, tours: 7, soir: 'couchant', succes: 'malik' },
  { qui: M, titre: 'Le bluff', sous: 'Il annonce ses tirs. Dit-il la vérité ?', modes: [6], cible: 0, tours: 8, bluff: 1, soir: 'soir', succes: 'mur' },
  { qui: Y, titre: 'Ça bouge', sous: 'Trois ballons, trois paniers en mouvement', modes: [1], cible: 1500, duree: 75, soir: 'neon', succes: 'lya' },
  { qui: O, titre: 'La ligne', sous: 'Un ballon peut prendre trois paniers', modes: [7], cible: 0, tours: 8, soir: 'froid', succes: 'noor' },
  { qui: O, titre: 'La craie', sous: 'Trace le panier toi-même', modes: [4], cible: 1100, tours: 7, soir: 'nuit', succes: 'craie' },
  { qui: S, titre: 'La panne', sous: 'Deux paniers dans le noir', modes: [5], cible: 1100, tours: 9, soir: 'panne', succes: 'panne' },
  { qui: S, titre: 'La finale', sous: 'La tour, puis la ligne', modes: [6, 7], phases: [[6, 7], [7, 6]], tours: 13, cible: 0, bluff: 1, soir: 'finale', succes: 'sacha' }
];
// Nombre d'étapes gagnées à partir duquel chacun rejoint l'équipe
export const REJOINT = { malik: 2, lya: 3, noor: 5, sacha: 7 };
// { cle, choix } : la réponse est retenue ; { si: [cle, réponse], l } : réplique dite seulement si on a répondu cela
export const AVANT = [
  [
    [N, 'joie', 'Te voilà ! Bienvenue à la Cage, le plus vieux terrain du quartier.'],
    [N, 'neutre', 'Depuis trois ans, c’est Sacha et son équipe qui font la loi ici. Pour jouer sur ce terrain, il faut d’abord les battre.'],
    { choix: [
      ['Et personne n’a réussi ?', [[N, 'vexe', 'Personne. Ils tirent bien, mais surtout, ils tirent juste. Regarde leurs ballons.']]],
      ['Donne-moi un ballon.', [[N, 'surpris', 'Doucement ! Regarde-le d’abord. Il n’est pas comme les autres.']]] ] },
    [N, 'neutre', 'Chaque ballon porte un nombre. Chaque panier est un ensemble de nombres. Si le nombre n’y est pas, le panier recrache le ballon. S’il y est, le panier est à toi.'],
    [M, 'vexe', 'C’est qui, ça ? Moi, c’est Malik. La tour, c’est chez moi : cinq paniers empilés, et tout le monde s’y perd.'],
    [N, 'joie', 'Bats Malik, et tu seras dans le tournoi.']
  ], [
    [M, 'vexe', 'Bon. Tu sais tirer. Mais un match, ça se gagne aussi en défense.'],
    { si: ['malik', 1], l: [M, 'vexe', '« Facile », tu disais ? On va voir si c’est toujours facile quand c’est moi qui tire.'] },
    { si: ['malik', 0], l: [M, 'neutre', 'Tu m’as dit que je jouais bien. Alors je ne vais pas te faire de cadeau.'] },
    [M, 'joie', 'Cette fois, j’annonce mes tirs avant de les faire. Mais je ne dis pas toujours la vérité.'],
    [N, 'neutre', 'S’il bluffe, contre-le ! Mais si son nombre est bien dans l’ensemble, laisse passer. Contrer un bon tir, c’est faire faute.']
  ], [
    [Y, 'vexe', 'Malik a perdu deux fois ? Normal, ses paniers ne bougent même pas.'],
    [Y, 'joie', 'Moi, c’est Lya. Avec moi, tout bouge, et ça va vite : trois ballons, trois paniers, à toi de faire les paires !'],
    [M, 'neutre', 'Un conseil : ne gâche pas un ballon qui rentre dans un petit ensemble. C’est là qu’on gagne le plus.'],
    { choix: [
      ['Il faut viser devant le panier ?', [[N, 'neutre', 'Non. Vise le panier lui-même, ton tir le suivra. Garde ta tête pour le nombre.']]],
      ['J’adore quand ça bouge.', [[Y, 'surpris', 'Ah oui ? On va voir combien de temps.']]] ] }
  ], [
    [O, 'neutre', 'Je m’appelle Noor. Moi, je ne cours pas et je ne crie pas. Je trace une ligne.'],
    [O, 'neutre', 'Mes paniers sont des intervalles. Chacun commence à un nombre et finit à un autre. Et ils se chevauchent : un seul ballon bien placé peut en traverser trois.'],
    { choix: [
      ['Au bord ? Pourquoi ?', [[O, 'joie', 'Parce que le bord, qu’on appelle la borne, est parfois dedans et parfois dehors. C’est le crochet qui le dit.'], [N, 'neutre', 'Crochet tourné vers l’intérieur : la borne est dedans. Tourné vers l’extérieur : elle est dehors.']]],
      ['Les crochets, je connais.', [[O, 'vexe', 'Tout le monde dit ça. Regarde quand même dans quel sens ils sont tournés.']]] ] },
    [Y, 'joie', 'Vas-y, montre-lui !']
  ], [
    [O, 'neutre', 'Tu sais lire mes paniers. Mais sais-tu en tracer un ?'],
    [O, 'joie', 'Tiens, voilà ma craie. Je te donne une phrase, tu traces le panier, et on l’essaie avec cinq ballons.'],
    [M, 'surpris', 'Personne n’a jamais eu le droit de toucher à cette craie…'],
    [O, 'neutre', 'Avant de commencer… Sacha m’a demandé de te retarder. Il y a une raison. Tu veux la connaître ?'],
    { cle: 'noor', qui: O, choix: [
      ['Oui, dis-moi.', [[O, 'neutre', 'Quelqu’un veut fermer la Cage. Sacha a peur que tout s’arrête si le tournoi se termine. Je ne peux pas t’en dire plus.']]],
      ['Non, c’est à Sacha de me le dire.', [[O, 'joie', 'C’est la réponse que j’espérais.']]] ] }
  ], [
    [Y, 'surpris', 'Hé ! Qui a éteint la lumière ?'],
    [S, 'neutre', 'Pas moi. La mairie a coupé le courant du terrain. Ce soir, tous les paniers sont éteints.'],
    [M, 'vexe', 'On ne peut pas jouer dans le noir !'],
    [S, 'joie', 'Bien sûr que si. Je te dis où sont les paniers, et tu les imagines. Moi, je joue comme ça depuis longtemps.'],
    [S, 'neutre', 'Il y en a deux, I et J, l’un au-dessus de l’autre. Au bon endroit, un seul ballon peut traverser les deux.'],
    { cle: 'noir', qui: S, choix: [
      ['On peut reporter le match, si tu veux.', [[S, 'surpris', 'Reporter ? Tu es bien la première personne à me proposer ça. Non. On joue.']]],
      ['Le noir ne me fait pas peur.', [[S, 'joie', 'Parfait. Alors ouvre bien les oreilles.']]] ] }
  ], [
    [S, 'neutre', 'Nous y voilà. Malik, Lya, Noor… tu m’as pris toute mon équipe.'],
    { si: ['malik', 0], l: [M, 'joie', 'Tu m’as respecté dès le premier soir. Je ne l’ai pas oublié. Vas-y, on est tous derrière toi !'] },
    { si: ['malik', 1], l: [M, 'joie', '« Facile », tu te souviens ? Alors finis le travail !'] },
    { si: ['noor', 0], l: [S, 'neutre', 'Et Noor t’a parlé, je le sais. Alors autant que tu connaisses toute l’histoire.'] },
    { si: ['noor', 1], l: [S, 'neutre', 'Noor m’a dit que tu voulais l’entendre de ma bouche. J’ai apprécié. Alors voilà.'] },
    [S, 'neutre', 'Il y a trois ans, la mairie voulait en faire un parking. Un terrain vide, ça disparaît vite.'],
    [S, 'neutre', 'Alors j’ai lancé ce défi. Tant que des gens viennent essayer de me battre, le terrain vit.'],
    [N, 'vexe', 'Et tu ne m’as rien dit ? En trois ans ?'],
    { si: ['noir', 0], l: [S, 'joie', 'L’autre soir, tu m’as proposé de reporter. Tu pensais à moi, pas au score. Je m’en suis souvenu.'] },
    [S, 'joie', 'Regarde autour de toi : le quartier est venu. Ce soir, je joue pour de vrai. D’abord la tour, ensuite la ligne. Et moi aussi, je bluffe.']
  ]
];
export const GAGNE = [
  [
    [M, 'surpris', 'Attends. Tu lis le nombre avant de regarder les paniers ? Moi, je faisais l’inverse…'],
    { cle: 'malik', qui: M, choix: [
      ['Tu joues bien. C’était serré.', [[M, 'surpris', 'Tu… merci. Personne ne me dit ça, d’habitude.']]],
      ['Facile.', [[M, 'vexe', 'Facile ? On en reparle demain. Et demain, c’est moi qui attaque.']]] ] },
    [N, 'joie', 'Premier match gagné ! Mais Malik ne te laissera pas passer aussi vite.']
  ], [
    [M, 'surpris', 'À chaque fois que je mentais, tu le savais. Tu lis dans mes pensées, ou dans mes nombres ?'],
    [M, 'joie', 'Respect. Je passe dans ton équipe !'],
    [N, 'joie', 'Et d’un ! La prochaine est bien plus rapide.']
  ], [
    [Y, 'surpris', 'Tu ne suivais même pas les paniers des yeux. Comment tu fais ?'],
    { cle: 'lya', qui: Y, choix: [
      ['Je lis d’abord le nombre.', [[Y, 'joie', 'Tout simplement ? J’aurais dû y penser.']]],
      ['Un peu de chance.', [[Y, 'vexe', 'De la chance ? Mon œil.']]] ] },
    [Y, 'joie', 'Je viens avec vous. Mais je m’occupe de la radio !']
  ], [
    [O, 'joie', 'Tu as regardé les crochets. Presque personne ne le fait.'],
    { si: ['lya', 1], l: [Y, 'joie', 'Et cette fois, ne me dis pas que c’était de la chance !'] },
    { si: ['lya', 0], l: [Y, 'joie', 'Lire d’abord le nombre : c’était ça, ton secret ! Oups… il fallait que je le garde pour moi ?'] },
    [O, 'neutre', 'Reviens demain soir. J’ai une dernière chose à te demander. Pas un tir, cette fois.']
  ], [
    [O, 'surpris', 'Tes tracés tiennent. Cinq ballons, et pas un qui te contredit.'],
    [O, 'joie', 'Garde la craie. Je viens avec vous.'],
    [N, 'joie', 'Il ne reste plus que Sacha. Personne n’est jamais arrivé jusque-là.']
  ], [
    [S, 'surpris', 'Dans le noir… et tu as vu mes paniers mieux que moi.'],
    [N, 'joie', 'Le courant revient !'],
    [S, 'neutre', 'C’était la première manche. La finale, c’est demain, devant tout le monde. Je vais te dire pour quoi tu joues.']
  ], [
    [S, 'surpris', 'Trois ans que j’attends ça.'],
    [S, 'joie', 'La Cage est à toi. Qu’est-ce que tu en fais ?'],
    { cle: 'fin', qui: S, choix: [
      ['Je l’ouvre à tout le monde.', [[S, 'joie', 'C’est exactement ce que j’espérais entendre.']]],
      ['On relance le tournoi, tous ensemble.', [[S, 'joie', 'Tous ensemble ? Alors je reste. Et cette fois, je veux être dans ton équipe.']]] ] },
    [N, 'joie', 'Regardez derrière vous : il y a du monde partout ! Plus personne n’osera parler de parking.'],
    [M, 'joie', 'Lya, monte le son !']
  ]
];
export const PERDU = [
  [[M, 'joie', 'Je t’avais prévenu : tout le monde s’y perd.'], [N, 'neutre', 'Rien de grave. Tes entiers naturels sont précieux : eux seuls peuvent prendre le panier de ℕ. Ne les gâche pas.']],
  [[M, 'joie', 'Alors, c’était facile ?'], [N, 'neutre', 'Quand il annonce un tir, fais comme si c’était ton ballon : est-ce que tu le mettrais là ?']],
  [[Y, 'joie', 'Trop rapide pour toi ?'], [N, 'neutre', 'Pendant que tu lis tes trois ballons, choisis d’abord le plus facile à placer.']],
  [[O, 'neutre', 'Tu y étais presque. Tout s’est joué au bord.'], [N, 'neutre', 'Regarde le sens des crochets, et cherche les endroits où les paniers se superposent.']],
  [[O, 'neutre', 'La craie ne pardonne pas. Mais elle s’efface.'], [N, 'neutre', 'Avant de lancer les ballons, essaie toi-même les deux bornes dans la phrase.']],
  [[S, 'neutre', 'Le noir, ça s’apprend.'], [N, 'neutre', 'Pose ton doigt sur la droite et cherche d’abord où commence et où finit chaque panier.']],
  [[S, 'neutre', 'Pas encore. Mais personne n’avait tenu aussi longtemps.'], [N, 'neutre', 'Garde tes meilleurs ballons pour les paniers qui rapportent. Respire, et on y retourne.']]
];
export const FINS = ['Ce soir-là, la Cage est restée ouverte jusqu’à minuit. Et le lendemain aussi. Depuis, le portail n’a plus de cadenas.', 'Un mois plus tard, vingt équipes étaient inscrites au tournoi de la Cage. La mairie a fait réparer les projecteurs.'];
// Ce que dit le coach au premier ballon d'une épreuve : [avant, après]
export const TUTO = {
  3: [['Regarde le nom du panier, puis le ballon que tient ton adversaire. Si son nombre n’est pas dans l’ensemble, appuie sur Contrer. Sinon, ne bouge pas.'], ['C’est ça. Tu as le temps du dribble pour décider. Le panier va changer de temps en temps, surveille-le.']],
  4: [['Lis la phrase en haut. Place les deux bornes avec les boutons ou en les faisant glisser, puis touche un crochet pour le tourner.', 'Pour dire que ça continue sans fin, pousse la borne au-delà de 5 : elle devient +∞. Quand ton panier est prêt, lance les cinq ballons.'], ['Bien tracé ! Chaque ballon a vérifié ton panier, surtout ceux des bornes.']],
  5: [['Les deux paniers sont éteints, mais tu connais leurs intervalles. Place le repère sur la droite, puis tire : ton ballon doit traverser les deux.'], ['Il a traversé les deux ! Les nombres qui sont dans I et dans J forment un nouvel intervalle, noté I ∩ J. On lit « I inter J ».', 'Si l’on réunit tous les nombres de I et tous ceux de J, on écrit I ∪ J. On lit « I union J ».']]
};

// Succès : [clé, badge, nom, ce qu'il faut faire]
export const SUCCES = [
  ['premier', '1', 'Premier panier', 'Réussir un panier'],
  ['pile', '◎', 'Pile !', 'Relâcher le ballon dans le vert'],
  ['pile25', '◎25', 'Main sûre', 'Relâcher 25 fois dans le vert'],
  ['serie5', '×5', 'En feu', 'Réussir 5 paniers de suite du premier coup'],
  ['serie10', '×10', 'Inarrêtable', 'Réussir 10 paniers de suite du premier coup'],
  ['dunk', '↓', 'Dunk !', 'Smasher à la tour : tirer dans le vert quand le ballon est en feu'],
  ['propre', '0', 'Sans une rature', 'Finir un match avec au moins 8 paniers et aucune erreur'],
  ['masque', '√16', 'Démasqué', 'Retrouver 5 entiers cachés dans une racine ou une fraction'],
  ['pi', 'π', 'Ami de π', 'Mettre π dans le bon panier'],
  ['borne', '[ [', 'Au bord', 'Réussir 5 ballons posés pile sur une borne'],
  ['contre', '!', 'Contré !', 'Contrer un tir qui n’a rien à faire là'],
  ['mur10', '×10', 'Infranchissable', 'Contrer 10 tirs'],
  ['craie5', '[ ]', 'À main levée', 'Tracer 5 intervalles du premier coup'],
  ['inter5', '∩', 'Vision nocturne', 'Réussir 5 tirs dans le noir du premier coup'],
  ['buzzer', '0:00', 'Au buzzer', 'Gagner un match avec le dernier ballon'],
  ['chelem', '5/5', 'Grand chelem', 'Posséder les cinq paniers en même temps'],
  ['triple', '×3', 'D’une pierre trois paniers', 'Prendre trois intervalles avec un seul ballon'],
  ['arbitre', '▶', 'Œil d’arbitre', 'Analyser 5 ralentis sans se tromper'],
  ['malik', 'ℕ', 'La tour est tombée', 'Battre Malik à la tour'],
  ['mur', '▦', 'Le mur, c’est toi', 'Battre Malik quand il bluffe'],
  ['lya', '↔', 'Plus rapide que Lya', 'Battre Lya'],
  ['noor', '] [', 'La ligne est franchie', 'Battre Noor'],
  ['craie', '✎', 'La craie de Noor', 'Battre Noor en traçant'],
  ['panne', '☾', 'Même dans le noir', 'Battre Sacha pendant la panne'],
  ['sacha', 'ℝ', 'La Cage est à toi', 'Battre Sacha en finale'],
  ['revanche', '2', 'La revanche', 'Gagner un match après l’avoir perdu'],
  ['etoiles', '★21', 'Légende du quartier', 'Gagner les 21 étoiles du tournoi'],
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
