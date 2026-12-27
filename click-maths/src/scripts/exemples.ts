// npm run exemples -- 4e-fractions : écrit quelques questions d'un thème, avec leur correction, pour les relire.
import { chargerContenu } from "../content/load-node.ts";
import { nettoyer } from "../engine/ecriture.ts";
import { lireFleches } from "../engine/fleches.ts";
import { NIVEAUX, creerQuestions } from "../engine/questions.ts";

const contenu = chargerContenu(), Q = creerQuestions(contenu), [demande, combien = "2"] = process.argv.slice(2);
const themes = contenu.questions.filter((x) => x.id === demande);
if (!themes.length) { console.log("Thèmes :\n" + contenu.questions.map((x) => "  " + x.id).join("\n") + "\n\nExemple : npm run exemples -- 4e-fractions"); process.exit(demande ? 1 : 0); }
const brut = (s: string) => nettoyer(s).replace(/<sup>/g, "^").replace(/<[^>]+>/g, "");
for (const [niveau, nom] of NIVEAUX.entries()) {
  console.log(`\n── ${nom} ──`);
  for (const q of Q.questionsDe(demande!, niveau)) for (let i = 0; i < +combien; i++) {
    const x = Q.poser(q, niveau);
    console.log(`\n${brut(x.enonce)}   →   ${x.reponse}${x.indice ? `   (${x.indice})` : ""}\n${x.methode.flatMap((l) => lireFleches(l)?.map((r) => (r.op ? `          ↷ ${r.op} sur les deux membres\n` : "") + "        " + r.egalite.join(" = ")) ?? [l]).map((l) => "    " + brut(l)).join("\n")}`);
  }
}
