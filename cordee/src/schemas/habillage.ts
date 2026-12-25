// Ce que l'on voit et ce que l'on entend : paysages, table, cartes, effets, sons, crédits.
// Les fichiers eux-mêmes sont dans cordee/images/ et cordee/audio/ (publiés avec le site).
import { z } from "zod";
import { Couleur, EntierNaturel, EntierPositif, Id, Part, Texte } from "./commun.ts";

const Dossier = z.string().regex(/^[a-z0-9-]+(?:\/[a-z0-9-]+)*$/, "dossier depuis la racine du site, sans « / » au bout");
const Intervalle = z.tuple([z.number(), z.number()]).refine(([a, b]) => a <= b, "le premier nombre doit être le plus petit");
const Lieu = z.strictObject({ x: z.number(), y: z.number() });
const Etape = Lieu.extend({
  par: z.enum(["saut", "escalade"]).optional().describe("comment on arrive à ce point ; absent : en marchant"),
  camp: z.literal(true).optional().describe("la cordée s'y arrête à la fin d'une étape"),
});
const Secondes = z.number().positive().describe("secondes");

export const Scene = z.strictObject({
  id: Id.describe("aussi le nom du dossier dans images/decors/"),
  tapis: Couleur.describe("couleur de la table pendant les étapes de ce massif"), sol: Couleur.describe("sous l'image du premier plan"),
  approche: z.array(Lieu).min(1).describe("le sentier avant le départ : les compagnons y attendent derrière le meneur"),
  chemin: z.array(Etape).min(2).describe("le sentier des grimpeurs, de la vallée au sommet, en pixels de l'image"),
  ambiance: z.strictObject({
    image: Id, couleur: Couleur, nombre: EntierNaturel, taille: Intervalle, vitesseX: Intervalle, vitesseY: Intervalle, opacite: Part,
    scintille: z.literal(true).optional(), hauteur: Part.optional().describe("part de l'écran où ils naissent"),
  }).describe("les grains de lumière qui flottent"),
});
export type Scene = z.infer<typeof Scene>;

const Animation = z.strictObject({
  poses: z.array(Id).min(1), rythme: z.number().positive().optional().describe("images par seconde"),
  foulee: z.number().positive().optional().describe("distance parcourue pendant un cycle : les pieds ne glissent pas"),
}).refine((a) => (a.rythme == null) !== (a.foulee == null), "il faut soit rythme, soit foulee");
export const ANIMATIONS = ["repos", "marche", "escalade", "saut", "joie", "battu"] as const;
/** Les grimpeurs : des planches d'images, une case par pose. Distances en pixels du paysage. */
export const Personnages = z.strictObject({
  largeur: EntierPositif.describe("d'une case"), hauteur: EntierPositif, pieds: z.number().describe("vide sous les pieds, dans la case"), finesse: z.number().positive().describe("pixels du fichier pour un pixel du paysage"),
  poses: z.array(z.strictObject({ id: Id, tete: z.tuple([z.number(), z.number(), z.number()]).describe("place du cou dans la case, puis inclinaison en degrés"), devant: z.literal(true).optional().describe("un bras passe devant la tête") })).min(1).describe("dans l'ordre des cases"),
  meneurs: z.array(Id).min(1).describe("planches complètes ; une au hasard"),
  corps: z.strictObject({ homme: Id, femme: Id }).describe("planches sans tête : on y pose celle du mathématicien ; seconde ligne : ce qui passe devant la tête"),
  teintes: z.tuple([z.literal("peau"), z.literal("habit")]).describe("planches à colorier, nommées corps-peau et corps-habit"),
  tete: z.strictObject({ taille: z.number().positive(), cou: z.number().describe("hauteur du cou dans le dessin du visage") }),
  contour: z.strictObject({ couleur: Couleur, epaisseur: z.number().min(0) }).describe("celui des visages ; les corps ont déjà le leur dans l'image"),
  animations: z.strictObject(Object.fromEntries(ANIMATIONS.map((a) => [a, Animation])) as Record<(typeof ANIMATIONS)[number], typeof Animation>),
  hauteurSaut: z.number().min(0), rebond: z.number().min(0).describe("hauteur des bonds de joie"), ecart: z.number().positive().describe("entre deux grimpeurs"),
  attache: z.number().describe("hauteur de la corde sur le corps"), retard: Part.describe("chacun part un peu après le précédent"),
  saluts: Intervalle.describe("à l'arrêt, secondes entre deux signes de la main"), dureeSalut: Secondes,
  tailleRival: z.number().positive(), distanceRival: z.number().min(0).describe("le meneur s'arrête à cette distance du rival"),
  corde: z.tuple([Couleur, Couleur, Couleur]).describe("contour, corde, brins"),
});

export const Decors = z.strictObject({
  dossier: Dossier, largeur: EntierPositif, hauteur: EntierPositif,
  plans: z.array(z.strictObject({ id: Id, profondeur: z.number().positive() })).min(1).describe("du plus lointain au plus proche ; une image par plan et par scène"),
  scenes: z.array(Scene).min(1),
  titre: z.strictObject({ scene: Id, avancee: Part.describe("où se trouve la cordée sur le chemin"), avanceeTelephone: Part }),
  duel: z.strictObject({ tapis: Couleur }), table: z.strictObject({ feutre: Id, courbes: Id, bois: Id }),
  cartes: z.strictObject({
    dos: Id,
    familles: z.array(z.strictObject({ id: Id.describe("aussi le nom de l'image"), jusqua: EntierPositif.optional().describe("dernier nombre de la famille ; sans limite pour la dernière"), encre: Couleur })).min(1),
  }),
  objets: z.strictObject({ drapeau: Id.describe("trois images côte à côte : toile pendante, puis deux ondulations"), refuge: Id }).describe("fichiers de images/objets/"),
  vignettes: z.strictObject({ x: z.number(), y: z.number(), largeur: EntierPositif, hauteur: EntierPositif }).describe("la partie du paysage que montre l'image vignette de chaque massif"),
  personnages: Personnages,
});
export type Decors = z.infer<typeof Decors>;

export const Gerbe = z.strictObject({
  eclat: z.strictObject({ nombre: EntierPositif, couleurs: z.array(Couleur).min(1), vitesse: z.number().positive(), taille: Intervalle, images: z.array(Id).min(1), duree: Secondes, gravite: z.number(), elan: z.number() }),
  ondes: z.array(z.strictObject({ image: Id, couleur: Couleur, taille: z.number().positive(), duree: Secondes })),
});
export const Comete = z.strictObject({ couleurs: z.tuple([Couleur, Couleur]), taille: z.number().positive(), duree: Secondes, nombre: EntierPositif, ecart: z.number().min(0).describe("retard de chacune sur la précédente, en part de la durée") });
export const Effets = z.strictObject({
  images: z.array(Id).min(1).describe("fichiers de images/effets/"),
  gerbes: z.record(Id, Gerbe).describe("une gerbe d'étincelles et ses ondes"),
  cometes: z.record(Id, Comete).describe("les points qui volent d'un endroit à l'autre"),
  paliers: z.array(z.number().positive()).length(5).refine((l) => l.every((p, i) => !i || p > l[i - 1]!), "paliers dans l'ordre croissant").describe("part de l'objectif que doit rapporter une cordée pour passer au niveau suivant de flammes"),
  trainee: z.array(Id).min(1), poussiere: z.strictObject({ image: Id, couleur: Couleur }),
  elan: z.strictObject({ parGain: z.number().min(0), max: z.number().min(1), chaleur: Part.describe("la table rougeoie un peu plus à chaque gain"), chaleurMax: Part }),
});
export type Effets = z.infer<typeof Effets>;

const Mp3 = z.string().regex(/^[a-z0-9-]+\.mp3$/, "nom de fichier attendu : minuscules, chiffres, tirets, .mp3");
export const ECRANS = ["titre", "etape", "duel", "refuge"] as const;
export const Audio = z.strictObject({
  dossier: Dossier, fondu: EntierPositif.max(5000).describe("fondu entre deux musiques, en millisecondes"),
  volumes: z.strictObject({ niveaux: z.array(Part).min(2).describe("du silence au plus fort"), musique: EntierNaturel, bruitages: EntierNaturel }).describe("musique, bruitages : niveau au premier lancement"),
  bruitages: z.array(z.strictObject({
    id: Id, fichiers: z.array(Mp3).min(1).describe("plusieurs fichiers : un au hasard"), volume: Part,
    hauteur: z.tuple([z.number().min(0.5), z.number().max(2)]).optional().describe("petite variation à chaque fois ; 1 : inchangé"), source: Id,
  })).min(1),
  moments: z.record(Id, Id).describe("moment du jeu → bruitage ; il s'ajoute aux notes de sons.json pour le même moment"),
  musiques: z.array(z.strictObject({ id: Id, fichier: Mp3, volume: Part, source: Id })).min(1),
  ambiances: z.array(z.strictObject({ ecran: z.enum(ECRANS), decor: Id.optional(), musique: Id.nullable() })).min(1).describe("la première qui convient"),
});
export type Audio = z.infer<typeof Audio>;

export const Credits = z.strictObject({
  sources: z.array(z.strictObject({ id: Id, titre: Texte, auteur: Texte, licence: Texte, url: z.url(), pour: z.enum(["decors", "musiques", "bruitages", "police"]) })).min(1),
});
export type Credits = z.infer<typeof Credits>;
