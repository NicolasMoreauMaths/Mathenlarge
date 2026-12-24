// Ce que le jeu voit de l'essai (remplace « virtual:essai »).
import type { Outcome } from "../ui/quizview.ts";

export const essai = { reponse: (): Outcome | null => null, fini: (): void => {} };
