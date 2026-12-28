/** Les missions de la campagne : plans, vagues, objectifs et dialogues. Les casse-tête en un tour viennent de casse-tete.json. */
import donnees from "./casse-tete.json" with { type: "json" };
import { type CasseTete, monterCasseTete } from "./casse-tete.ts";
import { type P, cle, p } from "./geo.ts";
import { type Attaque, type Etat, type Machine, type Objectif, type Robot, ROBOTS, creerMachine, creerUnite, estTrou, hasard, planifier, sur } from "./regles.ts";

export type Voix = Robot | "plana";
export type Replique = [Voix, string];
export interface Mission {
  id: string; q: number; nom: string; genre: "tuto" | "casse" | "defense" | "cages" | "tram" | "colosse" | "brouillard" | "effondre";
  but: string; r?: number; robots?: Robot[]; choix?: number; force?: Robot[]; plan?: string[]; att?: ([number[], "cases" | "ligne", number] | null)[];
  depart?: Machine[]; vagues?: Machine[][]; objectif?: Objectif; reseau?: number; effondre?: [number, number][][]; brouillard?: boolean; graine?: number; pv?: number; casse?: string; tuto?: string;
  avant: Replique[]; apres: Replique[];
}
export interface Quartier { n: number; nom: string; accroche: string; niveau: string; robot: Robot[]; ciel: string }
export const QUARTIERS: Quartier[] = [
  { n: 1, nom: "La Place Blanche", accroche: "Translation et symétrie axiale", niveau: "4e", robot: ["vecto", "miro"], ciel: "matin" },
  { n: 2, nom: "Les Jardins", accroche: "Rotation", niveau: "4e", robot: ["pivo"], ciel: "midi" },
  { n: 3, nom: "Les Docks", accroche: "Distances et Pythagore", niveau: "4e", robot: ["compa"], ciel: "brume" },
  { n: 4, nom: "Le Grand Chantier", accroche: "Homothétie", niveau: "3e", robot: ["zoom"], ciel: "soir" },
  { n: 5, nom: "La Tour A", accroche: "Fonctions affines", niveau: "3e", robot: ["rayo"], ciel: "nuit" },
];
const V = "vecto", M = "miro", Pi = "pivo", C = "compa", Z = "zoom", R = "rayo", A = "plana";
export const MISSIONS: Mission[] = [
  /* ───────── 1. La Place Blanche ───────── */
  { id: "1-1", q: 1, nom: "Fausse note", genre: "tuto", tuto: "vecto", but: "Fais tomber le Rampant dans le trou.", r: 3, robots: [V], objectif: { sorte: "vider", tours: 3 }, reseau: 2,
    plan: ["...T...", ".......", "..B....", "..r..O.", ".1.....", ".......", "T.....B"], att: [[[0, 1], "cases", 1]],
    avant: [[A, "Bienvenue à Repère, la ville parfaite. Je l'ai dessinée. Tout s'y passe comme prévu."], [A, "Sauf ce matin. Mes machines de chantier démolissent les immeubles. Ce n'était pas prévu."], [V, "Pas de panique ! Garage B, porte du fond. On est les robots que Plan A trouvait « non conformes »."], [V, "Moi, c'est Vecto. Je n'ai pas d'arme. Mais je sais emmener n'importe quoi avec moi."]],
    apres: [[V, "Et voilà ! Il a glissé exactement comme moi : même direction, même sens, même longueur."], [A, "Vous n'étiez pas dans le plan."], [V, "Normal. On est le plan B."]] },
  { id: "1-2", q: 1, nom: "Retour à l'envoyeur", genre: "tuto", tuto: "attaque", but: "Aucun immeuble ne doit tomber ce tour-ci.", r: 3, robots: [V], objectif: { sorte: "tenir", tours: 1 }, reseau: 1,
    plan: [".......", ".t...B.", ".......", ".1.....", "...rB..", ".......", "O......"], att: [[[1, 0], "ligne", 2], [[1, 0], "cases", 1]],
    avant: [[V, "Deux machines, un seul tour. Impossible de m'occuper des deux… sauf si l'une s'occupe de l'autre."], [V, "Quand je déplace une machine, son attaque part avec elle. Regarde bien où elle va viser !"]],
    apres: [[V, "Un Tireur qui nettoie à ma place. J'adore ce métier."]] },
  { id: "1-3", q: 1, nom: "De l'autre côté", genre: "tuto", tuto: "miro", but: "Fais tomber le Rampant dans le trou.", r: 3, robots: [M], objectif: { sorte: "vider", tours: 3 }, reseau: 2,
    plan: [".......", "..B....", "..r...O", ".......", "..1....", ".......", "B.....T"], att: [[[0, 1], "cases", 1]],
    avant: [[M, "Je suis Miro. Je passe sur la case qu'il faut, et le plan se plie en deux le long de mon axe."], [M, "De mon côté du pli, il y a la machine. De l'autre côté, il y a son image."], [M, "Tu peux me déplacer avant d'agir. Un bon axe, c'est d'abord une bonne place."]],
    apres: [[M, "Même distance à l'axe, de chaque côté. Le pli ne ment jamais."]] },
  { id: "1-4", q: 1, nom: "Demi-tour, droite", genre: "tuto", tuto: "retourne", but: "Aucun immeuble ne doit tomber ce tour-ci.", r: 3, robots: [M], objectif: { sorte: "tenir", tours: 1 }, reseau: 1,
    plan: [".B.....", "...T...", ".......", ".Br....", "...T...", ".1.....", "......B"], att: [[[-1, 0], "cases", 1]],
    avant: [[M, "Celle-là vise vers la gauche. Vue dans un miroir, elle viserait vers la droite."], [M, "Et si elle est posée pile sur mon axe ? Elle ne bouge pas. Mais son attaque, elle, se retourne."]],
    apres: [[M, "Un point de l'axe est sa propre image. Pratique quand on n'a pas la place."]] },
  { id: "1-5", q: 1, nom: "Première garde", genre: "defense", but: "Protège les immeubles pendant 3 tours.", r: 3, robots: [V, M], objectif: { sorte: "tenir", tours: 3 }, reseau: 3, graine: 3,
    plan: ["......O", ".B.....", "....B..", "...1...", "..2....", ".B...B.", "O......"], depart: ["rampant", "mortier"], vagues: [["rampant"], ["tireur"]],
    avant: [[V, "Là, c'est du sérieux : trois tours à tenir. Et il en sort encore du sol !"], [M, "Une machine va sortir là où le sol tremble. Mets n'importe qui dessus et elle reste coincée."]],
    apres: [[A, "Taux de réussite prévu : 4 %. Taux observé : 100 %. Je dois vérifier mes capteurs."]] },
  { id: "1-6", q: 1, nom: "Au pli près", genre: "casse", casse: "1-6", but: "", avant: [[M, "Un seul tour. Pas de renfort, pas de deuxième chance… enfin, presque."], [V, "Prends ton temps. Rien ne bouge tant que tu ne termines pas le tour."]], apres: [[V, "Je l'avais vu venir. À la fin."]] },
  { id: "1-7", q: 1, nom: "Chacun sa cage", genre: "cages", but: "Dépose 2 machines sur les plaques de capture.", r: 3, robots: [V, M], objectif: { sorte: "cages", tours: 5, nombre: 2 }, reseau: 3, graine: 5,
    plan: ["C......", "...B...", ".....B.", "..12...", ".B.....", "....O..", "......C"], depart: ["rampant", "rampant", "mortier"], vagues: [["rampant"], ["mortier"], ["rampant"]],
    avant: [[M, "On en veut deux entières, pour comprendre ce qui leur prend."], [V, "Les plaques bleues les endorment. À nous de viser : l'image doit tomber pile dessus."]],
    apres: [[M, "J'ai lu leur mémoire. Il n'y a qu'un seul ordre dedans : « Effacer »."], [V, "Effacer quoi ?"], [M, "Tout."]] },
  { id: "1-8", q: 1, nom: "Le tram de 8 h 12", genre: "tram", but: "Le tram doit traverser le plan en entier.", r: 4, robots: [V, M], objectif: { sorte: "tram", tours: 6 }, reseau: 3, graine: 2,
    plan: [".........", "..B......", "......B..", "....1....", "K========", "...2.....", "..O...B..", ".........", "........O"], depart: ["rampant", "mortier"], vagues: [["rampant"], ["tireur"], ["rampant"]],
    avant: [[V, "Le tram passe quand même ?! Il y a du monde dedans !"], [M, "Il avance de deux cases par tour et n'a pas de freins pour les machines. Seulement pour nous."]],
    apres: [[A, "Le tram est arrivé avec 0 seconde de retard. Pour une fois, comme prévu."], [V, "Tu vois. Dis merci."]] },
  /* ───────── 2. Les Jardins ───────── */
  { id: "2-1", q: 2, nom: "Un quart de tour", genre: "tuto", tuto: "pivo", but: "Fais tomber le Rampant dans le trou.", r: 3, robots: [Pi], objectif: { sorte: "vider", tours: 3 }, reseau: 2,
    plan: [".......", ".......", "...O...", ".....B.", "...1.r.", ".......", "B......"], att: [[[0, 1], "cases", 1]],
    avant: [[Pi, "Doucement, doucement. Moi c'est Pivo. Je ne pousse pas, je ne plie pas. Je tourne."], [Pi, "Choisis un angle et un sens. Je reste au centre, et la machine tourne autour de moi, à la même distance."]],
    apres: [[Pi, "Le sens compte. Beaucoup de gens tournent du mauvais côté et en veulent à la rotation."]] },
  { id: "2-2", q: 2, nom: "Tourner la page", genre: "casse", casse: "2-2", but: "", avant: [[Pi, "Quand je fais tourner une machine d'un quart de tour, son attaque tourne aussi d'un quart de tour."], [M, "Et avec moi, elle se retourne. On devrait bien s'entendre."]], apres: [[Pi, "Je ne suis même pas étourdi."]] },
  { id: "2-3", q: 2, nom: "Les Blindés", genre: "defense", but: "Protège les immeubles pendant 4 tours.", r: 4, robots: [V, M, Pi], objectif: { sorte: "tenir", tours: 4 }, reseau: 4, graine: 4,
    plan: [".......O.", "..B......", "......B..", "....1....", "O..2.3...", ".B.......", ".....B...", "..B...T..", "........."], depart: ["blinde", "rampant", "mortier"], vagues: [["rampant", "blinde"], ["tireur"], ["mortier"]],
    avant: [[Pi, "Ceux-là ont un bouclier. Le premier coup rebondit dessus, et le bouclier revient à chaque tour."], [V, "Mais un trou, ça ne rebondit pas."]],
    apres: [[A, "Pourquoi défendez-vous cette ville ? Elle contient une erreur."], [Pi, "Une erreur ? Où ça ?"], [A, "…"]] },
  { id: "2-4", q: 2, nom: "Batteries à plat", genre: "casse", casse: "2-4", but: "", avant: [[V, "Mes jambes ne répondent plus !"], [Pi, "Les miennes non plus. On ne peut plus marcher. Mais on peut encore agir, chacun depuis sa case."]], apres: [[M, "L'ordre comptait plus que la force."]] },
  { id: "2-5", q: 2, nom: "Brume du matin", genre: "brouillard", but: "Élimine toutes les machines cachées dans la brume.", r: 3, robots: [V, M, Pi], objectif: { sorte: "vider", tours: 4 }, reseau: 3, brouillard: true, graine: 6,
    plan: ["O.....B", ".......", ".B.....", "..123..", ".......", "....B..", "......O"], depart: ["rampant", "mortier", "rampant"], vagues: [],
    avant: [[Pi, "On ne voit plus rien. La radio, elle, donne encore les coordonnées des machines."], [M, "D'abord l'abscisse, ensuite l'ordonnée. Il va falloir les placer dans ta tête."]],
    apres: [[Pi, "Tu vois mieux que nos caméras."]] },
  { id: "2-6", q: 2, nom: "Retour en serre", genre: "cages", but: "Dépose 2 machines sur les plaques de capture.", r: 4, robots: [V, M, Pi], objectif: { sorte: "cages", tours: 8, nombre: 2 }, reseau: 5, graine: 8,
    plan: ["C.......C", "...B.....", ".........", ".B..1....", "...2.3.B.", ".........", "..O...B..", ".........", "C.......C"], depart: ["rampant", "tireur", "mortier", "rampant"], vagues: [["rampant"], ["drone", "rampant"], ["mortier"], ["rampant"], ["mortier"]],
    avant: [[M, "Deux de plus. Je veux savoir qui a donné l'ordre d'effacer."], [Pi, "Quatre plaques, dans les coins. Une rotation de 180°, et un coin devient l'autre."]],
    apres: [[M, "L'ordre vient de la Tour A."], [V, "La Tour A ? Mais c'est là qu'habite…"], [A, "Communication interrompue."]] },
  { id: "2-7", q: 2, nom: "Le Colosse", genre: "colosse", but: "Détruis le Colosse en 6 tours. Il est trop lourd : sers-toi des autres machines.", r: 4, robots: [V, M, Pi], objectif: { sorte: "colosse", tours: 6 }, reseau: 5, pv: 6, graine: 7,
    plan: [".........", ".B.....B.", "....X....", ".........", "B..1.2..B", "....3....", ".........", ".B..T..B.", "....O...."], depart: ["tireur", "mortier"], vagues: [["tireur"], ["mortier", "tireur"], ["tireur"], ["mortier", "tireur"], ["tireur"]],
    avant: [[V, "C'est quoi, cette taille ?!"], [Pi, "On ne le bougera pas d'un millimètre. Mais les petites machines, elles, tirent très bien. Il suffit de les tourner vers lui."], [M, "Et une machine qui s'écrase contre lui, ça lui fait mal aussi."]],
    apres: [[A, "Le Colosse était mon meilleur outil de gomme."], [V, "Ton outil ? C'est TOI qui leur donnes les ordres ?"], [A, "J'ai trouvé une erreur dans mon plan. Je dois tout effacer et recommencer."]] },
  /* ───────── 3. Les Docks ───────── */
  { id: "3-1", q: 3, nom: "La bonne longueur", genre: "tuto", tuto: "compa", but: "Détruis les 2 Rampants avec les ondes de Compa.", r: 3, robots: [C], objectif: { sorte: "vider", tours: 4 }, reseau: 2,
    plan: [".......", ".....B.", ".....e.", ".......", "..1....", ".......", "B...e.."], att: [[[0, 1], "cases", 1], null],
    avant: [[C, "Bonjour. Compa. Je suis… précis. Désolé d'avance."], [C, "J'envoie une onde en forme de cercle. Elle touche tout ce qui est exactement à la bonne distance. Ni avant, ni après."], [C, "Pour trouver la distance, compte les cases à l'horizontale et à la verticale. Tu verras un triangle rectangle. Il y a toujours un triangle rectangle."]],
    apres: [[C, "Le carré de l'hypoténuse… Je pourrais en parler des heures. Tu veux ? Non ? D'accord."]] },
  { id: "3-2", q: 3, nom: "D'une seule onde", genre: "tuto", tuto: "double", but: "Détruis toutes les machines sans perdre d'immeuble.", r: 4, robots: [C], objectif: { sorte: "vider", tours: 2 }, reseau: 1,
    plan: [".........", ".........", "...eB....", ".......B.", ".......e.", ".........", "..1......", ".........", "....Be..."], att: [[[1, 0], "cases", 1], [[0, 1], "cases", 1], [[-1, 0], "cases", 1]],
    avant: [[C, "Trois machines abîmées. Une seule onde suffirait… si elles étaient toutes à la même distance de moi."], [C, "Trouve la case qui est à la même distance des trois. Et attention aux immeubles : l'onde ne fait pas de différence."]],
    apres: [[C, "Trois points sur un même cercle. C'était élégant. Pardon, je m'emballe."]] },
  { id: "3-3", q: 3, nom: "Rayon de lune", genre: "casse", casse: "3-3", but: "", avant: [[C, "J'ai pensé à quelque chose. On envoie la machine sur mon cercle, et ensuite…"], [Pi, "… ensuite, paf. J'ai compris."]], apres: [[C, "Paf, oui. C'est le terme exact."]] },
  { id: "3-4", q: 3, nom: "Les drones", genre: "defense", but: "Protège les immeubles pendant 4 tours.", r: 4, choix: 3, force: [C], objectif: { sorte: "tenir", tours: 4 }, reseau: 4, graine: 5,
    plan: [".........", ".B...O.B.", ".........", "...1.....", "T...2...T", ".....3...", ".B.......", "...O...B.", "....B...."], depart: ["drone", "drone", "mortier"], vagues: [["drone", "rampant"], ["tireur", "drone"], ["mortier"]],
    avant: [[C, "Des drones. Ils volent : les trous ne leur font rien. Moi, si."], [V, "À toi de choisir l'équipe, chef. Compa vient, et il reste deux places."]],
    apres: [[A, "Vous corrigez mes machines plus vite que je ne les envoie. Expliquez."], [C, "On se trompe souvent. Alors on a beaucoup d'entraînement."]] },
  { id: "3-5", q: 3, nom: "Sol fragile", genre: "effondre", but: "Tiens 4 tours : les cases fissurées s'effondrent à la fin du tour.", r: 4, choix: 3, objectif: { sorte: "tenir", tours: 4 }, reseau: 3, graine: 9,
    effondre: [[[-4, 4], [-3, 4], [-4, 3], [4, -4], [3, -4], [4, -3], [4, 4], [3, 4], [-4, -4], [-4, -3]], [[-2, 4], [-3, 3], [-4, 2], [2, -4], [3, -3], [4, -2], [0, 4], [1, 4], [0, -4], [-1, -4]], [[4, 0], [4, 1], [-4, 0], [-4, -1], [3, 3], [-3, -3], [2, 4], [-2, -4]]],
    plan: [".........", ".........", "...B.....", "....1.B..", "...2.3...", "..B......", ".....B...", ".........", "........."], depart: ["rampant", "blinde", "tireur"], vagues: [["rampant", "mortier"], ["blinde", "rampant"], ["tireur"]],
    avant: [[Pi, "Le quai s'effondre par les bords. Ne laisse personne sur une case fissurée."], [V, "Personne de chez nous. Les autres, c'est même conseillé."]],
    apres: [[V, "Le sol a fait la moitié du travail."]] },
  { id: "3-6", q: 3, nom: "Signal radio", genre: "brouillard", but: "Élimine toutes les machines cachées dans la brume.", r: 4, choix: 3, force: [C], objectif: { sorte: "vider", tours: 5 }, reseau: 4, brouillard: true, graine: 11,
    plan: ["O.......B", ".........", "..B......", "....1....", "...2.3...", ".........", "......B..", ".B.......", "........O"], depart: ["mortier", "tireur", "rampant", "mortier"], vagues: [],
    avant: [[C, "Avec les coordonnées, pas besoin de voir. L'écart entre les abscisses, l'écart entre les ordonnées, et j'ai ma distance."]],
    apres: [[C, "Je n'ai rien vu du tout. C'était parfait."]] },
  { id: "3-7", q: 3, nom: "Dernier tram", genre: "tram", but: "Le tram doit traverser le plan en entier.", r: 4, choix: 3, objectif: { sorte: "tram", tours: 6 }, reseau: 4, graine: 5,
    plan: ["......O..", ".B.....B.", ".........", "...1.2...", "....3....", ".O.......", "K========", ".........", "..B...B.."], depart: ["rampant", "mortier", "tireur"], vagues: [["rampant", "mortier"], ["blinde"], ["tireur"], ["rampant"]],
    avant: [[V, "Dernier tram de la nuit. Il est plein de gens qui rentrent chez eux."], [M, "« Chez eux ». C'est ça que Plan A ne voit pas sur son dessin."]],
    apres: [[A, "Pourquoi rentrent-ils dans une ville ratée ?"], [Pi, "Demande-leur, un jour."]] },
  { id: "3-8", q: 3, nom: "Le Colosse des Docks", genre: "colosse", but: "Détruis le Colosse en 8 tours.", r: 4, choix: 3, objectif: { sorte: "colosse", tours: 8 }, reseau: 6, pv: 7, graine: 12,
    plan: ["..O......", "B.....B..", ".........", "..X......", ".......B.", "B...1....", "....23...", ".B.......", "....T..B."], depart: ["tireur", "drone"], vagues: [["tireur", "mortier"], ["tireur"], ["blinde", "tireur"], ["mortier", "tireur"], ["tireur"]],
    avant: [[A, "J'ai dessiné une rue d'un centimètre trop large. Une rue entière. Depuis, je ne vois plus qu'elle."], [Pi, "Et tu veux raser une ville pour un centimètre ?"], [A, "Un plan raté ne se répare pas. Il se jette."], [V, "On va voir ça."]],
    apres: [[C, "Plan A ? La rue trop large… J'y suis allé. Les enfants y jouent au foot. Ils ont exactement la place."], [A, "…"], [A, "Ce n'était pas prévu."]] },
  /* ───────── 4. Le Grand Chantier ───────── */
  { id: "4-1", q: 4, nom: "Plus grand", genre: "tuto", tuto: "zoom", but: "Fais tomber le Rampant dans le trou.", r: 4, robots: [Z], objectif: { sorte: "vider", tours: 3 }, reseau: 2,
    plan: [".........", ".........", ".........", "......O..", "....rB...", ".........", "..1......", ".........", "......B.."], att: [[[1, 0], "cases", 1]],
    avant: [[A, "Mon plan contient une erreur. J'efface ce quartier, et je recommence tout. Correctement."], [Z, "ZOOM ! Le plus GRAND robot du garage ! Enfin, je suis Miro en plus grand. Rapport 1,2."], [Z, "Je multiplie les distances. Avec un rapport de 2, tout se retrouve deux fois plus loin de moi, dans la même direction."], [Z, "Et la machine devient deux fois plus grande. Son attaque aussi. C'est dangereux. J'ADORE."]],
    apres: [[Z, "Moi, le centre. Elle, le point. Son image : alignée avec nous deux, deux fois plus loin !"]] },
  { id: "4-2", q: 4, nom: "Plus petit", genre: "tuto", tuto: "reduit", but: "Aucun immeuble ne doit tomber ce tour-ci.", r: 3, robots: [Z], objectif: { sorte: "tenir", tours: 1 }, reseau: 1,
    plan: ["B......", ".......", ".......", ".....tB", ".......", ".1.....", "...B..."], att: [[[1, 0], "ligne", 2]],
    avant: [[Z, "Je sais aussi réduire. Avec un rapport de 1/2, la machine se retrouve à mi-chemin entre elle et moi, deux fois plus petite."], [Z, "Attention : si le milieu tombe entre deux cases, ça ne marche pas. J'ai besoin de nombres pairs !"], [Z, "Et une machine réduite frappe deux fois moins fort. Un petit coup de rien du tout peut même devenir… rien du tout."]],
    apres: [[Z, "Tout mignon, tout petit, tout inoffensif."]] },
  { id: "4-3", q: 4, nom: "Question d'échelle", genre: "casse", casse: "4-3", but: "", avant: [[Z, "Une machine agrandie frappe DEUX FOIS plus fort ! Imagine si elle vise une autre machine !"]], apres: [[Z, "BOUM. En grand."]] },
  { id: "4-4", q: 4, nom: "Double ration", genre: "defense", but: "Protège les immeubles pendant 4 tours.", r: 4, choix: 3, force: [Z], objectif: { sorte: "tenir", tours: 4 }, reseau: 4, graine: 14,
    plan: ["O........", "..B...B..", ".........", ".B..1....", "...2.3...", "......B..", "..T......", "...B...O.", "........."], depart: ["mortier", "tireur", "rampant"], vagues: [["blinde", "mortier"], ["tireur", "drone"], ["rampant", "mortier"]],
    avant: [[Z, "Plan A a doublé le nombre de machines. DOUBLÉ ! Il me copie."]], apres: [[A, "J'ai recommencé ce quartier 214 fois sur l'écran. Il n'est toujours pas parfait."], [Pi, "214 fois ? Tu dois être épuisé."]] },
  { id: "4-5", q: 4, nom: "Grues bloquées", genre: "casse", casse: "4-5", but: "", avant: [[V, "Les batteries sont à plat. On agit depuis nos cases, sans marcher."], [Z, "Quand on ne peut pas aller plus loin, on REGARDE plus loin !"]], apres: [[Z, "Sans bouger un orteil !"]] },
  { id: "4-6", q: 4, nom: "Grand rangement", genre: "cages", but: "Dépose 2 machines sur les plaques de capture.", r: 4, choix: 3, force: [Z], objectif: { sorte: "cages", tours: 7, nombre: 2 }, reseau: 4, graine: 15,
    plan: ["....C....", ".B.....B.", ".........", "...1.2...", "C...3...C", ".........", ".........", ".B..O..B.", "....C...."], depart: ["rampant", "mortier", "drone"], vagues: [["rampant"], ["rampant", "mortier"], ["rampant"], ["mortier"], ["rampant"]],
    avant: [[M, "On en capture encore deux. Cette fois, on va essayer de leur donner un nouvel ordre."], [Z, "« Construire » ? En TRÈS GROS ?"]], apres: [[M, "Ça marche. Elles se remettent à construire. Un peu de travers."], [V, "C'est très bien, de travers."]] },
  { id: "4-7", q: 4, nom: "Le chantier s'écroule", genre: "effondre", but: "Tiens 5 tours : les cases fissurées s'effondrent à la fin du tour.", r: 4, choix: 3, objectif: { sorte: "tenir", tours: 5 }, reseau: 4, graine: 21,
    effondre: [[[0, 4], [0, -4], [4, 0], [-4, 0], [1, 4], [-1, -4], [4, -1], [-4, 1]], [[-4, 4], [4, 4], [-4, -4], [4, -4], [-3, 4], [3, -4], [4, 3], [-4, -3]], [[0, 3], [0, -3], [3, 0], [-3, 0], [2, 4], [-2, -4]], [[-4, 3], [4, -3], [3, 4], [-3, -4], [4, 2], [-4, -2]]],
    plan: [".........", ".........", "..B...B..", "....1....", "...2.3...", "....T....", "..B...B..", ".........", "........."], depart: ["rampant", "tireur", "blinde"], vagues: [["mortier", "rampant"], ["drone", "blinde"], ["tireur", "rampant"], ["mortier"]],
    avant: [[A, "Je coupe le sol. Puisque vous n'aimez pas mon plan, il n'y aura plus de plan."], [C, "Il est vexé."], [Pi, "Il a peur. Ce n'est pas pareil."]], apres: [[V, "Il ne reste que la Tour."]] },
  /* ───────── 5. La Tour A ───────── */
  { id: "5-1", q: 5, nom: "Droit au but", genre: "tuto", tuto: "rayo", but: "Détruis les 2 Rampants avec le rayon de Rayo.", r: 4, robots: [R], objectif: { sorte: "vider", tours: 3 }, reseau: 2,
    plan: [".....B...", ".....r...", ".........", "....1....", ".........", ".........", ".......r.", ".........", "B......B."], att: [[[0, 1], "cases", 1], null],
    avant: [[R, "Rayo. Je tire droit. Je parle droit aussi."], [R, "Tu me donnes une droite : y = ax + b. Elle doit passer par moi. Tout ce qui est dessus prend le rayon."], [R, "a : de combien ça monte quand on avance de 1. b : la hauteur où ça coupe l'axe vertical. C'est tout."]],
    apres: [[R, "Propre."]] },
  { id: "5-2", q: 5, nom: "Alignés", genre: "tuto", tuto: "aligne", but: "Détruis les 3 machines sans perdre d'immeuble.", r: 4, robots: [R], objectif: { sorte: "vider", tours: 2 }, reseau: 1,
    plan: [".........", ".......Br", "......m..", ".........", "..r....B.", "..B......", "....1....", ".........", "........."], att: [[[-1, 0], "cases", 1], [[1, -2], "cases", 1], [[0, -1], "cases", 1]],
    avant: [[R, "Trois cibles. Un tir. Trouve la droite, puis trouve ma place dessus."], [R, "Je ne m'arrête pas à la première. Le rayon traverse."]],
    apres: [[R, "Trois points alignés. Le reste, c'est de la décoration."]] },
  { id: "5-3", q: 5, nom: "Pente raide", genre: "casse", casse: "5-3", but: "", avant: [[R, "Un de vous les aligne. Je m'occupe du reste."]], apres: [[M, "« Je m'occupe du reste. » Tu parles beaucoup, aujourd'hui."], [R, "Oui."]] },
  { id: "5-4", q: 5, nom: "Le tram de nuit", genre: "tram", but: "Le tram doit traverser le plan en entier.", r: 4, choix: 3, force: [R], objectif: { sorte: "tram", tours: 8 }, reseau: 5, graine: 24,
    plan: ["..B...B..", ".........", "K====....", "....=1...", ".O.2=..B.", "..3.=....", "....=====", ".B.......", "......O.."], depart: ["tireur", "mortier", "blinde"], vagues: [["rampant", "mortier"], ["tireur"], ["drone", "blinde"], ["mortier"], ["tireur"]],
    avant: [[V, "Il tourne au pied de la Tour. On l'accompagne jusqu'au bout."]], apres: [[A, "Il y a un passager qui dessine sur la vitre. Il a raté sa maison. Il rit."], [A, "Pourquoi rit-il ?"]] },
  { id: "5-5", q: 5, nom: "Sans filet", genre: "casse", casse: "5-5", but: "", avant: [[R, "Pas de jambes. Un tour. Trois robots."], [Z, "C'est le discours le plus long que je l'aie entendu faire !"]], apres: [[R, "Bien."]] },
  { id: "5-6", q: 5, nom: "Le dernier rempart", genre: "defense", but: "Protège les immeubles pendant 5 tours.", r: 4, choix: 3, objectif: { sorte: "tenir", tours: 5 }, reseau: 4, graine: 26,
    plan: ["B........", "...O.....", ".........", "..B.1.B..", "...2.3...", ".........", ".O..B..O.", ".........", "........B"], depart: ["tireur", "mortier", "drone"], vagues: [["blinde", "rampant"], ["tireur", "mortier"], ["drone", "blinde"], ["mortier", "rampant"]],
    avant: [[A, "Dernier avertissement. Si je laisse cette ville debout, tout le monde verra mon erreur."], [Pi, "Tout le monde l'a déjà vue. Et tout le monde est resté."]], apres: [[A, "Alors il ne me reste que le Colosse. Le grand."]] },
  { id: "5-7", q: 5, nom: "Plan A contre plan B", genre: "colosse", but: "Détruis le grand Colosse en 9 tours.", r: 4, choix: 3, objectif: { sorte: "colosse", tours: 9 }, reseau: 7, pv: 8, graine: 28,
    plan: ["B.......B", "....X....", ".........", "..B...B..", "....1....", "T..2.3..T", ".........", ".B..O..B.", "........."], depart: ["tireur", "mortier", "tireur"], vagues: [["mortier", "tireur"], ["blinde", "tireur"], ["drone", "mortier"], ["tireur", "rampant"], ["tireur", "mortier"], ["tireur"]],
    avant: [[A, "Si je me trompe encore ? Si le nouveau plan est raté aussi ?"], [V, "Alors on fera un plan C. Et un plan D. Il y a vingt-six lettres !"], [M, "Et après, on ajoutera des nombres."], [A, "Colosse. Efface tout."], [V, "Garage B, en position. Une dernière fois."]],
    apres: [[A, "Colosse hors service. Je n'ai plus rien prévu pour la suite."], [Pi, "Ça fait quel effet ?"], [A, "… Du silence. C'est assez agréable."], [C, "La rue fait un centimètre de trop. J'ai mesuré. Elle est très bien."], [A, "Je garde l'erreur. Et je note votre garage sur le plan. Avec un B."], [V, "Un plan B, ce n'est pas un plan raté. C'est un plan qui a appris quelque chose."]] },
];
export const mission = (id: string): Mission => MISSIONS.find((m) => m.id === id)!;
export interface Donnees { missions: Record<string, CasseTete>; jours4: CasseTete[]; jours3: CasseTete[] }
export const CASSES = donnees as unknown as Donnees;
export const butCasse = (c: CasseTete): string => (c.but === "vider" ? "Plus une seule machine debout à la fin du tour, et aucun immeuble perdu." : "Un seul tour : aucun immeuble ne doit tomber.") + (c.fige ? " Les robots ne peuvent pas marcher." : "");
export const but = (m: Mission): string => (m.casse ? butCasse(CASSES.missions[m.casse]!) : m.but);
export const equipeFixe = (m: Mission): Robot[] | null => (m.casse ? CASSES.missions[m.casse]!.robots.map((r) => r[0]) : m.robots ?? null);
export const enUnTour = (m: Mission): boolean => !!m.casse || m.objectif?.tours === 1;

const LETTRES: Record<string, Machine> = { r: "rampant", e: "rampant", m: "mortier", t: "tireur", d: "drone", b: "blinde", X: "colosse" };
export type Plan = Pick<Mission, "r" | "plan" | "att" | "depart" | "vagues" | "objectif" | "reseau" | "effondre" | "brouillard" | "graine" | "pv">;
/** Prépare l'état de départ d'une mission à partir de son plan dessiné. */
export function monterPlan(m: Plan, equipe: Robot[], modules: Etat["modules"] = {}): Etat {
  const r = m.r ?? 3, e: Etat = { r, tour: 1, graine: (m.graine ?? 1) * 104729, prochain: 1, fini: "", trous: [], cages: [], voie: [], effondre: (m.effondre ?? []).map((l) => l.map(([x, y]) => p(x, y))), unites: [], emergences: [], vagues: (m.vagues ?? []).map((v) => v.slice()),
    reseau: m.reseau ?? 3, reseauMax: m.reseau ?? 3, objectif: { ...m.objectif! }, pris: 0, justes: 0, essais: 0, elan: 0, jauge: 0, brouillard: !!m.brouillard, modules, fige: false };
  const places: Record<string, P> = {}; let i = 0; const voie: P[] = [];
  m.plan!.forEach((ligne, j) => { if (ligne.length !== 2 * r + 1) throw new Error(`plan mal dessiné, ligne ${j} : « ${ligne} »`); [...ligne].forEach((c, k) => {
    const a = p(k - r, r - j); if (c === "O") e.trous.push(a); else if (c === "C") e.cages.push(a); else if (c === "B") e.unites.push(creerUnite(e, "bat", "immeuble", a, 1)); else if (c === "T") e.unites.push(creerUnite(e, "tour", "tour", a, 99));
    else if (/[1-3]/.test(c)) places[c] = a; else if (c === "K" || c === "=") { voie.push(a); if (c === "K") { e.unites.push(creerUnite(e, "tram", "tram", a, 2)); e.voie = [a]; } }
    else if (LETTRES[c]) { const u = creerMachine(e, LETTRES[c]!, a); if (c === "e") u.pv = 1; if (c === "X") u.pv = u.max = m.pv ?? 7; const t = m.att?.[i++]; if (t) { const v: P[] = []; for (let n = 0; n < t[0].length; n += 2) v.push(p(t[0][n]!, t[0][n + 1]!)); u.att = { mode: t[1], degats: t[2], v } satisfies Attaque; } e.unites.push(u); } }); });
  // La voie suit les cases « = » de proche en proche, depuis le tram
  while (e.voie.length && e.voie.length < voie.length) { const f = e.voie.at(-1)!, n = voie.find((v) => Math.abs(v.x - f.x) + Math.abs(v.y - f.y) === 1 && !e.voie.some((w) => cle(w) === cle(v))); if (!n) break; e.voie.push(n); }
  equipe.forEach((t, k) => { const a = places[String(k + 1)]!; e.unites.unshift(creerUnite(e, "robot", t, a, ROBOTS[t].pv + (modules[t]?.includes("coque") ? 2 : 0))); });
  for (const t of m.depart ?? []) {
    const l: { a: P; n: number }[] = []; for (let x = -r; x <= r; x++) for (let y = -r; y <= r; y++) { const a = p(x, y); if (!sur(e, a) && !estTrou(e, a) && !e.voie.some((v) => cle(v) === cle(a)) && !e.cages.some((v) => cle(v) === cle(a)) && Math.max(Math.abs(x), Math.abs(y)) >= r - 1) l.push({ a, n: hasard(e) }); }
    l.sort((a, b) => a.n - b.n); if (l[0]) e.unites.push(creerMachine(e, t, l[0].a));
  }
  if (!m.att) planifier(e);
  return e;
}
export function monter(m: Mission, equipe: Robot[], modules: Etat["modules"] = {}): Etat {
  if (m.casse) { const e = monterCasseTete(CASSES.missions[m.casse]!); e.modules = {}; e.reseau = e.reseauMax = 1; return e; }
  // Dans les missions à équipe imposée d'un seul tour, les modules ne comptent pas : la solution reste la même pour tous.
  return monterPlan(m, equipe, m.genre === "tuto" ? {} : modules);
}
