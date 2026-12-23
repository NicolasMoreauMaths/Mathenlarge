import { z } from "zod";
import { TexteATrous } from "./commun.ts";
import type { ArbreTextes } from "../content/types.ts";

/** Les textes de l'interface, rangés par écran : « accueil.accroche ». */
export const Textes: z.ZodType<ArbreTextes> = z.lazy(() => z.record(z.string().regex(/^[a-z0-9_]+$/, "nom attendu en minuscules, sans accent"), z.union([TexteATrous, z.array(TexteATrous), Textes])));
