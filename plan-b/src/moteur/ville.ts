/** La ville que l'élève rebâtit entre les missions : bâtiments, habitants et leurs demandes. Aucun affichage. */
import { type Axe, type Angle, type Frac, type P, AXES, ROTS, appliquer, carre, cle, egal, entier, frac, homothetie, image, manhattan, moins, p, plus, surDroite } from "./geo.ts";
import { hasard } from "./regles.ts";

export const COTE = 3;
/** « h » : la maison d'un habitant, qu'on ne peut pas démolir. « o » : offert pour une quête. */
export interface Batiment { t: string; x: number; y: number; h?: string; o?: 1 }
/** Où l'habitant veut vivre : une case, ou toutes celles qui conviennent. */
export type Voeu =
  | { s: "vecto"; a: string; b: string; c: string; n: P }
  | { s: "miro"; c: string; axe: Axe; n: P }
  | { s: "pivo"; o: string; c: string; angle: Angle; n: P }
  | { s: "compa"; c: string; r2: number }
  | { s: "zoom"; o: string; c: string; k: number; n: P }
  | { s: "rayo"; a: Frac; b: Frac };
/** Une figure à transformer : l'élève place les images de « fig » (ou « nb » objets sur les cases qui conviennent). */
export type Regle = { s: "vecto"; a: string; b: string } | { s: "miro"; axe: Axe } | { s: "pivo"; o: string; angle: Angle } | { s: "compa"; c: string; r2: number } | { s: "zoom"; o: string; k: number } | { s: "rayo"; a: Frac; b: Frac };
export type Quete = Regle & { fig: P[]; bonnes: P[]; nb: number; mis: P[] };
/** Un quartier de la ville. « hab » : 1 logé, 2 heureux (sa quête est faite). */
export interface Ville { q: number; b: Batiment[]; hab: Record<string, 1 | 2>; voeux: Record<string, Voeu>; quetes: Record<string, Quete>; rate: string[] }
export const nouvelleVille = (q = 1): Ville => ({ q, b: [], hab: {}, voeux: {}, quetes: {}, rate: [] });

/** Les lieux qui ont tenu bon : quatre par quartier, au milieu. « de » : « du garage ». */
export interface Lieu { id: string; q: number; nom: string; de: string; t: string; x: number; y: number }
const L = (q: number, id: string, nom: string, de: string, t: string, x: number, y: number): Lieu => ({ id, q, nom, de, t, x, y });
export const LIEUX: Lieu[] = [
  L(1, "fontaine", "la fontaine", "de la fontaine", "fontaine", 0, 0), L(1, "garage", "le garage", "du garage", "garage", -2, -1), L(1, "mairie", "la mairie", "de la mairie", "mairie", 1, 2), L(1, "kiosque", "le kiosque", "du kiosque", "kiosque", 2, -2),
  L(2, "horloge", "l'horloge", "de l'horloge", "tour-c", 0, 0), L(2, "bateaux", "l'abri à bateaux", "de l'abri à bateaux", "shipping-container-b", -2, 1), L(2, "terrasse", "la terrasse", "de la terrasse", "detail-parasol-a", 1, -1), L(2, "chateau", "le château d'eau", "du château d'eau", "water-tower", -1, -2),
  L(3, "bassin", "le bassin", "du bassin", "fontaine", 0, 0), L(3, "moulin", "l'éolienne", "de l'éolienne", "windmill", 2, 1), L(3, "potager", "le potager", "du potager", "planter", -1, -1), L(3, "chene", "le grand chêne", "du grand chêne", "tree-large", -1, 2),
  L(4, "phare", "le phare", "du phare", "chimney-large", 0, 0), L(4, "citerne", "la citerne", "de la citerne", "detail-tank-large", -2, -2), L(4, "conteneur", "le conteneur", "du conteneur", "shipping-container-c", 2, 1), L(4, "reservoir", "le réservoir", "du réservoir", "water-tower", -1, 2),
  L(5, "atelier", "l'atelier", "de l'atelier", "immeuble-h", 0, 0), L(5, "grue", "la citerne", "de la citerne", "detail-tank-large", 1, 1), L(5, "panneaux", "les panneaux solaires", "des panneaux solaires", "solar-panel-landscape-group", -1, 1), L(5, "cheminee", "la cheminée", "de la cheminée", "chimney-large", 2, -2),
  L(6, "antenne", "l'antenne", "de l'antenne", "windmill", 0, 0), L(6, "toura", "la Tour A", "de la Tour A", "tour-e", 1, 2), L(6, "square", "le square", "du square", "tree-large", -2, -1), L(6, "relais", "le relais", "du relais", "water-tower", 2, -2),
  L(7, "vasque", "la vasque", "de la vasque", "fontaine", 0, 0), L(7, "four", "le four", "du four", "chimney-large", 1, 2), L(7, "halle", "la halle vitrée", "de la halle vitrée", "immeuble-h", -2, 1), L(7, "tilleul", "le tilleul", "du tilleul", "tree-large", 2, -1),
  L(8, "ailes", "le moulin", "du moulin", "windmill", 0, 0), L(8, "puits", "le puits", "du puits", "fontaine", -1, 1), L(8, "grange", "la grange", "de la grange", "maison-h", 1, -2), L(8, "silo", "le silo", "du silo", "water-tower", 2, 1),
];
export const lieuxDe = (v: Ville): Lieu[] => LIEUX.filter((l) => l.q === v.q);
/** Les chantiers : chaque mission gagnée relève un bâtiment, d'autant plus haut que l'élève a sauvé d'étages. */
export interface Site { m: string; q: number; nom: string; t: string; x: number; y: number; gens: number }
const TOUR: [number, number][] = [[-3, 3], [-1, 3], [1, 3], [3, 3], [-3, 0], [3, 0], [-3, -3], [3, -3], [-1, -3], [1, -3], [3, 1], [-3, -1]];
const chantiers = (q: number, l: [string, string, string, number, number][]): Site[] => l.map(([m, nom, t, gens, k]) => ({ m, q, nom, t, gens, x: TOUR[k]![0], y: TOUR[k]![1] }));
export const SITES: Site[] = [
  ...chantiers(1, [["m1", "le café de la place", "maison-a", 1, 6], ["1-3", "la pharmacie", "immeuble-c", 2, 7], ["m4", "l'école", "ecole", 1, 5], ["m7", "le grand hôtel", "tour-a", 5, 2], ["m2", "la bibliothèque", "immeuble-g", 2, 4], ["m5", "le cinéma", "immeuble-f", 2, 0], ["m6", "la fourrière", "immeuble-e", 1, 8], ["1-4", "le salon de musique", "immeuble-b", 2, 3], ["g1", "l'imprimerie", "immeuble-a", 1, 9], ["b1", "la grande horloge", "tour-b", 3, 1]]),
  ...chantiers(2, [["g2", "le club de voile", "maison-m", 1, 10], ["b2", "l'hôtel des quais", "immeuble-f", 2, 11], ["1-1", "la maison du pont", "maison-c", 1, 6], ["v3", "l'auberge", "maison-k", 2, 7], ["m3", "le marché couvert", "immeuble-a", 2, 5], ["1-5", "la caserne", "immeuble-d", 2, 4], ["1-8", "la gare du tram", "immeuble-g", 2, 2], ["v2", "la poste", "maison-e", 1, 8], ["v5", "l'école de natation", "maison-s", 1, 9], ["1-2", "la crêperie", "maison-g", 1, 0], ["1-6", "le musée du canal", "immeuble-e", 1, 1], ["1-7", "la laverie", "maison-m", 1, 3]]),
  ...chantiers(3, [["g3", "le kiosque à fleurs", "maison-g", 1, 10], ["b3", "la grande volière", "immeuble-h", 1, 11], ["p1", "le manège", "detail-parasol-b", 1, 6], ["2-1", "la serre", "maison-o", 1, 7], ["2-3", "la maison des jardiniers", "maison-t", 2, 5], ["2-7", "l'observatoire", "tour-b", 4, 2], ["p2", "la roseraie", "maison-d", 1, 8], ["2-2", "la librairie", "maison-q", 1, 4], ["2-4", "la station de vélos", "maison-f", 1, 0], ["2-5", "la ruche", "maison-b", 1, 3], ["2-6", "la grande serre", "maison-h", 2, 1]]),
  ...chantiers(4, [["c1", "la capitainerie", "immeuble-b", 1, 6], ["3-1", "l'entrepôt bleu", "immeuble-e", 2, 7], ["3-4", "la halle aux poissons", "immeuble-a", 2, 5], ["3-8", "la tour des marins", "tour-d", 5, 2], ["3-2", "la criée", "immeuble-c", 1, 8], ["3-3", "la voilerie", "immeuble-h", 1, 4], ["3-5", "le quai couvert", "shipping-container-a", 1, 9], ["3-6", "la radio du port", "immeuble-f", 1, 0], ["3-7", "le terminus", "immeuble-d", 2, 3]]),
  ...chantiers(5, [["g5", "la maison des échelles", "maison-k", 1, 10], ["b5", "la fabrique", "immeuble-e", 2, 11], ["z1", "le bureau des plans", "immeuble-h", 1, 6], ["4-1", "la cantine", "immeuble-b", 2, 7], ["4-4", "la résidence neuve", "immeuble-g", 4, 5], ["4-7", "la tour du chantier", "tour-c", 6, 2], ["z2", "l'école d'architecture", "immeuble-d", 2, 8], ["4-2", "la crèche", "maison-i", 1, 9], ["4-3", "le gymnase", "immeuble-a", 1, 4], ["4-5", "le théâtre", "immeuble-f", 2, 0], ["4-6", "le grand magasin", "immeuble-c", 3, 3]]),
  ...chantiers(6, [["r1", "le poste d'éclairage", "immeuble-b", 1, 6], ["5-1", "la salle de concert", "immeuble-c", 2, 7], ["5-6", "l'hôpital", "immeuble-g", 4, 5], ["5-7", "la tour B", "tour-d", 8, 3], ["5-2", "l'hôtel de nuit", "tour-a", 4, 4], ["5-3", "la patinoire", "immeuble-f", 2, 8], ["5-4", "la gare de nuit", "immeuble-e", 2, 0], ["5-5", "la salle de sport", "immeuble-a", 2, 9]]),
  ...chantiers(7, [["x1", "l'atelier des vitraux", "immeuble-b", 1, 6], ["x3", "la galerie des glaces", "immeuble-c", 2, 7], ["x4", "la caserne de verre", "immeuble-d", 2, 5], ["x2", "la chapelle", "maison-t", 1, 4], ["x9", "la tour de cristal", "tour-a", 5, 2], ["x5", "la lunetterie", "maison-s", 1, 0], ["x6", "l'entrepôt fragile", "immeuble-e", 1, 8], ["x7", "la serre aux papillons", "maison-o", 1, 9]]),
  ...chantiers(8, [["s1", "la maison du meunier", "maison-c", 1, 6], ["s2", "la boulangerie", "maison-e", 1, 7], ["s3", "l'école du vent", "immeuble-g", 2, 5], ["s5", "la caserne", "immeuble-d", 2, 4], ["s6", "l'atelier de cerfs-volants", "maison-k", 1, 0], ["s9", "la tour des vents", "tour-c", 5, 2], ["s4", "la halle aux grains", "immeuble-a", 1, 8], ["s7", "l'auberge du meunier", "maison-q", 1, 9], ["s8", "la salle des fêtes", "immeuble-f", 2, 3]]),
];
export const siteDe = (m: string): Site => SITES.find((s) => s.m === m)!;
export interface Modele { id: string; nom: string; prix: number; gens: number; q: number }
export const CATALOGUE: Modele[] = [
  { id: "tree-large", nom: "Grand arbre", prix: 2, gens: 0, q: 1 }, { id: "tree-small", nom: "Petit arbre", prix: 1, gens: 0, q: 1 }, { id: "maison-a", nom: "Maison du coin", prix: 5, gens: 3, q: 1 }, { id: "maison-g", nom: "Petite maison", prix: 4, gens: 2, q: 1 },
  { id: "light-curved", nom: "Lampadaire", prix: 1, gens: 0, q: 1 }, { id: "maison-k", nom: "Maison longue", prix: 6, gens: 4, q: 2 }, { id: "detail-parasol-a", nom: "Terrasse", prix: 3, gens: 1, q: 2 }, { id: "maison-c", nom: "Villa", prix: 7, gens: 4, q: 2 },
  { id: "immeuble-a", nom: "Petit immeuble", prix: 10, gens: 8, q: 3 }, { id: "planter", nom: "Jardinière", prix: 1, gens: 0, q: 3 }, { id: "immeuble-d", nom: "Immeuble à balcons", prix: 12, gens: 10, q: 3 }, { id: "shipping-container-b", nom: "Atelier-conteneur", prix: 5, gens: 2, q: 4 },
  { id: "water-tower", nom: "Château d'eau", prix: 8, gens: 0, q: 4 }, { id: "immeuble-g", nom: "Grand immeuble", prix: 15, gens: 14, q: 4 }, { id: "solar-panel-landscape-group", nom: "Panneaux solaires", prix: 6, gens: 0, q: 5 }, { id: "tour-a", nom: "Tour vitrée", prix: 25, gens: 30, q: 5 }, { id: "tour-d", nom: "Gratte-ciel", prix: 32, gens: 40, q: 6 },
];
/** Les habitants : quatre par quartier libéré. Chacun demande une place, avec la transformation du quartier. */
export interface Habitant { id: string; q: number; nom: string; metier: string; de: string; t: string; gens: number; couleur: string; dit: string; merci: string }
const H = (id: string, q: number, nom: string, metier: string, de: string, t: string, gens: number, couleur: string, dit: string, merci: string): Habitant => ({ id, q, nom, metier, de, t, gens, couleur, dit, merci });
export const HABITANTS: Habitant[] = [
  H("lise", 1, "Lise", "coiffeuse", "du salon de Lise", "immeuble-b", 3, "#a14bff", "Mes clients se voient toujours dans un miroir. Alors moi aussi, j'en veux un.", "Symétrique ! Comme ma dernière coupe. Presque."),
  H("tito", 1, "Tito", "batelier", "de la maison de Tito", "maison-e", 1, "#1693c9", "Je vis sur un bateau, mais ma mère veut une adresse. Une vraie.", "Maman dit que c'est droit. C'est son plus beau compliment."),
  H("jumelles", 1, "Ana et Ina", "jumelles", "de la maison des jumelles", "maison-m", 1, "#ffb400", "On veut habiter pile en face. Pile, pile. — Pile.", "On se fait coucou par la fenêtre. — Coucou."),
  H("bruno", 1, "Bruno", "photographe", "du studio de Bruno", "immeuble-e", 1, "#444c60", "Tout ce que je photographie dans l'eau est à l'envers. J'aime bien.", "Ne bougez plus ! … Trop tard. Miro a bougé."),
  H("odette", 2, "Odette", "boulangère", "de la boulangerie d'Odette", "immeuble-c", 3, "#ff8a3d", "Je rouvre ma boulangerie. Le pain, c'est comme les plans : raté, il est encore meilleur.", "Croissants gratuits pour le garage B. Vecto en a déjà pris onze."),
  H("marcel", 2, "Marcel", "facteur", "de la maison de Marcel", "maison-b", 2, "#2f6df6", "Je fais toujours le même trajet. Toujours. Même quand la rue n'est plus là.", "Parfait. À une marche près, c'est mon ancienne maison."),
  H("suzanne", 2, "Suzanne", "chauffeuse du tram", "de la maison de Suzanne", "maison-h", 3, "#e0338a", "Il me faut un toit avant 8 h 12. Après, je conduis.", "Je klaxonnerai en passant. Une fois. Deux si je suis contente."),
  H("igor", 2, "Igor", "gardien de but", "de la maison d'Igor", "maison-q", 2, "#12a06a", "Je cherche une maison près d'une rue bien large. Pour les ballons.", "La rue d'à côté a un centimètre de trop. Elle est idéale."),
  H("rosa", 3, "Rosa", "fleuriste", "de la boutique de Rosa", "maison-d", 2, "#ff5a86", "Mes tournesols tournent toute la journée. Trouve-moi une place qui tourne aussi.", "Ils te regardent. Ne t'inquiète pas, c'est normal."),
  H("armand", 3, "Armand", "horloger", "de l'horlogerie d'Armand", "immeuble-f", 2, "#8b5a2b", "Je ne tourne que dans un sens. Sauf quand je recule d'une heure.", "Il est exactement l'heure qu'il est. Merveilleux."),
  H("nour", 3, "Nour", "DJ", "du studio de Nour", "immeuble-h", 3, "#6b3df5", "Mes disques tournent mieux que moi. Installe-moi sans me donner le tournis.", "Fête samedi. Tout le quartier. Même les machines endormies."),
  H("paul", 3, "Paul", "jardinier", "du chalet de Paul", "maison-i", 2, "#3d9b35", "Mes salades sont plantées en rond. Mes tomates aussi. J'ai un style.", "J'ai planté un arbre. Il pousse de travers. Il est très bien."),
  H("ines", 4, "Inès", "géomètre", "du bureau d'Inès", "immeuble-g", 3, "#00a3a3", "J'ai mesuré toute la ville. Il me reste à trouver une place… à la bonne distance.", "Mesuré, vérifié. Compa est déjà passé contrôler. Deux fois."),
  H("gaspard", 4, "Gaspard", "docker", "du conteneur de Gaspard", "shipping-container-c", 1, "#d2562b", "Un conteneur me suffit. Mais pas n'importe où.", "Vue sur le port. Enfin, vue sur l'endroit où il y aura le port."),
  H("mina", 4, "Mina", "gardienne du phare", "de la maison de Mina", "maison-s", 2, "#ffd23d", "Ma lampe éclaire un cercle parfait. Je veux vivre pile sur le bord.", "Je laisse allumé. Pour ceux qui rentrent tard."),
  H("yanis", 4, "Yanis", "coureur", "de la maison de Yanis", "maison-o", 2, "#2aa8ff", "Je ne contourne jamais. En ligne droite, c'est toujours plus court.", "Couru, chronométré, approuvé."),
  H("greta", 5, "Greta", "architecte", "de l'agence de Greta", "tour-b", 6, "#ff7a1a", "Moi, je dessine petit. Après, on agrandit.", "On voit encore mes traits de crayon. Je les laisse."),
  H("leon", 5, "Léon", "grutier", "de l'immeuble de Léon", "immeuble-e", 5, "#f0a800", "Vu d'en haut, tout est deux fois plus petit. Même Plan A.", "Je t'ai vu travailler, de là-haut. Beau chantier."),
  H("sacha", 5, "Sacha", "fabricant de maquettes", "de l'atelier de Sacha", "maison-t", 3, "#c13df0", "J'ai refait la ville en miniature. Il manque juste ma maison, dans la grande.", "Je t'ai mis dans la maquette. Tu mesures deux millimètres."),
  H("olga", 5, "Olga", "opticienne", "de la boutique d'Olga", "immeuble-a", 4, "#e6455a", "Plus loin, plus près… On me demande de choisir toute la journée. Aujourd'hui, c'est ton tour.", "Net. Parfaitement net."),
  H("max", 6, "Max", "funambule", "de la maison de Max", "maison-f", 2, "#3557ff", "Je marche sur une corde bien droite. Ma maison doit être dessous.", "Pas de filet. Mais une boulangerie en dessous."),
  H("vera", 6, "Véra", "skieuse", "du chalet de Véra", "maison-i", 2, "#22b8cf", "Il me faut une belle pente. Pas trop raide, j'ai cours à 8 h.", "Pente homologuée. On descend en chaussettes."),
  H("hugo", 6, "Hugo", "éclairagiste", "de l'immeuble d'Hugo", "tour-c", 12, "#ffcf33", "Mon projecteur trace un rayon. Rayo dit que c'est du bon travail. Il a dit « bon ».", "Que la lumière soit. Et elle est droite."),
  H("a", 6, "Plan A", "ancien plan parfait", "de la tour de Plan A", "tour-e", 1, "#ff3b1f", "Je… cherche un logement. Une place dans la ville. Même de travers.", "C'est de guingois. Je crois que j'aime bien."),
  H("elsa", 7, "Elsa", "verrière", "de l'atelier d'Elsa", "immeuble-h", 2, "#1fa7b8", "Je souffle le verre. Il me faut une place bien en face, pour le reflet.", "On voit la rue deux fois. Une fois en vrai, une fois dans ma vitre."),
  H("basile", 7, "Basile", "opticien", "de la boutique de Basile", "maison-e", 2, "#7a5cff", "Mes lunettes ont deux verres. Pareils. C'est tout un art.", "Je te vois net. Et même en double, si j'enlève les miennes."),
  H("clara", 7, "Clara", "danseuse", "de la maison de Clara", "maison-b", 2, "#ff5a86", "Je répète devant un miroir. Quand je lève la droite, elle lève la gauche.", "Elle m'a saluée. Enfin, je me suis saluée."),
  H("emile", 7, "Émile", "encadreur", "de l'atelier d'Émile", "maison-f", 1, "#8b5a2b", "Je n'accroche rien de travers. Sauf le miroir de Miro.", "Droit, d'aplomb, symétrique. J'en ai la larme à l'œil."),
  H("ulysse", 8, "Ulysse", "meunier", "de la maison d'Ulysse", "maison-s", 2, "#d98a1f", "Quand une aile est en haut, l'autre est en bas. Je veux habiter pareil.", "Demi-tour parfait. La farine en vole de joie."),
  H("maude", 8, "Maude", "fabricante de cerfs-volants", "de l'atelier de Maude", "maison-g", 2, "#e0338a", "Mes cerfs-volants tiennent par le centre. Une maison aussi, non ?", "Le vent tourne. Ma maison, non. Ouf."),
  H("rachid", 8, "Rachid", "pizzaïolo", "de la pizzeria de Rachid", "immeuble-c", 3, "#d2562b", "Je coupe toujours en passant par le centre. Sinon, quelqu'un râle.", "Deux parts égales. Je t'offre les deux."),
  H("jeanne", 8, "Jeanne", "météorologue", "de la station de Jeanne", "immeuble-e", 2, "#2f6df6", "Le vent vient du nord et repart au sud. Il passe par ici, c'est obligé.", "Demain : grand soleil, et une légère odeur de pizza."),
];
export const habitant = (id: string): Habitant => HABITANTS.find((h) => h.id === id)!;
/** Une maison posée ou un lieu du début : son nom et sa place. */
export function repere(v: Ville, id: string): { nom: string; de: string; x: number; y: number } | null {
  const l = LIEUX.find((k) => k.id === id); if (l) return l; const b = v.b.find((k) => k.h === id), h = b && habitant(id); return b && h ? { nom: h.de.replace(/^de la /, "la ").replace(/^du /, "le ").replace(/^de l'/, "l'"), de: h.de, x: b.x, y: b.y } : null;
}
export const occupe = (v: Ville, a: P): boolean => LIEUX.some((l) => l.q === v.q && egal(l, a)) || SITES.some((s) => s.q === v.q && egal(s, a)) || v.b.some((b) => egal(b, a));
export const libre = (v: Ville, a: P): boolean => Math.abs(a.x) <= COTE && Math.abs(a.y) <= COTE && !occupe(v, a);
export const population = (v: Ville): number => v.b.reduce((n, b) => n + (b.h ? habitant(b.h).gens : CATALOGUE.find((m) => m.id === b.t)?.gens ?? 0), 0);
export const RANGS: [number, string][] = [[0, "Terrain vague"], [5, "Hameau"], [20, "Village"], [45, "Bourg"], [90, "Ville"], [170, "Grande ville"], [300, "Métropole"]];
export const rang = (n: number): number => RANGS.filter(([s]) => n >= s).length - 1;

/** Fabrique la demande d'un habitant avec ce qui existe dans la ville. Null si la ville est trop pleine. */
export function fabriquerVoeu(v: Ville, id: string): Voeu | null {
  const h = habitant(id), g = { graine: [...id].reduce((n, c) => n * 31 + c.charCodeAt(0), 7) + v.b.length * 101 }, l: { v: Voeu; n: number }[] = [];
  const noms = [...lieuxDe(v).map((k) => k.id), ...v.b.filter((b) => b.h).map((b) => b.h!)], lieu = (k: string): P => repere(v, k)!; const mettre = (w: Voeu, n = 0): void => { l.push({ v: w, n: n + hasard(g) * 2 }); };
  const bon = (n: P): boolean => entier(n) && libre(v, n); const deja = Object.values(v.voeux).map((w) => JSON.stringify(w)); const nieme = HABITANTS.filter((x) => x.q === h.q).indexOf(h);
  if (h.q === 1 || h.q === 7) for (const c of noms) for (const axe of ["v", "h", "d", "a"] as Axe[]) { const n = image(AXES[axe], p(0, 0), lieu(c)); if (bon(n) && !egal(n, lieu(c))) mettre({ s: "miro", c, axe, n }, axe === "d" || axe === "a" ? (nieme > 1 || h.q === 7 ? -1 : 6) : 0); }
  // Ville pleine : plus aucun symétrique libre, on demande une translation à la place.
  if (h.q === 2 || (h.q === 1 || h.q === 7) && !l.length) for (const a of noms) for (const b of noms) for (const c of noms) { if (a === b || c === a || c === b) continue; const t = moins(lieu(b), lieu(a)), n = plus(lieu(c), t), d = manhattan(t, p(0, 0)); if (bon(n) && d <= 5) mettre({ s: "vecto", a, b, c, n }, Math.abs(d - 2 - nieme) * .8 + (a === lieuxDe(v)[1]!.id ? -.5 : 0)); }
  if (h.q === 3 || h.q === 8) for (const o of noms) for (const c of noms) for (const angle of (h.q === 8 ? [180] : [90, -90, 180]) as Angle[]) { if (o === c) continue; const n = image(ROTS[String(angle)]!, lieu(o), lieu(c)); if (bon(n)) mettre({ s: "pivo", o, c, angle, n }, (o === lieuxDe(v)[0]!.id ? -1 : nieme < 2 ? 2 : 0) + (angle === 180 ? .7 : 0) + manhattan(lieu(o), lieu(c)) * .2); }
  if (h.q === 4) for (const c of noms) for (const r2 of [5, 10, 8, 13, 9, 25, 2]) { let n = 0; for (let x = -COTE; x <= COTE; x++) for (let y = -COTE; y <= COTE; y++) if (carre(p(x, y), lieu(c)) === r2 && libre(v, p(x, y))) n++; if (n) mettre({ s: "compa", c, r2 }, [5, 10, 8, 13, 9, 25, 2].indexOf(r2) * .3 + (n < 3 ? 1 : 0) + (Object.values(v.voeux).some((w) => w.s === "compa" && w.r2 === r2) ? 3 : 0)); }
  if (h.q === 5) for (const o of noms) for (const c of noms) for (const k of [2, .5]) { if (o === c) continue; const n = plus(lieu(o), appliquer(homothetie(k), moins(lieu(c), lieu(o)))); if (bon(n)) mettre({ s: "zoom", o, c, k, n }, o === lieuxDe(v)[0]!.id ? -1 : 0); }
  if (h.q === 6) for (const [a, b] of [[1, 1], [-1, 1], [2, -1], [-2, 1], [1, -2], [2, 1], [-1, -2]] as const) { let n = 0; for (let x = -COTE; x <= COTE; x++) if (libre(v, p(x, a * x + b))) n++; if (n) mettre({ s: "rayo", a: frac(a, 1), b: frac(b, 1) }, n < 3 ? 1 : 0); }
  if (h.q === 6) for (const b of [1, -1, 2, 0]) { let n = 0; for (let x = -2; x <= 2; x += 2) if (libre(v, p(x, x / 2 + b))) n++; if (n) mettre({ s: "rayo", a: frac(1, 2), b: frac(b, 1) }, 1 + (n < 3 ? 1 : 0)); }
  return l.filter((x) => !deja.includes(JSON.stringify(x.v))).sort((a, b) => a.n - b.n)[0]?.v ?? null;
}
/** Le vœu gardé, tant qu'il reste possible ; sinon un nouveau. */
export function voeuDe(v: Ville, id: string): Voeu | null { const w = v.voeux[id]; if (w && solutions(v, w).some((n) => libre(v, n))) return w; delete v.voeux[id]; const n = fabriquerVoeu(v, id); if (n) v.voeux[id] = n; return n; }
export function solutions(v: Ville, w: Voeu): P[] {
  if ("n" in w) return [w.n]; const l: P[] = []; for (let x = -COTE; x <= COTE; x++) for (let y = -COTE; y <= COTE; y++) { const a = p(x, y); if (w.s === "compa" ? carre(a, repere(v, w.c)!) === w.r2 : surDroite(w.a, w.b, a)) l.push(a); } return l;
}
export const convient = (v: Ville, w: Voeu, a: P): boolean => solutions(v, w).some((n) => egal(n, a));
const nb = (n: number): string => String(n).replace("-", "−");
/** L'énoncé, en mots d'élève. */
export function enonce(v: Ville, w: Voeu): string {
  const r = (id: string): { nom: string; de: string } => repere(v, id)!;
  switch (w.s) {
    case "vecto": return `Regarde le trajet qui va ${r(w.a).de} à ${r(w.b).nom.replace(/^le /, "@")}. Refais **le même** en partant ${r(w.c).de} : ma maison est au bout.`.replace("à @", "au ");
    case "miro": return `Ma maison est le **symétrique** ${r(w.c).de} par rapport à **l'axe rouge**.`;
    case "pivo": if (v.q === 8) return `Ma maison est le **symétrique** ${r(w.c).de} par rapport ${`à ${r(w.o).nom}`.replace("à le ", "au ")}.`; return `Fais tourner ${r(w.c).nom} de **${Math.abs(w.angle)}°** autour ${r(w.o).de}${w.angle === 180 ? "" : w.angle > 0 ? ", dans le sens **antihoraire**" : ", dans le sens **horaire**"} : c'est là que je veux vivre.`;
    case "compa": { const q = Math.sqrt(w.r2); return `Je veux vivre à exactement **${Number.isInteger(q) ? `${q} cases` : `√${w.r2} cases`}** ${r(w.c).de}, en ligne droite.`; }
    case "zoom": return w.k > 1 ? `Pars ${r(w.o).de} et va vers ${r(w.c).nom}. Ma maison est dans cette direction, mais **2 fois plus loin**.` : `Pars ${r(w.o).de} et va vers ${r(w.c).nom}. Ma maison est **2 fois plus près** : pile à mi-chemin.`;
    case "rayo": { const a = w.a.d === 1 ? (w.a.n === 1 ? "" : w.a.n === -1 ? "−" : nb(w.a.n)) : `${nb(w.a.n)}/${w.a.d}`, b = w.b.n; return `Ma maison doit être sur la droite **y = ${a}${w.a.d === 1 ? "" : " "}x${b ? ` ${b > 0 ? "+" : "−"} ${Math.abs(b)}` : ""}**.`; }
  }
}
/** Pourquoi cette case ne convient pas. */
export function corriger(v: Ville, w: Voeu, a: P): string {
  const r = (id: string): P & { nom: string; de: string } => repere(v, id)!; const cases = (n: number, x: string): string => (n ? `${Math.abs(n)} case${Math.abs(n) > 1 ? "s" : ""} ${x}` : ""), dire = (t: P): string => [cases(t.x, t.x > 0 ? "à droite" : "à gauche"), cases(t.y, t.y > 0 ? "en haut" : "en bas")].filter(Boolean).join(" et ") || "aucune case";
  switch (w.s) {
    case "vecto": { const t = moins(r(w.b), r(w.a)), f = moins(a, r(w.c)); if (egal(f, p(-t.x, -t.y))) return `C'est le même trajet, mais dans l'autre sens. On va ${r(w.a).de} VERS ${r(w.b).nom}.`; return `Compte la première flèche : ${dire(t)}. Toi, depuis ${r(w.c).nom}, tu as fait ${dire(f)}.`; }
    case "miro": return "Traverse l'axe rouge à angle droit. Autant de cases de l'autre côté qu'au départ.";
    case "pivo": { const o = r(w.o); if (carre(a, o) !== carre(r(w.c), o)) return `En tournant, on reste toujours à la même distance ${o.de}. Là, on s'en est éloigné ou rapproché.`; return w.angle === 180 ? v.q === 8 ? `Pars ${r(w.c).de}, va jusqu'au centre, puis continue tout droit : autant de cases après qu'avant.` : "180°, c'est un demi-tour : l'arrivée est juste en face." : egal(a, image(ROTS[String(-w.angle)]!, o, r(w.c))) ? "Bon angle, mauvais sens. Pense aux aiguilles d'une montre." : "Bonne distance, mais il faut un quart de tour : un angle droit."; }
    case "compa": { const t = moins(a, r(w.c)); return `Ici, on est à ${dire(t)} : ${Math.abs(t.x)}² + ${Math.abs(t.y)}² = ${t.x ** 2 + t.y ** 2}. Il faudrait ${w.r2}.`; }
    case "zoom": { const o = r(w.o), t = moins(r(w.c), o); return `${o.nom.charAt(0).toUpperCase()}${o.nom.slice(1)} est le centre : on compte depuis lui. Il y a ${dire(t)}. ${w.k > 1 ? "Double les deux." : "Prends la moitié des deux."}`; }
    case "rayo": { const y = (w.a.n * a.x) / w.a.d + w.b.n; return `Ici, x = ${nb(a.x)}. Avec la formule, y devrait valoir ${String(y).replace("-", "−").replace(".", ",")}, et pas ${nb(a.y)}.`; }
  }
}

/* ─────────── Les quêtes : une figure entière à transformer, pour embellir le quartier ─────────── */
export interface Envie { t: string; objets: string; un: string; dit: string; merci: string }
const E = (t: string, objets: string, un: string, dit: string, merci: string): Envie => ({ t, objets, un, dit, merci });
export const ENVIES: Record<string, Envie> = {
  lise: E("tree-small", "arbres", "arbre", "Ma rue est coiffée d'un seul côté. Tu peux arranger ça ?", "Une raie au milieu, bien nette. Superbe."), tito: E("light-curved", "lampadaires", "lampadaire", "Le soir, je ne vois qu'une rive. L'autre reste dans le noir.", "Je vois les deux rives. Et ma mère qui m'attend."), jumelles: E("planter", "jardinières", "jardinière", "Elle a des fleurs et pas moi ! — C'est vrai, elle râle.", "Pareil des deux côtés. — Pareil. — Pareil."), bruno: E("tree-large", "grands arbres", "grand arbre", "Je prépare une photo : la ville et son reflet. Il me manque le reflet.", "Clic. Je l'encadre et je l'accroche à la mairie."),
  odette: E("detail-parasol-a", "parasols", "parasol", "Ma terrasse est au mauvais endroit : on mange dans le vent.", "Une table au soleil, réservée pour toi. À vie."), marcel: E("light-curved", "lampadaires", "lampadaire", "Je veux la même lumière sur toute ma tournée.", "Zéro lettre perdue ce matin. Un record."), suzanne: E("tree-small", "arbres", "arbre", "Je voudrais les mêmes arbres un peu plus loin sur la ligne. Ça me repose les yeux.", "Je ralentis exprès pour les regarder. Trois secondes."), igor: E("fence-low", "barrières", "barrière", "Mon but est monté, mais au mauvais bout du terrain.", "Match dimanche. Tu joues à l'aile."),
  rosa: E("planter", "jardinières", "jardinière", "Mon massif doit tourner avec le soleil. Je ne peux pas tout porter.", "Elles ont toutes le nez au soleil. Moi aussi."), armand: E("light-square", "lanternes", "lanterne", "Je construis une horloge géante, avec des lanternes à la place des aiguilles.", "Il est lanterne et quart. Parfait."), nour: E("detail-parasol-b", "parasols", "parasol", "Je monte une piste de danse. Elle doit tourner, évidemment.", "La piste est prête. Tu ouvres le bal."), paul: E("tree-small", "arbres", "arbre", "Mes pommiers font la ronde. Il en manque un morceau.", "Première pomme pour toi. Elle est de travers. Elle est bonne."),
  ines: E("light-square", "bornes", "borne", "Je pose des bornes de mesure. Toutes à la même distance, sinon ça ne sert à rien.", "J'ai vérifié au millimètre. Pardon. À la racine."), gaspard: E("shipping-container-b", "conteneurs", "conteneur", "La grue ne tourne qu'à une seule distance. Mets mes conteneurs dessous.", "Chargé, déchargé, rechargé. J'adore."), mina: E("light-curved", "lampadaires", "lampadaire", "Je voudrais un cercle de lumière autour du quai.", "D'en haut, on dirait une couronne."), yanis: E("construction-cone", "plots", "plot", "Je m'entraîne. Il me faut des plots à la bonne distance.", "Nouveau record. De deux centièmes."),
  greta: E("tree-large", "grands arbres", "grand arbre", "Sur ma maquette, le parc est trop petit. Agrandis-le.", "Un vrai parc. J'efface mes traits. Non, je les garde."), leon: E("light-square", "projecteurs", "projecteur", "Mes projecteurs éclairent trop près. Éloigne-les.", "Je vois mes bottes. C'est nouveau."), sacha: E("tree-small", "arbres", "arbre", "Ma miniature a un bosquet. La vraie ville, non.", "Maintenant, c'est la ville qui copie ma maquette."), olga: E("planter", "jardinières", "jardinière", "De près, c'est flou. Recule-moi tout ça, dans la bonne direction.", "Net jusqu'au dernier pétale."),
  max: E("light-curved", "lampadaires", "lampadaire", "Je tends ma corde entre des lampadaires. Bien alignés, s'il te plaît.", "Traversée réussie. Je n'ai regardé en bas qu'une fois."), vera: E("fence-low", "portes de slalom", "porte de slalom", "Je trace une piste. Une seule pente, du haut jusqu'en bas.", "Descente en onze secondes. En chaussettes."), hugo: E("light-square", "projecteurs", "projecteur", "Mes projecteurs doivent être sur une seule droite.", "Lumière ! Personne n'applaudit ? Moi, si."), a: E("tree-large", "arbres", "arbre", "Je voudrais planter quelque chose. D'habitude, j'efface.", "Ils ne sont pas prévus sur le plan. Je les garde."),
  elsa: E("light-square", "lanternes", "lanterne", "Mes lanternes n'éclairent qu'une moitié de la cour. Il me faut l'autre.", "Une moitié, puis l'autre. Comme un vitrail."), basile: E("planter", "jardinières", "jardinière", "Je veux voir la même chose des deux yeux.", "Pareil à gauche, pareil à droite. Vue parfaite."), clara: E("light-curved", "lampadaires", "lampadaire", "Ma scène est éclairée d'un seul côté. Je danse à moitié.", "Deux rangées de lumière. Première samedi !"), emile: E("tree-small", "arbres", "arbre", "Un jardin bien cadré, c'est un jardin symétrique.", "Je n'ai rien à redresser. C'est presque triste."),
  ulysse: E("tree-small", "arbres", "arbre", "Le vent casse mes arbres. Plante les mêmes, à l'opposé.", "Un arbre, le moulin, un arbre. Tout s'équilibre."), maude: E("light-curved", "lampadaires", "lampadaire", "Je fais voler mes cerfs-volants la nuit. Il me faut de la lumière en face.", "On les voit de tout le quartier. Il y en a un en forme de Pivo."), rachid: E("detail-parasol-a", "parasols", "parasol", "Ma terrasse est toute d'un côté. Les clients penchent.", "Plus personne ne penche. Sauf Gaspard."), jeanne: E("fence-low", "barrières", "barrière", "Mes instruments s'envolent. Protège-les aussi de l'autre côté.", "Vent : zéro. Je m'ennuie un peu, mais merci."),
};
const cube = (n: number): P[] => { const l: P[] = []; for (let x = -n; x <= n; x++) for (let y = -n; y <= n; y++) l.push(p(x, y)); return l; };
/** Les images d'une figure par la règle de la quête. */
function images(v: Ville, r: Regle, fig: P[]): P[] {
  const l = (id: string): P => repere(v, id)!;
  switch (r.s) { case "miro": return fig.map((a) => image(AXES[r.axe], p(0, 0), a)); case "vecto": { const t = moins(l(r.b), l(r.a)); return fig.map((a) => plus(a, t)); } case "pivo": return fig.map((a) => image(ROTS[String(r.angle)]!, l(r.o), a)); case "zoom": return fig.map((a) => plus(l(r.o), appliquer(homothetie(r.k), moins(a, l(r.o))))); default: return []; }
}
export function fabriquerQuete(v: Ville, id: string): Quete | null {
  const h = habitant(id), g = { graine: [...id].reduce((n, c) => n * 37 + c.charCodeAt(0), 11) + v.b.length * 53 }, au = (n: number): number => Math.floor(hasard(g) * n), L4 = lieuxDe(v).map((l) => l.id), nieme = HABITANTS.filter((x) => x.q === h.q).indexOf(h), tout = cube(COTE).filter((a) => libre(v, a));
  if (h.q === 4 || h.q === 6) {
    const l: Regle[] = h.q === 4 ? L4.flatMap((c) => [5, 2, 10, 8, 13, 4].map((r2): Regle => ({ s: "compa", c, r2 }))) : ([[1, 1, 1], [-1, 1, 1], [2, 1, -1], [-2, 1, 1], [1, 1, -1], [-1, 1, 0], [1, 2, 0], [-1, 2, 1], [0, 1, 1], [1, 1, 0]] as const).map(([a, d, b]): Regle => ({ s: "rayo", a: frac(a, d), b: frac(b, 1) }));
    for (const nb of [3, 2, 1]) for (let i = 0; i < 40; i++) { const r = l[(nieme * 5 + i * (i < l.length ? 1 : 7)) % l.length]!, bonnes = tout.filter((a) => (r.s === "compa" ? carre(a, repere(v, r.c)!) === r.r2 : r.s === "rayo" && surDroite(r.a, r.b, a))); if (bonnes.length >= nb) return { ...r, fig: [], bonnes, nb, mis: [] }; } return null;
  }
  for (const nb of h.q === 5 ? [2, 1] : [3, 2, 1]) for (let i = 0; i < 700; i++) {
    const r: Regle = h.q === 1 || h.q === 7 ? { s: "miro", axe: (nieme < 2 ? ["v", "h"] : ["d", "a", "v", "h"])[au(nieme < 2 ? 2 : 4)] as Axe } : h.q === 2 ? { s: "vecto", a: L4[au(4)]!, b: L4[au(4)]! } : h.q === 8 ? { s: "pivo", o: L4[au(4)]!, angle: 180 } : h.q === 3 ? { s: "pivo", o: L4[au(4)]!, angle: [90, -90, 180][au(3)] as Angle } : { s: "zoom", o: L4[au(4)]!, k: 2 };
    if (r.s === "vecto" && r.a === r.b) continue; const a0 = tout[au(tout.length)]; if (!a0) return null; const fig = [a0]; for (let k = 0; k < 14 && fig.length < nb; k++) { const q = tout[au(tout.length)]!; if (fig.some((f) => egal(f, q)) || manhattan(q, a0) > 3) continue; fig.push(q); }
    if (fig.length < nb) continue; const bonnes = images(v, r, fig); if (!bonnes.every((b, k) => entier(b) && libre(v, b) && !fig.some((f) => egal(f, b)) && !bonnes.slice(0, k).some((c) => egal(c, b)))) continue; return { ...r, fig, bonnes, nb, mis: [] };
  }
  // Quartier serré : on essaie tout, un seul objet, avant de demander de démonter quelque chose.
  const essais: Regle[] = h.q === 8 ? L4.map((o): Regle => ({ s: "pivo", o, angle: 180 })) : h.q === 1 || h.q === 7 ? (["v", "h", "d", "a"] as Axe[]).map((axe): Regle => ({ s: "miro", axe })) : h.q === 2 ? L4.flatMap((a) => L4.filter((b) => b !== a).map((b): Regle => ({ s: "vecto", a, b }))) : h.q === 3 ? L4.flatMap((o) => ([90, -90, 180] as Angle[]).map((angle): Regle => ({ s: "pivo", o, angle }))) : [...[2, .5].flatMap((k) => L4.map((o): Regle => ({ s: "zoom", o, k }))), ...L4.flatMap((o) => ([90, -90, 180] as Angle[]).map((angle): Regle => ({ s: "pivo", o, angle })))];
  for (const r of essais) for (const a of tout) { const [b] = images(v, r, [a]); if (b && entier(b) && libre(v, b) && !egal(a, b)) return { ...r, fig: [a], bonnes: [b], nb: 1, mis: [] }; }
  return null;
}
/** La quête gardée tant qu'elle reste faisable. À sa création, la figure de départ est plantée dans le quartier. */
export function queteDe(v: Ville, id: string): Quete | null {
  const q = v.quetes[id]; if (q && q.bonnes.filter((a) => libre(v, a)).length >= q.nb - q.mis.length) return q; const n = fabriquerQuete(v, id); if (!n) return null; const t = ENVIES[id]!.t; if (q) { n.mis = []; } v.quetes[id] = n; for (const a of n.fig) v.b.push({ t, x: a.x, y: a.y, o: 1 }); return n;
}
export function enonceQuete(v: Ville, id: string, q: Quete): string {
  const e = ENVIES[id]!, r = (k: string): { nom: string; de: string } => repere(v, k)!, n = q.nb, eux = n > 1 ? `mes ${n} ${e.objets}` : `mon ${e.un}`.replace(/^mon (jardinière|lanterne|barrière|borne|porte)/, "ma $1"), des = n > 1 ? `${n} ${e.objets}` : `1 ${e.un}`;
  switch (q.s) {
    case "miro": return `Regarde ${eux}. Place ${n > 1 ? "leurs **symétriques**" : "son **symétrique**"} par rapport à **l'axe rouge**.`;
    case "vecto": return `Refais ${eux} plus loin : chacun suit **le même trajet** que pour aller ${r(q.a).de} ${`à ${r(q.b).nom}`.replace("à le ", "au ").replace("à les ", "aux ")}.`;
    case "pivo": if (v.q === 8) return `Regarde ${eux}. Place ${n > 1 ? "leurs **symétriques**" : "son **symétrique**"} par rapport ${`à ${r(q.o).nom}`.replace("à le ", "au ")}.`; return `Fais tourner ${eux} de **${Math.abs(q.angle)}°** autour ${r(q.o).de}${q.angle === 180 ? "" : q.angle > 0 ? ", dans le sens **antihoraire**" : ", dans le sens **horaire**"}.`;
    case "zoom": return `Place ${n > 1 ? "les images" : "l'image"} de ${eux} : même direction depuis ${r(q.o).nom}, mais **2 fois plus ${q.k < 1 ? "près" : "loin"}**.`;
    case "compa": { const k = Math.sqrt(q.r2); return `Place ${des} à exactement **${Number.isInteger(k) ? `${k} cases` : `√${q.r2} cases`}** ${r(q.c).de}, en ligne droite.`; }
    case "rayo": return `Place ${des} sur la droite **${droiteTexte(q.a, q.b)}**.`;
  }
}
/** Pourquoi cet objet est mal placé. */
export function corrigerQuete(v: Ville, q: Quete, a: P): string {
  const r = (k: string): P & { nom: string; de: string } => repere(v, k)!;
  switch (q.s) {
    case "miro": return "Pour chaque objet : traverse l'axe à angle droit, et compte autant de cases de l'autre côté.";
    case "vecto": { const t = moins(r(q.b), r(q.a)), c = (n: number, x: string): string => (n ? `${Math.abs(n)} case${Math.abs(n) > 1 ? "s" : ""} ${x}` : ""); return `La flèche fait ${[c(t.x, t.x > 0 ? "à droite" : "à gauche"), c(t.y, t.y > 0 ? "en haut" : "en bas")].filter(Boolean).join(" et ")}. Chaque objet fait la même chose, depuis sa case.`; }
    case "pivo": if (v.q === 8) return `${r(q.o).nom.replace(/^./, (c) => c.toUpperCase())} doit être au milieu, entre chaque objet et son symétrique. Prends-les un par un.`; return `En tournant, chaque objet reste à la même distance ${r(q.o).de}. Prends-les un par un.`;
    case "zoom": return `Compte depuis ${r(q.o).nom} jusqu'à chaque objet, puis ${q.k < 1 ? "divise les deux nombres par 2" : "double les deux nombres"}.`;
    case "compa": { const t = moins(a, r(q.c)); return `Une case choisie est à ${Math.abs(t.x)} et ${Math.abs(t.y)} ${r(q.c).de} : ${Math.abs(t.x)}² + ${Math.abs(t.y)}² = ${t.x ** 2 + t.y ** 2}. Il faudrait ${q.r2}.`; }
    case "rayo": { const y = (q.a.n * a.x) / q.a.d + q.b.n; return `Pour x = ${nb(a.x)}, la formule donne y = ${String(y).replace("-", "−").replace(".", ",")}. Tu as choisi y = ${nb(a.y)}.`; }
  }
}
export function droiteTexte(a: Frac, b: Frac): string { if (!a.n) return `y\u00a0=\u00a0${nb(b.n)}`; const k = a.d === 1 ? (a.n === 1 ? "" : a.n === -1 ? "−" : nb(a.n)) : `${nb(a.n)}/${a.d} `; return `y\u00a0=\u00a0${k}x${b.n ? `\u00a0${b.n > 0 ? "+" : "−"}\u00a0${Math.abs(b.n)}` : ""}`; }
export { cle };
/** Le personnage de chacun, parmi ceux de modeles/habitants.glb. */
export const ROLES: Record<string, string> = { lise: "female-d", tito: "male-g", jumelles: "jumelles", bruno: "male-e", odette: "female-b", marcel: "male-c", suzanne: "female-c", igor: "male-b", rosa: "female-f", armand: "male-a", nour: "female-c", paul: "male-f", ines: "female-e", gaspard: "worker", mina: "female-d", yanis: "male-a", greta: "fauteuil", leon: "worker", sacha: "male-e", olga: "female-e", max: "male-d", vera: "female-a", hugo: "male-g", a: "plan-a", elsa: "female-f", basile: "male-b", clara: "female-a", emile: "male-c", ulysse: "male-f", maude: "female-b", rachid: "male-d", jeanne: "female-e" };
