// npm run temoin : refait tests/fixtures/parties.json après un changement d'équilibrage VOULU.
// Sans cela, le test « 27 parties entières… » signale que des résultats ont changé.
import { readFileSync, writeFileSync } from "node:fs";
import { M } from "./aides.ts";
import { jouerPartie } from "./robot.ts";

const fichier = new URL("fixtures/parties.json", import.meta.url);
const parties = (JSON.parse(readFileSync(fichier, "utf8")) as { options: any }[]).map(({ options }) => JSON.stringify({ options, etapes: jouerPartie(M, options).etapes }));
writeFileSync(fichier, "[\n" + parties.join(",\n") + "\n]\n");
console.log(`✓ ${parties.length} parties témoins refaites`);
