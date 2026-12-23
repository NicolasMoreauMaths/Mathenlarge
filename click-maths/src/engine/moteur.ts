// Assemble tout le moteur à partir du contenu.
import type { Contenu } from "../content/types.ts";
import { creerBureau } from "./bureau.ts";
import { creerBulletin } from "./bulletin.ts";
import { creerDefis } from "./defi.ts";
import type { Rng } from "./hasard.ts";
import { creerPartie } from "./partie.ts";
import { creerQuestions } from "./questions.ts";
import { creerJuge } from "./reponse.ts";
import { creerTextes } from "./textes.ts";

export function creerMoteur(contenu: Contenu, options: { maintenant?: () => number; rng?: Rng | null } = {}) {
  const partie = creerPartie(contenu, options.maintenant), questions = creerQuestions(contenu), bulletin = creerBulletin(partie), juger = creerJuge(contenu.reponses);
  return { partie, questions, bulletin, juger, bureau: creerBureau(partie), defis: creerDefis(partie, questions, juger, bulletin, options.rng), textes: creerTextes(contenu) };
}
export type Moteur = ReturnType<typeof creerMoteur>;
