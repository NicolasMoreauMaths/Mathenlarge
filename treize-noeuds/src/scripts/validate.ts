import { readRaw } from "../engine/load-node.ts";
import { readContent } from "../engine/load.ts";
const { content, problems } = readContent(readRaw());
for (const p of problems) console.error("✗", p);
if (!content) process.exit(1);
console.log(`${content.sections.length} morceaux, ${content.sections.reduce((n, s) => n + s.largeur, 0) / 2} m de chemin, ${content.sections.reduce((n, s) => n + s.anneaux.length, 0)} grands lancers, ${Object.keys(content.story.scenes).length} scènes : tout est bon.`);
