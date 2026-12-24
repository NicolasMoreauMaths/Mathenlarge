// Ce que le jeu voit de l'essai (remplace « virtual:spectacle »).
import type { Outcome } from "../ui/quizview.ts";
import type { Spectacle } from "../ui/spectacle/spectacle.ts";

export const spectacle = { effets: null as Spectacle | null, reponse: "correct" as Outcome | null, fini: (): void => {} };
