// Outil d'équilibrage : fait jouer des parties entières à un automate et
// affiche le taux de victoire selon le taux de bonnes réponses.
//
//   node src/scripts/simulate.ts [--games 200] [--level 5e] [--deck plume] [--relecture 3] [--doux] [--data <dossier>]

import { loadContent } from "../content/load-node.ts";
import { botPlay } from "../engine/bot.ts";
import { rngFromSeed } from "../engine/rng.ts";
import { newRun } from "../engine/run.ts";
import type { Level } from "../schemas/common.ts";

const args = process.argv.slice(2);
const option = (name: string, fallback: string) => { const i = args.indexOf(name); return i >= 0 ? args[i + 1]! : fallback; };
const games = Number(option("--games", "200"));
const dataDir = args.includes("--data") ? option("--data", "") : undefined;
const content = loadContent(dataDir);
const level = option("--level", content.rules.levels[0]!.id) as Level;

const reread = Number(option("--relecture", "0"));
const gentle = args.includes("--doux");
const deck = option("--deck", content.decks[0]!.id);
if (!content.decks.some((d) => d.id === deck)) throw new Error(`deck inconnu : ${deck} (${content.decks.map((d) => d.id).join(", ")})`);

console.log(`Simulation : ${games} parties par ligne, niveau ${level}, deck ${deck}${reread ? `, relecture ${reread}` : gentle ? ", coup de pouce" : ""}, ${content.rules.acts.length} acte(s)`);
console.log("  réussite   victoires   acte atteint (moy.)   salles (moy.)   PV restants (victoires)");
for (const accuracy of [0.3, 0.5, 0.65, 0.8, 0.95]) {
  let wins = 0, acts = 0, rooms = 0, hp = 0;
  for (let i = 0; i < games; i++) {
    const seed = `sim-${i}`;
    const run = newRun(content, { seed, level, deck, reread, gentle });
    botPlay(run, content, { accuracy, hintRate: 0.15, rng: rngFromSeed(seed, `bot-${accuracy}`) });
    if (run.screen.kind === "victory") { wins++; hp += run.hp; }
    acts += run.act;
    rooms += run.stats.rooms;
  }
  const pct = (n: number) => `${Math.round((100 * n) / games)} %`.padStart(5);
  console.log(`  ${pct(accuracy * games)}      ${pct(wins)}        ${(acts / games).toFixed(2)}                  ${(rooms / games).toFixed(1).padStart(5)}           ${wins ? Math.round(hp / wins) : "—"}`);
}
