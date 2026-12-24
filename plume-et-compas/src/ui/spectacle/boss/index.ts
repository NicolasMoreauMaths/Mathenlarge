import { BROUILLON } from "./brouillon.ts";
import type { Boss } from "./commun.ts";
import { CONTROLE } from "./controle.ts";
import { MARGE } from "./marge.ts";

/** Mise en scène de chaque boss, d'après l'id du monstre. */
export const BOSS: Record<string, Boss> = { ...BROUILLON, ...MARGE, ...CONTROLE };
export { annonce, entrer, surgir } from "./commun.ts";
