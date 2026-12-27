// Le tournoi des cinq terrains : quatre adversaires, cinq sports, une histoire. [qui, humeur, texte] ou { choix: [[réponse, suite], …] }
export const NOMP = { nadia: 'Nadia', malik: 'Malik', lya: 'Lya', noor: 'Noor', sacha: 'Sacha' };
const N = 'nadia', M = 'malik', Y = 'lya', O = 'noor', S = 'sacha';
// modes : épreuve de basket ; niveau : difficulté des autres sports ; trois : ce qui donne la troisième étoile
export const MATCHS = [
  { qui: M, sport: 'basket', titre: 'La tour', sous: 'Basket : prends-lui ses cinq paniers', modes: [6], cible: 0, tours: 7, soir: 'couchant', succes: 'malik', trois: 'Cinq paniers de suite' },
  { qui: Y, sport: 'tennis', niveau: 1, titre: 'Balle au centre', sous: 'Tennis : renvoie dans la bonne zone', soir: 'soir', succes: 'lya', trois: 'Aucun point laissé à Lya' },
  { qui: M, sport: 'bowling', niveau: 2, titre: 'La revanche de Malik', sous: 'Bowling : choisis la bonne boule', soir: 'neon', succes: 'garage', trois: 'Un strike à chaque jeu' },
  { qui: O, sport: 'foot', niveau: 2, titre: 'La ligne de but', sous: 'Foot : tire là où personne ne couvre', soir: 'froid', succes: 'noor', trois: 'Aucun but encaissé' },
  { qui: O, sport: 'basket', titre: 'La ligne', sous: 'Basket : un ballon peut prendre trois paniers', modes: [7], cible: 0, tours: 8, soir: 'nuit', succes: 'ligne', trois: 'Cinq paniers de suite' },
  { qui: S, sport: 'arc', niveau: 2, titre: 'Le toit', sous: 'Tir à l’arc : vise un nombre au centième', soir: 'couchant', succes: 'toit', trois: 'Une flèche ratée au plus par nombre' },
  { qui: S, sport: 'finale', titre: 'La finale', sous: 'Cinq sports : le premier à trois', modes: [6], tours: 6, cible: 0, bluff: 1, soir: 'finale', succes: 'sacha', trois: 'Trois disciplines à zéro' }
];
// Nombre d'étapes gagnées à partir duquel chacun rejoint l'équipe
export const REJOINT = { lya: 2, malik: 3, noor: 5, sacha: 7 };
// { cle, choix } : la réponse est retenue ; { si: [cle, réponse], l } : réplique dite seulement si on a répondu cela
export const AVANT = [
  [
    [N, 'joie', 'Te voilà ! Bienvenue à la Cage, le plus vieux terrain du quartier.'],
    [N, 'neutre', 'Ici, on a cinq terrains : le basket, le tennis, le foot, le bowling et le toit. Depuis trois ans, Sacha et son équipe les gagnent tous.'],
    { choix: [
      ['Et personne n’a réussi à les battre ?', [[N, 'vexe', 'Personne. Ils jouent bien, mais surtout, ils savent lire les nombres. Regarde leur ballon.']]],
      ['Donne-moi un ballon.', [[N, 'surpris', 'Doucement ! Regarde-le d’abord. Il n’est pas comme les autres.']]] ] },
    [N, 'neutre', 'Chaque ballon porte un nombre. Chaque panier est un ensemble de nombres. Si le nombre n’y est pas, le panier recrache le ballon. S’il y est, le panier est à toi.'],
    [M, 'vexe', 'C’est qui, ça ? Moi, c’est Malik. La tour, c’est chez moi : cinq paniers empilés, et tout le monde s’y perd.'],
    [N, 'joie', 'Bats Malik, et tu seras dans le tournoi.']
  ], [
    [Y, 'joie', 'Alors c’est toi qui as battu Malik ? Moi, c’est Lya. Laisse ton ballon ici et prends une raquette.'],
    [M, 'vexe', 'J’ai perdu de peu !'],
    [Y, 'neutre', 'Sur mon court, chaque zone est un ensemble de nombres ou un intervalle. Si ta balle n’a rien à y faire, elle est dehors.'],
    { choix: [
      ['Je vise loin de toi, alors.', [[Y, 'vexe', 'Tu comprends vite. Mais il faut aussi que ta balle ait le droit d’y aller.']]],
      ['Je n’ai jamais joué au tennis.', [[Y, 'joie', 'Tant mieux pour moi ! Lis ta balle, choisis ta zone, et frappe au bon moment.']]] ] },
    [N, 'joie', 'Prends ton temps pour choisir : la balle t’attendra.']
  ], [
    [M, 'vexe', 'Bienvenue au Garage. Au basket, tu m’as eu. Ici, je n’ai jamais perdu.'],
    { si: ['malik', 1], l: [M, 'vexe', '« Facile », tu disais ? On va voir si c’est toujours facile avec une boule de six kilos.'] },
    { si: ['malik', 0], l: [M, 'neutre', 'Tu m’as dit que je jouais bien. Alors je ne vais pas te faire de cadeau.'] },
    [M, 'neutre', 'Les quilles portent des nombres, et les boules sont des ensembles. Les quilles rouges doivent rester debout.'],
    [Y, 'joie', 'Un conseil : ne prends pas toujours la plus grosse boule. Elle renverse tout, même ce qu’il ne faut pas !']
  ], [
    [O, 'neutre', 'Je m’appelle Noor. Je ne cours pas et je ne crie pas. Je trace des lignes. Même celle du but.'],
    [O, 'neutre', 'Ma ligne de but va de −5 à 5. Je te dis toujours ce que je couvre : un intervalle. À toi de trouver où je ne suis pas.'],
    { choix: [
      ['Et si je tire juste au bord ?', [[O, 'joie', 'Bonne question. Le bord s’appelle la borne. Elle est parfois dedans, parfois dehors : c’est le crochet qui le dit.'], [N, 'neutre', 'Crochet tourné vers l’intérieur : la borne est dedans. Tourné vers l’extérieur : elle est dehors.']]],
      ['Les crochets, je connais.', [[O, 'vexe', 'Tout le monde dit ça. Regarde quand même dans quel sens ils sont tournés.']]] ] },
    [M, 'joie', 'Je me mets dans le mur ! Désolé, c’est pour l’équilibre des équipes.']
  ], [
    [O, 'neutre', 'Tu sais voir ce qui est libre. Retour à la Cage, maintenant : je vais te montrer mes paniers.'],
    [O, 'neutre', 'Ce sont des intervalles, posés sur une droite. Ils se chevauchent : un seul ballon bien placé peut en traverser trois.'],
    [O, 'neutre', 'Avant de commencer… Sacha m’a demandé de te retarder. Il y a une raison. Tu veux la connaître ?'],
    { cle: 'noor', qui: O, choix: [
      ['Oui, dis-moi.', [[O, 'neutre', 'Quelqu’un veut fermer la Cage. Sacha a peur que tout s’arrête si le tournoi se termine. Je ne peux pas t’en dire plus.']]],
      ['Non, c’est à Sacha de me le dire.', [[O, 'joie', 'C’est la réponse que j’espérais.']]] ] }
  ], [
    [S, 'neutre', 'Tu as trouvé les escaliers. Bienvenue sur le toit. C’est ici que je viens quand je veux réfléchir.'],
    [N, 'surpris', 'Un arc ? Sur un toit ?'],
    [S, 'joie', 'Certains nombres ne s’écrivent jamais en entier. {√2}, {√7}… On ne peut pas les attraper. Mais on peut les viser, de plus en plus près.'],
    { cle: 'noir', qui: S, choix: [
      ['Pourquoi tu joues, toi ?', [[S, 'surpris', 'On me demande toujours comment je gagne. Jamais pourquoi. Je te le dirai après.']]],
      ['Donne-moi une flèche.', [[S, 'joie', 'Voilà. Et ne regarde pas la cible : regarde les nombres.']]] ] }
  ], [
    [S, 'neutre', 'Nous y voilà. Lya, Malik, Noor… tu m’as pris toute mon équipe.'],
    { si: ['malik', 0], l: [M, 'joie', 'Tu m’as respecté dès le premier soir. Je ne l’ai pas oublié. Vas-y, on est tous derrière toi !'] },
    { si: ['malik', 1], l: [M, 'joie', '« Facile », tu te souviens ? Alors finis le travail !'] },
    { si: ['noor', 0], l: [S, 'neutre', 'Et Noor t’a parlé, je le sais. Alors autant que tu connaisses toute l’histoire.'] },
    { si: ['noor', 1], l: [S, 'neutre', 'Noor m’a dit que tu voulais l’entendre de ma bouche. J’ai apprécié. Alors voilà.'] },
    { si: ['noir', 0], l: [S, 'joie', 'Sur le toit, tu m’as demandé pourquoi je joue. Voilà la réponse.'] },
    [S, 'neutre', 'Il y a trois ans, la mairie voulait faire un parking à la place de la Cage. Un terrain vide, ça disparaît vite.'],
    [S, 'neutre', 'Alors j’ai lancé ce défi. Tant que des gens viennent essayer de me battre, les terrains vivent.'],
    [N, 'vexe', 'Et tu ne m’as rien dit ? En trois ans ?'],
    [S, 'joie', 'Regarde autour de toi : le quartier est venu. Ce soir, on fait les cinq terrains. Le premier qui en gagne trois garde les clés. Et au basket, moi aussi, je bluffe.']
  ]
];
export const GAGNE = [
  [
    [M, 'surpris', 'Attends. Tu lis le nombre avant de regarder les paniers ? Moi, je faisais l’inverse…'],
    { cle: 'malik', qui: M, choix: [
      ['Tu joues bien. C’était serré.', [[M, 'surpris', 'Tu… merci. Personne ne me dit ça, d’habitude.']]],
      ['Facile.', [[M, 'vexe', 'Facile ? On se reverra. Et ce ne sera pas sur un terrain de basket.']]] ] },
    [N, 'joie', 'Premier terrain gagné ! Le prochain est rue Haute, et il faut une raquette.']
  ], [
    [Y, 'surpris', 'Tu regardais ta balle, puis mes zones, puis moi. Dans cet ordre. Comment tu fais ?'],
    { cle: 'lya', qui: Y, choix: [
      ['Je lis d’abord le nombre.', [[Y, 'joie', 'Tout simplement ? J’aurais dû y penser.']]],
      ['Un peu de chance.', [[Y, 'vexe', 'De la chance ? Mon œil.']]] ] },
    [Y, 'joie', 'Je viens avec vous. Mais je m’occupe de la radio !']
  ], [
    [M, 'surpris', 'Tu as pris la petite boule. Moi, je prends toujours la grosse, parce qu’elle fait du bruit.'],
    [M, 'joie', 'Deux fois que je perds contre toi. Respect. Je passe dans ton équipe !'],
    [N, 'joie', 'Et de trois ! Pour la suite, il va falloir des crampons.']
  ], [
    [O, 'joie', 'Tu as regardé les crochets. Presque personne ne le fait.'],
    { si: ['lya', 1], l: [Y, 'joie', 'Et cette fois, ne me dis pas que c’était de la chance !'] },
    { si: ['lya', 0], l: [Y, 'joie', 'Lire d’abord le nombre : c’était ça, ton secret ! Oups… il fallait que je le garde pour moi ?'] },
    [O, 'neutre', 'Reviens demain soir, à la Cage. J’ai une dernière question à te poser.']
  ], [
    [O, 'surpris', 'Trois paniers avec un seul ballon. Je croyais être la seule personne à voir ces endroits-là.'],
    [O, 'joie', 'Je viens avec vous.'],
    [N, 'joie', 'Il ne reste plus que Sacha. Personne n’est jamais arrivé jusque-là.']
  ], [
    [S, 'surpris', 'Au centième près. Tu ne l’as jamais attrapé, mais tu savais exactement où il était.'],
    [S, 'neutre', 'C’était mon terrain préféré. La finale, c’est demain, devant tout le monde. Je vais te dire pour quoi tu joues.']
  ], [
    [S, 'surpris', 'Trois ans que j’attends ça.'],
    [S, 'joie', 'Voilà les clés des cinq terrains. Qu’est-ce que tu en fais ?'],
    { cle: 'fin', qui: S, choix: [
      ['J’ouvre tout à tout le monde.', [[S, 'joie', 'C’est exactement ce que j’espérais entendre.']]],
      ['On relance le tournoi, tous ensemble.', [[S, 'joie', 'Tous ensemble ? Alors je reste. Et cette fois, je veux être dans ton équipe.']]] ] },
    [N, 'joie', 'Regardez derrière vous : il y a du monde partout ! Plus personne n’osera parler de parking.'],
    [M, 'joie', 'Lya, monte le son !']
  ]
];
export const PERDU = [
  [[M, 'joie', 'Je t’avais prévenu : tout le monde s’y perd.'], [N, 'neutre', 'Rien de grave. Tes entiers naturels sont précieux : eux seuls peuvent prendre le panier de ℕ. Ne les gâche pas.']],
  [[Y, 'joie', 'Trop court ! Enfin, trop dehors.'], [N, 'neutre', 'Lis d’abord ta balle. Élimine les zones où elle n’a pas le droit d’aller, puis choisis parmi celles qui restent.']],
  [[M, 'joie', 'Alors, c’était facile ?'], [N, 'neutre', 'Commence par les quilles rouges : quelles boules les laissent debout ? Ensuite, prends la plus grande de celles-là.']],
  [[O, 'neutre', 'Tu y étais presque. Tout s’est joué au bord.'], [N, 'neutre', 'Imagine les intervalles posés sur la barre du but. Ce qui n’est couvert par personne, c’est ta place.']],
  [[O, 'neutre', 'Tu regardes les paniers un par un. Regarde-les ensemble.'], [N, 'neutre', 'Regarde le sens des crochets, et cherche les endroits où les paniers se superposent.']],
  [[S, 'neutre', 'La flèche va où tu regardes. Tu regardais au mauvais endroit.'], [N, 'neutre', 'Pour √7, cherche deux nombres : l’un dont le carré est plus petit que 7, et l’autre dont le carré est plus grand.']],
  [[S, 'neutre', 'Pas encore. Mais personne n’avait tenu aussi longtemps.'], [N, 'neutre', 'Il te faut trois terrains sur cinq. Respire, et on y retourne.']]
];
export const FINS = ['Ce soir-là, la Cage est restée ouverte jusqu’à minuit. Et le lendemain aussi. Depuis, le portail n’a plus de cadenas.', 'Un mois plus tard, vingt équipes étaient inscrites au tournoi des cinq terrains. La mairie a fait réparer tous les projecteurs.'];
// Ce que dit le coach au premier ballon d'une épreuve : [avant, après]
export const TUTO = {
  3: [['Regarde le nom du panier, puis le ballon que tient ton adversaire. Si son nombre n’est pas dans l’ensemble, appuie sur Contrer. Sinon, ne bouge pas.'], ['C’est ça. Tu as le temps du dribble pour décider. Le panier va changer de temps en temps, surveille-le.']],
  4: [['Lis la phrase en haut. Place les deux bornes avec les boutons ou en les faisant glisser, puis touche un crochet pour le tourner.', 'Pour dire que ça continue sans fin, pousse la borne au-delà de 5 : elle devient +∞. Quand ton panier est prêt, lance les cinq ballons.'], ['Bien tracé ! Chaque ballon a vérifié ton panier, surtout ceux des bornes.']],
  5: [['Les deux paniers sont éteints, mais tu connais leurs intervalles. Place le repère sur la droite, puis tire : ton ballon doit traverser les deux.'], ['Il a traversé les deux ! Les nombres qui sont dans I et dans J forment un nouvel intervalle, noté I ∩ J. On lit « I inter J ».', 'Si l’on réunit tous les nombres de I et tous ceux de J, on écrit I ∪ J. On lit « I union J ».']]
};

// Succès : [clé, badge, nom, ce qu'il faut faire]
export const SUCCES = [
  ['premier', '1', 'Premier point', 'Réussir un premier coup, dans n’importe quel sport'],
  ['pile', '◎', 'Pile !', 'Viser, frapper ou lancer au moment parfait'],
  ['pile25', '◎25', 'Main sûre', 'Réussir 25 gestes parfaits'],
  ['serie5', '×5', 'En feu', 'Réussir 5 coups de suite'],
  ['serie10', '×10', 'Inarrêtable', 'Réussir 10 coups de suite'],
  ['dunk', '↓', 'Dunk !', 'Smasher à la tour : tirer dans le vert quand le ballon est en feu'],
  ['propre', '0', 'Sans une rature', 'Gagner un match sans aucune erreur'],
  ['masque', '√16', 'Démasqué', 'Retrouver 5 entiers cachés dans une racine ou une fraction'],
  ['pi', 'π', 'Ami de π', 'Mettre π dans le bon panier'],
  ['borne', '[ [', 'Au bord', 'Réussir 5 ballons posés pile sur une borne'],
  ['contre', '!', 'Contré !', 'Contrer un tir qui n’a rien à faire là'],
  ['mur10', '×10', 'Infranchissable', 'Contrer 10 tirs'],
  ['craie5', '[ ]', 'À main levée', 'Tracer 5 intervalles du premier coup'],
  ['inter5', '∩', 'Vision nocturne', 'Réussir 5 tirs dans le noir du premier coup'],
  ['chelem', '5/5', 'Grand chelem', 'Posséder les cinq paniers en même temps'],
  ['triple', '×3', 'D’une pierre trois paniers', 'Prendre trois intervalles avec un seul ballon'],
  ['arbitre', '▶', 'Œil d’arbitre', 'Analyser 5 ralentis sans se tromper'],
  ['touche', '5', 'Touche-à-tout', 'Jouer aux cinq sports'],
  ['ace', '15', 'Point éclair', 'Au tennis, gagner un point en une seule frappe'],
  ['oeil', '▢', 'Œil de lynx', 'Au tennis, laisser passer une balle faute'],
  ['souris', '•', 'Trou de souris', 'Au foot, marquer quand un seul nombre est libre'],
  ['strike', 'X', 'Strike !', 'Au bowling, tout renverser du premier coup'],
  ['parfaite', 'XX', 'Partie parfaite', 'Au bowling, un strike à chaque jeu'],
  ['mille', '10', 'En plein mille', 'À l’arc, toucher la bonne bande au moment parfait'],
  ['viseur', '√', 'Œil de faucon', 'À l’arc, une flèche ratée au plus par nombre'],
  ['or1', 'OR', 'En or', 'Gagner une médaille d’or'],
  ['medailles', '●', 'Collection', 'Gagner une médaille dans chaque défi'],
  ['pro', 'PRO', 'Passer pro', 'Atteindre le niveau 8 dans un sport'],
  ['malik', 'ℕ', 'La tour est tombée', 'Battre Malik à la tour'],
  ['lya', '30', 'Jeu, set et Lya', 'Battre Lya au tennis'],
  ['garage', '▲', 'Le Garage est à toi', 'Battre Malik au bowling'],
  ['noor', '] [', 'La ligne est franchie', 'Battre Noor au foot'],
  ['ligne', '—', 'Trois paniers d’un coup d’œil', 'Battre Noor au basket'],
  ['toit', '↑', 'Au sommet', 'Battre Sacha sur le toit'],
  ['sacha', 'ℝ', 'Les clés du quartier', 'Battre Sacha en finale'],
  ['mur', '▦', 'Le mur, c’est toi', 'Médaille d’argent au défi « Le mur »'],
  ['craie', '✎', 'La craie de Noor', 'Médaille d’argent au défi « La craie »'],
  ['panne', '☾', 'Même dans le noir', 'Médaille d’argent au défi « La panne »'],
  ['revanche', '2', 'La revanche', 'Gagner un match après l’avoir perdu'],
  ['etoiles', '★21', 'Légende du quartier', 'Gagner les 21 étoiles du tournoi'],
  ['dj', '♪', 'DJ de la Cage', 'Écouter les six morceaux de la radio'],
  ['cent', '100', 'Centenaire', 'Réussir 100 coups']
];
// Vestiaire : [clé, nom, couleurs, succès demandé]
export const MAILLOTS = [
  ['rouge', 'Rouge', '#e8432e', '#22162e'], ['bleu', 'Bleu', '#2f6bff', '#0f1b45'], ['vert', 'Vert', '#22b573', '#0c3526'], ['blanc', 'Blanc', '#f4f0ff', '#d61567'],
  ['jaune', 'Jaune', '#ffb21f', '#4a2508', 'malik'], ['rose', 'Rose', '#ff4d8d', '#3c0f3a', 'lya'], ['turquoise', 'Turquoise', '#2bb8c9', '#0d2b3e', 'noor'], ['nuit', 'Nuit', '#2a2438', '#a884ff', 'sacha']
];
export const BALLONS = [['orange', 'Classique', '#e8742c', '#2a1410'], ['neon', 'Néon', '#e6297f', '#2b0a2a', 'serie5'], ['ciel', 'Glacier', '#1d9fc4', '#062b3d', 'pile'], ['or', 'Or', '#d9a31c', '#4a3000', 'etoiles']];
export const PISTES = [['Funked Up', 1], ['Midnight Cruiser', 2], ['Wednesday Night', 3], ['Freeway Fumes', 4], ['Funky Jam', 5], ['La Cage', 0], ['Fever Stadium', 6]];
