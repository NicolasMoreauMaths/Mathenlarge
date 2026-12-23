// Les textes de textes.json, et ce qu'ils peuvent tous utiliser.
import type { ArbreTextes, Contenu } from "../content/types.ts";
import { remplir } from "./formule.ts";
import type { Env } from "./formule.ts";

export function creerTextes(contenu: Pick<Contenu, "textes" | "reglages" | "bulletin" | "classes">) {
  const { reglages, bulletin, classes } = contenu;
  const globales: Env = { reglages, bulletin, nb_classes: classes.length, premiere_classe: classes[0]!.nom, derniere_classe: classes[classes.length - 1]!.nom };
  function trouver(cle: string) {
    let t: string | string[] | ArbreTextes | undefined = contenu.textes;
    for (const p of cle.split(".")) t = t && typeof t === "object" && !Array.isArray(t) ? t[p] : undefined;
    return t;
  }
  function t(cle: string, env: Env = {}): string {
    const x = trouver(cle);
    if (typeof x !== "string") throw new Error(`texte manquant : ${cle}`);
    return remplir(x, { ...globales, ...env });
  }
  function liste(cle: string): string[] {
    const x = trouver(cle);
    if (!Array.isArray(x)) throw new Error(`liste de textes manquante : ${cle}`);
    return x;
  }
  return { t, liste, globales };
}
export type Textes = ReturnType<typeof creerTextes>;
