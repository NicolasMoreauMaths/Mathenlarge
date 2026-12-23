// npm run validate : vérifie tous les fichiers de src/data/ et explique ce qui ne va pas.
import { lireContenu } from "../content/load-node.ts";
import { verifierImages, verifierSons, verifierUsages } from "../content/usages.ts";
import { verifierContenu } from "../content/validate.ts";

try {
  const { problemes, contenu, bilan } = verifierContenu(lireContenu());
  if (contenu) problemes.push(...verifierUsages(contenu.textes), ...verifierImages(contenu), ...verifierSons(contenu));
  const erreurs = problemes.filter((p) => p.niveau === "erreur").length, avertissements = problemes.length - erreurs;
  for (const p of problemes) console.log(`${p.niveau === "erreur" ? "✗" : "⚠"} ${p.fichier} — ${p.ou} : ${p.message}`);
  if (contenu) console.log(Object.entries(bilan).map(([nom, n]) => `  ${n} ${nom}`).join("\n"));
  console.log(erreurs ? `✗ ${erreurs} erreur(s), ${avertissements} avertissement(s)` : `✓ Contenu valable (${avertissements} avertissement(s))`);
  process.exitCode = erreurs ? 1 : 0;
} catch (e) {
  console.error("✗ " + (e as Error).message);
  process.exitCode = 1;
}
