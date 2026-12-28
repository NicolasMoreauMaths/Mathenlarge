// Les textes de l'histoire. Jamais de mot qui suppose que l'élève est une fille ou un garçon.
export const INTRO = [
  ['Philomène', "Ah, te voilà ! C'est toi, la relève du bureau des cartes ? Regarde un peu ce qu'il en reste."],
  ['Philomène', "Hier encore, il y avait neuf îles. Cette nuit, Aristide, notre cartographe, a tout effacé. Et ce qui n'est plus sur la carte devient du papier."],
  ['Environ', "Il est parti avec environ douze crayons, environ à minuit !"],
  ['Philomène', "Lui, c'est Environ. Une mouette serviable. Mais n'écoute jamais ses mesures."],
  ['Philomène', "Prends mon bateau. Une île bien mesurée revient dans le monde : deux relevés justes, et elle retrouve ses couleurs. Ici, le monde fait exactement ce que tu calcules."]
];
export const ACCUEIL = {
  port: [['Philomène', "On commence chez moi. Mes pontons ont été repliés. Dis-moi leur longueur, je déroule. Pile ce que tu dis, pas un centimètre de plus."]],
  falaises: [['Firmin', "Bienvenue aux Deux-Falaises ! Ici on vit en haut, et on arrive en bas. Autant dire qu'on aime les échelles."], ['Firmin', "Je les fabrique sur mesure. La dernière fois, il manquait vingt centimètres. Mon frère s'en souvient, l'eau aussi."]],
  geants: [['Léontine', "Chut, ils posent. Ce sont mes clients : des géants de bois, très chics."], ['Léontine', "Je leur dois un chapeau chacun. Mais je ne vais pas grimper dessus avec un mètre ruban, ce serait vexant. Trouve leur hauteur depuis le sol."]],
  phare: [['Ferdinand', "Cinquante ans que je garde ce phare. Le vent l'a mis tout de travers."], ['Ferdinand', "On me dit : « à l'œil, c'est droit ». À l'œil, moi, j'ai déjà épousé la mauvaise jumelle. Alors on mesure."]],
  citernes: [['Rosalba', "Attention où tu marches, tout est vide ! Mes citernes n'ont plus une goutte."], ['Rosalba', "L'eau douce est rare ici. J'en verse juste ce que tu demandes. Trop peu, tu restes au fond. Trop, tu me le gaspilles."]],
  marees: [['Gildas', "Écluse ! Pardon, l'habitude. Ici, tout est une question de moment."], ['Gildas', "Une porte qui s'ouvre trop tôt se referme trop tôt. Trop tard, et boum. J'ai déjà changé quatorze radeaux."]],
  balance: [['Théodule', "Chez moi, tout se pèse. Mais l'étiquette de ces caisses s'est effacée avec la carte."], ['Théodule', "La balance, elle, ne ment pas. Tant que tu fais la même chose des deux côtés, elle reste d'accord avec toi."]],
  feux: [['Ysaure', "Recule un peu. Encore. Voilà."], ['Ysaure', "Mes feux vont exactement où on les envoie. C'est toute la beauté du métier. Et tout le danger."]],
  dernier: [['Aristide', "Tu n'aurais pas dû venir. Ce phare n'est sur aucune carte. Je l'ai laissé blanc exprès."], ['Aristide', "Une carte vide n'a pas d'erreur. J'en avais assez de me tromper."], ['Environ', "Il s'est trompé environ mille fois !"], ['Aristide', "Le phare est éteint depuis des années. Personne ne me dira comment le mesurer. À toi non plus, je ne dirai rien."]]
};
export const MERCI = {
  port: [['Philomène', "Mon port a retrouvé ses couleurs ! Va voir les autres, dans l'ordre que tu veux. Tout le monde attend."]],
  falaises: [['Firmin', "Regarde-moi ça, tout tient ! Mon frère va enfin accepter de sortir."]],
  geants: [['Léontine', "Quelle allure ils ont. Tu sais, Aristide aussi les mesurait. Il s'excusait chaque fois qu'il se trompait. Même devant les statues."]],
  phare: [['Ferdinand', "Droit comme un i ! Aristide venait souvent ici le soir. Il regardait vers le nord-est. Il y a un phare, là-bas, dont il ne parlait jamais."]],
  citernes: [['Rosalba', "Pas une goutte perdue. Tiens, bois un coup, c'est toi qui l'as calculé."]],
  marees: [['Gildas', "Au bon moment, au bon endroit. Tu me ferais presque ranger mes radeaux de rechange."]],
  balance: [['Théodule', "Juste. J'aime ce mot. Aristide disait qu'une erreur, ça pèse. Je lui ai répondu que ça se retire des deux côtés."]],
  feux: [['Ysaure', "Oh, la belle bleue ! De là-haut, on voit une lueur au nord-est. Je croyais qu'il n'y avait rien."]]
};
export const OUVERTURE = [['Philomène', "Le vent a tourné ! La brume se lève au nord-est. Il y a une dernière île, et une lumière à la fenêtre."], ['Environ', "C'est à environ… Non. Mesure, toi."]];
export const DERNIER_MOT = [null, [['Aristide', "La bonne hauteur. Et je ne t'ai rien dit. Comment as-tu su quoi mesurer ?"]], [['Aristide', "Le câble tient. J'avais fait ce calcul, il y a vingt ans. Je n'ai jamais osé l'essayer."]]];
export const FIN = err => [
  ['Aristide', "La lampe brûle. Vingt ans que je n'avais pas vu la mer d'ici, la nuit."],
  ['Aristide', "Dis-moi. Toutes ces îles, là-bas, avec leurs couleurs… Combien d'essais ratés, pour en arriver là ?"],
  ...(err ? [['Environ', `Environ ${Math.max(10, Math.round(err / 10) * 10)} !`], ['Philomène', `${err}, exactement. J'ai tout noté dans le journal de bord.`], ['Aristide', `${err === 1 ? 'Un essai raté' : err + ' essais ratés'}. Et la carte est juste.`]] : [['Philomène', "Aucun. J'ai vérifié deux fois."], ['Aristide', "Aucun ! Alors il te reste la meilleure partie à découvrir : se tromper, et recommencer."]]),
  ['Aristide', "J'ai effacé la mienne parce qu'elle avait des ratures. Je croyais qu'une bonne carte n'en avait pas."],
  ['Aristide', "Une rature, c'est un endroit où quelqu'un a vérifié. Tiens. Signe en bas. C'est ta carte, maintenant."]
];
export const JOURNAL = [
  ["Premier jour", "On m'a confié la carte de l'archipel. Neuf îles, un crayon, une corde. J'ai promis de ne jamais me tromper. Quelle drôle de promesse."],
  ["Le pont", "J'ai écrit cinq mètres. Il en fallait cinq mètres vingt. Le frère de Firmin est tombé à l'eau. Il a ri. Pas moi."],
  ["La mouette", "Une mouette me suit partout et crie des nombres au hasard. Je l'ai appelée Environ. Elle se trompe toute la journée, et elle dort très bien la nuit."],
  ["La gomme", "J'ai usé ma quatrième gomme. Rosalba dit que ma carte est la plus propre du monde. Elle ne voit pas le papier, dessous, qui devient tout mince."],
  ["Les questions", "Les enfants du port me demandent : « Comment tu fais pour ne jamais te tromper ? » Je n'ai pas osé répondre. J'ai caché mes brouillons."],
  ["Le dernier phare", "J'ai trouvé une île au nord-est, avec un phare éteint. Je ne l'ai dite à personne. Et si je la dessinais mal ?"],
  ["La nuit", "Si je n'écris rien, rien n'est faux. J'ai pris la gomme. J'ai commencé par Port-Juste."],
  ["Pour la relève", "Si tu lis ceci, c'est que tu navigues sur du papier. Pardon. Garde tes brouillons, toi. Montre-les."]
];
// Les bouteilles : placer un nombre sur une corde graduée, sans calcul posé. [nombre écrit, valeur, début, fin]
export const CORDES = {
  4: [[['3/4', .75, 0, 1], ['−2,5', -2.5, -5, 5], ['√50', Math.sqrt(50), 0, 10]], [['7/4', 1.75, 0, 3], ['−0,8', -.8, -2, 2], ['25 % de 60', 15, 0, 60]], [['2³', 8, 0, 20], ['5/3', 5 / 3, 0, 3], ['−7 + 4', -3, -10, 10]], [['√20', Math.sqrt(20), 0, 10], ['1/3', 1 / 3, 0, 1], ['10² ÷ 4', 25, 0, 100]], [['−3 × (−2)', 6, -10, 10], ['11/5', 2.2, 0, 4], ['√90', Math.sqrt(90), 0, 12]], [['3 × 10²', 300, 0, 1000], ['−5/2', -2.5, -4, 0], ['2/3 de 90', 60, 0, 100]], [['10⁻¹', .1, 0, 1], ['√2', Math.SQRT2, 0, 3], ['−9 − (−4)', -5, -10, 10]], [['π', Math.PI, 0, 5], ['5²', 25, 0, 40], ['1/2 + 1/4', .75, 0, 2]]],
  3: [[['√50', Math.sqrt(50), 0, 10], ['−7/4', -1.75, -3, 3], ['15 % de 80', 12, 0, 40]], [['2⁵', 32, 0, 50], ['√3', Math.sqrt(3), 0, 3], ['5/6', 5 / 6, 0, 1]], [['10⁻¹', .1, 0, 1], ['(−3)²', 9, -10, 10], ['cos(60°)', .5, 0, 1]], [['4,2 × 10²', 420, 0, 1000], ['1/2 + 1/3', 5 / 6, 0, 2], ['√90', Math.sqrt(90), 0, 12]], [['−3²', -9, -10, 10], ['f(2) si f(x) = −2x + 5', 1, -5, 5], ['80 baissé de 25 %', 60, 0, 100]], [['5 × 10⁻²', .05, 0, .2], ['√(9 + 16)', 5, 0, 10], ['tan(45°)', 1, 0, 2]], [['2⁻²', .25, 0, 1], ['π²', Math.PI ** 2, 0, 15], ['−5/3', -5 / 3, -3, 0]], [['3/4 de 3/4', .5625, 0, 1], ['√200', Math.sqrt(200), 0, 20], ['1,2 × 1,2', 1.44, 0, 2]]]
};
