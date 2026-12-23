// Le tutoriel, les règles et les astuces.
import { z } from "zod";
import { EntierPositif, Id, Texte, TexteATrous } from "./commun.ts";

export const Bloc = z.union([
  z.strictObject({ texte: TexteATrous }),
  z.strictObject({ cartes: z.array(EntierPositif).min(1) }),
  z.strictObject({ compagnons: z.array(Id).min(1) }),
  z.strictObject({ rivaux: z.array(Id).min(1) }),
  z.strictObject({ calcul: z.strictObject({ points: EntierPositif, coef: EntierPositif }) }).describe("points × coef = résultat"),
]);
export type Bloc = z.infer<typeof Bloc>;

export const Aide = z.strictObject({
  tutoriel: z.strictObject({
    precedent: Texte, suivant: Texte, commencer: Texte.describe("dernière page, au premier lancement"), compris: Texte.describe("dernière page, ensuite"),
    pages: z.array(z.strictObject({ titre: Texte, blocs: z.array(Bloc).min(1) })).min(1),
  }),
  regles: z.array(z.strictObject({ titre: Texte, texte: TexteATrous })).min(1),
  astuces: z.array(TexteATrous).min(1).describe("montrées tour à tour dans les premières étapes"),
});
export type Aide = z.infer<typeof Aide>;
