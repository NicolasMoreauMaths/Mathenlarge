import { z } from "zod";
import { CaseId, Id, Text } from "./common.ts";

/** Un changement : dans ces éléments de l'enquête, tel nombre ou tel bout de phrase en devient un autre */
export const Change = z.strictObject({
  in: z.array(Id).min(1).describe("déclarations, suspects, preuves ou objets de l'enquête ; « solution » pour l'explication finale"),
  swap: z.record(Text, Text).optional().describe("« 20 h 50 » → « 20 h 45 ». Tout est remplacé d'un seul coup, le plus long d'abord. Remplacer un texte par lui-même le protège."),
  set: z.record(Text, z.json()).optional().describe("chemin → valeur, pour un graphique dont on redonne les points"),
}).refine((c) => c.swap || c.set, "indiquer « swap » ou « set »");
/** src/data/replays/<enquête>.json : les autres nombres de l'enquête, un tirage après l'autre, quand on la rejoue */
export const Replay = z.strictObject({ case_id: CaseId, draws: z.array(z.array(Change).min(1)).min(1) });
export type Change = z.infer<typeof Change>;
export type Replay = z.infer<typeof Replay>;
