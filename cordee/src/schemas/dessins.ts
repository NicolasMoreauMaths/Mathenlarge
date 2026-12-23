// Les dessins : des morceaux de SVG, où {formule} est remplacé par sa valeur.
// Couleurs utilisables : {peau}, {poil}, {teinte}…, {fonce(peau, 0.2)}, {clair(teinte, 0.3)}.
import { z } from "zod";
import { Couleur, EntierNaturel, EntierPositif, Formule, Id, TexteATrous } from "./commun.ts";

const Svg = z.union([z.literal(""), TexteATrous]);
export type Trace = string | (string | { si: string; alors: Trace; sinon?: Trace | undefined })[];
/** Un tracé, ou une liste de morceaux dont certains dépendent d'une condition. */
export const Trace: z.ZodType<Trace> = z.lazy(() => z.union([Svg, z.array(z.union([Svg, z.strictObject({ si: Formule, alors: Trace, sinon: Trace.optional() })]))]));
const Piece = z.strictObject({ dos: Trace.optional().describe("derrière la tête"), devant: Trace });
const Dictionnaire = <T extends z.ZodType>(t: T) => z.record(Id, t);

export const Personnage = z.strictObject({
  peau: Id, poil: Id, poilBarbe: Id.optional(), coiffure: Id, barbe: Id.optional(), tenue: Id, teinte: Couleur.describe("couleur de la tenue"),
  chapeau: Id.optional(), couleurChapeau: Couleur.optional(), accessoire: Id.optional(), objet: Id.optional(),
  femme: z.boolean().optional(), yeux: z.literal("clin").optional(), regard: z.enum(["defi", "ronchon"]).optional(), sourcils: z.literal("epais").optional(), sourire: z.literal("grand").optional(),
  khol: z.boolean().optional(), epingle: z.boolean().optional(), col: Couleur.optional(), lien: Couleur.optional(), cravate: Couleur.optional(), noeud: Couleur.optional(), fleur: z.boolean().optional(), qipao: z.boolean().optional(),
  lisere: z.boolean().optional(), etoile: z.boolean().optional(), broche: z.boolean().optional(), poches: z.boolean().optional(),
  joyau: z.union([Couleur, z.literal(false)]).optional().describe("la pierre du turban ; false : pas de pierre"),
});
export type Personnage = z.infer<typeof Personnage>;

export const Dessins = z.strictObject({
  personnages: z.strictObject({
    palettes: z.strictObject({
      peaux: Dictionnaire(z.strictObject({ teinte: Couleur, levres: Couleur })), levresFemme: Couleur,
      poils: Dictionnaire(z.strictObject({ teinte: Couleur, sourcils: Id.optional().describe("autre couleur pour les sourcils") })),
    }),
    gardien: Personnage, personnages: Dictionnaire(Personnage),
  }),
  visage: z.strictObject({ tete: Trace, cou: Trace, visage: Trace, bouche: Trace }),
  coiffures: Dictionnaire(Piece), tenues: Dictionnaire(Piece),
  barbes: Dictionnaire(z.strictObject({ surLaBouche: z.literal(true).optional(), trace: Trace })),
  chapeaux: Dictionnaire(Piece.extend({ teinte: Couleur.describe("couleur habituelle") })),
  accessoires: Dictionnaire(Trace), objets: Dictionnaire(Svg),
  icones: Dictionnaire(z.strictObject({ enCouleurs: z.literal(true).optional(), trace: Svg })),
  paquets: z.strictObject({ dos: Svg, emblemes: Dictionnaire(z.strictObject({ teinte: Couleur, embleme: Svg })) }),
  grimpeurs: z.strictObject({ teinte: Couleur, echarpes: z.strictObject({ surTeinteChaude: Couleur, sinon: Couleur }), poses: Dictionnaire(Svg) }),
  scenes: z.strictObject({ decorCordee: Svg, refuge: z.strictObject({ viewBox: z.string(), trace: Svg }) }),
  carte: z.strictObject({
    largeur: EntierPositif, hauteur: EntierPositif, ciel: EntierNaturel.describe("place en plus au-dessus"), sol: EntierPositif, fond: Svg, premierPlan: Svg,
    depart: z.tuple([z.number(), z.number()]),
    montagnes: z.array(z.strictObject({ x: z.number(), y: z.number(), teinte: Couleur, demiLargeur: z.number(), neige: z.strictObject({ hauteur: z.number(), demiLargeur: z.number() }) })).min(1).describe("une par massif"),
    etapes: z.array(z.strictObject({ x: z.number(), y: z.number() })).min(1).describe("place de chaque étape sur la pente : x, part de la demi-largeur ; y, part de la hauteur"),
    teintes: z.strictObject({ franchie: Couleur, enCours: Couleur, aVenir: Couleur, drapeau: Couleur, medaillon: Couleur, trait: Couleur }),
    grimpeur: z.strictObject({ teinte: Couleur, echelle: z.number().positive() }),
  }),
});
export type Dessins = z.infer<typeof Dessins>;
