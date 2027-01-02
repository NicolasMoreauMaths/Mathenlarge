import { nb } from './regles.js';
// Les six nuits. Chaque nuit a son lieu, sa forme, ce qui la surveille et sa façon de jouer. Trois passages, un objet à rapporter.
// depart, but : en mètres le long du chemin ; plan : le chemin vu de dessus, [x, z] (sans plan : couloir droit ; mur : on monte).
// gardes : leur courbe ; menaces : drones, robots, projecteur, caméra (voir touche() dans regles.js) ; suivre : quelqu'un à suivre ; chasse : quelqu'un qui court après.
// caches : où l'on est protégé si l'on est arrêté ; abris : arbres, de tant à tant ; corniches : seuls endroits où s'arrêter ; cle : 2 s sur place ;
// grince : au plus 1 m par seconde (lent : ce qui arrive sinon) ; portes : ouvertes, ou lasers éteints, entre ces secondes ; droite : une seule vitesse ; limite : temps maximum.
// noir : on ne voit pas les gardiens avant de se lancer ; observe : les taches se dessinent pendant qu'on regarde (1 : elles restent, 2 : elles s'effacent) ; releve : on trace d'abord la course soi-même.
// t, p : le but, puis les règles, une courte phrase par ligne (46 caractères au plus, pour tenir sur un téléphone).
// visite : ce que l'on montre dans le décor avant de jouer (quoi, à combien de mètres, titre, texte).
// L'entraînement : aucun gardien, un seul geste à la fois. base : le trait déjà là ; cible, jusqu, point : ce qui clignote sur le papier.
const pres = (a, b) => Math.abs(a - b) < .51;
export const TUTO = [
  { demo: [[0, 0], [4, 6]], t: 'Regarde le papier et le couloir.', p: 'Le trait dit où est ton personnage à chaque seconde.', b: ['À 4 s, il est à 6 m de l’entrée.', 'Le point du papier et ton personnage sont toujours à la même hauteur.'] },
  { base: [[0, 0]], cible: [4, 6], t: 'À toi : va à 6 m en 4 s.', p: 'Pars du point vert et tire un trait jusqu’au rond orange. Puis appuie sur Lancer.', b: ['Il suit ton trait.', 'Plus le trait monte, plus il s’éloigne de l’entrée.'],
    juge: (C, f, ou) => f[0] >= 3.5 && pres(ou(C, 4), 6) ? null : ['Pas tout à fait.', `Le rond orange est à 4 s et 6 m. Ton trait finit à ${nb(f[0])} s et ${nb(f[1])} m.`] },
  { base: [[0, 0], [4, 6]], jusqu: 7, t: 'Maintenant, qu’il reste 3 s sur place.', p: 'Repars du bout du trait et continue jusqu’à 7 s. Il ne doit pas bouger.', b: ['Trait plat : il ne bouge plus.', 'Le temps passe, mais sa distance reste la même.'],
    juge: (C, f, ou) => f[0] < 7 ? ['Encore un peu.', `Ton trait s’arrête à ${nb(f[0])} s. Il faut aller jusqu’à 7 s.`] : ou(C, 7) === ou(C, 5) && ou(C, 5) === ou(C, 4) ? null : ['Il a bougé !', `À 4 s, il est à ${nb(ou(C, 4))} m. À 7 s, il est à ${nb(Math.round(ou(C, 7) * 10) / 10)} m. S’il ne bouge pas, sa distance ne change pas.`] },
  { base: [[0, 0], [4, 6], [7, 6]], jusqu: 12, t: 'Fais-le revenir à l’entrée.', p: 'L’entrée est à 0 m. Il doit y être à 12 s au plus tard.', b: ['Le trait descend : il revient.', 'Le temps, lui, va toujours vers la droite.'],
    juge: (C, f) => f[1] === 0 && f[0] > 7 ? null : ['Il n’est pas revenu.', `À la fin de ton trait, il est à ${nb(f[1])} m de l’entrée. L’entrée est à 0 m.`] },
  { base: [[0, 0], [1, 6], [7, 9]], fixe: 1, t: 'Et si le trait est très raide ?', p: 'Celui-ci demande 6 m en 1 s. Lance, pour voir.', b: ['Il tombe !', 'Il court au plus 4 m en 1 s. Un trait plus raide que ça, ses jambes ne suivent pas.'] },
  { base: [[0, 0], [1, 6], [7, 9]], point: 1, t: 'Répare ce trait.', p: 'Attrape le point qui clignote et déplace-le, pour que ton personnage ne tombe plus.', b: ['Tu sais tout ce qu’il faut.', 'Maintenant, il fait nuit, et le collège est fermé.'], juge: (C, f) => f[0] >= 5 ? null : ['Il manque la fin.', 'Garde le trait en entier, et déplace seulement le point qui clignote.'] },
];

export const NUITS = [
  { lieu: 'couloir', nom: 'Le couloir', objet: 'Ton sac', P: [
    { depart: 0, but: 10, cle: 4, visite: [['casier', 4, 'Le casier', 'La clé est dedans. Il te faut 2 s sur place pour la prendre.'], ['porte', 10, 'La porte du fond', 'C’est là que tu dois arriver, avec la clé.']], t: 'Prends la clé, puis va à la porte.', p: ['Casier, à 4 m : reste 2 s sur place.', 'Porte, à 10 m : c’est l’arrivée.'],
      b: ['La porte s’ouvre.', 'Au casier, ton trait était plat : le temps passe, la distance ne change pas. Donc tu ne bouges pas.'], i: 'Quand tu ne bouges pas, le temps continue d’avancer, mais ta distance reste la même.' },
    { depart: 0, but: 10, caches: [3, 7], gardes: [{ C: [[0, 10], [1, 10], [11, 0], [12, 0]] }], ronde: ['Regarde le gardien.', 'Sa courbe se trace pendant qu’il marche. Elle descend : il revient vers l’entrée.'], visite: [['garde0', 10, 'Le gardien', 'Il éclaire 4 m devant lui. Derrière lui, il ne voit rien.'], ['cache', 3, 'Une cachette', 'Arrête-toi entre ces deux meubles : il passe devant toi sans te voir.']], t: 'Va à la porte sans être vu.', p: ['Le gardien éclaire 4 m devant lui.', 'Arrêté à 3 m ou à 7 m, tu es caché.'],
      b: ['Tu récupères ton sac.', 'Là où les deux courbes se coupent, vous étiez au même endroit, au même moment. Heureusement, tu étais caché.'], i: 'Cherche à quel moment il passe devant la cachette des 3 m. Tu dois y être avant, et repartir après.' },
    { depart: 10, but: 0, caches: [3, 7], noir: 1, gardes: [{ C: [[0, 0], [4, 6], [8, 1], [12, 8]] }], visite: [['objet', 10, 'Ton sac', 'Tu l’as récupéré. Maintenant, il faut ressortir : tu pars du fond, à 10 m.']], t: 'Tu as ton sac. Reviens à l’entrée.', p: ['Le gardien est dans le noir : lis sa courbe.', 'Arrêté à 3 m ou à 7 m, tu es caché.'],
      b: ['Tu es sorti, avec ton sac !', 'Ta courbe descend : tu te rapproches de l’entrée. Plus elle est raide, plus tu vas vite.'], i: 'De 4 s à 8 s, il te tourne le dos et redescend. Tu peux le suivre, sans le rattraper.' } ] },
  { lieu: 'cour', nom: 'La cour', objet: 'Ton carnet', P: [
    { depart: 0, but: 10, plan: [[-3, 1], [-3, -2], [1, -2], [1, -5]], menaces: [{ type: 'drone', r: 1, boucle: 1, P: [[0, 3, -2], [4, -3, -2], [8, 3, -2]] }],
      visite: [['lieu', 5, 'Un chemin qui tourne', 'Les nombres au sol disent à combien de mètres de l’entrée tu es, en suivant le chemin.'], ['menace', 5, 'Le drone', 'Il fait des allers-retours au-dessus de la cour. Sur le papier, les taches rouges disent où et quand il éclaire le chemin.']],
      t: 'Traverse la cour.', p: ['Tache rouge : le drone éclaire cet endroit.', 'Ta courbe ne doit en toucher aucune.'],
      b: ['Passé !', 'Le chemin tourne deux fois, mais pas ta courbe. Elle ne dessine pas le chemin : elle dit quelle distance tu as parcourue.'], i: 'Regarde à quels moments le chemin est libre entre 3 m et 8 m. Il faut peut-être attendre avant de partir.' },
    { depart: 0, but: 10, cle: 5, ou: 'banc', plan: [[-3, 1], [1, 1], [1, -3], [3, -3]], abris: [[2, 3], [6, 7]], menaces: [{ type: 'drone', r: 1.3, boucle: 1, P: [[0, -3, -1], [2, 1, 1], [4, 1, -3], [6, -3, -1]] }],
      visite: [['lieu', 2.5, 'Sous les arbres', 'Le drone ne voit pas à travers les feuilles. Là, tu peux marcher ou attendre.'], ['lieu', 5, 'Le banc', 'La clé du portail est posée là, à découvert. Il te faut 2 s sur place.']],
      t: 'Prends la clé du banc, puis va au fond.', p: ['Banc, à 5 m : reste 2 s sur place.', 'Sous les arbres, le drone ne te voit pas.', 'Ailleurs, évite les taches rouges.'],
      b: ['Tu retrouves ton carnet.', 'Tu as placé un palier exactement entre deux taches : le bon endroit, et le bon moment.'], i: 'Cherche un espace blanc assez long, à 5 m, pour y mettre un palier de 2 s.' },
    { depart: 10, but: 0, observe: 1, plan: [[3, -5], [-1, -5], [-1, -2], [2, -2]], abris: [[4, 5]], menaces: [{ type: 'drone', r: 1.2, boucle: 1, P: [[0, 2, -5], [3, -1, -5], [6, -1, -2], [9, 2, -2], [12, 2, -5]] }],
      visite: [['menace', 9, 'Le drone fait le tour', 'Au début, le papier est blanc. La barre du temps avance avec le drone, et chaque tache se dessine quand il éclaire le chemin.']],
      t: 'Ressors de la cour.', p: ['Regarde d’abord les taches se dessiner.', 'Puis trace ta courbe entre elles.', 'Sous les arbres, le drone ne te voit pas.'],
      b: ['Dehors, avec ton carnet !', 'Une tache, c’est un endroit éclairé, à un moment précis. Tu as su lire les deux à la fois.'], i: 'Le drone suit le même chemin que toi, mais plus lentement. Passe devant lui, ou attends sous les arbres qu’il soit passé.' } ] },
  { lieu: 'mur', nom: 'Le mur', objet: 'Ton ballon', P: [
    { mur: 1, depart: 0, but: 10, cle: 3, ou: 'rebord', repos: 1, corniches: [3, 6], grince: [[6, 10]], lent: ['Tu glisses !', 'Le mur penche'], limite: 9,
      visite: [['lieu', 6, 'Le mur d’escalade', 'Ton ballon est coincé tout en haut. Ici, la courbe donne ta hauteur.'], ['lieu', 3, 'Un rebord', 'Le seul genre d’endroit où tu peux t’arrêter. Ailleurs, tu lâches.'], ['lieu', 8, 'Le haut penche', 'À partir de 6 m, monte au plus à 1 m par seconde.']],
      t: 'Grimpe jusqu’en haut.', p: ['Rebord de 3 m : fais une pause de 2 s.', 'Au-dessus de 6 m : 1 m par seconde au plus.', 'Sois en haut à 9 s au plus tard.'],
      b: ['Tout en haut !', 'Cette fois, le trait qui monte, c’est toi qui montes. Mais c’est toujours la même idée : la hauteur, selon le temps.'], i: 'De 6 m à 10 m, il te faut au moins 4 s. Compte à l’envers à partir de 9 s.' },
    { mur: 1, depart: 0, but: 10, corniches: [2, 5, 8], caches: [5], menaces: [{ type: 'projecteur', r: 1.2, boucle: 1, C: [[0, 8], [3, 2], [6, 8]] }],
      visite: [['menace', 8, 'Le projecteur', 'Il monte et il descend sur toute la largeur du mur.'], ['lieu', 5, 'Le grand rebord', 'À 5 m, tu peux te plaquer derrière : la lumière passe sans te voir.']],
      t: 'Grimpe sans être éclairé.', p: ['Tu ne peux t’arrêter que sur un rebord.', 'Arrêté à 5 m, tu es caché.', 'Ailleurs, évite les taches rouges.'],
      b: ['Tu décroches ton ballon.', 'Entre deux passages de la lumière, tu as monté d’un rebord à l’autre.'], i: 'Le projecteur est en bas à 3 s et à 9 s. Juste après, il remonte : arrive à 5 m avant lui, ou derrière lui.' },
    { mur: 1, depart: 10, but: 0, droite: 1, menaces: [{ type: 'projecteur', r: 1, C: [[0, 8.5], [3, 8.5], [7, -2], [8, -2], [10, 9]] }],
      visite: [['lieu', 10, 'La corde', 'Tu descends en rappel. La corde file toujours à la même vitesse : ton trait est tout droit.']],
      t: 'Descends en rappel.', p: ['Une seule vitesse : ta courbe est une droite.', 'Fais-la passer entre les taches rouges.'],
      b: ['En bas, avec ton ballon.', 'Vitesse constante, donc une droite. Plus elle penche, plus tu descends vite.'], i: 'Le projecteur descend devant toi. Ta droite doit passer entre les deux taches rouges.' } ] },
  { lieu: 'cantine', nom: 'La cantine', objet: 'Ton enceinte', P: [
    { depart: 0, but: 10, releve: 'Le robot nettoie en boucle, et la barre avance avec le temps. Trace sa courbe : à chaque seconde, à combien de mètres est-il ?', plan: [[-3, 1], [2, 1], [2, -2], [0, -2]], caches: [4, 8], menaces: [{ type: 'robot', r: .75, boucle: 1, C: [[0, 10], [3, 1], [6, 10]] }],
      visite: [['menace', 10, 'Le robot nettoyeur', 'Il fait tout le chemin, dans les deux sens, et il ne s’arrête pas pour toi. Tu vas d’abord relever sa course.']],
      t: 'Traverse sans te faire percuter.', p: ['Tache rouge : le robot passe ici.', 'Arrêté à 4 m ou à 8 m, tu es à l’abri.'],
      b: ['Il est passé tout près.', 'Sa courbe fait des zigzags : il va toujours à la même vitesse, mais il change de sens.'], i: 'Là où vos courbes se croisent, tu dois être sur un palier, à 4 m ou à 8 m.' },
    { depart: 0, but: 10, plan: [[-3, 1], [2, 1], [2, -2], [0, -2]], caches: [3], ami: { C: [[0, 10], [4, 10], [6, 7], [8, 7], [10, 10], [12, 10]], d: 7 }, menaces: [{ type: 'robot', r: .75, boucle: 1, C: [[0, 5.5], [4, 1], [8, 5.5]] }],
      visite: [['ami', 10, 'Lina', 'Elle a la clé du fond. Sa courbe est en bleu.'], ['lieu', 7, 'Le rendez-vous', 'Lina t’attend ici un petit moment, à 7 m. Ne la rate pas.']],
      t: 'Retrouve Lina.', p: ['Sois à 7 m en même temps que Lina.', 'Puis va au fond, à 10 m.', 'Arrêté à 3 m, tu es à l’abri du robot.'],
      b: ['Tu retrouves ton enceinte.', 'Cette fois, deux courbes devaient se toucher, et deux autres s’éviter.'], i: 'Lis sur la courbe bleue de quelle heure à quelle heure elle reste à 7 m.' },
    { depart: 10, but: 0, droite: 1, plan: [[-3, 1], [2, 1], [2, -3], [1, -3]], menaces: [{ type: 'drone', robot: 1, r: .9, boucle: 1, P: [[0, 0, -1], [2, 4, -1], [4, 0, -1]] }, { type: 'drone', robot: 1, r: .9, boucle: 1, P: [[0, -1, 3], [1.5, -1, -1], [3, -1, 3]] }],
      visite: [['lieu', 10, 'Le chariot', 'Pas de frein : tu choisis l’heure du départ et la vitesse, puis plus rien ne change.'], ['menace', 7, 'Ils traversent', 'Ces robots-là coupent ton chemin. Ils ne gênent qu’à un endroit, par moments.']],
      t: 'Fonce en chariot.', p: ['Une seule vitesse : ta courbe est une droite.', 'Fais-la passer entre les taches rouges.'],
      b: ['Quel virage !', 'Une droite suffit pour dire tout le trajet : une heure de départ et une vitesse.'], i: 'Place deux points blancs : un entre deux taches du haut, un entre deux taches du bas. Ta droite passe par là.' } ] },
  { lieu: 'rue', nom: 'La rue', objet: 'La mascotte de la classe', P: [
    { depart: 0, but: 10, plan: [[3, 1], [3, -3], [-3, -3]], suivre: { C: [[0, 2], [2, 2], [5, 5], [7, 5], [10, 10]], min: 1.5, max: 4 },
      visite: [['garde0', 2, 'Le gardien rentre chez lui', 'Il emporte la mascotte de la classe. Cette fois, tu ne l’évites pas : tu le suis.']],
      t: 'Suis-le sans te faire remarquer.', p: ['Reste entre 1,5 m et 4 m derrière lui.', 'Sur le papier, c’est la bande verte.'],
      b: ['Il n’a rien entendu.', 'Ta courbe ressemble à la sienne, mais plus bas : le même trajet, avec du retard.'], i: 'Quand il s’arrête, tu dois ralentir ou t’arrêter aussi. Quand il repart, toi aussi.' },
    { depart: 0, but: 10, plan: [[-3, 1], [1, 1], [1, -5]], caches: [3, 7], suivre: { C: [[0, 2], [2, 5], [4, 5], [6, 9], [9, 9], [10, 10]], min: 1, max: 4, regard: [[3, 4], [7, 8.5]] },
      visite: [['garde0', 2, 'Il se méfie', 'De temps en temps, il s’arrête et il se retourne. Ces moments sont en rouge sur le papier.'], ['cache', 3, 'Une poubelle', 'Quand il se retourne, sois arrêté derrière, à 3 m ou à 7 m.']],
      t: 'Il se retourne !', p: ['Reste dans la bande verte, derrière lui.', 'Bande rouge : il se retourne.', 'Sois alors arrêté à 3 m ou à 7 m.'],
      b: ['Tu récupères la mascotte.', 'Tu as suivi sa courbe, et placé tes paliers pile quand il se retournait.'], i: 'Il se retourne de 3 s à 4 s, puis de 7 s à 8,5 s. Sois déjà arrêté à ces moments-là.' },
    { depart: 10, but: 0, plan: [[3, 1], [3, -3], [-3, -3]], grince: [[6, 8]], lent: ['Tu glisses !', 'Le sol est gelé'], portes: [{ d: 3, ouvert: [[4, 6], [9, 10]] }], chasse: { C: [[1, 10], [4, 7], [9, 0]] },
      visite: [['lieu', 10, 'Il t’a vu !', 'Tu as la mascotte, et il te court après. Ta courbe doit rester devant la sienne.'], ['lieu', 7, 'Du verglas', 'De 8 m à 6 m, fais au plus 1 m par seconde, sinon tu glisses.']],
      t: 'Cours !', p: ['Zone rouge : il t’a rattrapé.', 'Verglas : 1 m par seconde au plus.', 'Passe le portail quand il est ouvert.'],
      b: ['Semé !', 'Sa courbe n’a jamais rejoint la tienne. Partir avant lui comptait autant que courir vite.'], i: 'Le portail n’ouvre qu’à 4 s. Combien de temps te reste-t-il pour le verglas ?' } ] },
  { lieu: 'bureau', nom: 'La dernière nuit', objet: 'Le coffre confisqué', P: [
    { depart: 0, but: 10, laser: 1, plan: [[-3, 0], [-1, 0], [-1, -3], [2, -3], [2, -5]], portes: [{ d: 2, ouvert: [[2, 3], [5, 6], [8, 9]] }, { d: 4, ouvert: [[1, 2], [5, 6], [9, 10]] }, { d: 7, ouvert: [[3, 4], [7, 8], [11, 12]] }, { d: 9, ouvert: [[3, 4], [7, 8], [11, 12]] }],
      visite: [['lieu', 2, 'Des lasers', 'Ils s’éteignent par moments. Sur le papier, le trait rouge dit quand chaque laser est allumé.']],
      t: 'Passe entre les lasers.', p: ['Trait rouge : le laser est allumé.', 'Fais passer ta courbe par les trous.'],
      b: ['Pas un seul déclenché.', 'Tu as aligné les trous, puis choisi la bonne vitesse pour passer de l’un à l’autre.'], i: 'Relie les trous avec le moins de traits possible. Il faut parfois attendre avant le premier.' },
    { depart: 0, but: 10, plan: [[-3, 1], [-3, -3], [1, -3], [1, -1]], caches: [3, 7], menaces: [{ type: 'camera', x: -1, z: -.5, ouv: 26, portee: 3.2, boucle: 1, A: [[0, 110], [4, -130], [8, 110]] }],
      visite: [['menace', 5, 'La caméra', 'Elle tourne dans un sens, puis dans l’autre. Le chemin fait le tour : tu marches autour d’elle.'], ['cache', 3, 'Une armoire', 'À 3 m et à 7 m, arrête-toi derrière.']],
      t: 'Fais le tour de la caméra.', p: ['Tache rouge : la caméra éclaire cet endroit.', 'Arrêté à 3 m ou à 7 m, tu es caché.'],
      b: ['Le coffre est là !', 'Quand la caméra tourne dans ton sens, sa tache monte comme ta courbe. Dans l’autre sens, elle descend.'], i: 'Au début, le faisceau vient vers toi. Laisse-le passer, caché, puis pars.' },
    { depart: 10, but: 0, laser: 1, observe: 2, plan: [[-3, 0], [-1, 0], [-1, -3], [2, -3], [2, -5]], caches: [6], portes: [{ d: 2, ouvert: [[4, 5], [10, 12]] }, { d: 8, ouvert: [[1, 2], [6, 7]] }], menaces: [{ type: 'drone', r: .9, boucle: 1, P: [[0, -1, -3], [3, 2, -3], [4.5, 2, -3], [8.5, -1, -3], [10, -4, -3], [13, -4, -3], [14, -1, -3]] }],
      visite: [['menace', 5, 'L’alarme', 'Le drone est entré dans le bureau. Ses taches se dessinent quand il passe, mais elles s’effacent derrière lui.']],
      t: 'Rapporte tout.', p: ['Regarde bien les taches : elles s’effacent.', 'Passe les lasers quand ils sont éteints.', 'Arrêté à 6 m, tu es caché.'],
      b: ['Tout le monde retrouve ses affaires.', 'Une simple ligne t’a fait traverser tout le collège.'], i: 'Le drone vient vers toi, puis repart. Passe le laser des 8 m derrière lui.' } ] },
];

// Une nuit au hasard : on tire un lieu et ce qui le surveille, jusqu'à trouver un passage faisable, mais pas d'un seul trait.
export function auHasard(resoudre) {
  const de = (a, b) => a + Math.floor(Math.random() * (b - a + 1)), un = L => L[de(0, L.length - 1)], liste = L => L.map(c => nb(c) + ' m').join(' ou à ');
  const ronde = (d0, t0) => { const C = [[t0, d0]]; let t = t0, d = d0; if (Math.random() < .6) { t += de(1, 2); C.push([t, d]); } while (t < 12) { const e = de(0, 10), dt = Math.max(1, Math.ceil(Math.abs(e - d) / un([1, 1.5, 2]))); if (Math.abs(e - d) < 3) continue; t = Math.min(12, t + dt); d = t === 12 ? Math.round((C.at(-1)[1] + (e - C.at(-1)[1]) * (12 - C.at(-1)[0]) / dt) * 2) / 2 : e; C.push([t, d]); } return C; };
  const PLANS = [[[-3, 1], [-3, -2], [1, -2], [1, -5]], [[-3, 1], [1, 1], [1, -3], [3, -3]], [[3, -5], [-1, -5], [-1, -2], [2, -2]], [[-3, 0], [-1, 0], [-1, -3], [2, -3], [2, -5]], [[-3, 1], [2, 1], [2, -2], [0, -2]]];
  const LIEU = {
    couloir: s => ({ caches: un([[3, 7], [4, 8], [2, 6], [5]]), noir: 1, gardes: [{ C: ronde(s ? de(0, 4) : de(6, 10), 0) }], p: N => ['Le gardien est dans le noir : lis sa courbe.', `Arrêté à ${liste(N.caches)}, tu es caché.`], l: 'couloir' }),
    cour: () => { const plan = un(PLANS), q = plan.slice(1, 4).map(([x, z]) => [x + de(-1, 1), z + de(-1, 1)]), T0 = un([6, 7.5, 9]), a = de(1, 7); return { plan, abris: [[a, a + 1]], menaces: [{ type: 'drone', r: un([1.2, 1.5]), boucle: 1, P: [...q, q[0]].map((p, i) => [i * T0 / 3, ...p]) }, { type: 'drone', r: 1, boucle: 1, P: [[0, 3, de(-4, 0)], [3, -3, de(-4, 0)], [6, 3, 0]].map((p, i, L) => i === 2 ? [6, ...L[0].slice(1)] : p) }], p: () => ['Sous les arbres, le drone ne te voit pas.', 'Ailleurs, évite les taches rouges.'], l: 'cour' }; },
    mur: () => ({ mur: 1, corniches: [2, 5, 8], caches: [un([2, 5, 8])], menaces: [{ type: 'projecteur', r: un([1, 1.2]), boucle: 1, C: (T0 => [[0, 9], [T0 / 2, de(1, 3)], [T0, 9]])(un([5, 6, 7])) }], p: N => ['Tu ne peux t’arrêter que sur un rebord.', `Arrêté à ${N.caches[0]} m, tu es caché.`, 'Ailleurs, évite les taches rouges.'], l: 'mur' }),
    cantine: () => ({ plan: un(PLANS), caches: un([[3, 7], [4, 8], [2, 6]]), menaces: [{ type: 'robot', r: .75, boucle: 1, C: (T0 => [[0, 10], [T0 / 2, de(0, 2)], [T0, 10]])(un([5, 6, 7])) }], p: N => ['Tache rouge : le robot passe ici.', `Arrêté à ${liste(N.caches)}, tu es à l’abri.`], l: 'cantine' }),
    bureau: () => ({ plan: un(PLANS), laser: 1, portes: [2, 5, 8].map(d => { const a = de(1, 3), e = un([3, 4]); return { d, ouvert: [0, 1, 2].map(i => [a + i * e, a + i * e + 1]).filter(q => q[1] <= 12) }; }), p: () => ['Trait rouge : le laser est allumé.', 'Fais passer ta courbe par les trous.'], l: 'bureau' }),
  };
  const nom = un(Object.keys(LIEU));
  for (let k = 0; k < 400; k++) {
    const retour = nom === 'couloir' && Math.random() < .5, N = { depart: retour ? 10 : 0, but: retour ? 0 : 10, hasard: 1, ...LIEU[nom](retour) }, r = resoudre(N); if (r.min < 3 || r.min > 6) continue;
    N.t = retour ? 'Reviens à l’entrée.' : nom === 'mur' ? 'Grimpe jusqu’en haut.' : 'Va jusqu’au bout.'; N.p = N.p(N); N.b = ['Bien joué !', 'Cette nuit-là n’existait pas avant toi. La prochaine sera différente.']; N.i = 'Cherche d’abord où tu peux attendre, puis à quels moments la suite est libre.'; N.sol = r.C; return N;
  }
  return null;
}
