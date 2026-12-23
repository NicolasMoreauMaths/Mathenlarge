/* Objectif passeport — les mots de chaque module (mêmes champs que premier-salaire/mots.js) */
'use strict';
const MOTS = {
  budget: {
    budget: { n: 'Budget', ic: '📊', d: 'Un tableau à deux côtés : l’argent qui entre et l’argent qui sort.', ex: 'Tu as 30 € d’argent de poche. Tu prévois 12 € de cinéma et 10 € de sandwichs : tu viens de faire un budget !', f: 'budgets?', c: 'La liste de l’argent qui entre et de l’argent qui sort' },
    ressource: { n: 'Ressource', ic: '📥', d: 'De l’argent qui entre dans le budget. On dit aussi « revenu ».', ex: 'Un salaire, une pension de retraite, une aide aux familles.', f: 'ressources?|revenus?', c: 'De l’argent qui entre dans le budget' },
    pension: { n: 'Pension de retraite', ic: '👵', d: 'L’argent versé chaque mois à une personne qui ne travaille plus parce qu’elle est âgée.', ex: 'Paul a 70 ans. Il ne reçoit plus de salaire, mais une pension.', f: 'pensions?(?: de retraite)?' },
    allocation: { n: 'Allocation', ic: '👨‍👩‍👧‍👦', d: 'Une aide d’argent versée à des personnes qui en ont besoin.', ex: 'Les allocations familiales aident les familles qui ont au moins deux enfants.', f: 'allocations?(?: familiales)?' },
    moyen: { n: 'Moyen de paiement', ic: '💳', d: 'Ce qui te sert à payer : pièces, billets, carte, chèque…', ex: 'Le billet n’est pas une ressource. La ressource, c’est le salaire qui t’a donné ce billet.', f: 'moyens? de paiement' },
    fixe: { n: 'Dépense fixe', ic: '📌', d: 'Une dépense qui revient régulièrement et qu’on ne peut pas changer facilement.', ex: 'Le loyer : c’est la même somme tous les mois. Pour payer moins, il faudrait déménager.', f: 'dépenses? fixes?', c: 'Elle revient régulièrement et on ne peut pas la changer facilement' },
    variable: { n: 'Dépense variable', ic: '🎚️', d: 'Une dépense qui revient souvent, mais dont le montant change.', ex: 'Les courses : 140 € une semaine, 110 € la suivante.', f: 'dépenses? variables?' },
    occasionnelle: { n: 'Dépense occasionnelle', ic: '🎁', d: 'Une dépense qui arrive de temps en temps.', ex: 'Un cadeau d’anniversaire, les vacances, une paire de baskets.', f: 'dépenses? occasionnelles?' },
    loyer: { n: 'Loyer', ic: '🔑', d: 'La somme payée chaque mois pour habiter un logement qui appartient à quelqu’un d’autre.', ex: 'La famille de Samia paie 850 € de loyer par mois.', f: 'loyers?' },
    assurance: { n: 'Assurance', ic: '🛡️', d: 'Tu paies une petite somme régulièrement. En échange, l’assurance paie les gros dégâts en cas d’accident.', ex: 'La machine à laver inonde le voisin : l’assurance paie les réparations.', f: 'assurances?' },
    solde: { n: 'Solde', ic: '⚖️', d: 'Ce qui reste : l’argent qui entre moins l’argent qui sort. Il peut être positif ou négatif.', ex: '1 200 € qui entrent, 1 150 € qui sortent : le solde est de +50 €.', f: 'soldes?', c: 'Ce qui entre moins ce qui sort' }
  },
  compte: {
    compte: { n: 'Compte bancaire', ic: '🏦', d: 'La banque garde ton argent et note tout ce qui entre et tout ce qui sort.', ex: 'Un compte pour les jeunes peut souvent s’ouvrir dès 12 ans, avec l’accord des parents.', f: 'comptes? bancaires?|compte en banque' },
    credite: { n: 'Créditer un compte', ic: '➕', d: 'Y mettre de l’argent. Une somme « au crédit » est une somme qui entre.', ex: 'Ta grand-mère te vire 50 € : ton compte est crédité de 50 €.', f: 'créditée?s?|au crédit|créditer', c: 'De l’argent entre sur le compte' },
    debite: { n: 'Débiter un compte', ic: '➖', d: 'En retirer de l’argent. Une somme « au débit » est une somme qui sort.', ex: 'Tu paies 9 € au cinéma avec ta carte : ton compte est débité de 9 €.', f: 'débitée?s?|au débit|débiter', c: 'De l’argent sort du compte' },
    releve: { n: 'Relevé de compte', ic: '📃', d: 'La liste de tout ce qui est entré et sorti de ton compte pendant un mois.', ex: 'On le reçoit par courrier, ou on le lit dans l’application de la banque.', f: 'relevés?(?: de compte)?' },
    virement: { n: 'Virement', ic: '➡️', d: 'De l’argent envoyé directement d’un compte à un autre.', ex: 'Un salaire est presque toujours payé par virement.', f: 'virements?' },
    prelevement: { n: 'Prélèvement', ic: '📤', d: 'Tu autorises une entreprise à prendre elle-même l’argent sur ton compte, à une date connue.', ex: 'L’abonnement de téléphone est souvent prélevé chaque mois.', f: 'prélèvements?' },
    retrait: { n: 'Retrait', ic: '🏧', d: 'Prendre des billets au distributeur avec ta carte.', ex: 'Tu retires 20 € : tu as un billet en plus dans ta poche, mais 20 € en moins sur ton compte.', f: 'retraits?' },
    crediteur: { n: 'Solde créditeur', ic: '🟢', d: 'Le solde du compte est positif : il reste de l’argent.', ex: 'Ton compte affiche +35 € : il est créditeur.', f: 'créditeurs?' },
    debiteur: { n: 'Solde débiteur', ic: '🔴', d: 'Le solde du compte est négatif : tu dois de l’argent à la banque.', ex: 'Ton compte affiche −12 € : il est débiteur.', f: 'débiteurs?' },
    decouvert: { n: 'Découvert', ic: '🕳️', d: 'Le compte passe sous 0 €. Si la banque l’accepte, on parle de « découvert autorisé ». Ce n’est pas un cadeau : elle te prête cet argent et te fait payer.', ex: 'Tu as 30 € et tu paies 80 € : tu es à découvert de 50 €.', f: 'découverts?(?: autorisés?)?', c: 'Le compte passe sous 0 €, et ça coûte de l’argent' },
    agios: { n: 'Agios', ic: '💸', d: 'Les intérêts que la banque te fait payer quand ton compte est à découvert.', ex: 'Plus le découvert est grand et plus il dure, plus les agios sont élevés.', f: 'agios', c: 'Les intérêts à payer quand on est à découvert' }
  },
  epargne: {
    epargne: { n: 'Épargne', ic: '🐷', d: 'L’argent que tu mets de côté au lieu de le dépenser.', ex: 'Avec 30 € mis de côté chaque mois, tu as 360 € au bout d’un an.', f: 'épargne|épargner', c: 'L’argent mis de côté' },
    precaution: { n: 'Épargne de précaution', ic: '☂️', d: 'Une réserve gardée pour les imprévus.', ex: 'La machine à laver tombe en panne : la réserve paie la nouvelle.', f: 'épargne de précaution' },
    livret: { n: 'Livret d’épargne', ic: '📗', d: 'Un compte spécial pour mettre de l’argent de côté. Il rapporte un peu chaque année et on peut reprendre son argent quand on veut.', ex: 'Le Livret A et le livret jeune sont des livrets d’épargne.', f: 'livrets? d’épargne|livrets? jeunes?|Livrets? A|livrets?' },
    interets: { n: 'Intérêts', ic: '🌱', d: 'Le prix de l’argent prêté. Quand tu épargnes, la banque t’en verse. Quand tu empruntes, c’est toi qui en paies.', ex: 'Tu places 100 € à 2 % : au bout d’un an, tu reçois 2 € d’intérêts.', f: 'intérêts?', c: 'Le prix de l’argent prêté' },
    taux: { n: 'Taux d’intérêt', ic: '％', d: 'Le pourcentage qui sert à calculer les intérêts d’une année.', ex: 'Un taux de 2 % par an, c’est 2 € d’intérêts pour 100 €. Donc 6 € pour 300 €.', f: 'taux(?: d’intérêt)?', c: 'Le pourcentage qui sert à calculer les intérêts' },
    placement: { n: 'Placement', ic: '📈', d: 'Une façon d’utiliser son épargne pour qu’elle rapporte de l’argent.', ex: 'Un livret est un placement sans risque. Acheter une part d’entreprise est un placement risqué.', f: 'placements?' },
    risque: { n: 'Placement risqué', ic: '🎢', d: 'Un placement où tu peux perdre une partie de ton argent, ou même tout.', ex: 'Tu achètes une part d’entreprise 50 €. Un an après, elle vaut peut-être 70 €… ou 20 €.', f: 'risquée?s?', c: 'On n’est pas sûr de récupérer tout son argent' }
  },
  credit: {
    credit: { n: 'Crédit', ic: '🤝', d: 'De l’argent prêté par une banque. Il faut le rembourser, avec des intérêts en plus. On dit aussi « prêt » ou « emprunt ».', ex: 'Attention, ce mot a deux sens : « au crédit » d’un compte veut dire que de l’argent entre. Rien à voir avec un prêt !', f: 'crédits?|emprunts?' },
    capital: { n: 'Capital', ic: '🧱', d: 'La somme que tu empruntes, sans les intérêts.', ex: 'Tu empruntes 400 € et tu rembourses 420 € : le capital est de 400 €, les intérêts de 20 €.', f: 'capital', c: 'La somme empruntée, sans les intérêts' },
    mensualite: { n: 'Mensualité', ic: '🗓️', d: 'La somme remboursée chaque mois.', ex: '12 mensualités de 106 €, cela fait 1 272 € en tout.', f: 'mensualités?', c: 'La somme remboursée chaque mois' },
    cout: { n: 'Coût du crédit', ic: '🧮', d: 'Ce que tu paies en plus de la somme empruntée.', ex: 'Tu empruntes 1 200 € et tu rembourses 1 272 € : le crédit te coûte 72 €.', f: 'coût du crédit', c: 'Ce qu’on paie en plus de la somme empruntée' },
    surendettement: { n: 'Surendettement', ic: '🆘', d: 'Avoir trop de dettes pour pouvoir les rembourser.', ex: 'La Banque de France aide gratuitement les personnes dans cette situation.', f: 'surendettement', c: 'Avoir trop de dettes pour pouvoir les rembourser' }
  },
  paiement: {
    especes: { n: 'Espèces', ic: '🪙', d: 'Les pièces et les billets. On dit aussi « argent liquide ».', ex: 'Un commerçant peut refuser plus de 50 pièces d’un coup.', f: 'espèces|argent liquide' },
    filigrane: { n: 'Filigrane', ic: '💡', d: 'Une image cachée dans le papier du billet. On la voit seulement quand la lumière passe à travers.', ex: 'Mets un vrai billet devant une fenêtre : un portrait apparaît.', f: 'filigrane', c: 'L’image d’un billet qu’on voit à la lumière' },
    hologramme: { n: 'Hologramme', ic: '✨', d: 'Une image brillante qui change quand on incline le billet.', ex: 'Sur un vrai billet, elle est dans la bande argentée, sur le côté.', f: 'hologramme' },
    sanscontact: { n: 'Paiement sans contact', ic: '📶', d: 'On pose la carte ou le téléphone sur l’appareil, sans taper de code. Avec une carte, c’est possible jusqu’à 50 € par achat.', ex: 'Pratique pour une baguette… mais aussi pour un voleur qui trouverait ta carte.', f: 'sans contact' },
    titulaire: { n: 'Titulaire', ic: '👤', d: 'La personne à qui appartient la carte ou le compte.', ex: 'Son nom est écrit sur la carte.', f: 'titulaires?' },
    cryptogramme: { n: 'Cryptogramme', ic: '🔢', d: 'Les 3 chiffres écrits au dos de la carte. On te les demande pour payer sur Internet.', ex: 'Avec le numéro, la date et ces 3 chiffres, quelqu’un pourrait acheter à ta place. Ne les donne jamais par message.', f: 'cryptogramme', c: 'Les 3 chiffres au dos de la carte' },
    cheque: { n: 'Chèque', ic: '✍️', d: 'Un papier signé qui donne à ta banque l’ordre de payer quelqu’un.', ex: 'On écrit la somme deux fois : en chiffres et en lettres.', f: 'chèques?', c: 'Un papier signé qui donne à la banque l’ordre de payer' },
    beneficiaire: { n: 'Bénéficiaire', ic: '🎯', d: 'La personne ou l’entreprise qui va recevoir l’argent.', ex: 'Sur un chèque, on écrit son nom après « à l’ordre de ».', f: 'bénéficiaires?' },
    opposition: { n: 'Faire opposition', ic: '🛑', d: 'Demander à la banque de bloquer ta carte perdue ou volée.', ex: 'On le fait tout de suite, par téléphone ou dans l’application. Après, la carte ne marche plus.', f: 'opposition', c: 'Demander à la banque de bloquer une carte perdue' }
  },
  arnaques: {
    arnaque: { n: 'Arnaque', ic: '🎭', d: 'Un mensonge fait pour te prendre ton argent ou tes codes. On dit aussi « escroquerie ».', ex: '« Bravo, tu as gagné un téléphone ! Paie juste 2 € de livraison. »', f: 'arnaques?|escroqueries?|escrocs?' },
    hameconnage: { n: 'Hameçonnage', ic: '🎣', d: 'Un faux message qui imite une banque, un livreur ou un ami, pour voler tes codes.', ex: 'Comme à la pêche : le message est l’appât, et le poisson… c’est toi !', f: 'hameçonnage', c: 'Un faux message qui imite une banque ou un livreur' },
    coordonnees: { n: 'Coordonnées de la carte', ic: '🔐', d: 'Le numéro de la carte, sa date de fin et les 3 chiffres au dos.', ex: 'Une banque ne te les demandera jamais par message, ni au téléphone.', f: 'coordonnées de la carte|coordonnées de ta carte', c: 'Le numéro, la date et les 3 chiffres de la carte' },
    https: { n: 'https et cadenas', ic: '🔒', d: 'Ils montrent que personne ne peut lire ce que tu envoies au site. Mais ils ne disent pas si le vendeur est honnête !', ex: 'Un site d’arnaque peut aussi avoir un cadenas. Il faut donc aussi bien lire l’adresse.', f: 'https|cadenas', c: 'Il montre que la connexion au site est protégée' },
    mule: { n: 'Mule', ic: '🐴', d: 'Une personne qui prête son compte pour faire passer l’argent d’un voleur, parfois sans le savoir.', ex: '« Reçois 500 € sur ton compte, renvoie 450 € et garde le reste. » C’est interdit par la loi, même si tu ne savais pas d’où venait l’argent.', f: 'mules?', c: 'Celui qui prête son compte pour faire passer l’argent d’un voleur' },
    signaler: { n: 'Signaler', ic: '📣', d: 'Prévenir un service officiel qu’un message est une arnaque.', ex: 'Pour un SMS suspect, on le transfère au 33700. C’est gratuit.', f: 'signaler|33700' }
  }
};
