// Questions du gardien, programme scolaire, progression (succès, quêtes, rangs).
import { z } from "zod";
import { Couleur, EntierNaturel, EntierPositif, Formule, Id, Part, Texte, TexteATrous } from "./commun.ts";

export const Question = z.strictObject({
  id: Id, notion: Texte, massif: EntierNaturel.describe("massif où la notion arrive, si aucune classe n'est choisie (0 : le premier)"),
  tirage: z.array(z.strictObject({ nom: z.string().min(1), vaut: Formule })).describe("calculés dans l'ordre"),
  enonce: TexteATrous, bonne: Formule,
  pieges: Formule.describe("les trois mauvaises réponses"),
  piegeObligatoire: Formule.optional().describe("l'erreur classique, toujours proposée quand elle est fausse"),
  unite: Texte.optional(),
  correction: TexteATrous,
});
export type Question = z.infer<typeof Question>;

export const Programme = z.strictObject({
  classes: z.array(z.strictObject({ id: Id, nom: Texte, desc: Texte, revisions: z.array(Id), conseils: z.array(Id) })).min(1).describe("dans l'ordre de la scolarité"),
  toutesClasses: z.strictObject({ nom: Texte, desc: Texte }),
  notions: z.array(z.strictObject({ id: Id, classe: Id, officiel: Texte.describe("ce que disent les programmes") })).min(1),
  cordees: z.array(z.strictObject({ id: Id, classe: Id })),
});
export type Programme = z.infer<typeof Programme>;

export const EVENEMENTS = ["cordee", "question", "entrainement", "etape", "rival", "recrue", "finition", "victoire"] as const;
export const Evenement = z.enum(EVENEMENTS);

export const Progression = z.strictObject({
  etoiles: z.array(z.strictObject({ etoiles: EntierPositif, reponses: EntierPositif, reussite: Part })).describe("de la plus exigeante à la plus facile"),
  rangs: z.array(z.strictObject({ nom: Texte, xp: EntierNaturel })).min(1),
  altitude: z.strictObject({
    etape: z.record(Id, EntierPositif), rival: EntierPositif, victoire: EntierPositif, question: EntierPositif, entrainement: EntierPositif,
    quete: EntierPositif, trio: EntierPositif, succes: EntierPositif,
  }),
  quetes: z.strictObject({
    types: z.array(z.strictObject({
      id: Id, texte: TexteATrous, quand: Evenement, si: Formule.optional(),
      atteint: Formule.optional().describe("valeur à atteindre en une fois ; sinon on compte les évènements"),
    })),
    tirages: z.array(z.union([
      z.strictObject({ cordee: z.literal(true) }),
      z.strictObject({ parmi: z.array(z.strictObject({ type: Id, cibles: z.array(EntierPositif).min(1) })).min(1) }),
    ])).min(1),
  }),
  categoriesSucces: z.array(z.strictObject({ id: Id, nom: Texte, icone: Id })),
  passeport: z.strictObject({
    tampons: z.array(z.strictObject({
      id: Id.describe("aussi le nom des images : images/tampons/jour-<id>.webp et jour-<id>-grand.webp"), etapes: EntierPositif.describe("étapes du défi du jour à franchir pour mériter ce tampon"),
      nom: Texte, encre: Couleur.describe("celle de l'image : le numéro du jour est écrit de la même couleur"),
    })).min(1).describe("du plus facile au plus difficile ; le premier dit à partir de combien d'étapes un défi du jour est réussi"),
    paliers: z.array(z.strictObject({
      id: Id.describe("le succès du même nom (plus bas) ; aussi le nom de l'image : images/tampons/palier-<id>.webp"),
      mesure: z.enum(["tampons", "semaines", "mois", "sommets"]).describe("ce que l'on compte : tampons en tout, semaines complètes (lundi à dimanche), mois complets, défis gravis jusqu'au dernier tampon"),
      cible: EntierPositif,
    })).describe("les tampons spéciaux"),
  }).describe("le passeport des refuges : un tampon par défi du jour réussi"),
  succes: z.array(z.strictObject({ id: Id, xpSite: EntierPositif.describe("XP gagnée sur Mathenlarge, une seule fois (xp-ateliers.js)"), categorie: Id, nom: Texte, desc: TexteATrous, quand: Evenement.optional(), si: Formule })),
});
export type Progression = z.infer<typeof Progression>;
