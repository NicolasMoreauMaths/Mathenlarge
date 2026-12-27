// La méthode des flèches, celle des leçons d'équations : on entoure le terme à supprimer avec son signe, et la même
// opération s'écrit de chaque côté, à l'extérieur de l'équation, le long d'une flèche.
//
// Dans une méthode (et donc dans les erreurs gardées par la sauvegarde), c'est une seule ligne de texte :
//   ⇵3x [[+7]] = 22|−7|[[3]]x = 15|÷3|x = 5
import { mettreEnPageLigne } from "./ecriture.ts";

const DEBUT = "⇵", ENTRE = "|";
/** « op » : l'opération faite pour arriver à cette ligne (vide pour la première) */
export type LigneFleches = { op: string; egalite: string[] };

/** Une opération vide disparaît avec la ligne qui la suit : 1x = 5 n'a pas besoin d'être divisé par 1. */
export function ecrireFleches(eq: string[], ops: string[]): string {
  return DEBUT + eq.flatMap((e, i) => (i === 0 ? [e] : ops[i - 1]!.trim() ? [ops[i - 1]!.trim(), e] : [])).join(ENTRE);
}
export function lireFleches(ligne: string): LigneFleches[] | null {
  if (!ligne.startsWith(DEBUT)) return null;
  const l = ligne.slice(1).split(ENTRE);
  return l.flatMap((e, i) => (i % 2 ? [] : [{ op: l[i - 1] ?? "", egalite: e.split(" = ") }]));
}

const FLECHE = (sens: "g" | "d") => `<svg class="fle ${sens}" viewBox="0 0 20 60" preserveAspectRatio="none" aria-hidden="true"><path d="${sens === "g" ? "M19 5C1 16 1 44 16 54" : "M1 5C19 16 19 44 4 54"}"/><path d="${sens === "g" ? "M8 53.5L17 55L15.5 45" : "M12 53.5L3 55L4.5 45"}"/></svg>`;
const entourer = (s: string) => mettreEnPageLigne(s).replace(/\[\[/g, `<b class="ent">`).replace(/\]\]/g, "</b>");
/** Le dessin : les deux membres au milieu, les signes = les uns sous les autres, une flèche de chaque côté. Null si ce n'est pas une ligne de flèches. */
export function dessinerFleches(ligne: string): string | null {
  const lignes = lireFleches(ligne);
  return lignes && `<div class="fleches">${lignes.map(({ op, egalite: [g = "", d = ""] }, i) => {
    const r = 2 * i, o = entourer(op);
    return (i ? `<span class="op g" style="grid-row:${r}/span 2">${o}</span><span class="cf g" style="grid-row:${r}/span 2">${FLECHE("g")}</span>` : "")
      + `<span class="mb g" style="grid-row:${r + 1}/span 2">${entourer(g)}</span><span class="eg" style="grid-row:${r + 1}/span 2">=</span><span class="mb d" style="grid-row:${r + 1}/span 2">${entourer(d)}</span>`
      + (i ? `<span class="cf d" style="grid-row:${r}/span 2">${FLECHE("d")}</span><span class="op d" style="grid-row:${r}/span 2"><span class="lu">sur les deux membres : </span>${o}</span>` : "");
  }).join("")}</div>`;
}
