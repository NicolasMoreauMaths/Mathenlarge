// Lecture et écriture de la sauvegarde dans le navigateur.
import { CLE } from "../engine/sauvegarde.ts";
import { P, message, t } from "./contexte.ts";

let dernierEnregistrement = 0, autreOnglet = false, sansSauvegarde = false;

function lire(): any { try { return JSON.parse(localStorage.getItem(CLE) ?? "null"); } catch { return null; } }

/** « migree » : la partie vient d'une version sans classes, il faut confirmer la classe devinée */
export function charger(): { migree: boolean } {
  const o = lire(), r = o ? P.reprendre(o) : { migree: false };
  dernierEnregistrement = o ? P.s.t : P.maintenant();
  return r;
}
export function enregistrer(): void {
  const o = lire();
  if (o?.t > dernierEnregistrement) { // un autre onglet a enregistré depuis : on n'écrase pas sa partie
    if (!autreOnglet) { autreOnglet = true; message(t("message.autre_onglet")); }
    return;
  }
  P.s.t = dernierEnregistrement = P.maintenant();
  try { localStorage.setItem(CLE, JSON.stringify(P.s)); } catch { if (!sansSauvegarde) { sansSauvegarde = true; message(t("message.sans_sauvegarde")); } }
}
