// Ce que le jeu voit de l'essai (remplace « virtual:essai »).
import type { Outcome } from "../ui/quizview.ts";
import type { Question } from "../ui/spectacle/preuve.ts";

export const essai = { reponse: (): Outcome | null => null, fini: (): void => {}, /** la question à laquelle on fait comme si l'on avait répondu */ exercice: (_tags: string[]): Question | null => null };
