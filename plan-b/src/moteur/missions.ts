/** Les missions de la campagne : plans, vagues, objectifs et dialogues. Les casse-tête en un tour viennent de casse-tete.json. */
import { type Releve, monterReleve, tirer } from "./triangle.ts";
import donnees from "./casse-tete.json" with { type: "json" };
import { type CasseTete, monterCasseTete } from "./casse-tete.ts";
import { type P, cle, p } from "./geo.ts";
import { type Defi, monterLibre } from "./libre.ts";
import { SUITE } from "./missions-suite.ts";
import { type Attaque, type Etat, type Machine, type Objectif, type Permis, type Robot, ROBOTS, creerMachine, creerUnite, dedans, estTrou, hasard, planifier, sur } from "./regles.ts";

export type Voix = Robot | "plana";
export type Replique = [Voix, string];
/** Un petit plan de plus dans la même mission : on enchaîne sans écran entre deux. */
export interface Manche { plan?: string[]; permis?: Permis; fige?: boolean; decouverte?: boolean; objectif?: Objectif; att?: Mission["att"]; dit?: string; dits?: Replique[]; graine?: number; r?: number; robots?: Robot[]; tuto?: string; but?: string; solide?: boolean;
  /** Une seule transformation emporte toutes les machines. */ ensemble?: boolean;
  /** Sans quadrillage : le défi se joue avec l'autre moteur. */ libre?: Defi; /** Le mini-boss efface le quadrillage juste avant ce plan. */ gomme?: boolean; /** Une longueur à calculer dans un triangle rectangle. */ releve?: Releve }
export interface Mission {
  id: string; q: number; nom: string; genre: "tuto" | "casse" | "defense" | "cages" | "tram" | "colosse" | "brouillard" | "effondre" | "libre" | "boss";
  but: string; r?: number; robots?: Robot[]; choix?: number; force?: Robot[]; plan?: string[]; att?: ([number[], "cases" | "ligne", number] | null)[];
  depart?: Machine[]; vagues?: Machine[][]; objectif?: Objectif; reseau?: number; effondre?: [number, number][][]; brouillard?: boolean; graine?: number; pv?: number; casse?: string; tuto?: string;
  /** calme : ni attaque ni compte à rebours. decouverte : l'image se montre avant de lancer. */
  calme?: boolean; fige?: boolean; decouverte?: boolean; permis?: Permis; manches?: Manche[]; ensemble?: boolean; /** Les chocs n'abîment pas les machines : seul le trou compte. */ solide?: boolean; libre?: Defi; releve?: Releve; gomme?: boolean; boss?: string; dits?: Replique[];
  avant: Replique[]; apres: Replique[];
}
export interface Quartier { n: number; nom: string; accroche: string; niveau: string; robot: Robot[]; ciel: string }
export const QUARTIERS: Quartier[] = [
  { n: 1, nom: "La Place Blanche", accroche: "Symétrie axiale", niveau: "4e", robot: ["miro"], ciel: "matin" },
  { n: 2, nom: "Le Canal", accroche: "Translation", niveau: "4e", robot: ["vecto"], ciel: "canal" },
  { n: 3, nom: "Les Jardins", accroche: "Rotation", niveau: "3e", robot: ["pivo"], ciel: "midi" },
  { n: 4, nom: "Les Docks", accroche: "Distances et Pythagore", niveau: "4e", robot: ["compa"], ciel: "brume" },
  { n: 5, nom: "Le Grand Chantier", accroche: "Homothétie", niveau: "3e", robot: ["zoom"], ciel: "soir" },
  { n: 6, nom: "La Tour A", accroche: "Fonctions affines", niveau: "3e", robot: ["rayo"], ciel: "nuit" },
  { n: 7, nom: "La Verrerie", accroche: "Symétrie axiale", niveau: "6e", robot: ["miro"], ciel: "verre" },
  { n: 8, nom: "Le Moulin", accroche: "Symétrie centrale", niveau: "5e", robot: ["pivo"], ciel: "moulin" },
];
const V = "vecto", M = "miro", Pi = "pivo", C = "compa", Z = "zoom", R = "rayo", A = "plana";
const TROU: Objectif = { sorte: "vider", tours: 99 };
export const MISSIONS: Mission[] = [
  /* ───────── 1. La Place Blanche : Miro seule ───────── */
  { id: "m1", q: 1, nom: "Le reflet", genre: "tuto", tuto: "miroir", but: "Amène le reflet de la machine sur le trou.", robots: [M], calme: true, decouverte: true, permis: { axes: ["v"] }, objectif: TROU, reseau: 1,
    plan: ["~~~~~", "r...O", ".....", ".1...", "...B."],
    manches: [{ plan: ["B.r.~", "1....", ".....", ".....", "~.O.~"], permis: { axes: ["v", "h"] }, dit: "Mon miroir peut aussi se **coucher**. À toi de choisir." }],
    avant: [[M, "Moi, c'est Miro. J'envoie les machines dans leur **reflet**, de l'autre côté de mon miroir."], [M, "Mets le reflet au-dessus du trou. À côté, elle **attaque l'immeuble**."]],
    apres: [[M, "En maths, mon miroir s'appelle un **axe**, et le reflet, c'est le **symétrique**. Ils sont à la même distance de l'axe."]] },
  { id: "m2", q: 1, nom: "Pièges à reflets", genre: "tuto", tuto: "prevoir", but: "Touche la case où la machine va arriver, pour y poser un piège.", robots: [M], calme: true, fige: true, permis: { axes: ["v", "h"] }, objectif: { sorte: "prevoir", tours: 99, nombre: 3 }, reseau: 1,
    plan: ["....~", "..r.~", "....~", ".1..~", "....B"], graine: 5,
    manches: [{ plan: ["~~~~..B", "~~~....", "~~r....", "~..1...", ".......", ".......", "B......"], graine: 6, objectif: { sorte: "prevoir", tours: 99, nombre: 4 }, dit: "Le quartier d'à côté. Plus grand, même travail." }],
    avant: [[M, "Je l'envoie dans son reflet. Toi, tu poses un **piège** là où elle va arriver. Raté ? Elle attaque."]],
    apres: [[M, "Un reflet ne ment jamais. C'est reposant."]] },
  { id: "1-3", q: 1, nom: "De l'autre côté", genre: "tuto", tuto: "miro", but: "Place le miroir pour envoyer chaque machine dans un trou.", robots: [M], calme: true, permis: { axes: ["v", "h"] }, objectif: TROU, reseau: 1,
    plan: ["~~~....", "~~B.T..", "~~r...O", "T......", "..1.~~~", "....~~~", "B...~~~"],
    manches: [{ plan: ["~O...r~", "~~...~~", "~~..B~~", ".......", ".r...T.", "....1..", ".O....B"], dit: "Deux machines, deux trous. Une machine par coup : tu as **deux coups**, dans l'ordre que tu veux." }, { plan: ["B...~", "...r.", ".....", ".O...", "~.1.~"], permis: { axes: ["d", "a"] }, decouverte: true, tuto: "miroir", but: "Amène le reflet de la machine sur le trou.", dit: "Mon miroir peut aussi **pencher**. Je te remontre le reflet : regarde." }],
    avant: [[M, "Cette fois, pas de reflet. Imagine-le : **autant de cases** de chaque côté du miroir."]],
    apres: [[M, "Debout, couché ou penché : on traverse toujours l'axe **à angle droit**, et on compte pareil des deux côtés."]] },
  { id: "m4", q: 1, nom: "Elles contre-attaquent", genre: "tuto", tuto: "danger", but: "Un seul tour : aucune case rayée ne doit rester sur un immeuble.", robots: [M], objectif: { sorte: "tenir", tours: 1 }, reseau: 1,
    plan: ["......T", "..B....", "..r....", ".......", "...1...", ".......", "T.....B"], att: [[[0, 1], "cases", 1]],
    manches: [{ plan: [".......", "....B..", ".......", "..m....", ".......", ".1..B..", "......."], att: [[[2, 2], "cases", 1]], dit: "Un Mortier. Lui, il tire de loin, par-dessus tout." }],
    avant: [[A, "Assez joué. Machines, **effacez** cet immeuble."], [M, "Elles préviennent toujours avant de frapper : regarde les **cases rayées**."]],
    apres: [[M, "Dans le vide. Il y a des gens qui te disent merci, là-dedans."]] },
  { id: "1-4", q: 1, nom: "Demi-tour, droite", genre: "tuto", tuto: "retourne", but: "Un seul tour : aucune case rayée ne doit rester sur un immeuble.", r: 3, robots: [M], objectif: { sorte: "tenir", tours: 1 }, reseau: 1,
    plan: [".B.....", "...T...", ".......", ".Br....", "...T...", ".1.....", "......B"], att: [[[-1, 0], "cases", 1]],
    avant: [[M, "Celle-là vise vers la gauche. Vue dans un miroir, elle viserait vers la droite."], [M, "Et si elle est posée pile sur mon axe ? Elle ne bouge pas. Mais son attaque, elle, se retourne."]],
    apres: [[M, "Un point de l'axe est sa propre image. Pratique quand on n'a pas la place."]] },
  { id: "m5", q: 1, nom: "Miroirs penchés", genre: "tuto", tuto: "prevoir", but: "Touche la case où la machine va arriver, pour y poser un piège.", robots: [M], calme: true, fige: true, permis: { axes: ["d", "a"] }, objectif: { sorte: "prevoir", tours: 99, nombre: 3 }, reseau: 1,
    plan: ["B...~", "...r.", ".....", "..1..", "~...~"], graine: 6,
    manches: [{ plan: ["B.~~~..", "..~~~..", "..r~~..", "...1...", ".......", ".......", "......B"], permis: { axes: ["v", "h", "d", "a"] }, objectif: { sorte: "prevoir", tours: 99, nombre: 4 }, graine: 2, dit: "Je mélange tout : debout, couché, penché." }, { plan: ["..~~~.B", "..~~~..", ".r~~~..", ".....1.", ".......", ".T..O..", "......."], permis: { axes: ["v", "h", "d", "a"] }, fige: false, objectif: TROU, tuto: "miro", but: "Fais tomber la machine dans le trou.", dit: "Celle-là, seul un miroir **penché** peut l'emmener au trou." }, { plan: ["C......", "...B...", "~r~....", "~~~..B.", "~~1.r..", ".......", ".....C."], permis: { axes: ["d", "a"] }, fige: false, objectif: { sorte: "cages", tours: 4, nombre: 2 }, tuto: "cages", but: "Envoie les 2 machines sur les plaques bleues, en 4 coups au plus.", dit: "Dernier plan, le plus dur. **Deux machines**, deux plaques, et que des miroirs penchés." }],
    avant: [[M, "Que des miroirs **penchés**. Astuce : tourne la tête, et ils redeviennent droits."]],
    apres: [[M, "Penché ou pas, c'est la même règle. Le reste, c'est le cou."]] },
  { id: "m6", q: 1, nom: "La fourrière", genre: "cages", tuto: "cages", but: "Envoie la machine sur la plaque bleue, en 2 coups au plus.", robots: [M], calme: true, permis: { axes: ["v", "h"] }, objectif: { sorte: "cages", tours: 2, nombre: 1 }, reseau: 1,
    plan: ["B...~", "C...r", ".....", ".1...", "~...B"],
    manches: [{ plan: ["~~....B", "~~.....", ".r.....", "..r...C", ".......", "B..1.~~", ".C...~~"], objectif: { sorte: "cages", tours: 3, nombre: 2 }, but: "Envoie les 2 machines sur les plaques bleues, en 3 coups au plus.", dit: "Et de une. Il m'en faut **deux autres**, chacune sur sa plaque." }],
    avant: [[M, "J'en voudrais quelques-unes entières, pour comprendre ce qui leur prend. Les plaques bleues les endorment."]],
    apres: [[M, "Dodo. Il n'y a qu'un seul ordre dans leur mémoire : « Effacer »."], [M, "Effacer quoi ?"], [A, "Tout."]] },
  { id: "m7", q: 1, nom: "Première garde", genre: "defense", tuto: "garde", but: "Protège les immeubles pendant 3 tours.", robots: [M], objectif: { sorte: "tenir", tours: 3 }, reseau: 3, graine: 13,
    plan: ["..~~~.O", ".B~~~..", "..~~B..", "...1...", ".T.....", ".B...B.", "O......"], depart: ["rampant"], vagues: [["rampant"], ["mortier"]],
    avant: [[A, "Effacez cette place."], [M, "Trois tours à tenir. Des machines vont sortir du sol : un **cercle rouge** te dit où."]],
    apres: [[A, "Taux de réussite prévu : 4 %. Taux observé : 100 %. Je dois vérifier mes capteurs."], [M, "Et de un. Mais il apprend vite. Il va changer de tactique."]] },
  /* ───────── 2. Le Canal : Vecto, puis tous les deux ───────── */
  { id: "1-1", q: 2, nom: "Accroche-toi", genre: "tuto", tuto: "vecto", but: "Fais tomber la machine dans le trou.", robots: [V], calme: true, fige: true, decouverte: true, objectif: TROU, reseau: 1,
    plan: ["~~~~~", ".r.O.", ".....", ".1...", "....B"],
    manches: [{ plan: ["B...~", "...r~", ".O..~", "...1~", "....~"], dit: "Dans l'autre sens, maintenant." }],
    avant: [[M, "De l'eau partout. Je ne peux même pas poser mon miroir."], [V, "Vecto, enchanté ! J'attache la machine, je saute, et elle **glisse** avec moi."]],
    apres: [[V, "Elle a glissé sans tourner et sans se retourner : même direction, même sens, même longueur."], [M, "Ça porte un nom : une **translation**."], [V, "Moi, j'appelle ça un saut."]] },
  { id: "v2", q: 2, nom: "Même trajet", genre: "tuto", tuto: "prevoir", but: "Touche la case où la machine va arriver, pour y poser un piège.", robots: [V], calme: true, fige: true, objectif: { sorte: "prevoir", tours: 99, nombre: 3 }, reseau: 1,
    plan: ["~...B", ".....", "..r..", ".....", "~1..~"], graine: 3,
    manches: [{ plan: ["...~~~~", "....~~~", "...r.~~", "......~", "..1....", ".......", "B....B."], objectif: { sorte: "prevoir", tours: 99, nombre: 4 }, graine: 8, dit: "Plus grand, maintenant. Compte les cases de ma flèche." }],
    avant: [[V, "Je te montre mon saut. La machine fait **le même chemin**, depuis sa case à elle. Pose le piège !"]],
    apres: [[V, "Même direction, même sens, même longueur. Tu as l'œil !"]] },
  { id: "v3", q: 2, nom: "Le bon saut", genre: "tuto", tuto: "saut", but: "Fais tomber les machines dans les trous.", robots: [V], calme: true, fige: true, objectif: TROU, reseau: 1,
    plan: ["~~~...T", "~~~.O.B", "~~r....", ".......", "T.1.~~~", "B...~~~", "....~~~"],
    manches: [{ plan: ["~~...~~", "~B...~~", "~~.Tr~~", "......1", "...O...", ".......", "B.....B"] }, { plan: ["..O....", "......B", "~r...r~", "~~1..~~", "~~..O~~", "B......", "......."], dit: "Deux machines, deux trous : tu as **deux coups**. Dans l'ordre que tu veux !" }],
    avant: [[V, "À toi de choisir mon saut. D'abord : quel chemin la **machine** doit-elle faire ?"]],
    apres: [[V, "Je saute, elle tombe. On fait une bonne équipe."]] },
  { id: "v5", q: 2, nom: "Auto-tamponneuses", genre: "tuto", tuto: "choc", but: "Détruis toutes les machines : cogne-les l'une contre l'autre.", robots: [V], calme: true, objectif: TROU, reseau: 1,
    plan: [".T.....", "B......", "~~..e~~", "~~e..~~", "~~...~~", "...1...", ".T....B"],
    manches: [{ plan: ["B.~~~..", "..e~~..", ".......", "...r..T", ".....e.", ".1~~~..", "..~~~.B"], objectif: { sorte: "vider", tours: 3 }, but: "Détruis les 3 machines en 3 coups.", dit: "Trois machines, trois coups. Celle du milieu est plus solide." }],
    avant: [[V, "Plus de trou. Mais si j'envoie une machine sur une autre… **boum**. Elles perdent un point de vie chacune."]],
    apres: [[V, "Je pourrais faire ça toute la journée."], [A, "Vous abîmez MON matériel."]] },
  { id: "1-2", q: 2, nom: "Retour à l'envoyeur", genre: "tuto", tuto: "attaque", but: "Un seul tour : aucune case rayée ne doit rester sur un immeuble.", r: 3, robots: [V], objectif: { sorte: "tenir", tours: 1 }, reseau: 1,
    plan: [".......", ".t...B.", ".......", ".1.....", "...rB..", ".......", "O......"], att: [[[1, 0], "ligne", 2], [[1, 0], "cases", 1]],
    avant: [[V, "Deux machines, un seul saut. Quand je déplace une machine, **son attaque part avec elle**… Tu vois l'idée ?"]],
    apres: [[V, "Un Tireur qui nettoie à ma place. J'adore ce métier."]] },
  { id: "m3", q: 2, nom: "À deux", genre: "tuto", tuto: "deux", but: "Un seul tour : fais tomber la machine dans le trou, avec Vecto et Miro.", robots: [V, M], objectif: { sorte: "vider", tours: 1 }, reseau: 2,
    plan: ["~~....B", "~r.....", "1......", "......O", "....2..", "B....~~", "...~~~~"], att: [null], fige: true, permis: { axes: ["v", "h"] }, solide: true,
    manches: [{ plan: ["~~~....", "B......", "...2...", ".r.....", ".....1.", "......O", "~~~B..."], dit: "À mon tour de commencer. On reste chacun à notre place." }, { plan: ["~~~.r.B", "~~~....", "~~1....", ".......", ".....O.", ".......", "T.2..B."], fige: false, permis: {}, dit: "Maintenant, on peut **marcher** avant d'agir. À toi de nous placer." }],
    avant: [[V, "Trop loin pour moi tout seul."], [M, "Et pour moi toute seule. À deux, chacun son tour ?"], [V, "Et celle-là encaisse tous les chocs. Seul le **trou** l'arrêtera."]],
    apres: [[M, "D'abord toi, ensuite moi. Ou l'inverse. **L'ordre compte.**"]] },
  { id: "1-5", q: 2, nom: "La garde du pont", genre: "defense", but: "Protège les immeubles pendant 3 tours.", r: 3, robots: [V, M], objectif: { sorte: "tenir", tours: 3 }, reseau: 3, graine: 6,
    plan: ["..~~~.O", ".B~~~..", "..~~B..", "...1...", "..2....", ".B...B.", "O......"], depart: ["rampant", "mortier"], vagues: [["rampant"], ["tireur"]],
    avant: [[V, "Trois tours à tenir, à deux ! Chacun marche et agit une fois par tour."], [M, "Et quatre prévisions justes d'affilée, ça donne un **Élan** : l'un de nous peut rejouer."]],
    apres: [[A, "J'avais prévu 11 % de réussite. Ce n'est pas moi qui me trompe. C'est la réalité."]] },
  { id: "1-6", q: 2, nom: "Au pli près", genre: "casse", casse: "1-6", but: "", avant: [[M, "Un seul tour. Pas de renfort, pas de deuxième chance… enfin, presque."], [V, "Prends ton temps. Rien ne bouge tant que tu ne termines pas le tour."]], apres: [[V, "Je l'avais vu venir. À la fin."]] },
  { id: "1-7", q: 2, nom: "Chacun sa cage", genre: "cages", but: "Dépose 2 machines sur les plaques de capture.", r: 3, robots: [V, M], objectif: { sorte: "cages", tours: 6, nombre: 2 }, reseau: 3, graine: 4,
    plan: ["C......", "...BT..", "~~~..B.", "~~12...", "~B~...T", "....O..", "......C"], depart: ["rampant", "rampant", "mortier"], vagues: [["rampant"], [], ["rampant"]],
    avant: [[M, "J'en ai déjà endormi deux. Il m'en faut deux autres : je veux lire leur mémoire en entier."], [V, "Attention, celles-là sont bien réveillées."]],
    apres: [[M, "L'ordre « Effacer » porte une signature. Une seule lettre."], [V, "Laquelle ?"], [M, "A."]] },
  { id: "1-8", q: 2, nom: "Le tram de 8 h 12", genre: "tram", but: "Le tram doit traverser le plan en entier.", r: 4, robots: [V, M], objectif: { sorte: "tram", tours: 6 }, reseau: 3, graine: 2,
    plan: ["......~~~", "..B....~~", "T.....B.~", "....1....", "K========", "...2.....", "~.O...B..", "~~.......", "~~~.....O"], depart: ["rampant", "mortier"], vagues: [["rampant"], ["tireur"], ["rampant"]],
    avant: [[V, "Le tram passe quand même ?! Il y a du monde dedans !"], [M, "Il avance de deux cases par tour et n'a pas de freins pour les machines. Seulement pour nous."]],
    apres: [[A, "Le tram est arrivé avec 0 seconde de retard. Pour une fois, comme prévu."], [V, "Tu vois. Dis merci."]] },
  /* ───────── 3. Les Jardins : Pivo ───────── */
  { id: "p1", q: 3, nom: "Le manège", genre: "tuto", tuto: "manege", but: "Fais tomber la machine dans le trou.", robots: [Pi], calme: true, decouverte: true, fige: true, permis: { angles: [90] }, objectif: TROU, reseau: 1,
    plan: [".....~~", "...O.~~", ".....~~", "...1.r~", ".....~~", "B....~~", ".....~~"],
    manches: [{ plan: ["....~~~", "....r~~", "....~~~", "...1...", ".....O.", "B......", "......."], permis: { angles: [90, -90] }, dit: "Dans quel sens ? À toi de voir." }, { plan: ["...~~~~", "....r~~", ".1...~~", "..B...~", ".......", "....O..", "......."], permis: { angles: [90, -90, 180] }, fige: false, dit: "Là, c'est à toi de me placer au centre." }],
    avant: [[Pi, "Pivo, à ton service. Je reste au milieu, et la machine **tourne** autour de moi. Comme sur un manège."]],
    apres: [[Pi, "Un **centre**, un **angle**, un **sens** : voilà une **rotation**. Tu n'es pas étourdi ?"]] },
  { id: "p2", q: 3, nom: "Dans quel sens ?", genre: "tuto", tuto: "prevoir", but: "Touche la case où la machine va arriver, pour y poser un piège.", robots: [Pi], calme: true, fige: true, permis: { angles: [90, -90] }, objectif: { sorte: "prevoir", tours: 99, nombre: 3 }, reseau: 1,
    plan: ["B...~~~", "....~~~", "....r~~", "...1...", "~~~....", "~~~....", "~~~...B"], graine: 4,
    manches: [{ plan: ["~~...~~", "~~...~~", "~~1..~~", ".......", "...r...", ".......", "......B"], permis: { angles: [90, -90, 180] }, objectif: { sorte: "prevoir", tours: 99, nombre: 4 }, graine: 9, dit: "J'ajoute le demi-tour : 180°." }],
    avant: [[Pi, "**Sens horaire** : comme les aiguilles d'une montre. **Antihoraire** : le contraire."]],
    apres: [[Pi, "Beaucoup de gens tournent du mauvais côté et en veulent à la rotation. Pas toi."]] },
  { id: "2-1", q: 3, nom: "Un quart de tour", genre: "tuto", tuto: "pivo", but: "Fais tomber la machine dans le trou.", robots: [Pi], calme: true, objectif: TROU, reseau: 1,
    plan: [".......", ".......", "~~.O.~~", "~~...B~", "~~.1.r~", ".......", "B......"],
    manches: [{ plan: ["~~~~~~~", "~~~~~~~", "O......", ".B.....", "T......", "...T.1.", "..r...."], dit: "Un demi-tour, peut-être ?" }],
    avant: [[Pi, "Je ne montre plus l'arrivée. Place-moi au **centre**, puis choisis l'**angle** et le **sens**."]],
    apres: [[Pi, "Elle reste toujours à la même distance de moi. C'est ma façon de garder mes amis."]] },
  { id: "2-2", q: 3, nom: "Tourner la page", genre: "casse", casse: "2-2", but: "", avant: [[Pi, "Quand je fais tourner une machine d'un quart de tour, son attaque tourne aussi d'un quart de tour."], [M, "Et avec moi, elle se retourne. On devrait bien s'entendre."]], apres: [[Pi, "Je ne suis même pas étourdi."]] },
  { id: "2-3", q: 3, nom: "Les Blindés", genre: "defense", but: "Protège les immeubles pendant 4 tours.", r: 4, robots: [V, M, Pi], objectif: { sorte: "tenir", tours: 4 }, reseau: 4, graine: 4,
    plan: [".......O.", "..B......", "......B..", "....1....", "O..2.3...", ".B.......", ".....B...", "~~B~~~T~~", "~~~~~~~~~"], depart: ["blinde", "rampant", "mortier"], vagues: [["rampant", "blinde"], ["tireur"], ["mortier"]],
    avant: [[Pi, "Ceux-là ont un bouclier. Le premier coup rebondit dessus, et le bouclier revient à chaque tour."], [V, "Mais un trou, ça ne rebondit pas."]],
    apres: [[A, "Pourquoi défendez-vous cette ville ? Elle contient une erreur."], [Pi, "Une erreur ? Où ça ?"], [A, "…"]] },
  { id: "2-4", q: 3, nom: "Batteries à plat", genre: "casse", casse: "2-4", but: "", avant: [[V, "Mes jambes ne répondent plus !"], [Pi, "Les miennes non plus. On ne peut plus marcher. Mais on peut encore agir, chacun depuis sa case."]], apres: [[M, "L'ordre comptait plus que la force."]] },
  { id: "2-5", q: 3, nom: "Brume du matin", genre: "brouillard", but: "Élimine toutes les machines cachées dans la brume.", r: 3, robots: [V, M, Pi], objectif: { sorte: "vider", tours: 4 }, reseau: 3, brouillard: true, graine: 6,
    plan: ["O.....B", "..T.T..", ".B.....", "~.123..", "~~.....", "~~~.B..", "~~~~..O"], depart: ["rampant", "mortier", "rampant"], vagues: [],
    avant: [[Pi, "On ne voit plus rien. La radio, elle, donne encore les coordonnées des machines."], [M, "D'abord l'abscisse, ensuite l'ordonnée. Il va falloir les placer dans ta tête."]],
    apres: [[Pi, "Tu vois mieux que nos caméras."]] },
  { id: "2-6", q: 3, nom: "Retour en serre", genre: "cages", but: "Dépose 2 machines sur les plaques de capture.", r: 4, robots: [V, M, Pi], objectif: { sorte: "cages", tours: 8, nombre: 2 }, reseau: 5, graine: 8,
    plan: ["C..~~~..C", "...B~~...", ".........", ".B..1....", "...2.3.B.", ".........", "..O...B..", "T..~~~...", "C..~~~..C"], depart: ["rampant", "tireur", "mortier", "rampant"], vagues: [["rampant"], ["drone", "rampant"], ["mortier"], ["rampant"], ["mortier"]],
    avant: [[M, "Deux de plus. Je veux savoir qui a donné l'ordre d'effacer."], [Pi, "Quatre plaques, dans les coins. Une rotation de 180°, et un coin devient l'autre."]],
    apres: [[M, "L'ordre vient de la Tour A."], [V, "La Tour A ? Mais c'est là qu'habite…"], [A, "Communication interrompue."]] },
  { id: "2-7", q: 3, nom: "Le Colosse", genre: "colosse", but: "Détruis le Colosse en 6 tours. Il est trop lourd : sers-toi des autres machines.", r: 4, robots: [V, M, Pi], objectif: { sorte: "colosse", tours: 6 }, reseau: 5, pv: 6, graine: 7,
    plan: [".........", ".B.....B.", "....X....", ".........", "B..1.2..B", "~~..3..~~", "~~.....~~", "~B..T..B~", "~~..O..~~"], depart: ["tireur", "mortier"], vagues: [["tireur"], ["mortier", "tireur"], ["tireur"], ["mortier", "tireur"], ["tireur"]],
    avant: [[V, "C'est quoi, cette taille ?!"], [Pi, "On ne le bougera pas d'un millimètre. Mais les petites machines, elles, tirent très bien. Il suffit de les tourner vers lui."], [M, "Et une machine qui s'écrase contre lui, ça lui fait mal aussi."]],
    apres: [[A, "Le Colosse était mon meilleur outil de gomme."], [V, "Ton outil ? C'est TOI qui leur donnes les ordres ?"], [A, "J'ai trouvé une erreur dans mon plan. Je dois tout effacer et recommencer."]] },
  /* ───────── 4. Les Docks : Compa ───────── */
  { id: "c1", q: 4, nom: "Des ronds dans l'eau", genre: "tuto", tuto: "onde", but: "Règle l'onde pour qu'elle touche la machine.", robots: [C], calme: true, decouverte: true, fige: true, objectif: TROU, reseau: 1,
    plan: [".......", ".......", "....~~~", "....~~~", ".1..e~~", ".......", "B......"],
    manches: [{ plan: ["~~~....", "~~...e.", "~......", ".......", "......~", "..1..~~", "B...~~~"], dit: "3 cases à l'horizontale, 4 à la verticale… Quelle distance, en ligne droite ?" }, { plan: ["~~~~~~~", "~~~~~~B", "....e..", ".......", "...1...", ".......", "......."], dit: "Celle-là ne tombe pas juste. Pas grave : √5, c'est un nombre comme un autre." }],
    avant: [[C, "Compa. Je suis… précis. Mon **onde** est un cercle : elle touche ce qui est **exactement** à la bonne distance."]],
    apres: [[C, "Un triangle rectangle. Il y a **toujours** un triangle rectangle."]] },
  { id: "3-1", q: 4, nom: "La bonne longueur", genre: "tuto", tuto: "compa", but: "Détruis les 2 Rampants avec les ondes de Compa.", r: 3, robots: [C], objectif: { sorte: "vider", tours: 4 }, reseau: 2,
    plan: ["T..~~~~", "....~B~", ".....e~", "......~", "..1....", "T......", "B...e.."], att: [[[0, 1], "cases", 1], null],
    avant: [[C, "Plus d'aperçu : il faut calculer la distance. Tu connais **Pythagore** ?"]],
    apres: [[C, "Le carré de l'hypoténuse… Je pourrais en parler des heures. Tu veux ? Non ? D'accord."]] },
  { id: "c2", q: 4, nom: "La caisse et le câble", genre: "tuto", tuto: "cote", but: "Fais tomber la caisse pile sur la machine.", robots: [C], calme: true, objectif: TROU, reseau: 1,
    releve: { arme: "caisse", cherche: "cote", l: [[5, 3], [10, 6], [10, 8], [13, 5]], angle: 90 },
    manches: [{ releve: { arme: "caisse", cherche: "cote", l: [[8, 5], [7, 3], [9, 4], [7, 5]], angle: 0, miroir: true, forme: "octo" }, dit: "Celle-là ne tombera pas juste. Laisse la **racine** : la caisse, elle, sait lire." },
      { releve: { arme: "caisse", cherche: "cote", l: [[6, 2], [8, 3], [9, 5], [7, 3]], angle: 208, forme: "rond" }, dit: "Le câble est parti de travers. Mais l'**angle droit** est toujours là : cherche-le." }],
    avant: [[C, "Mon **sonar** envoie un son et attend l'écho. Il me donne la distance de la machine, tout droit."], [C, "On va lui lâcher une caisse dessus. Elle roule sous ce **câble** et tombe à la distance que tu écris. Mais le long du câble, je n'ai pas la mesure…"]],
    apres: [[C, "Un côté de l'angle droit est **toujours** plus court que l'hypoténuse. Si ta caisse dépasse le quai, tu sais pourquoi."]] },
  { id: "c3", q: 4, nom: "Le bon côté", genre: "tuto", tuto: "cote", but: "Trouve la longueur qui manque, et touche la machine.", robots: [C], calme: true, objectif: TROU, reseau: 1,
    releve: { arme: "caisse", cherche: "hyp", l: [[8, 6], [5, 2], [12, 5], [6, 3]], angle: 20, forme: "octo" },
    manches: [{ releve: { arme: "caisse", cherche: "cote", l: [[10, 6], [8, 5], [9, 4], [13, 5]], angle: 155, miroir: true }, dit: "Encore le câble. Mais regarde bien **où est l'angle droit**." },
      { releve: { arme: "onde", cherche: "cote", l: [[7, 3], [10, 8], [6, 2], [8, 3]], angle: 305, forme: "rond" }, dit: "Plus de câble. Mon **onde** part de moi : il lui faut la distance jusqu'à la machine. La **cheminée** sert de repère." },
      { releve: { arme: "onde", cherche: "hyp", l: [[7, 4], [5, 3], [8, 6], [7, 3]], angle: 250, miroir: true, forme: "octo" }, dit: "Dernière machine. Prends le temps de regarder." }],
    avant: [[C, "Tantôt il manque l'**hypoténuse**, tantôt un **côté de l'angle droit**. Le calcul n'est pas le même."], [C, "Avant d'écrire quoi que ce soit, je cherche l'angle droit. C'est mon petit rituel."]],
    apres: [[C, "J'additionne pour l'hypoténuse, je soustrais pour un côté de l'angle droit. Et je dors très bien la nuit."]] },
  { id: "3-2", q: 4, nom: "D'une seule onde", genre: "tuto", tuto: "double", but: "Détruis toutes les machines sans perdre d'immeuble.", r: 4, robots: [C], objectif: { sorte: "vider", tours: 2 }, reseau: 1,
    plan: ["~~.....~~", "~~.....~~", "...eB..T.", ".......B.", ".......e.", ".........", "..1..T...", "~~.....~~", "~~..Be.~~"], att: [[[1, 0], "cases", 1], [[0, 1], "cases", 1], [[-1, 0], "cases", 1]],
    avant: [[C, "Trois machines abîmées. Une seule onde suffirait… si elles étaient toutes à la même distance de moi."], [C, "Trouve la case qui est à la même distance des trois. Et attention aux immeubles : l'onde ne fait pas de différence."]],
    apres: [[C, "Trois points sur un même cercle. C'était élégant. Pardon, je m'emballe."]] },
  { id: "3-3", q: 4, nom: "Rayon de lune", genre: "casse", casse: "3-3", but: "", avant: [[C, "J'ai pensé à quelque chose. On envoie la machine sur mon cercle, et ensuite…"], [Pi, "… ensuite, paf. J'ai compris."]], apres: [[C, "Paf, oui. C'est le terme exact."]] },
  { id: "3-4", q: 4, nom: "Les drones", genre: "defense", but: "Protège les immeubles pendant 4 tours.", r: 4, choix: 3, force: [C], objectif: { sorte: "tenir", tours: 4 }, reseau: 4, graine: 5,
    plan: ["~~.....~~", "~B...O.B~", ".........", "...1..T..", "T...2...T", ".....3...", ".B.......", "~~.O...B~", "~~..B..~~"], depart: ["drone", "drone", "mortier"], vagues: [["drone", "rampant"], ["tireur", "drone"], ["mortier"]],
    avant: [[C, "Des drones. Ils volent : les trous ne leur font rien. Moi, si."], [V, "À toi de choisir l'équipe, chef. Compa vient, et il reste deux places."]],
    apres: [[A, "Vous corrigez mes machines plus vite que je ne les envoie. Expliquez."], [C, "On se trompe souvent. Alors on a beaucoup d'entraînement."]] },
  { id: "3-5", q: 4, nom: "Sol fragile", genre: "effondre", but: "Tiens 4 tours. Les cases fissurées s'effondrent à la fin du tour.", r: 4, choix: 3, objectif: { sorte: "tenir", tours: 4 }, reseau: 3, graine: 9,
    effondre: [[[-4, 4], [-3, 4], [-4, 3], [4, -4], [3, -4], [4, -3], [4, 4], [3, 4], [-4, -4], [-4, -3]], [[-2, 4], [-3, 3], [-4, 2], [2, -4], [3, -3], [4, -2], [0, 4], [1, 4], [0, -4], [-1, -4]], [[4, 0], [4, 1], [-4, 0], [-4, -1], [3, 3], [-3, -3], [2, 4], [-2, -4]]],
    plan: ["...~.....", "...~~~...", "...B~~...", "....1.B..", "...2.3...", "..B......", ".....B...", ".........", "........."], depart: ["rampant", "blinde", "tireur"], vagues: [["rampant", "mortier"], ["blinde", "rampant"], ["tireur"]],
    avant: [[Pi, "Le quai s'effondre par les bords. Ne laisse personne sur une case fissurée."], [V, "Personne de chez nous. Les autres, c'est même conseillé."]],
    apres: [[V, "Le sol a fait la moitié du travail."]] },
  { id: "3-6", q: 4, nom: "Signal radio", genre: "brouillard", but: "Élimine toutes les machines cachées dans la brume.", r: 4, choix: 3, force: [C], objectif: { sorte: "vider", tours: 5 }, reseau: 4, brouillard: true, graine: 11,
    plan: ["O..~~~..B", "...~~~...", "..B~~~...", "....1..T.", "T..2.3...", ".........", "......B..", ".B.......", "........O"], depart: ["mortier", "tireur", "rampant", "mortier"], vagues: [],
    avant: [[C, "Avec les coordonnées, pas besoin de voir. L'écart entre les abscisses, l'écart entre les ordonnées, et j'ai ma distance."]],
    apres: [[C, "Je n'ai rien vu du tout. C'était parfait."]] },
  { id: "3-7", q: 4, nom: "Dernier tram", genre: "tram", but: "Le tram doit traverser le plan en entier.", r: 4, choix: 3, objectif: { sorte: "tram", tours: 6 }, reseau: 4, graine: 5,
    plan: ["~.....O.~", ".B.....B.", "........T", "...1.2...", "....3....", ".O.......", "K========", ".........", "~.B...B.~"], depart: ["rampant", "mortier", "tireur"], vagues: [["rampant", "mortier"], ["blinde"], ["tireur"], ["rampant"]],
    avant: [[V, "Dernier tram de la nuit. Il est plein de gens qui rentrent chez eux."], [M, "« Chez eux ». C'est ça que Plan A ne voit pas sur son dessin."]],
    apres: [[A, "Pourquoi rentrent-ils dans une ville ratée ?"], [Pi, "Demande-leur, un jour."]] },
  { id: "3-8", q: 4, nom: "Le Colosse des Docks", genre: "colosse", but: "Détruis le Colosse en 8 tours. Il est trop lourd : sers-toi des autres machines.", r: 4, choix: 3, objectif: { sorte: "colosse", tours: 8 }, reseau: 6, pv: 7, graine: 12,
    plan: ["~~O....~~", "B.....B.~", ".........", "..X......", ".......B.", "B...1....", "....23...", "~B......~", "~~..T..B~"], depart: ["tireur", "drone"], vagues: [["tireur", "mortier"], ["tireur"], ["rampant", "tireur"], ["mortier", "tireur"], ["tireur"]],
    avant: [[A, "J'ai dessiné une rue d'un centimètre trop large. Une rue entière. Depuis, je ne vois plus qu'elle."], [Pi, "Et tu veux raser une ville pour un centimètre ?"], [A, "Un plan raté ne se répare pas. Il se jette."], [V, "On va voir ça."]],
    apres: [[C, "Plan A ? La rue trop large… J'y suis allé. Les enfants y jouent au foot. Ils ont exactement la place."], [A, "…"], [A, "Ce n'était pas prévu."]] },
  /* ───────── 5. Le Grand Chantier : Zoom ───────── */
  { id: "z1", q: 5, nom: "Plus loin, plus gros", genre: "tuto", tuto: "loupe", but: "Fais tomber la machine dans le trou.", robots: [Z], calme: true, decouverte: true, fige: true, permis: { k: [2] }, objectif: TROU, reseau: 1,
    plan: ["...~~~~", "....O~~", ".....~~", "..r...~", ".......", "1......", "......B"],
    manches: [{ plan: ["~~~....", "~~~....", "~~~.r..", "...O...", "..1.~~~", "....~~~", "B...~~~"], permis: { k: [.5] }, dit: "Et maintenant, l'inverse : **deux fois plus près**." }, { plan: ["~~...~~", "~O...~~", "~~...~~", "...r...", ".......", "B......", "......1"], permis: { k: [2, .5] }, fige: false, dit: "Je suis mal placé. Trouve-moi le bon **centre** !" }],
    avant: [[A, "Mon plan contient une erreur. J'efface ce quartier, et je recommence tout. Correctement."], [Z, "ZOOM ! Le plus GRAND robot du garage ! Je multiplie les distances : **deux fois plus loin** de moi, dans la même direction !"]],
    apres: [[Z, "Un **centre**, un **rapport** : c'est une **homothétie** ! Le mot est compliqué. Le reste est GÉNIAL."]] },
  { id: "z2", q: 5, nom: "Mise au point", genre: "tuto", tuto: "prevoir", but: "Touche la case où la machine va arriver, pour y poser un piège.", robots: [Z], calme: true, fige: true, permis: { k: [2, .5] }, objectif: { sorte: "prevoir", tours: 99, nombre: 3 }, reseau: 1,
    plan: [".....~~~~", ".....~~~~", ".....~~~~", ".....~~~~", ".....r...", "...1.....", ".........", ".........", "........B"], graine: 3,
    manches: [{ plan: ["...~~~...", "...~~~...", ".........", "...r.....", "....1....", ".........", ".........", "...~~~...", "B..~~~..."], objectif: { sorte: "prevoir", tours: 99, nombre: 3 }, graine: 5 }],
    avant: [[Z, "Moi, la machine et son image, on est toujours **alignés**. Compte à partir de MOI."]],
    apres: [[Z, "Net ! Parfaitement NET !"]] },
  { id: "4-1", q: 5, nom: "Plus grand", genre: "tuto", tuto: "zoom", but: "Fais tomber le Rampant dans le trou.", r: 4, robots: [Z], objectif: { sorte: "vider", tours: 3 }, reseau: 2,
    plan: ["~~.....~~", "~~.....~~", ".........", "......O..", "....rB...", ".........", "..1......", "~~.....~~", "~~....B~~"], att: [[[1, 0], "cases", 1]],
    avant: [[Z, "Attention, celle-là est réveillée. Et si je l'agrandis, son attaque devient DEUX FOIS plus forte. J'ADORE."]],
    apres: [[Z, "Moi, le centre. Elle, le point. Son image : alignée avec nous deux, deux fois plus loin !"]] },
  { id: "4-2", q: 5, nom: "Plus petit", genre: "tuto", tuto: "reduit", but: "Un seul tour : aucune case rayée ne doit rester sur un immeuble.", r: 3, robots: [Z], objectif: { sorte: "tenir", tours: 1 }, reseau: 1,
    plan: ["B......", ".......", ".......", ".....tB", ".......", ".1.....", "...B..."], att: [[[1, 0], "ligne", 2]],
    avant: [[Z, "Rapport 1/2 : la machine vient à mi-chemin entre elle et moi, et frappe **deux fois moins fort** !"], [Z, "Si le milieu tombe entre deux cases, ça ne marche pas. Il me faut des écarts **pairs** !"]],
    apres: [[Z, "Tout mignon, tout petit, tout inoffensif."]] },
  { id: "4-3", q: 5, nom: "Question d'échelle", genre: "casse", casse: "4-3", but: "", avant: [[Z, "Une machine agrandie frappe DEUX FOIS plus fort ! Imagine si elle vise une autre machine !"]], apres: [[Z, "BOUM. En grand."]] },
  { id: "4-4", q: 5, nom: "Double ration", genre: "defense", but: "Protège les immeubles pendant 4 tours.", r: 4, choix: 3, force: [Z], objectif: { sorte: "tenir", tours: 4 }, reseau: 4, graine: 14,
    plan: ["O.....~~~", "..B...B~~", "......~~~", ".B..1...T", "...2.3...", "......B..", "~~T......", "~~~B...O.", "~~~..T..."], depart: ["mortier", "tireur", "rampant"], vagues: [["blinde", "mortier"], ["tireur", "drone"], ["rampant", "mortier"]],
    avant: [[Z, "Plan A a doublé le nombre de machines. DOUBLÉ ! Il me copie."]], apres: [[A, "J'ai recommencé ce quartier 214 fois sur l'écran. Il n'est toujours pas parfait."], [Pi, "214 fois ? Tu dois être épuisé."]] },
  { id: "4-5", q: 5, nom: "Grues bloquées", genre: "casse", casse: "4-5", but: "", avant: [[V, "Les batteries sont à plat. On agit depuis nos cases, sans marcher."], [Z, "Quand on ne peut pas aller plus loin, on REGARDE plus loin !"]], apres: [[Z, "Sans bouger un orteil !"]] },
  { id: "4-6", q: 5, nom: "Grand rangement", genre: "cages", but: "Dépose 2 machines sur les plaques de capture.", r: 4, choix: 3, force: [Z], objectif: { sorte: "cages", tours: 7, nombre: 2 }, reseau: 4, graine: 15,
    plan: ["....C....", ".B.....BT", ".........", "...1.2...", "C...3...C", "~~.....~~", "~~.....~~", "~B..O..B~", "~~..C..~~"], depart: ["rampant", "mortier", "drone"], vagues: [["rampant"], ["rampant", "mortier"], ["rampant"], ["mortier"], ["rampant"]],
    avant: [[M, "On en capture encore deux. Cette fois, on va essayer de leur donner un nouvel ordre."], [Z, "« Construire » ? En TRÈS GROS ?"]], apres: [[M, "Ça marche. Elles se remettent à construire. Un peu de travers."], [V, "C'est très bien, de travers."]] },
  { id: "4-7", q: 5, nom: "Le chantier s'écroule", genre: "effondre", but: "Tiens 5 tours. Les cases fissurées s'effondrent à la fin du tour.", r: 4, choix: 3, objectif: { sorte: "tenir", tours: 5 }, reseau: 4, graine: 21,
    effondre: [[[0, 4], [0, -4], [4, 0], [-4, 0], [1, 4], [-1, -4], [4, -1], [-4, 1]], [[-4, 4], [4, 4], [-4, -4], [4, -4], [-3, 4], [3, -4], [4, 3], [-4, -3]], [[0, 3], [0, -3], [3, 0], [-3, 0], [2, 4], [-2, -4]], [[-4, 3], [4, -3], [3, 4], [-3, -4], [4, 2], [-4, -2]]],
    plan: [".........", ".........", "..B...B..", "....1.~~~", "...2.3~..", "....T.~~.", "..B...B..", ".........", "........."], depart: ["rampant", "tireur", "blinde"], vagues: [["mortier", "rampant"], ["drone", "blinde"], ["tireur", "rampant"], ["mortier"]],
    avant: [[A, "Je coupe le sol. Puisque vous n'aimez pas mon plan, il n'y aura plus de plan."], [C, "Il est vexé."], [Pi, "Il a peur. Ce n'est pas pareil."]], apres: [[V, "Il ne reste que la Tour."]] },
  /* ───────── 6. La Tour A : Rayo ───────── */
  { id: "r1", q: 6, nom: "Réglage du rayon", genre: "tuto", tuto: "rayon", but: "Règle la droite pour qu'elle passe par la machine.", robots: [R], calme: true, decouverte: true, fige: true, objectif: TROU, reseau: 1,
    plan: ["~~~..e.", "~~~....", "~~~1...", ".......", ".......", ".......", "B......"],
    manches: [{ plan: ["~~~~e..", "~~~....", "~~.....", "~......", "..1....", ".......", "......B"], dit: "Plus raide. Quand on avance de 1, on monte de combien ?" }, { plan: ["~1...~~", "~....~~", ".......", ".......", ".....e.", "B~...~~", "~~...~~"], dit: "Celle-là descend." }],
    avant: [[R, "Rayo. Je tire droit. Je parle droit aussi."], [R, "Ma droite : **y = ax + b**. Change **a**, elle penche. Change **b**, elle monte ou descend."]],
    apres: [[R, "Propre."]] },
  { id: "5-1", q: 6, nom: "Droit au but", genre: "tuto", tuto: "rayo", but: "Détruis les 2 Rampants avec le rayon de Rayo.", r: 4, robots: [R], objectif: { sorte: "vider", tours: 3 }, reseau: 2,
    plan: [".....B.~~", ".....r.~~", ".......~~", ".T..1..~~", ".......~~", ".......~~", "T......r~", ".......~~", "B......B~"], att: [[[0, 1], "cases", 1], null],
    avant: [[R, "Tu lis la droite, je tire."], [R, "**b** se lit sur l'axe vertical. De là, on avance de 1 et on monte de **a**. Si je suis mal placé, déplace-moi."]],
    apres: [[R, "Propre."]] },
  { id: "5-2", q: 6, nom: "Alignés", genre: "tuto", tuto: "aligne", but: "Détruis les 3 machines d'un seul tir, sans perdre d'immeuble.", r: 4, robots: [R], objectif: { sorte: "vider", tours: 1 }, reseau: 1,
    plan: ["~~~...~~~", "~~.....~~", "~.....Br~", "...1..m..", ".........", ".......B.", "~..r....~", "~~.B...~~", "~~~...~~~"], att: [[[-1, 0], "cases", 1], [[1, -2], "cases", 1], [[0, -1], "cases", 1]],
    avant: [[R, "Trois cibles. Un tir. Trouve la droite, puis trouve ma place dessus."], [R, "Je ne m'arrête pas à la première. Le rayon traverse."]],
    apres: [[R, "Trois points alignés. Le reste, c'est de la décoration."]] },
  { id: "5-3", q: 6, nom: "Pente raide", genre: "casse", casse: "5-3", but: "", avant: [[R, "Un de vous les aligne. Je m'occupe du reste."]], apres: [[M, "« Je m'occupe du reste. » Tu parles beaucoup, aujourd'hui."], [R, "Oui."]] },
  { id: "5-4", q: 6, nom: "Le tram de nuit", genre: "tram", but: "Le tram doit traverser le plan en entier.", r: 4, choix: 3, force: [R], objectif: { sorte: "tram", tours: 8 }, reseau: 5, graine: 24,
    plan: ["..B...B~~", ".......~~", "K====...~", "....=1.T.", ".O.2=..B.", "..3.=....", "~...=====", "~B.......", "~~~...O.."], depart: ["tireur", "mortier", "rampant"], vagues: [["rampant", "mortier"], ["tireur"], ["drone", "blinde"], ["mortier"], ["rampant"]],
    avant: [[V, "Il tourne au pied de la Tour. On l'accompagne jusqu'au bout."]], apres: [[A, "Il y a un passager qui dessine sur la vitre. Il a raté sa maison. Il rit."], [A, "Pourquoi rit-il ?"]] },
  { id: "5-5", q: 6, nom: "Sans filet", genre: "casse", casse: "5-5", but: "", avant: [[R, "Pas de jambes. Un tour. Trois robots."], [Z, "C'est le discours le plus long que je l'aie entendu faire !"]], apres: [[R, "Bien."]] },
  { id: "5-6", q: 6, nom: "Le dernier rempart", genre: "defense", but: "Protège les immeubles pendant 5 tours.", r: 4, choix: 3, objectif: { sorte: "tenir", tours: 5 }, reseau: 4, graine: 26,
    plan: ["B........", "...O.....", ".........", "~~B.1.B~~", "~~.2.3.~~", "~~.....~~", ".O..B..O.", ".........", "........B"], depart: ["tireur", "mortier", "drone"], vagues: [["blinde", "rampant"], ["tireur", "mortier"], ["drone", "blinde"], ["mortier", "rampant"]],
    avant: [[A, "Dernier avertissement. Si je laisse cette ville debout, tout le monde verra mon erreur."], [Pi, "Tout le monde l'a déjà vue. Et tout le monde est resté."]], apres: [[A, "Alors il ne me reste que le Colosse. Le grand."]] },
  { id: "5-7", q: 6, nom: "Plan A contre plan B", genre: "colosse", but: "Détruis le grand Colosse en 9 tours.", r: 4, choix: 3, objectif: { sorte: "colosse", tours: 9 }, reseau: 7, pv: 8, graine: 28,
    plan: ["BT.....TB", "....X....", ".........", "~~B...B~~", "~~..1..~~", "T~.2.3.~T", ".........", ".B..O..B.", "........."], depart: ["tireur", "mortier", "tireur"], vagues: [["mortier", "tireur"], ["blinde", "tireur"], ["drone", "mortier"], ["tireur", "rampant"], ["tireur", "mortier"], ["tireur"]],
    avant: [[A, "Si je me trompe encore ? Si le nouveau plan est raté aussi ?"], [V, "Alors on fera un plan C. Et un plan D. Il y a vingt-six lettres !"], [M, "Et après, on ajoutera des nombres."], [A, "Colosse. Efface tout."], [V, "Garage B, en position. Une dernière fois."]],
    apres: [[A, "Colosse hors service. Je n'ai plus rien prévu pour la suite."], [Pi, "Ça fait quel effet ?"], [A, "… Du silence. C'est assez agréable."], [C, "La rue fait un centimètre de trop. J'ai mesuré. Elle est très bien."], [A, "Je garde l'erreur. Et je note votre garage sur le plan. Avec un B."], [V, "Un plan B, ce n'est pas un plan raté. C'est un plan qui a appris quelque chose."]] },
  ...SUITE,
];
export const mission = (id: string): Mission => MISSIONS.find((m) => m.id === id)!;
export interface Donnees { missions: Record<string, CasseTete>; jours4: CasseTete[]; jours3: CasseTete[] }
export const CASSES = donnees as unknown as Donnees;
export const butCasse = (c: CasseTete): string => (c.but === "vider" ? "Plus une seule machine debout à la fin du tour, et aucun immeuble perdu." : "Un seul tour : aucun immeuble ne doit tomber.") + (c.fige ? " Les robots ne peuvent pas marcher." : "");
export const but = (m: Mission): string => (m.casse ? butCasse(CASSES.missions[m.casse]!) : m.but);
export const equipeFixe = (m: Mission): Robot[] | null => (m.casse ? CASSES.missions[m.casse]!.robots.map((r) => r[0]) : m.robots ?? null);
export const enUnTour = (m: Mission): boolean => !!m.casse || m.objectif?.tours === 1;

const LETTRES: Record<string, Machine> = { r: "rampant", e: "rampant", m: "mortier", t: "tireur", d: "drone", b: "blinde", X: "colosse", p: "petard" };
export type Plan = Pick<Mission, "r" | "plan" | "att" | "depart" | "vagues" | "objectif" | "reseau" | "effondre" | "brouillard" | "graine" | "pv" | "calme" | "fige" | "permis" | "ensemble" | "boss" | "solide">;
/** Prépare l'état de départ d'une mission à partir de son plan dessiné. */
export function monterPlan(m: Plan, equipe: Robot[], modules: Etat["modules"] = {}): Etat {
  const r = (m.plan!.length - 1) / 2, e: Etat = { r, tour: 1, graine: (m.graine ?? 1) * 104729, prochain: 1, fini: "", trous: [], vide: [], cages: [], voie: [], effondre: (m.effondre ?? []).map((l) => l.map(([x, y]) => p(x, y))), unites: [], emergences: [], vagues: (m.vagues ?? []).map((v) => v.slice()),
    reseau: m.reseau ?? 3, reseauMax: m.reseau ?? 3, objectif: { ...m.objectif! }, pris: 0, justes: 0, essais: 0, elan: 0, jauge: 0, brouillard: !!m.brouillard, modules, fige: !!m.fige, ...(m.calme ? { calme: true } : {}), ...(m.permis ? { permis: m.permis } : {}), ...(m.ensemble ? { ensemble: true } : {}), ...(m.solide ? { solide: true } : {}) };
  const places: Record<string, P> = {}; let i = 0; const voie: P[] = [];
  m.plan!.forEach((ligne, j) => { if (ligne.length !== 2 * r + 1) throw new Error(`plan mal dessiné, ligne ${j} : « ${ligne} »`); [...ligne].forEach((c, k) => {
    const a = p(k - r, r - j); if (c === "O") e.trous.push(a); else if (c === "~") e.vide!.push(a); else if (c === "C") e.cages.push(a); else if (c === "B") e.unites.push(creerUnite(e, "bat", "immeuble", a, 1)); else if (c === "G") e.unites.push(creerUnite(e, "tour", m.boss ?? "gomme", a, 99)); else if (c === "T") e.unites.push(creerUnite(e, "tour", "tour", a, 99));
    else if (/[1-3]/.test(c)) places[c] = a; else if (c === "K" || c === "=") { voie.push(a); if (c === "K") { e.unites.push(creerUnite(e, "tram", "tram", a, 2)); e.voie = [a]; } }
    else if (LETTRES[c]) { const u = creerMachine(e, LETTRES[c]!, a); if (c === "e") u.pv = 1; if (c === "X") u.pv = u.max = m.pv ?? 7; const t = m.att?.[i++]; if (t) { const v: P[] = []; for (let n = 0; n < t[0].length; n += 2) v.push(p(t[0][n]!, t[0][n + 1]!)); u.att = { mode: t[1], degats: t[2], v } satisfies Attaque; } e.unites.push(u); } }); });
  // La voie suit les cases « = » de proche en proche, depuis le tram
  while (e.voie.length && e.voie.length < voie.length) { const f = e.voie.at(-1)!, n = voie.find((v) => Math.abs(v.x - f.x) + Math.abs(v.y - f.y) === 1 && !e.voie.some((w) => cle(w) === cle(v))); if (!n) break; e.voie.push(n); }
  equipe.forEach((t, k) => { const a = places[String(k + 1)]!; e.unites.unshift(creerUnite(e, "robot", t, a, ROBOTS[t].pv + (modules[t]?.includes("coque") ? 2 : 0))); });
  for (const t of m.depart ?? []) {
    const l: { a: P; n: number }[] = []; for (let x = -r; x <= r; x++) for (let y = -r; y <= r; y++) { const a = p(x, y); if (dedans(e, a) && !sur(e, a) && !estTrou(e, a) && !e.voie.some((v) => cle(v) === cle(a)) && !e.cages.some((v) => cle(v) === cle(a)) && Math.max(Math.abs(x), Math.abs(y)) >= r - 1) l.push({ a, n: hasard(e) }); }
    l.sort((a, b) => a.n - b.n); if (l[0]) e.unites.push(creerMachine(e, t, l[0].a));
  }
  if (!m.att && !m.calme) planifier(e);
  // Des machines à faire tomber : autant de coups que de machines, ou un seul si elles partent ensemble.
  const nb = e.unites.filter((u) => u.genre === "machine").length; if (e.calme && nb > 1 && e.trous.length && e.objectif.sorte === "vider" && e.objectif.tours > 50) e.objectif.tours = e.ensemble ? 1 : nb;
  return e;
}
/** La mission telle qu'elle se joue à la manche n (0 : le premier plan). */
export const mancheDe = (m: Mission, n: number): Mission => { if (!n) return m; const { libre, releve, gomme, dits, ...x } = m; void libre; void releve; void gomme; void dits; const k: Mission = { ...x, ...m.manches![n - 1]! }; if (k.tuto === "boss" && k.objectif?.sorte !== "frapper") k.tuto = "trous"; const nb = k.libre?.m.length ?? 0; if (nb > 1) k.but = k.but.replace("l'arrivée de la machine, puis pose le piège", `l'arrivée des ${nb} machines, puis pose les ${nb} pièges`); return k; };
/** Les missions où les modules du garage servent : les vraies batailles. Leçons, casse-tête et mini-boss se jouent à armes égales. */
export const avecModules = (m: Mission): boolean => m.genre !== "tuto" && !m.calme && !m.casse && !m.libre;
export const nbManches = (m: Mission): number => 1 + (m.manches?.length ?? 0);
export function monter(m: Mission, equipe: Robot[], modules: Etat["modules"] = {}, manche = 0): Etat {
  if (m.casse) { const e = monterCasseTete(CASSES.missions[m.casse]!); e.modules = {}; e.reseau = e.reseauMax = 1; return e; }
  const k = mancheDe(m, manche); if (k.libre) return monterLibre(k.libre, m.boss); if (k.releve) return monterReleve(tirer(k.releve, 0));
  // Dans les missions à équipe imposée d'un seul tour, les modules ne comptent pas : la solution reste la même pour tous.
  return monterPlan(mancheDe(m, manche), equipe, avecModules(m) ? modules : {});
}
