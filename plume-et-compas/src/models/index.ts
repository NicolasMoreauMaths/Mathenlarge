// Catalogue des modèles de questions du jeu.

import type { Model } from "../engine/models.ts";
import { calcul } from "./calcul.ts";
import { enigmes } from "./enigmes.ts";
import { donnees } from "./donnees.ts";
import { figures } from "./figures.ts";
import { fractions } from "./fractions.ts";
import { geometrie } from "./geometrie.ts";
import { litteral } from "./litteral.ts";
import { proportionnalite } from "./proportionnalite.ts";

export const MODELS: Model[] = [...calcul, ...fractions, ...litteral, ...geometrie, ...proportionnalite, ...donnees, ...figures, ...enigmes];
