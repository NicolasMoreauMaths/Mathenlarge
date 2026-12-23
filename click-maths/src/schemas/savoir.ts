// Les questions et leurs méthodes.
import { z } from "zod";
import { Calculs, Formule, Id, Positif, Texte, TexteATrous } from "./commun.ts";
import { NIVEAUX } from "../engine/questions.ts";

export const Niveau = z.enum(NIVEAUX);
export type Niveau = z.infer<typeof Niveau>;

/** Une étape d'une méthode : une phrase, une phrase sous condition, une méthode déjà écrite, ou un choix entre plusieurs cas. */
export type Etape =
  | string
  | { si?: string | undefined; texte: string }
  | { si?: string | undefined; methode: string; avec?: Calculs | undefined }
  | { cas: { si?: string | undefined; etapes: Etape[] }[] };
export const Etape: z.ZodType<Etape> = z.lazy(() => z.union([
  TexteATrous,
  z.strictObject({ si: Formule.optional(), texte: TexteATrous }),
  z.strictObject({ si: Formule.optional(), methode: Id, avec: Calculs.optional().describe("valeur donnée à chaque paramètre ; sinon, la valeur du même nom") }),
  z.strictObject({ cas: z.array(z.strictObject({ si: Formule.optional(), etapes: z.array(Etape) })).min(1).describe("le premier cas dont la condition est vraie ; sans condition : tous les autres cas") }),
], "étape de méthode mal écrite : une phrase, { si, texte }, { methode, avec } ou { cas }"));

export const Question = z.strictObject({
  id: Id.describe("type de question : après une erreur, la question de rattrapage est du même type"),
  niveaux: z.array(Niveau).min(1).optional().describe("niveaux où la question est posée ; tous si rien n'est indiqué"),
  variante: Formule.optional().describe("si elle change, ce n'est plus tout à fait le même type : après une erreur sur un cosinus, le rattrapage porte sur un cosinus"),
  poids: Positif.optional().describe("2 : deux fois plus souvent que les autres"),
  tirage: Calculs.describe("nombres tirés au hasard, puis valeurs calculées ; « niveau » vaut 0, 1 ou 2"),
  seulementSi: Formule.optional().describe("on recommence le tirage tant que ce n'est pas vrai"),
  enonce: TexteATrous,
  reponse: Formule,
  indice: TexteATrous.optional().describe("forme de la réponse attendue, écrite sous l'énoncé"),
  methode: z.array(Etape).min(1).describe("la correction montrée après une erreur"),
});
export type Question = z.infer<typeof Question>;
export const Questions = z.strictObject({ id: Id, questions: z.array(Question).min(1) });
export type Questions = z.infer<typeof Questions>;

export const Methode = z.strictObject({
  id: Id, sert: Texte.describe("à quoi elle sert (pour s'y retrouver, jamais affiché)"),
  parametres: z.array(z.string().min(1)).min(1), calculs: Calculs.optional(), etapes: z.array(Etape).min(1),
});
export type Methode = z.infer<typeof Methode>;
export const Methodes = z.array(Methode);
