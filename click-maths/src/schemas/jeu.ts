// Tout le contenu, à part les questions : classes, améliorations, équilibrage, succès, bulletin, sons, textes.
import { z } from "zod";
import { EntierNaturel, EntierPositif, Formule, Id, Part, Place, Positif, Texte, TexteATrous } from "./commun.ts";
import type { ArbreTextes } from "../content/types.ts";

export const Classes = z.array(z.strictObject({ id: Id, nom: Texte })).min(1).describe("dans l'ordre de la scolarité ; en ajouter seulement à la fin");
export type Classe = z.infer<typeof Classes>[number];

export const Ameliorations = z.array(z.strictObject({
  id: Id.describe("nom du fichier de questions"), place: Place, classe: Id, nom: Texte, notion: Texte,
  prix: EntierPositif.describe("prix du premier exemplaire"),
  production: EntierNaturel.describe("points par seconde et par exemplaire ; 0 : augmente la puissance de clic (une seule par classe)"),
})).min(1);
export type Amelioration = z.infer<typeof Ameliorations>[number];

const DeuxNombres = z.tuple([EntierPositif, EntierPositif]);
const Serie = { questions: EntierPositif, reussites: EntierPositif };
export const Reglages = z.strictObject({
  economie: z.strictObject({
    haussePrix: z.number().gt(1).describe("1.15 : chaque exemplaire coûte 15 % de plus que le précédent"), haussePrixClic: z.number().gt(1),
    clicPartProduction: Part.describe("un clic rapporte aussi cette part de la production par seconde"),
    bonusParEtoile: Positif, bonusParJour: Positif, joursMax: EntierPositif, redoublement: EntierPositif,
  }),
  defi: z.strictObject({ reussites: EntierPositif, exemplairesParNiveau: EntierPositif.describe("tous les combien d'exemplaires les questions deviennent plus difficiles") }),
  maitrise: z.strictObject({ multiplie: EntierPositif, exemplaires: DeuxNombres, exemplairesClic: DeuxNombres, prix: DeuxNombres.describe("multiples du prix de départ") }),
  defiDuJour: z.strictObject({ ...Serie, multiplie: EntierPositif, secondes: EntierPositif }),
  brevet: z.strictObject({ exemplaires: EntierPositif, ...Serie, etoiles: EntierPositif, etoilesRedoublement: EntierPositif }),
  styloDore: z.strictObject({ multiplie: EntierPositif, secondes: EntierPositif, secondesPourRepondre: EntierPositif, premier: EntierPositif, attente: DeuxNombres, visible: EntierPositif }),
  coffre: z.strictObject({ heures: Positif, part: Part, multiplie: EntierPositif }),
  etoiles: z.strictObject({ succesParEtoile: EntierPositif }),
  competences: z.strictObject({ niveauMax: EntierPositif }),
  erreursGardees: EntierPositif, secondesMessage: Positif,
});
export type Reglages = z.infer<typeof Reglages>;

export const EFFETS = ["coffre_heures", "stylo_frequence", "coffre_part", "maitrise_avance", "clic"] as const;
export type Effet = (typeof EFFETS)[number];
export const Competences = z.array(z.strictObject({ place: Place, effet: z.enum(EFFETS), valeur: Positif, valeurClic: Positif.optional(), nom: Texte, description: TexteATrous }));
export type Competence = z.infer<typeof Competences>[number];

export const ListeSucces = z.array(z.strictObject({ place: Place, nom: Texte, description: Texte, si: Formule }));
export type Succes = z.infer<typeof ListeSucces>[number];

export const Bulletin = z.strictObject({
  dernieresReponses: EntierPositif, reponsesMinimum: EntierPositif, aucuneReponse: Texte, peuDeReponses: Texte,
  appreciations: z.array(z.strictObject({ nom: Texte, reussite: Part })).length(4).describe("de la plus basse à la plus haute : chacune a sa couleur"),
  mentions: z.array(z.strictObject({ id: Id, nom: Texte, points: EntierNaturel })).length(3).describe("points : bonnes réponses au brevet blanc"),
  pointSiToutSatisfaisant: EntierNaturel,
});
export type Bulletin = z.infer<typeof Bulletin>;

export const TOUCHES = ["nombre", "fraction", "expression", "factorisation", "facteurs", "scientifique", "puissance"] as const;
export const Reponses = z.strictObject({
  unites: z.array(z.strictObject({ symbole: Texte, nom: Texte.describe("dans la phrase « la réponse est attendue en … »"), ecritures: z.array(Texte).min(1).describe("ce que l'élève peut écrire") })),
  touches: z.strictObject(Object.fromEntries(TOUCHES.map((t) => [t, z.array(z.string().length(1))])) as Record<(typeof TOUCHES)[number], z.ZodArray<z.ZodString>>).describe("touches ajoutées sous le champ, selon la réponse attendue"),
  nomsDesTouches: z.record(z.string().length(1), z.strictObject({ signe: Texte, nom: Texte })),
});
export type Reponses = z.infer<typeof Reponses>;

export const Listes = z.strictObject({
  triplets: z.array(z.tuple([EntierPositif, EntierPositif, EntierPositif])).min(1), triangles: z.array(z.string().length(3)).min(1),
}).describe("listes utilisables dans tous les tirages");
export type Listes = z.infer<typeof Listes>;

const Timbre = z.enum(["sine", "triangle", "square", "sawtooth"]);
export const SONS = ["bonne", "mauvaise", "achat", "reglage"] as const;
export const Sons = z.strictObject({
  notes: z.strictObject({ bonne: Positif, mauvaise: Positif, achat: Positif, reglage: Positif }).describe("fréquences, en hertz"),
  note: z.strictObject({ timbre: Timbre, volume: Part, duree: Positif }),
  clic: z.strictObject({ timbre: Timbre, volume: Part, duree: Positif, frequence: Positif, paliers: EntierPositif, paliersParOctave: EntierPositif, enchainement: Positif.describe("secondes : au-delà, le son repart du grave") }),
});
export type Sons = z.infer<typeof Sons>;

/** Les images dessinées qui remplacent les emojis dans les textes : emoji → nom dans images/objets/ */
export const Images = z.strictObject({ emojis: z.record(Texte, Id), questions: z.strictObject({ dore: Id, jour: Id, coffre: Id, brevet: Id }).describe("image de la copie, quand la question ne vient pas d'un objet de la boutique") });
export type Images = z.infer<typeof Images>;

/** Créé par l'atelier 3D (atelier/rendre.py) : où se pose chaque objet sur l'image du bureau, en % */
const Point = z.tuple([z.number(), z.number()]), Cadre = { x: z.number(), y: z.number(), l: Positif, h: Positif };
export const Scenes = z.strictObject({
  largeur: EntierPositif, hauteur: EntierPositif, pages: z.array(z.tuple([Point, Point, Point, Point])).length(2).describe("coins des deux pages du cahier"),
  decors: z.array(z.strictObject({ classe: Id, crayon: z.strictObject(Cadre), objets: z.array(z.strictObject({ id: Id, ...Cadre, profondeur: z.number() })).describe("du fond vers l'avant") })),
});
export type Scenes = z.infer<typeof Scenes>;

/** Les textes de l'interface, rangés par écran : « defi.valider ». */
export const Textes: z.ZodType<ArbreTextes> = z.lazy(() => z.record(z.string().regex(/^[a-z0-9_]+$/, "nom attendu en minuscules, sans accent"), z.union([TexteATrous, z.array(TexteATrous), Textes])));
