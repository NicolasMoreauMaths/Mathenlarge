// Bac à sable de l'enseignant : retrouver une copie et l'essayer seule,
// sans toucher à la carrière de l'élève.

import type { Content } from "../content/types.ts";
import { VALID_COPY } from "../schemas/common.ts";
import type { Level } from "../schemas/common.ts";
import type { Directive } from "../schemas/directives.ts";
import type { Dossier } from "../schemas/dossiers.ts";

export type DossierFilter = { theme?: string; level?: Level | ""; code?: string; id?: string };

/** Un critère vide ne filtre rien ; `id` accepte un morceau d'identifiant ou d'alias. */
export function filterDossiers(dossiers: Dossier[], f: DossierFilter): Dossier[] {
  const query = (f.id ?? "").trim().toLowerCase();
  return dossiers.filter((d) => (!f.theme || d.theme === f.theme) && (!f.level || d.level === f.level) && (!f.code || d.fault_code === f.code)
    && (!query || d.id.includes(query) || d.student_alias.toLowerCase().includes(query)));
}

/** Règles d'un essai : le barème du dernier jour, tous les motifs, aucune obligation, pas de chrono. */
export function sandboxDirective(content: Content): Directive {
  const { time_limit_sec: _, ...last } = content.directives.at(-1)!;
  return { ...last, active_fault_codes: Object.keys(content.faultCodes).filter((c) => c !== VALID_COPY), dossier_count: 1, reason_required: false };
}
