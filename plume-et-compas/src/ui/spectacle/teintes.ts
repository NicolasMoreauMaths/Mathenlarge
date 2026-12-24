// Couleurs et images communes à tous les effets. À part : tout le monde s'en sert dès le chargement.

import type { Nom } from "./scene.ts";

export const NUIT = 0x1f2347, BLANC = 0xfffdf6, OR = 0xf3b32a, FLAMME = 0xe8622a, ROUGE = 0xd7442f, VERT = 0x2f9c8f, VIOLET = 0x7a4fb5, GRIS = 0x8d90a8, FEUILLE = 0x4c9a4a;
export const TACHES: Nom[] = ["tache0", "tache1", "tache2", "tache3", "tache4", "tache5", "tache6", "tache7"];
export const FUMEES: Nom[] = ["fumee0", "fumee1"];
export const GOUTTES: Nom[] = ["goutte0", "goutte1", "goutte2"];
export const JETS: Nom[] = ["jet0", "jet1", "jet2", "jet3", "jet4", "jet5"];
export const css = (c: number): string => `#${c.toString(16).padStart(6, "0")}`;
