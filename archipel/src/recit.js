// Tout ce qui se dit et se lit. T : les nombres de l'île (voir maths.js), E : l'état de la partie.
// Une réplique : [qui, texte, info]. info : la clé d'une information notée dans le carnet.
import { f } from './maths.js';
export const GENS = {
  moi: { nom: 'Toi', voix: 300 }, capitaine: { nom: 'Capitaine Environ', voix: 150 }, rabot: { nom: 'Rabot', voix: 105 }, dentelle: { nom: 'Dentelle', voix: 250 },
  osselet: { nom: 'Papi Osselet', voix: 190 }, olive: { nom: 'Olive', voix: 330 }, dob: { nom: 'Do Majeur', voix: 220 }, sanssouci: { nom: 'Sans-Souci', voix: 175 }, ernest: { nom: 'Ernest', voix: 620 }, chien: { nom: 'Virgule', voix: 500 }, perle: { nom: 'Perle', voix: 310 }, boulon: { nom: 'Boulon', voix: 170 }, capre: { nom: 'Câpre', voix: 130 }, nacre: { nom: 'Nacre', voix: 270 }
};
const n = x => `<b>${x}</b>`, m = x => n(f(x) + ' m');
// ── Le carnet : ce qu'on sait, et de qui on le tient. flou : une estimation du capitaine ──
export const INFOS = {
  hCap: { l: 'echelle', q: 'le capitaine', flou: 1, t: () => `La falaise fait ${n('environ 6 m')}.` },
  h: { l: 'echelle', q: 'Papi Osselet', t: T => `De l'herbe d'en haut jusqu'au sol d'en bas, sa corde fait ${m(T.h)} pile.` },
  vase: { l: 'echelle', q: 'Rabot', t: () => "Au pied de la falaise, c'est de la vase. Une échelle s'y enfonce : il faut la poser au bord, sur le dur." },
  angle: { l: 'echelle', q: 'Rabot', t: T => `Ses échelles se posent à ${n(T.a + '°')} du sol. Plus couchées, elles glissent. Plus droites, elles basculent.` },
  crochets: { l: 'echelle', q: 'Rabot', t: () => "Le bout de l'échelle a deux crochets : ils doivent arriver pile au bord de la falaise." },
  wCap: { l: 'pont', q: 'le capitaine', flou: 1, t: () => `La rivière fait ${n("une dizaine de mètres")}.` },
  filin: { l: 'pont', q: 'Dentelle', t: T => `Le filin est bien tendu, du haut du mât jusqu'à l'anneau de l'autre rive. Il mesure ${m(T.c)}.` },
  bandes: { l: 'pont', q: 'Dentelle', t: () => `Sur le mât, chaque bande de couleur mesure ${n('50 cm')}.` },
  visee: { l: 'pont', q: 'Dentelle', t: () => "Depuis la ligne blanche, on recule jusqu'à ce que le poteau rouge O cache le palmier A." },
  taille: { l: 'geant', q: 'Olive', t: () => `Tu mesures ${n('1,60 m')}.` },
  oeil: { l: 'geant', q: 'Olive', t: () => `Tes yeux sont à ${n('1,50 m')} du sol.` },
  ombre: { l: 'geant', q: 'Do Majeur', t: () => "L'ombre du géant s'arrête juste avant sa couverture. Ici, toutes les ombres penchent du même côté." },
  hgCap: { l: 'geant', q: 'le capitaine', flou: 1, t: () => `La statue fait ${n('environ 5 m')}.` },
  lentille: { l: 'geant', q: 'Do Majeur', t: () => 'La lentille du phare est posée sur le chapeau du géant. Il faut arriver pile à sa hauteur.' },
  rebord: { l: 'bassin', q: 'Papi Osselet', t: T => `Du pont du radeau jusqu'au rebord de la corniche, il y a ${m(T.r)}.` },
  pompe: { l: 'bassin', q: 'une plaque', t: T => T.niv == 4 ? 'La pompe de Gustave se règle en litres.' : `La pompe de Gustave verse ${n(f(T.q) + ' L')} par seconde.` },
  forme: { l: 'bassin', q: 'Papi Osselet', t: T => T.niv == 4 ? 'Le bassin est un pavé droit. Le radeau prend toute la place.' : 'La cuve est un cylindre. Le radeau prend toute la place.' },
  vCap: { l: 'bassin', q: 'le capitaine', flou: 1, t: T => T.niv == 4 ? `Il faut verser ${n('dans les 50 000 L')}.` : `Il faut pomper ${n('un bon moment')}.` },
  poids: { l: 'lift', q: 'une balance', t: () => `Avec ton sac, tu pèses ${n('45 kg')}.` },
  cabine: { l: 'lift', q: 'une plaque', t: T => `La cabine vide pèse ${n(T.cab + ' kg')}.` },
  contre: { l: 'lift', q: 'une plaque', t: () => 'Le contrepoids doit peser exactement autant que la cabine et la personne dedans.' },
  balance: { l: 'lift', q: 'tes yeux', t: T => T.niv == 4 ? `La balance est en équilibre. À gauche : ${n(T.ea + ' caisses et ' + T.eb + ' kg')}. À droite : ${n(T.ec + (T.ec > 1 ? ' caisses' : ' caisse') + ' et ' + T.ed + ' kg')}.` : `La balance est en équilibre. À gauche : ${n(T.ea + ' filets')}, avec dans chacun ${n('1 caisse et ' + T.eb + ' kg')}. À droite : ${n(T.ec + (T.ec > 1 ? ' caisses' : ' caisse') + ' et ' + T.ed + ' kg')}.` },
  pareilles: { l: 'lift', q: 'une plaque', t: () => 'Toutes les caisses ont la même masse.' },
  poidsLibres: { l: 'lift', q: 'tes yeux', t: () => `À côté du plateau : 6 caisses, et des poids de ${n('5 kg, 2 kg, 2 kg et 1 kg')}.` },
  vitesse: { l: 'phare', q: "une lettre de l'équipage", t: T => `Leur bateau avance à ${n(f(T.kmh) + ' km/h')}, toujours à la même vitesse.` },
  huile: { l: 'phare', q: "une lettre de l'équipage", t: () => "Il ne reste d'huile que pour un seul éclair. Il faut allumer quand ils arrivent à la passe, ni avant, ni après." },
  carte: { l: 'phare', q: 'la carte marine', t: T => T.niv == 4 ? `Du bateau à la passe : ${n(f(T.cm) + ' cm')} sur la carte. 1 cm représente ${n(T.ech + ' m')}.` : `Du phare à la passe : ${n(f(T.cm) + ' cm')} sur la carte. 1 cm représente ${n(T.ech + ' m')}.` },
  hautPhare: { l: 'phare', q: 'une plaque', t: T => `La lampe est à ${m(T.SH)} au-dessus de la mer.` },
  aplat: { l: 'phare', q: 'une plaque', t: () => "À 0°, la lampe éclaire droit devant, à l'horizontale. On l'incline vers la mer." }
};
export const LIEUX = { echelle: 'La falaise', pont: 'La rivière', geant: 'Le géant', bassin: 'Le bassin', lift: 'Le monte-charge', phare: 'Le phare' };
// Le journal du capitaine : des pages cachées sur l'île
export const PAGES = [
  ['Jour 1', "Aujourd'hui, j'ai compté 100 pas de la plage à la falaise. En vérité, il y en avait 104. Mais 100, c'est plus joli."],
  ['Jour 12', "J'ai dit à Rabot de couper six planches de deux mètres, à la louche. La table a trois pieds au sol. Le quatrième regarde."],
  ['Jour 30', "Quelque chose de bizarre. Ce matin, la colline derrière chez moi était toute pâle. On aurait dit un dessin pas fini."],
  ['Jour 58', "Plus j'arrondis, plus l'île s'efface. Je n'ai rien dit à l'équipage. J'ai répondu : « c'est la brume, environ »."],
  ['Jour 91', "Je sais bien pourquoi je dis « environ ». Si je donne un vrai nombre et qu'il est faux, tout le monde le voit. Avec « environ », personne ne peut dire que je me suis trompé."],
  ['Jour 120', "Le bateau de secours est passé hier soir. Le phare était éteint, à cause de moi. Il est reparti. Il faudrait quelqu'un qui ose mesurer."]
];
export const CROQUIS = { echelle: 'triangle', pont: 'pont', geant: 'geant', bassin: 'bloc', lift: 'balance', phare: 'phare' };

// ── Ce que disent les habitants ────────────────────────────────────────────
// Chaque personne : fonction (E, T) → { dit: [répliques], sujets: [[question, [répliques]]] }. E.ok(x) : le problème x est réglé.
export const PAROLES = {
  capitaine: (E, T) => E.fin ? { dit: [['capitaine', "Tu sais quoi ? Ce matin, j'ai mesuré ma barbe. Vingt-trois centimètres. Pas « environ ». Vingt-trois."]] } : E.ok('lift') ? { dit: [['capitaine', "Tu es à deux doigts du phare ! Enfin… combien font deux doigts, au juste ?"]] } : {
    dit: E.vu('capitaine') ? [['capitaine', 'Alors, moussaillon ? Ça avance ? Environ ?'], ...(E.but ? [['ernest', 'Croaa ! ' + E.but]] : [])] : [],
    sujets: [
      ['La falaise ?', [['capitaine', "Le sentier s'est écroulé. Il faut une échelle ! La falaise fait… bah… environ six mètres.", 'hCap'], ['capitaine', "J'ai déjà fait couper trois échelles à cette mesure. Elles servent de barrière, maintenant."]]],
      ['La rivière ?', [['capitaine', 'La passerelle est trop courte depuis que je l\'ai réparée. La rivière fait une dizaine de mètres, à vue de nez.', 'wCap'], ['ernest', 'Croaa ! Grand nez, petite passerelle !']]],
      ...(E.vu('dob') || E.ok('pont') ? [['Ta statue ?', [['capitaine', "Ma statue ! Environ cinq mètres de pure élégance.", 'hgCap'], ...(T.niv == 3 && !E.a('sextant') ? [['capitaine', "Tiens, prends mon sextant. Ça mesure les angles. Moi, je m'en sers pour ouvrir les noix de coco.", '+sextant']] : [])]]] : []),
      ...(E.ok('echelle') && !E.ok('bassin') ? [['Le bassin, là-haut ?', [['capitaine', T.niv == 4 ? "Le radeau ? On verse dans les cinquante mille litres et ça monte. Ou ça déborde. C'est vivant, l'eau." : "Le radeau ? On pompe un bon moment et ça monte. Ou ça déborde. C'est vivant, l'eau.", 'vCap']]]] : []),
      ['Pourquoi tout est pâle, là-bas ?', [['capitaine', "Ça ? C'est… la brume. Environ de la brume."], ['ernest', 'Croaa ! Menteur ! Pas mesuré, effacé ! Pas mesuré, effacé !'], ['capitaine', "Ernest, tais-toi. … Bon. L'île s'efface là où plus personne n'a de vraies mesures. Et ici, on n'en a plus beaucoup."]]]
    ]
  },
  rabot: (E, T) => ({
    dit: E.ok('echelle') ? [['rabot', E.fin ? "J'ai fini la table. Quatre pieds. Au sol. En même temps. J'en ai pleuré." : "Une échelle à la bonne taille… J'avais oublié ce que ça faisait."]] : E.vu('rabot') ? [['rabot', "Alors ? Tu l'as, ta longueur ?"]] : [['rabot', "Moi, c'est Rabot. Tu veux une échelle ? Tu me dis un nombre, je coupe ce nombre. Pas plus, pas moins."], ['rabot', "Les deux crochets du bout doivent arriver pile au bord de la falaise.", 'crochets'], T.niv == 4 ? ['rabot', "En bas, c'est de la vase. Une échelle s'y enfonce : pose la tienne au bord de la mare, sur le dur.", 'vase'] : ['rabot', `Et mes échelles se posent à ${T.a}° du sol. Plus couchées, elles glissent. Plus droites, elles basculent.`, 'angle'], ['rabot', "Alors ne me dis pas « environ ». Mesure, calcule, et reviens me voir."]],
    sujets: E.ok('echelle') ? [] : [
      ['Tes échelles ?', [['rabot', "Deux crochets au bout. Ils doivent attraper le bord de la falaise. Trop court, ils grattent le vide. Trop long, ça dépasse et ça retombe.", 'crochets'], T.niv == 4 ? ['rabot', "Et en bas, c'est de la vase. Une échelle posée dedans, elle coule. Pose-la au bord de la mare, sur le dur.", 'vase'] : ['rabot', `Et mes échelles se posent à ${T.a}° du sol. Plus couchées, elles glissent. Plus droites, elles basculent. J'ai deux bosses qui le prouvent.`, 'angle']]],
      ['Tu es… un requin ?', [['rabot', "Charpentier-requin. Un ancêtre a mangé un établi."], ['rabot', "Il paraît qu'il a trouvé ça très bon."]]]
    ]
  }),
  osselet: (E, T) => E.ok('bassin') ? { dit: [['osselet', E.fin ? "Trois siècles de vigie, et voilà enfin un bateau. Je l'ai vu en premier, note-le bien." : "Là-haut, sur la corniche, tu verras Sans-Souci. Un peu de patience : c'est quelqu'un qui a perdu la tête."]] } : E.ok('echelle') ? {
    dit: E.vu('osselet2') ? [['osselet', 'Je suis tombé dans ce bassin onze fois. Je le connais par cœur. Enfin, façon de parler.']] : [['osselet', "Oh, de la visite ! La dernière fois, c'était en 1723."], ['osselet', "Tu veux aller au phare ? D'abord la corniche. Ce radeau y monte quand le bassin se remplit."]],
    sujets: [
      ['La hauteur du rebord ?', [['osselet', `Du pont du radeau jusqu'au rebord : ${f(T.r)} mètres. Je l'ai mesurée en tombant. Plusieurs fois.`, 'rebord']]],
      ['Le bassin ?', [['osselet', T.niv == 4 ? "Un beau pavé droit, avec un radeau qui prend toute la place. La longueur et la largeur ? Tu as une corde, non ?" : "Un beau cylindre, avec un radeau qui prend toute la place. Sa taille ? Tu as une corde, non ?", 'forme']]],
      ['Qui actionne la pompe ?', [['osselet', "Gustave. Il vit dans la réserve d'eau. Il est timide, mais très précis."]]]
    ]
  } : { dit: [['osselet', "Ohé, en bas ! C'est moi, là-haut ! Papi Osselet, vigie !"], ['osselet', `Ma corde pend jusqu'à terre. De l'herbe jusqu'au sol, elle fait ${f(T.h)} mètres pile. J'ai eu trois cents ans pour vérifier.`, 'h'], ['osselet', "Ne grimpe pas dessus, elle tient avec de la salive. Et je n'ai plus de salive."]] },
  dentelle: (E, T) => ({
    dit: E.ok('pont') ? [['dentelle', "Une passerelle qui touche les deux bords. C'est tellement chic."]] : E.vu('dentelle') ? [['dentelle', 'Alors, cette rivière ? Elle est large comment, en vrai ?']] : [['dentelle', 'Bonjour ! Dentelle. Je garde la passerelle.'], ['dentelle', "Enfin, le bout de passerelle. Le capitaine l'a coupée « à une dizaine de mètres ». Do attend de l'autre côté depuis. On entend son luth. Tout le temps."]],
    sujets: E.ok('pont') ? [] : [
      ...(T.niv == 4 ? [
        ['Ce câble, là-haut ?', [['dentelle', `Mon filin ! Tendu du haut du mât jusqu'à l'anneau, sur l'autre rive. Il fait ${f(T.c)} mètres, c'est écrit sur la bobine.`, 'filin']]],
        ['Et le mât ?', [['dentelle', "Tu vois les bandes de couleur ? Chacune mesure cinquante centimètres. Je les ai peintes au ruban, tu penses bien.", 'bandes']]]
      ] : [
        ['Personne ne l\'a mesurée ?', [['dentelle', "Mon grand-père, si. Sans se mouiller ! Il se mettait sur la ligne blanche, là-bas, et il reculait jusqu'à ce que le poteau rouge cache le palmier d'en face.", 'visee'], ['dentelle', "Alors il plantait un piquet, il sortait sa corde, et il faisait des petits calculs en sifflotant."]]]
      ]),
      ['La passerelle ?', [['dentelle', "Tourne la manivelle, elle se déplie. Puis elle s'abat sur l'autre rive. Trop courte, elle plonge. Trop longue, elle cogne la marche de pierre d'en face et elle revient. Fort."]]],
      ['Pourquoi « Dentelle » ?', [['dentelle', "J'ai trois cents dents et j'adore les napperons."]]]
    ]
  }),
  olive: (E, T) => ({
    dit: E.vu('olive') ? [['olive', E.fin ? 'Ce soir, soupe de fête ! Avec 12 carottes. Douze ! Je les ai comptées !' : 'Encore toi ! Tu as mangé, au moins ?']] : [['olive', "Moi c'est Olive, la cuisine ! Ma recette dit « environ une cuillère de sel ». J'ai salé la soupe avec une pelle."], ['olive', "Viens par là, que je te mesure. Je mesure tous les gens que je nourris."]],
    sujets: [
      [E.vu('taille') ? 'Tu peux me remesurer ?' : 'Me mesurer ?', [['olive', T.niv == 4 ? 'Debout contre la porte… Un mètre soixante, tout pile !' : "Debout contre la porte… Un mètre soixante. Et tes yeux sont à un mètre cinquante du sol.", T.niv == 4 ? 'taille' : 'oeil'], ['olive', "Et sur la balance à jambons : quarante-cinq kilos, avec ton sac.", 'poids']]],
      ['Le capitaine ?', [['olive', "Il arrondit tout. Mon anniversaire, il me le souhaite « vers le printemps »."], ['olive', "Il a caché des pages de son journal un peu partout sur l'île. Virgule, le chien, les sent de loin."]]]
    ]
  }),
  dob: (E, T) => ({
    dit: E.a('lentille') ? [['dob', "Tu l'as décoiffé ! J'en ferai une chanson. En la mineur."]] : E.vu('dob') ? [['dob', 'Je cherche une rime à « géant ». Pour le moment, j\'ai « flan ».']] : [['dob', "Quelqu'un ! Enfin ! Ça fait des semaines que je chante pour une statue. Elle applaudit très mal."], ['dob', "Tu vois ce qui brille, sur son chapeau ? C'est la lentille du phare. Le capitaine l'a posée là pour « faire plus grand ».", 'lentille']],
    sujets: E.a('lentille') ? [] : [
      T.niv == 4 ? ['Tu fais la sieste ici ?', [['dob', "Juste au bout de l'ombre du géant. À cette heure-ci, elle s'arrête pile au bord de ma couverture.", 'ombre'], ['dob', "La mienne est toute petite. Pourtant c'est le même soleil. J'en ai fait un couplet."]]] : ['Comment on mesure ça ?', [['dob', "Le capitaine vise les étoiles avec un drôle d'instrument, le sextant. Il doit traîner dans ses affaires, au village."]]],
      ['Et l\'élévateur ?', [['dob', "Il monte à la hauteur que tu lui donnes. Trop bas, tu ne touches que son nez. Trop haut, tu rates le chapeau en descendant. J'ai essayé. J'ai aussi essayé avec une échelle, un arbre, et ma dignité."]]]
    ]
  }),
  perle: () => ({ dit: [['perle', ["Depuis mon radeau, j'ai vu l'île reprendre des couleurs. Il fallait que je voie ça de près.", "Ici, on m'a dit « rendez-vous à 14 h 10 ». Pas « vers 14 h ». J'ai failli pleurer.", 'Tu as essayé le trampoline ? Je monte à trois mètres. Trois mètres vingt, pardon.'][Math.floor(Math.random() * 3)]]] }),
  boulon: () => ({ dit: [['boulon', ['Je répare tout ce qui grince. Sauf mes genoux.', "La passerelle ? Au centimètre près. J'ai vérifié trois fois, par plaisir.", 'Quand il reste une vis à la fin, je dors mal.'][Math.floor(Math.random() * 3)]]] }),
  capre: () => ({ dit: [['capre', ['Je compte les grains de sable. Ne me parle pas, je vais perdre le… Trop tard.', 'Oui, je suis un requin vert. Non, je ne suis pas malade.', "La plage est à tout le monde. Mais ce coquillage-là, c'est mon préféré."][Math.floor(Math.random() * 3)]]] }),
  nacre: () => ({ dit: [['nacre', ["D'ici, on voit toute l'île. Elle était si pâle, avant.", 'Les alpagas courent plus vite quand on leur chante quelque chose. Enfin, je crois.', 'Le moulin fait quatorze tours par minute. Je les ai comptés en mangeant ma tartine.'][Math.floor(Math.random() * 3)]]] }),
  sanssouci: (E, T) => E.a('tete') ? { dit: [['sanssouci', E.fin ? 'Je garde la tête sur les épaules, maintenant. C\'est reposant.' : "Une tête ! Ma tête ! Je vous vois ! Je vous parle ! Oh, comme le ciel est haut."], ['sanssouci', "Pour le monte-charge : charge le plateau d'en face, puis tire le levier. S'il pèse autant que toi et la cabine, tu montes tout en douceur."], ['sanssouci', "S'il pèse plus… c'est comme ça que j'ai perdu la tête."]] } : { muet: true, dit: [['sanssouci', "(Le squelette montre l'endroit où devrait être sa tête, puis hausse les épaules.)"], ['sanssouci', "(Il montre le plateau et la cabine, et met ses deux mains exactement à la même hauteur.)"]] }
};
export const INTRO = [['capitaine', "Terre ! … Enfin, la terre, c'est nous. Je suis le capitaine Environ. Bienvenue sur mon île !"], ['ernest', 'Croaa ! Naufragés depuis onze ans !'], ['capitaine', "Un bateau passe chaque nuit, au large. Si on rallumait le phare, là-haut, il viendrait nous chercher.", null, 'phare'], ['capitaine', "Mais tout ce que je construis s'écroule. Pourtant je mesure tout… à vue de nez."], ['capitaine', "Toi, tu as l'air de quelqu'un de précis. Prends cette corde pour mesurer, et suis Ernest : il connaît le chemin.", '+corde']];
export const FINALE = [['osselet', 'BATEAU ! BATEAU ! Je le vois ! Je le vois sans les yeux !'], ['rabot', 'Ils ont vu la lumière. Pile au bon endroit.'], ['capitaine', "Tu as fait tout ça avec une corde ?"], ['moi', 'Avec une corde, et quelques calculs.'], ['ernest', E => `Croaa ! Et ${E.nbErr} ${E.nbErr > 1 ? 'erreurs' : 'erreur'} ! J'ai compté !`], ['capitaine', E => E.nbErr ? `${E.nbErr} ${E.nbErr > 1 ? 'erreurs' : 'erreur'}. Et tu as recommencé. À chaque fois.` : 'Aucune erreur. Et moi qui n\'osais même pas essayer.'], ['capitaine', "Moi, je disais « environ » pour ne jamais avoir tort. Et à force, j'ai effacé mon île."], ['capitaine', "Demain, je mesure tout. Et si je me trompe… eh bien, je mesurerai encore."]];
