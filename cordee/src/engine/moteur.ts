// Le moteur du jeu. Il ne contient que des règles générales : tout ce qui est
// propre au jeu (cartes, compagnons, questions, barèmes, textes) lui est donné.
import type { Contenu } from "../content/types.ts";
import { moduleCalcul } from "./calcul.ts";
import { creerContexte } from "./contexte.ts";
import { moduleCordees } from "./cordees.ts";
import { moduleEquipe } from "./equipe.ts";
import { fr } from "./maths.ts";
import { generateur, hacher, rngPour } from "./hasard.ts";
import { moduleParcours } from "./parcours.ts";
import { modulePartie } from "./partie.ts";
import { modulePasseport } from "./passeport.ts";
import { moduleProgression } from "./progression.ts";
import { moduleQuestions } from "./questions.ts";
import { moduleRefuge } from "./refuge.ts";

export function creerMoteur(contenu: Contenu) {
  const ctx = creerContexte(contenu);
  const cordees = moduleCordees(ctx), equipe = moduleEquipe(ctx), parcours = moduleParcours(ctx);
  const calcul = moduleCalcul(ctx, cordees, equipe, parcours), questions = moduleQuestions(ctx, cordees);
  const refuge = moduleRefuge(ctx, cordees, equipe, questions);
  return {
    contenu, T: ctx.T, listeTextes: ctx.listeTextes, gabarit: ctx.gabarit, trouver: ctx.trouver, globales: ctx.globales, est: ctx.est, fr, hacher, generateur, rngPour,
    ...cordees, ...equipe, ...parcours, ...calcul, ...questions, ...refuge,
    ...modulePartie(ctx, cordees, equipe, parcours, calcul, refuge),
    ...moduleProgression(ctx, cordees, equipe, questions),
    ...modulePasseport(ctx),
  };
}
export type Moteur = ReturnType<typeof creerMoteur>;
