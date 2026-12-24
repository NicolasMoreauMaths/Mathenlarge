import type { Perso } from "../perso.ts";
import { compas } from "./compas.ts";
import { encrier } from "./encrier.ts";
import { gomme } from "./gomme.ts";
import { plume } from "./plume.ts";

/** Un style d'effets par deck (src/data/decks.json). */
export const PERSOS: Record<string, Perso> = { plume, compas, encrier, gomme };
