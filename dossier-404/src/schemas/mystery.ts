import { z } from "zod";
import { CaseId, Id, Text } from "./common.ts";

/** Une page du dossier 404 : elle se cache dans une enquête, derrière un objet de décor qu'il suffit d'examiner */
export const Page = z.strictObject({ case_id: CaseId, object_id: Id, text: Text.describe("ce que l'on lit sur la page") });
export type Page = z.infer<typeof Page>;

/** src/data/mystery.json : le fil caché qui relie toutes les enquêtes */
export const Mystery = z.strictObject({
  final_case_id: CaseId.describe("l'enquête que les pages ouvrent"),
  needed: z.number().int().min(1).describe("combien de pages pour l'ouvrir"),
  pages: z.array(Page).min(1).describe("dans l'ordre du dossier"),
});
export type Mystery = z.infer<typeof Mystery>;
