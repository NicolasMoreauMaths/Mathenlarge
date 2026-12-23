import { z } from "zod";
import { Text } from "./common.ts";

/**
 * src/data/texts.json : tous les mots de l'interface.
 * {n}, {name}… sont remplacés par le jeu. « un | plusieurs » : la barre sépare le singulier du pluriel.
 */
export const Texts = z.record(z.string().regex(/^[a-z][a-z0-9_]*(?:\.[A-Za-z0-9_]+)+$/, "clé attendue sous la forme groupe.nom"), Text);
